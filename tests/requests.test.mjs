import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchAndStream } from '../src/gpt.js';
import { fetchAndStreamSummary, connectPageSummarizer } from '../src/page_summarizer.js';

function harness(t, profile = { model: 'gpt-5.2', reasoning: 'high', customPrompts: ['Summarize.'] }) {
  const originalChrome = globalThis.chrome;
  const stored = { apiKey: 'dummy-test-key', defaultProfile: 'default', profiles: ['default'], profile__default: profile };
  const requests = [];
  const messages = [];
  let onConnect;
  let onMessage;
  let done;
  const completed = new Promise((resolve) => { done = resolve; });
  const port = {
    name: 'summarize',
    onDisconnect: { addListener() {} },
    onMessage: { addListener(listener) { onMessage = listener; } },
    postMessage(message) {
      messages.push(message);
      if (message.action === 'GPT_DONE' || message.action === 'GPT_ERROR') done();
    },
  };
  globalThis.chrome = {
    storage: { sync: { async get(keys) {
      return Object.fromEntries((Array.isArray(keys) ? keys : [keys]).map((key) => [key, stored[key]]));
    } } },
    runtime: { onConnect: { addListener(listener) { onConnect = listener; } } },
  };
  t.after(() => { globalThis.chrome = originalChrome; });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push({ url, payload: JSON.parse(options.body) });
    return new Response('data: {"choices":[{"delta":{"content":"Summary"}}]}\n\ndata: [DONE]\n\n');
  });
  return { requests, messages, port, completed, connect() { onConnect(port); }, send(message) { onMessage(message); } };
}

test('sends the popup reasoning override through the message handler to Chat Completions', async (t) => {
  const h = harness(t);
  connectPageSummarizer();
  h.connect();
  h.send({ action: 'SUMMARIZE', content: 'Article.', instructions: 'Brief.', model: 'gpt-6-sol', profile: 'default', reasoning: 'max' });
  await h.completed;
  assert.equal(h.requests[0].url, 'https://api.openai.com/v1/chat/completions');
  assert.equal(h.requests[0].payload.model, 'gpt-6-sol');
  assert.equal(h.requests[0].payload.reasoning_effort, 'max');
  assert.equal(h.requests[0].payload.messages[0].role, 'developer');
  assert.equal(h.messages.at(-1).action, 'GPT_DONE');
  assert.equal(h.messages.at(-1).summary, 'Summary');
});

test('uses saved reasoning for profile-based selections and form filling', async (t) => {
  const h = harness(t);
  await fetchAndStream(h.port, [{ role: 'user', content: 'Write.' }]);
  assert.equal(h.requests[0].payload.model, 'gpt-5.2');
  assert.equal(h.requests[0].payload.reasoning_effort, 'high');
});

test('keeps GPT-5.2 at none when the existing profile has no reasoning preference', async (t) => {
  const h = harness(t, { model: 'gpt-5.2', customPrompts: [] });
  await fetchAndStream(h.port, []);
  assert.equal(h.requests[0].payload.reasoning_effort, 'none');
});

test('does not carry an unrelated profile high setting into a different model', async (t) => {
  const h = harness(t);
  await fetchAndStream(h.port, [], { model: 'gpt-6-luna' });
  assert.equal(h.requests[0].payload.reasoning_effort, 'none');
});

test('normalizes none to low for Sol versions that require reasoning', async (t) => {
  const h = harness(t);
  for (const model of ['gpt-6.1-sol', 'gpt-6.2-sol']) {
    await fetchAndStream(h.port, [], { model, reasoning: 'none' });
    assert.equal(h.requests.at(-1).payload.reasoning_effort, 'low');
  }
});

test('omits unsupported reasoning parameters for legacy and undocumented models', async (t) => {
  const h = harness(t);
  for (const model of ['gpt-4o-mini', 'gpt-6-terra', 'gpt-6.1-luna', 'gpt-6.2-luna', 'gpt-6.2-terra']) {
    await fetchAndStream(h.port, [], { model, reasoning: 'high' });
    assert.equal('reasoning_effort' in h.requests.at(-1).payload, false);
  }
});

test('resolves the profile model before building a selected-text summary', async (t) => {
  const h = harness(t, { model: 'gpt-6.1-terra', reasoning: 'xhigh', customPrompts: ['Summarize.'] });
  await fetchAndStreamSummary(h.port, 'Selected text.', '', '', '');
  assert.equal(h.requests[0].payload.model, 'gpt-6.1-terra');
  assert.equal(h.requests[0].payload.reasoning_effort, 'xhigh');
  assert.equal(h.requests[0].payload.messages.at(-1).content, 'Summarize.');
});

test('reports request failures back to the popup', async (t) => {
  const h = harness(t);
  t.mock.method(console, 'error', () => {});
  globalThis.fetch.mock.mockImplementation(async () => { throw new Error('Test network failure'); });
  await fetchAndStream(h.port, []);
  assert.deepEqual(h.messages.at(-1), { action: 'GPT_ERROR', error: 'Test network failure' });
});
