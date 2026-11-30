import { debug } from './util.js';
import { getReasoningEffort } from './models.js';

export { wantModel, isReasoningModel } from './models.js';

const ENDPOINT = 'https://api.openai.com/v1/chat/completions';
const ERR_API_KEY = 'Error: API key is not set';

// Decode one connection incrementally and dispatch only complete SSE events.
// Network reads may split anywhere, including inside a UTF-8 character or CRLF.
async function* GptResponseReader(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let pending = '';
  let fields = [];
  let summary = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let consumed = 0;
      const endings = /\r\n|\r|\n/g;
      let match;
      while ((match = endings.exec(pending)) !== null) {
        // A CR at the end of a read may be the first half of CRLF.
        if (!done && match[0] === '\r' && endings.lastIndex === pending.length) break;
        const line = pending.slice(consumed, match.index);
        consumed = endings.lastIndex;
        if (line === '') {
          if (!fields.length) continue;
          const payload = fields.join('\n');
          fields = [];
          if (payload === '[DONE]') return;
          let data;
          try {
            data = JSON.parse(payload);
          } catch {
            throw new Error('Invalid JSON in completion stream');
          }
          if (data?.error) throw new Error(data.error.message || 'Completion stream failed');
          const content = data?.choices?.[0]?.delta?.content;
          // Role, finish, and usage-only events have no text delta.
          if (typeof content === 'string' && content.length > 0) {
            summary += content;
            yield summary;
          }
        } else {
          const colon = line.indexOf(':');
          const field = colon === -1 ? line : line.slice(0, colon);
          let value = colon === -1 ? '' : line.slice(colon + 1);
          if (value.startsWith(' ')) value = value.slice(1);
          if (field === 'data') fields.push(value);
        }
      }
      pending = pending.slice(consumed);
      if (done) throw new Error('Completion stream ended before [DONE]; please retry');
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // The original read/parse error is more useful than a cleanup failure.
    }
    reader.releaseLock();
  }
}

async function fetchCompletions(apiKey, payload) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };

  return fetch(ENDPOINT, {
    method: 'POST',
    headers: headers,
    body: JSON.stringify(payload),
  });
}

function gptError(port, error) {
  port.postMessage({ action: 'GPT_ERROR', error: error });
}

function gptMessage(port, summary) {
  port.postMessage({ action: 'GPT_MESSAGE', summary: summary });
}

function gptDone(port, summary) {
  port.postMessage({ action: 'GPT_DONE', summary: summary });
}

//------------------------------------------------------------------------------
// Takes the list of message prompts and sends them to OpeanAI's chat
// completions endpoint. It then streams the responses back to the
// caller-supplied port.
//------------------------------------------------------------------------------
export async function fetchAndStream(port, messages, options = {}) {
  const config = await chrome.storage.sync.get(['apiKey', 'profiles', 'defaultProfile']);
  const profileName = options.profile || config.defaultProfile;
  const profileKey = `profile__${profileName}`;
  const profileData = await chrome.storage.sync.get(profileKey);
  const profile = profileData[profileKey];

  let connected = true;

  port.onDisconnect.addListener(() => {
    connected = false;
  });

  if (config.apiKey === null || config.apiKey.length === 0) {
    gptError(port, ERR_API_KEY);
    return;
  }

  try {
    const payload = {
      model: options.model || profile.model,
      messages: messages,
      stream: true,
    };

    const preferredReasoning = options.reasoning ?? (payload.model === profile.model ? profile.reasoning : null);
    const reasoning = getReasoningEffort(payload.model, preferredReasoning);
    if (reasoning !== null) {
      payload.reasoning_effort = reasoning;
    }

    debug('PAYLOAD', payload);

    const response = await fetchCompletions(config.apiKey, payload);
    if (!response.ok || response.headers.get('content-type')?.includes('application/json')) {
      let detail;
      try {
        detail = (await response.json())?.error?.message;
      } catch {
        // Non-JSON HTTP failures still need an actionable status message.
      }
      throw new Error(detail || `Completion request failed (HTTP ${response.status})`);
    }
    let lastMessage = '';

    for await (const data of GptResponseReader(response)) {
      if (!connected) break;
      gptMessage(port, data);
      lastMessage = data;
    }

    if (connected) {
      gptDone(port, lastMessage);
    }
  } catch (error) {
    console.error(error);
    if (connected) {
      gptError(port, error.message || String(error));
    }
  }
}
