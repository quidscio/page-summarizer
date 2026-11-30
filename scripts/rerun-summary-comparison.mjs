// One authorized live request per configuration. Credentials stay in memory.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fetchAndStreamSummary } from '../src/page_summarizer.js';
import { exportFilename, exportMarkdown } from '../src/summary_export.js';
import { formatBuildTimestamp } from './build-timestamp.mjs';

const sourcePath = resolve(process.argv[2]);
const outputDirectory = resolve(process.argv[3]);
const evidenceDirectory = resolve(process.argv[4]);
const content = await readFile(sourcePath, 'utf8');
const popupSource = await readFile(new URL('../src/pages/popup.js', import.meta.url), 'utf8');
const instructions = process.argv[5] ? (await readFile(resolve(process.argv[5]), 'utf8')).trim()
  : popupSource.match(/const defaultInstruction = `([\s\S]*?)`;/)[1];
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) throw new Error('OPENAI_API_KEY is not configured');
const profile = { model: 'gpt-5.2', reasoning: 'none', customPrompts: [instructions] };
const config = { apiKey, defaultProfile: 'rerun', profiles: ['rerun'], profile__rerun: profile, debug: false };
globalThis.chrome = { storage: { sync: { async get(keys) {
  return Object.fromEntries((Array.isArray(keys) ? keys : [keys]).map((key) => [key, config[key]]));
} } } };
const configurations = [
  ['gpt-5.2', 'none'], ['gpt-6-luna', 'none'], ['gpt-6-sol', 'none'],
  ['gpt-6.1-sol', 'low'], ['gpt-6.1-terra', 'low'], ['gpt-6.2-sol', 'low'],
];
await mkdir(outputDirectory, { recursive: true });
await mkdir(evidenceDirectory, { recursive: true });
const stamp = formatBuildTimestamp();
const hash = (data) => createHash('sha256').update(data).digest('hex');
const manifest = {
  started: new Date().toISOString(), source: 'https://pluralistic.net/2026/11/28/power-player/',
  sourceSha256: hash(content), sourceCharacters: content.length,
  instructions, instructionsSha256: hash(instructions),
  implementation: '704339b', extensionVersion: '2.1.4',
  limitations: ['Author version, not the original Medium body extraction.',
    process.argv[5] ? 'User-supplied popup prompt, including ASD STE100 instruction.' : 'Standard extension prompt; original full prompts unavailable.',
    'GPT-5.2 none selected explicitly; previous export reasoning was unknown.',
    'One run per configuration; not a general model benchmark.'],
  runs: [],
};
await writeFile(join(evidenceDirectory, 'source.txt'), content, { flag: 'wx' });
const realFetch = globalThis.fetch;
for (const [model, reasoning] of configurations) {
  const run = { model, reasoning, started: new Date().toISOString() };
  manifest.runs.push(run);
  const started = performance.now();
  let rawResponse;
  let summary;
  let error;
  let updates = 0;
  globalThis.fetch = async (url, options) => {
    const payload = JSON.parse(options.body);
    run.request = payload;
    const response = await realFetch(url, { ...options, signal: AbortSignal.timeout(180000) });
    run.httpStatus = response.status;
    run.requestId = response.headers.get('x-request-id');
    if (response.ok) rawResponse = response.clone().arrayBuffer();
    return response;
  };
  console.log(`Starting ${model} ${reasoning}`);
  await fetchAndStreamSummary({ onDisconnect: { addListener() {} }, postMessage(message) {
    if (message.action === 'GPT_MESSAGE') updates++;
    if (message.action === 'GPT_DONE') summary = message.summary;
    if (message.action === 'GPT_ERROR') error = message.error;
  } }, content, instructions, model, 'rerun', reasoning);
  run.elapsedSeconds = Math.round((performance.now() - started) / 10) / 100;
  run.updates = updates;
  run.error = error || null;
  if (rawResponse) {
    const bytes = Buffer.from(await rawResponse);
    const wire = bytes.toString('utf8');
    const events = wire.split(/\r?\n\r?\n/).map((frame) => frame.split(/\r?\n/)
      .filter((line) => line.startsWith('data:')).map((line) => line.slice(5).replace(/^ /, '')).join('\n'))
      .filter(Boolean);
    const data = events.filter((event) => event !== '[DONE]').map((event) => JSON.parse(event));
    const reference = data.map((event) => event.choices?.[0]?.delta?.content || '').join('');
    run.rawResponseSha256 = hash(bytes);
    run.rawResponseFile = `${model}-${reasoning}.sse`;
    run.returnedModels = [...new Set(data.map((event) => event.model).filter(Boolean))];
    run.finishReasons = [...new Set(data.flatMap((event) => event.choices || []).map((choice) => choice.finish_reason).filter(Boolean))];
    run.receivedDone = events.includes('[DONE]');
    run.readerMatchesRaw = summary === reference;
    await writeFile(join(evidenceDirectory, run.rawResponseFile), bytes, { flag: 'wx' });
    if (!run.readerMatchesRaw || !run.receivedDone) run.error ||= 'Stream integrity check failed';
  }
  if (summary && !run.error) {
    const record = { title: `Stop hitting yourself rerun${process.argv[5] ? ' STE100' : ''} ${stamp}`, url: manifest.source, model, reasoning, summary };
    const markdown = exportMarkdown(record);
    run.filename = exportFilename(record, 'md');
    run.summarySha256 = hash(summary);
    run.markdownSha256 = hash(markdown);
    run.summaryWords = summary.split(/\s+/).filter(Boolean).length;
    await writeFile(join(outputDirectory, run.filename), markdown, { flag: 'wx' });
    await writeFile(join(evidenceDirectory, run.filename), markdown, { flag: 'wx' });
  }
  await writeFile(join(evidenceDirectory, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(JSON.stringify({ model, reasoning, filename: run.filename, error: run.error,
    elapsedSeconds: run.elapsedSeconds, readerMatchesRaw: run.readerMatchesRaw, summaryWords: run.summaryWords }));
}
globalThis.fetch = realFetch;
if (manifest.runs.some((run) => run.error || !run.filename)) process.exitCode = 1;
