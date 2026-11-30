import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { exportFilename, exportMarkdown, pdfDefinition, downloadSummary } from '../src/summary_export.js';
import { formatBuildTimestamp } from '../scripts/build-timestamp.mjs';

const parser = {};
runInNewContext(readFileSync(new URL('../assets/marked.min.js', import.meta.url), 'utf8'), parser);
const summary = {
  title: 'Article: models / costs?', url: 'https://example.test/article',
  model: 'gpt-6-sol', reasoning: 'max',
  summary: '## Findings\n\n**Bold** and *italic* with [source](https://example.test).\n\n- First\n- Second\n\n| Model | Cost |\n|---|---|\n| Sol | $0.0300 |\n\n```js\nconst result = 1;\n```',
};

test('build timestamp uses Eastern hours and minutes, ignoring seconds', () => {
  assert.equal(formatBuildTimestamp(new Date('2026-11-30T18:47:09Z')), '261130-1347');
  assert.equal(formatBuildTimestamp(new Date('2026-11-30T18:47:59Z')), '261130-1347');
  assert.equal(formatBuildTimestamp(new Date('2026-07-01T04:08:59Z')), '260701-0008');
});

test('PDF and Markdown share a safe filename with the recorded model-reasoning suffix', () => {
  assert.equal(exportFilename(summary, 'pdf'), 'Article- models - costs-_gpt-6-sol-max.pdf');
  assert.equal(exportFilename(summary, 'md'), exportFilename(summary, 'pdf').replace(/\.pdf$/, '.md'));
  assert.equal(exportFilename({ ...summary, title: 'CON' }, 'pdf'), 'summary-CON_gpt-6-sol-max.pdf');
  assert.equal(exportFilename({ title: '', model: '', reasoning: '' }, 'md'), 'page-summary_unknown-unknown.md');
  assert.throws(() => exportFilename(summary, 'exe'), /Unsupported/);
});

test('Markdown preserves the raw summary and includes source and generation settings', () => {
  const markdown = exportMarkdown(summary);
  assert.ok(markdown.endsWith(summary.summary + '\n'));
  assert.match(markdown, /Source: <https:\/\/example.test\/article>/);
  assert.match(markdown, /Model: gpt-6-sol/);
  assert.match(markdown, /Reasoning: max/);
  const unicode = { ...summary, summary: '\u201cQuoted\u201d \u03b1 \u4e2d\u6587' };
  assert.ok(exportMarkdown(unicode).includes(unicode.summary));
});

test('PDF definition keeps headings, lists, tables, code, and inline formatting', () => {
  const definition = pdfDefinition(summary, parser.marked.lexer);
  assert.equal(definition.content[0].text, summary.title);
  assert.match(definition.content[2].text, /gpt-6-sol.*max/);
  assert.ok(definition.content.some((item) => item.headlineLevel === 2));
  assert.ok(definition.content.some((item) => item.ul?.length === 2));
  const table = definition.content.find((item) => item.table)?.table;
  assert.equal(table.headerRows, 1);
  assert.equal(table.body.length, 2);
  assert.ok(definition.content.some((item) => item.text === 'const result = 1;'));
  const paragraph = definition.content.find((item) => Array.isArray(item.text) && item.text.some((part) => part.bold));
  assert.ok(paragraph.text.some((part) => part.italics));
  assert.ok(paragraph.text.some((part) => part.link === 'https://example.test'));
});

test('PDF does not execute HTML or fetch remote images and rejects executable links', () => {
  const definition = pdfDefinition({ ...summary, summary: '[bad](javascript:alert)\n\n![remote](https://example.test/pixel.png)\n\n<script>alert(1)</script>' }, parser.marked.lexer);
  const nodes = JSON.stringify(definition.content);
  assert.equal(nodes.includes('"link":"javascript:'), false);
  assert.equal(nodes.includes('https://example.test/pixel.png'), false);
  assert.equal(nodes.includes('"image":'), false);
  assert.ok(nodes.includes('[Image: remote]'));
});

test('Markdown downloads to the default folder without a Save As prompt or overwriting files', async (t) => {
  const originalChrome = globalThis.chrome;
  let request;
  globalThis.chrome = { downloads: { async download(options) { request = options; return 123; } } };
  t.after(() => { globalThis.chrome = originalChrome; });
  t.mock.method(console, 'info', () => {});
  const result = await downloadSummary(summary, 'md');
  assert.equal(result.id, 123);
  assert.equal(request.filename, exportFilename(summary, 'md'));
  assert.equal(request.saveAs, false);
  assert.equal(request.conflictAction, 'uniquify');
  assert.ok(request.url.startsWith('data:text/markdown;charset=utf-8;base64,'));
  assert.equal(Buffer.from(request.url.split(',')[1], 'base64').toString('utf8'), exportMarkdown(summary));
});

test('PDF decodes Markdown entities and keeps headings with following content', () => {
  const definition = pdfDefinition({ ...summary, summary: 'AT&amp;T &lt;test&gt; &#945;' }, parser.marked.lexer);
  assert.ok(JSON.stringify(definition.content).includes('AT&T <test> \u03b1'));
  const emptyPage = { getFollowingNodesOnPage: () => [], getNodesOnNextPage: () => [{}] };
  assert.equal(definition.pageBreakBefore({ headlineLevel: 3 }, emptyPage), true);
  assert.equal(definition.pageBreakBefore({}, emptyPage), false);
  assert.equal(definition.pageBreakBefore({ headlineLevel: 3 }, { ...emptyPage, getFollowingNodesOnPage: () => [{}] }), false);
});

test('export failures are reported rather than silently succeeding', async (t) => {
  const originalChrome = globalThis.chrome;
  globalThis.chrome = { downloads: { async download() { throw new Error('Download blocked'); } } };
  t.after(() => { globalThis.chrome = originalChrome; });
  t.mock.method(console, 'info', () => {});
  const errors = t.mock.method(console, 'error', () => {});
  await assert.rejects(downloadSummary(summary, 'md'), /Download blocked/);
  assert.match(errors.mock.calls[0].arguments[0], /^\d{8}-\d{6} \*\* export.md .*Download blocked/);
});
