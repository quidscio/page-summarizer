import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchAndStream } from '../src/gpt.js';

const encoder = new TextEncoder();
const event = (content) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;
const done = 'data: [DONE]\n\n';

function harness(t) {
  const stored = { apiKey: 'dummy-test-key', defaultProfile: 'default', profile__default: { model: 'gpt-5.2' } };
  const originalChrome = globalThis.chrome;
  t.after(() => { globalThis.chrome = originalChrome; });
  globalThis.chrome = { storage: { sync: { async get(keys) {
    return Object.fromEntries((Array.isArray(keys) ? keys : [keys]).map((key) => [key, stored[key]]));
  } } } };
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch');
  return async (chunks, init) => {
    const messages = [];
    const response = new Response(new ReadableStream({ start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    } }), init);
    globalThis.fetch.mock.mockImplementation(async () => response);
    await fetchAndStream({ onDisconnect: { addListener() {} }, postMessage(message) { messages.push(message); } }, []);
    if (response.ok && !response.headers.get('content-type')?.includes('application/json')) {
      assert.equal(response.body.locked, false, 'the SSE reader must release its lock');
    }
    return messages;
  };
}

function assertSummary(messages, expected) {
  assert.deepEqual(messages.filter((message) => message.action !== 'GPT_MESSAGE'), [
    { action: 'GPT_DONE', summary: expected },
  ]);
  const updates = messages.filter((message) => message.action === 'GPT_MESSAGE');
  let previous = '';
  for (const { summary } of updates) {
    assert.ok(expected.startsWith(summary), 'streamed updates must preserve exact text');
    assert.ok(summary.startsWith(previous), 'streamed updates must only append text');
    previous = summary;
  }
  assert.equal(previous, expected);
}

test('preserves names and sentence fragments at every two-chunk byte split', async (t) => {
  const replay = harness(t);
  for (const parts of [
    ['Antonin', ' Sc', 'alia'], ['Cory', ' Doctor', 'ow'], ['Comp', 'user', 've'],
    ['Their support groups', ' are', ' there.'],
  ]) {
    const bytes = encoder.encode(parts.map(event).join('') + done);
    assertSummary(await replay([bytes]), parts.join(''));
    for (let split = 1; split < bytes.length; split++) {
      assertSummary(await replay([bytes.slice(0, split), bytes.slice(split)]), parts.join(''));
    }
    assertSummary(await replay(Array.from(bytes, (byte) => Uint8Array.of(byte))), parts.join(''));
  }
});

test('preserves UTF-8 accents, punctuation, CJK, and emoji across every byte boundary', async (t) => {
  const replay = harness(t);
  const text = 'Caf\u00e9 \u2014 \u6771\u4eac \ud83d\ude80 e\u0301';
  const bytes = encoder.encode(event(text) + done);
  for (let split = 1; split < bytes.length; split++) {
    assertSummary(await replay([bytes.slice(0, split), bytes.slice(split)]), text);
  }
  assertSummary(await replay(Array.from(bytes, (byte) => Uint8Array.of(byte))), text);
});

test('handles SSE line endings, comments, multiline data, and optional field spaces', async (t) => {
  const replay = harness(t);
  for (const newline of ['\n', '\r\n', '\r']) {
    const wire = [
      ': keepalive', 'event: message', 'id: 1',
      'data:{"choices":', 'data: [{"delta":{"content":"Hello"}}]}', '',
      'data: {"choices":[{"delta":{"content":" world"}}]}', '',
      'data:[DONE]', '', '',
    ].join(newline);
    const bytes = encoder.encode(wire);
    assertSummary(await replay([bytes]), 'Hello world');
    assertSummary(await replay(Array.from(bytes, (byte) => Uint8Array.of(byte))), 'Hello world');
  }
});

test('ignores role, empty delta, finish, and usage events and stops at DONE', async (t) => {
  const replay = harness(t);
  const wire = 'data: {"choices":[{"delta":{"role":"assistant","content":null}}]}\n\n'
    + event('Text')
    + 'data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\n'
    + 'data: {"choices":[],"usage":{"completion_tokens":1}}\n\n'
    + done + event('Must not appear');
  assertSummary(await replay([encoder.encode(wire)]), 'Text');
  assertSummary(await replay([encoder.encode(done)]), '');
});

