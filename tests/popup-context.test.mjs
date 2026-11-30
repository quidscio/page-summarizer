import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import * as models from '../src/models.js';
import * as exports from '../src/summary_export.js';
import * as store from '../src/summary_store.js';

const html = readFileSync(new URL('../src/pages/popup.html', import.meta.url), 'utf8');
const code = readFileSync(new URL('../src/pages/popup.js', import.meta.url), 'utf8').replace(/^import .*;\r?\n/gm, '');
const tick = () => new Promise((resolve) => setImmediate(resolve));
const page = { id: 7, title: 'Original article', url: 'https://example.test/article' };

class Element {
  constructor() {
    this.value = ''; this.textContent = ''; this.options = []; this.children = [];
    this.disabled = false; this.hidden = false; this.style = {}; this.events = {};
    this.classList = { add() {}, remove() {} };
  }
  set innerHTML(value) { this.html = value; if (value === '') this.options = []; }
  get innerHTML() { return this.html || ''; }
  addEventListener(name, fn) { this.events[name] = fn; }
  appendChild(child) { this.children.push(child); }
  getElementsByClassName() { return this.children; }
  replaceChildren() { this.options = []; }
  add(option) { this.options.push(option); if (this.options.length === 1) this.value = option.value; }
  select() {}
  removeAttribute() {}
}

async function popup(t, data = {}) {
  const elements = Object.fromEntries([...html.matchAll(/id="([^\"]+)"/g)].map((m) => [m[1], new Element()]));
  for (const name of ['copySummary', 'exportPdf', 'exportMarkdown', 'copyChatContext', 'exportChatContext']) elements[name].disabled = true;
  elements.openChatGPT.hidden = true;
  const state = { source: 'Original page text \u00e9\nWith exact paragraphs.', copies: [], downloads: [], requests: [], reads: 0 };
  const local = {
    async get(keys) { return Object.fromEntries([keys].flat().map((key) => [key, structuredClone(data[key])])); },
    async set(values) { if (state.saveError && Object.keys(values).some((key) => key.startsWith('summary:'))) throw new Error('Quota exceeded'); Object.assign(data, structuredClone(values)); },
  };
  const profile = { model: 'gpt-5.2', reasoning: 'none', customPrompts: ['Use this exact prompt.'] };
  const sync = { models: ['gpt-5.2'], profiles: ['default'], defaultProfile: 'default', profile__default: profile };
  let ready, listener;
  const clipboard = { async writeText(text) { if (state.copyError) throw new Error('Clipboard denied'); state.copies.push(text); } };
  const chrome = {
    tabs: { async query() { return [page]; }, async get() { if (state.tabClosed) throw new Error('Tab closed'); return { ...page }; } },
    storage: { local, sync: { async get(keys) { return Object.fromEntries([keys].flat().map((key) => [key, structuredClone(sync[key])])); } } },
    scripting: { async executeScript() { state.reads++; return [{ result: state.source }]; } },
    downloads: { async download(options) { if (state.downloadError) throw new Error('Download denied'); state.downloads.push(options); return 7; } },
    runtime: { connect() { return { onMessage: { addListener(fn) { listener = fn; } }, onDisconnect: { addListener() {} }, postMessage(msg) { state.requests.push(msg); } }; } },
  };
  const previousChrome = globalThis.chrome, previousOption = globalThis.Option;
  const oldClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  globalThis.chrome = chrome;
  globalThis.Option = function (text, value) { this.text = text; this.value = value; };
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clipboard });
  t.after(() => {
    globalThis.chrome = previousChrome; globalThis.Option = previousOption;
    if (oldClipboard) Object.defineProperty(navigator, 'clipboard', oldClipboard); else delete navigator.clipboard;
  });
  t.mock.method(console, 'info', () => {});
  t.mock.method(console, 'error', () => {});
  const window = { location: { search: '?tabId=7' }, setInterval() {}, addEventListener() {}, scrollTo() {} };
  runInNewContext(code, {
    ...models, ...exports, ...store, chrome, navigator: { clipboard }, console, URLSearchParams, Option: globalThis.Option,
    window, screen: { width: 1920, height: 1080 }, setInterval() {}, setTimeout() {}, requestAnimationFrame(fn) { fn(); },
    document: { addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; }, getElementById(id) { return elements[id]; }, createElement() { return new Element(); }, body: new Element() },
    pdfjsLib: { GlobalWorkerOptions: {} }, marked: { marked(text) { return text; } },
  });
  await ready(); await tick();
  return { state, data, elements, async click(id) { await elements[id].events.click(); await tick(); }, async message(msg) { await listener(msg); await tick(); } };
}

