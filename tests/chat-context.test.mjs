import assert from 'node:assert/strict';
import test from 'node:test';
import { chatContextMarkdown, copyChatContext, downloadChatContext, exportFilename } from '../src/summary_export.js';
import { loadSummaryRecord, saveSummaryRecord } from '../src/summary_store.js';

const record = {
  title: 'CON: Article / details?', url: 'https://example.test/page', model: 'gpt-5.2', reasoning: 'none',
  sourceText: 'Original page\r\n  exact spacing\n```sample```\n\u00e9 \u4e2d\u6587 \ud83d\ude00',
  summary: '## Summary\n\nA complete summary.', instructions: 'Explain the article.\nUse direct sentences.',
  capturedAt: '2026-11-30T20:00:00.000Z',
};

test('clipboard and downloaded Markdown contain identical complete UTF-8 context', async (t) => {
  let copied, download;
  const oldClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { async writeText(text) { copied = text; } },
  });
  t.after(() => {
    if (oldClipboard) Object.defineProperty(navigator, 'clipboard', oldClipboard); else delete navigator.clipboard;
  });
  const oldChrome = globalThis.chrome;
  globalThis.chrome = { downloads: { async download(options) { download = options; return 1; } } };
  t.after(() => { globalThis.chrome = oldChrome; });
  t.mock.method(console, 'info', () => {});
  await copyChatContext(record);
  await downloadChatContext(record);
  const file = Buffer.from(download.url.split(',')[1], 'base64').toString('utf8');
  assert.equal(file, copied);
  for (const text of [record.sourceText, record.summary, record.instructions, record.capturedAt, record.url]) {
    assert.ok(file.includes(text));
  }
  assert.ok(file.includes('````text\n' + record.sourceText + '\n````'));
  assert.equal(download.filename, 'CON_-Article-_-details_-chat-context_gpt-5.2-none.md');
  assert.equal(download.saveAs, false);
  assert.equal(download.conflictAction, 'uniquify');
  assert.match(exportFilename({ ...record, title: 'x'.repeat(500) }, 'md', true), /-chat-context_gpt-5\.2-none\.md$/);
});

test('legacy and incomplete results cannot be passed off as full chat context', () => {
  assert.throws(() => chatContextMarkdown({ ...record, sourceText: undefined }), /again/);
  assert.throws(() => chatContextMarkdown({ ...record, sourceText: '   ' }), /again/);
  assert.throws(() => chatContextMarkdown({ ...record, summary: '' }), /again/);
});

test('per-page storage preserves source, prompt, and settings across simultaneous saves', async () => {
  const data = { results: { untouched: { summary: 'Older work' } } };
  const storage = {
    async get(keys) { return Object.fromEntries([keys].flat().map((key) => [key, structuredClone(data[key])])); },
    async set(values) { await Promise.resolve(); Object.assign(data, structuredClone(values)); },
  };
  await Promise.all([saveSummaryRecord(record, storage), saveSummaryRecord({ ...record, url: 'https://example.test/other', sourceText: 'Other page' }, storage)]);
  const restored = await loadSummaryRecord(record.url, 'Page changed', storage);
  assert.deepEqual(restored, record);
  assert.equal(chatContextMarkdown(restored), chatContextMarkdown(record));
  assert.equal((await loadSummaryRecord('https://example.test/other', '', storage)).sourceText, 'Other page');
  assert.deepEqual(data.results, { untouched: { summary: 'Older work' } });
});

test('older cache formats remain readable without fabricating source text', async () => {
  for (const saved of ['Legacy summary', { summary: 'Older summary', model: 'gpt-5.2', reasoning: 'none' }]) {
    const storage = { async get() { return { results: { [record.url]: saved } }; } };
    const restored = await loadSummaryRecord(record.url, record.title, storage);
    assert.equal(restored.summary, typeof saved === 'string' ? saved : saved.summary);
    assert.equal(restored.sourceText, undefined);
  }
});

test('storage and download failures propagate for visible UI reporting', async (t) => {
  await assert.rejects(saveSummaryRecord(record, { async set() { throw new Error('Quota exceeded'); } }), /Quota/);
  const oldChrome = globalThis.chrome;
  globalThis.chrome = { downloads: { async download() { throw new Error('Download blocked'); } } };
  t.after(() => { globalThis.chrome = oldChrome; });
  t.mock.method(console, 'info', () => {});
  t.mock.method(console, 'error', () => {});
  await assert.rejects(downloadChatContext(record), /Download blocked/);
});
