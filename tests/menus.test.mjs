import assert from 'node:assert/strict';
import test from 'node:test';

async function loadBackground(t, tabs = []) {
  const originalChrome = globalThis.chrome;
  const menus = [];
  const removed = [];
  const queries = [];
  const opened = [];
  const warnings = [];
  const clicks = [];
  const event = (listeners = []) => ({ addListener(listener) { listeners.push(listener); } });
  globalThis.chrome = {
    runtime: { onInstalled: event(), onConnect: event(), onMessage: event(), getURL: (url) => url },
    action: { onClicked: event(), async setPopup() {} },
    contextMenus: {
      onClicked: event(clicks), create(menu) { menus.push(menu); },
      remove(id, callback) { removed.push(id); queueMicrotask(callback); },
    },
    storage: { onChanged: event(), sync: { async get() { return {}; } }, session: { async set() {} } },
    tabs: { async query(query) { queries.push(query); return tabs; }, async create(tab) { opened.push(tab); } },
    windows: { async create(window) { warnings.push(window); } },
  };
  t.after(() => { globalThis.chrome = originalChrome; });
  await import(`../src/background.js?case=${t.name}`);
  await new Promise((resolve) => setImmediate(resolve));
  return { menus, removed, queries, opened, warnings, async click(id) {
    for (const listener of clicks) await listener({ menuItemId: id }, { id: 1, windowId: 7 });
  } };
}

test('batch commands are top-level action menu entries and remove the old submenu', async (t) => {
  const h = await loadBackground(t);
  assert.deepEqual(h.menus.map((menu) => menu.title), ['Open popup', 'Summarize All Tabs', 'Summarize All Selected Tabs']);
  assert.ok(h.menus.every((menu) => !('parentId' in menu) && menu.contexts[0] === 'action'));
  assert.ok(h.removed.includes('openSummarizeBatchParent'));
});

test('top-level selected-tabs command retains selection scope and URL filtering', async (t) => {
  const h = await loadBackground(t, [
    { id: 2, index: 1, url: 'https://example.test/a' },
    { id: 3, index: 2, url: 'chrome://extensions' },
  ]);
  await h.click('openSummarizeSelectedTabs');
  assert.deepEqual(h.queries, [{ windowId: 7, highlighted: true }]);
  assert.equal(h.opened.length, 1);
  assert.match(h.opened[0].url, /tabId=2&autoSummarize=1/);
});

test('top-level all-tabs command retains the large-batch confirmation', async (t) => {
  const h = await loadBackground(t, Array.from({ length: 16 }, (_, index) => ({ id: index + 1, index, url: `https://example.test/${index}` })));
  await h.click('openSummarizeAllTabs');
  assert.deepEqual(h.queries, [{ windowId: 7 }]);
  assert.equal(h.opened.length, 0);
  assert.equal(h.warnings.length, 1);
  assert.match(h.warnings[0].url, /batch_confirm.html/);
});