test('reports split SSE errors once without declaring partial text complete', async (t) => {
  const replay = harness(t);
  const wire = event('Partial') + 'data: {"error":{"message":"Test stream failure"}}\n\n' + done;
  const messages = await replay(Array.from(encoder.encode(wire), (byte) => Uint8Array.of(byte)));
  assert.deepEqual(messages, [
    { action: 'GPT_MESSAGE', summary: 'Partial' },
    { action: 'GPT_ERROR', error: 'Test stream failure' },
  ]);
});

test('reports split JSON API errors and HTTP failures without GPT_DONE', async (t) => {
  const replay = harness(t);
  const bytes = encoder.encode('{"error":{"message":"Test API failure"}}');
  for (const status of [200, 429]) {
    const messages = await replay(Array.from(bytes, (byte) => Uint8Array.of(byte)), {
      status, headers: { 'Content-Type': 'application/json' },
    });
    assert.deepEqual(messages, [{ action: 'GPT_ERROR', error: 'Test API failure' }]);
  }
  assert.deepEqual(await replay([encoder.encode('Bad gateway')], { status: 502 }), [
    { action: 'GPT_ERROR', error: 'Completion request failed (HTTP 502)' },
  ]);
});

test('rejects malformed events, unfinished events, and premature EOF', async (t) => {
  const replay = harness(t);
  for (const wire of [
    'data: {broken}\n\n' + done,
    'data: {"choices":',
    event('Partial'),
    event('Partial') + 'data: [DONE]\n',
  ]) {
    const messages = await replay([encoder.encode(wire)]);
    assert.equal(messages.at(-1).action, 'GPT_ERROR');
    assert.equal(messages.filter((message) => message.action === 'GPT_ERROR').length, 1);
    assert.equal(messages.some((message) => message.action === 'GPT_DONE'), false);
  }
});

test('rejects invalid or truncated UTF-8 rather than inserting replacement characters', async (t) => {
  const replay = harness(t);
  for (const tail of [Uint8Array.of(0xc3), Uint8Array.of(0xff)]) {
    const messages = await replay([encoder.encode('data: {"text":"'), tail]);
    assert.equal(messages.at(-1).action, 'GPT_ERROR');
    assert.equal(messages.some((message) => message.action === 'GPT_DONE'), false);
  }
});

test('delivers text before EOF and cancels an open response on DONE', { timeout: 1000 }, async (t) => {
  harness(t);
  const messages = [];
  let controller;
  let cancelled = false;
  const response = new Response(new ReadableStream({
    start(value) { controller = value; controller.enqueue(encoder.encode(event('First'))); },
    cancel() { cancelled = true; },
  }));
  globalThis.fetch.mock.mockImplementation(async () => response);
  await fetchAndStream({ onDisconnect: { addListener() {} }, postMessage(message) {
    messages.push(message);
    if (message.action === 'GPT_MESSAGE' && message.summary === 'First') {
      controller.enqueue(encoder.encode(event(' second') + done));
    }
  } }, []);
  assertSummary(messages, 'First second');
  assert.equal(cancelled, true);
  assert.equal(response.body.locked, false);
});

test('cancels the response and sends no completion after the port disconnects', async (t) => {
  harness(t);
  let disconnect;
  let cancelled = false;
  const messages = [];
  const response = new Response(new ReadableStream({
    start(controller) { controller.enqueue(encoder.encode(event('First') + event(' second'))); },
    cancel() { cancelled = true; },
  }));
  globalThis.fetch.mock.mockImplementation(async () => response);
  await fetchAndStream({ onDisconnect: { addListener(listener) { disconnect = listener; } }, postMessage(message) {
    messages.push(message);
    disconnect();
  } }, []);
  assert.deepEqual(messages, [{ action: 'GPT_MESSAGE', summary: 'First' }]);
  assert.equal(cancelled, true);
  assert.equal(response.body.locked, false);
});
