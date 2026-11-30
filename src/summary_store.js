// One atomic record per URL avoids overwriting other tabs' simultaneous saves.
const summaryKey = (url) => `summary:${url}`;

export async function saveSummaryRecord(record, storage = chrome.storage.local) {
  if (!record.url || !record.summary) throw new Error('Cannot save an incomplete summary');
  await storage.set({ [summaryKey(record.url)]: { ...record } });
}

export async function loadSummaryRecord(url, title, storage = chrome.storage.local) {
  const key = summaryKey(url);
  const current = (await storage.get(key))[key];
  if (current?.summary) return current;

  // Preserve older caches; never invent source text for an existing summary.
  const legacy = await storage.get(['results', 'model']);
  const result = legacy.results?.[url];
  if (typeof result === 'string' && result) {
    return { summary: result, model: legacy.model, url, title };
  }
  return result?.summary ? { ...result, url, title: result.title || title } : null;
}