test('popup saves the submitted snapshot and both buttons use it after page and controls change', async (t) => {
  const h = await popup(t);
  await h.click('summarize');
  const request = h.state.requests.find((r) => r.action === 'SUMMARIZE');
  assert.equal(h.elements.copyChatContext.disabled, true);
  h.state.source = 'Changed page';
  h.elements.instructions.value = 'Changed prompt';
  h.elements.model.value = 'gpt-6.2-sol';
  await h.message({ action: 'GPT_DONE', summary: 'Completed summary' });
  const saved = h.data[`summary:${page.url}`];
  assert.equal(saved.sourceText, request.content);
  assert.equal(saved.instructions, request.instructions);
  assert.equal(saved.model, request.model);
  h.state.tabClosed = true;
  await h.click('copyChatContext');
  assert.equal(h.elements.openChatGPT.hidden, false);
  assert.match(h.elements.chatContextStatus.textContent, /copied/);
  await h.click('exportChatContext');
  assert.equal(Buffer.from(h.state.downloads[0].url.split(',')[1], 'base64').toString('utf8'), h.state.copies[0]);
  assert.equal(h.state.reads, 1);
  assert.match(html, /id="openChatGPT" href="https:\/\/chatgpt.com\/" target="_blank"/);
  const order = ['exportPdf', 'exportMarkdown', 'copyChatContext', 'exportChatContext', 'options'].map((id) => html.indexOf(`id="${id}"`));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});

test('reopening restores context without reading the changed page', async (t) => {
  const data = { [`summary:${page.url}`]: { ...page, summary: 'Stored summary', sourceText: 'Stored source', instructions: 'Stored prompt', model: 'gpt-5.2', reasoning: 'none', capturedAt: '2026-11-30T20:00:00Z' } };
  const h = await popup(t, data);
  await h.click('copyChatContext');
  assert.ok(h.state.copies[0].includes('Stored source'));
  assert.equal(h.state.reads, 0);
  assert.equal(h.state.requests.length, 0);
});

test('legacy summaries keep normal exports but explain unavailable chat context', async (t) => {
  const h = await popup(t, { results: { [page.url]: { summary: 'Old summary', model: 'gpt-5.2' } } });
  assert.equal(h.elements.exportMarkdown.disabled, false);
  assert.equal(h.elements.copyChatContext.disabled, true);
  assert.equal(h.elements.exportChatContext.disabled, true);
  assert.match(h.elements.chatContextStatus.textContent, /again/);
  await h.click('copyChatContext');
  assert.equal(h.state.copies.length, 0);
});

test('failed streams never enable chat context or overwrite a stored summary', async (t) => {
  const h = await popup(t);
  await h.click('summarize');
  await h.message({ action: 'GPT_MESSAGE', summary: 'Partial' });
  await h.message({ action: 'GPT_ERROR', error: 'Interrupted' });
  assert.equal(h.data[`summary:${page.url}`], undefined);
  assert.equal(h.elements.copyChatContext.disabled, true);
  await h.click('exportChatContext');
  assert.equal(h.state.downloads.length, 0);
});

test('storage and clipboard failures are visible and never show a false copy success', async (t) => {
  const h = await popup(t);
  h.state.saveError = true;
  await h.click('summarize');
  await h.message({ action: 'GPT_DONE', summary: 'Ready in memory' });
  assert.match(h.elements.errors.innerHTML, /could not be saved/);
  assert.equal(h.elements.copyChatContext.disabled, false);
  await h.click('copyChatContext');
  assert.equal(h.elements.openChatGPT.hidden, false);
  h.state.copyError = true;
  await h.click('copyChatContext');
  assert.match(h.elements.errors.innerHTML, /Unable to copy/);
  assert.equal(h.elements.openChatGPT.hidden, true);
  assert.equal(h.elements.chatContextStatus.textContent, '');
  h.state.downloadError = true;
  await h.click('exportChatContext');
  assert.match(h.elements.errors.innerHTML, /Unable to export chat context/);
});
