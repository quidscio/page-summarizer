# Summary fragments and name corruption

Reviewed November 30, 2026. All five new-model exports contain missing words or sentence fragments. Four also contain clearly corrupted person names. The GPT-5.2 baseline is damaged too, including truncated terms and organization names. These files are unsuitable for ranking intrinsic model quality until stream integrity is repaired and the comparison is repeated.

The first repair target is the shared stream reader. A local reproduction with identical response bytes produces `Coryow`, `Antoninalia`, and `Compve` solely by changing where reads split. These exact strings occur in the supplied exports. This confirms a reader defect capable of causing the observed pattern; the original raw API responses are unavailable, so attribution of every individual defect remains unresolved.

## Source and scope

- Source article: [Cory Doctorow's Stop hitting yourself, November 28, 2026](https://pluralistic.net/2026/11/28/power-player/). This is the author's own Pluralistic version. The exported Medium URL could not be fetched during this review.
- Names checked against that source include Cory Doctorow, Antonin Scalia, Sarah Wynn-Williams, Dr. Kanokporn Tangsuan, Compuserve, and DOGE. The linked [EFF article](https://www.eff.org/deeplinks/2021/08/facebooks-secret-war-switching-costs) confirms the organization name Electronic Frontier Foundation.
- Inputs are the six user-supplied Markdown exports in `C:/Users/rmhin/Downloads`, identified by model/reasoning suffix and hashes below. The input files were read only.
- Source code inspected and used for the reproduction: commit `780d363c5b38ff2c654aac08ee1f37e7b84b9c78`.
- There is one supplied export per configuration, and GPT-5.2's reasoning setting is recorded as `unknown`. The original request payloads, exact extracted page text, raw streamed responses, and token usage were not supplied.

## Evidence by configuration

Line numbers refer to the supplied Markdown files, including their export metadata headers. Fragments in code formatting are copied from those files.

| Model and reasoning | Fragment or missing-word examples | Name corruption or other identifying damage |
| --- | --- | --- |
| GPT-5.2, unknown baseline | Line 29: `Reve preferences`; line 13: `fre to contract` | Line 35: `AOL/Compve`, truncating Compuserve; line 79: `-E` in the discussion corresponding to DOGE. The baseline is not a clean control. |
| GPT-6 Luna, none | Line 18: `outcomes come only from individual.`; line 25: `people have reasonable.`; line 30: `challenge corporate in court.` | No clear misspelled person name found in this export. Line 44 merges adjacent names without punctuation: `Cory Doctorow Sarah Wynn-Williams`. The generated title also differs from the article's title. |
| GPT-6 Sol, none | Line 13: `one party much more power than the.` and `The article the that accepting a`; line 17: `reve preferences` | Line 26: `Anton Sc`, truncating Antonin Scalia. The generated title drops its opening word. Its generated content URL is also visibly truncated. |
| GPT-6.1 Sol, low | Line 26: `the ability communicate across services a way`; line 39: `an example of private on speech.` | Line 13: `Coryow`; line 54: `in Scalia` and `Dr. Kanporn Tangsuan`. These correspond to Cory Doctorow, Antonin Scalia, and Dr. Kanokporn Tangsuan. A section heading is merged into the preceding paragraph. |
| GPT-6.1 Terra, low | Line 13: `when limits the available options`; line 17: `economic choices can pressure`; line 21: `restrict and consumers.` | Line 29: `Sarah Wynn-W`, truncating Sarah Wynn-Williams. The generated article title drops its opening word and the generated title string reads `Stop-h-yourself_Medium`. |
| GPT-6.2 Sol, low | Line 13: `Cory Doctorow that a choice`; line 21: `taking another in their field.` | Line 25: `Antoninalia`, corrupting Antonin Scalia; line 17 shortens Doctorow to `Doctor`; line 27 gives `Electronic Foundation`, omitting Frontier. |

All five new configurations need another run after the stream repair. The four Sol/Terra configurations show direct person-name corruption; Luna still fails on incomplete sentences. This is a defect inventory, not a measured severity ranking or a model recommendation.

## Confirmed reader defect

This section records the pre-fix behavior at commit `780d363c5b38ff2c654aac08ee1f37e7b84b9c78`. See the repair follow-up below for version 2.1.4.

In `src/gpt.js`, `GptResponseReader` splits each individual `reader.read()` result into lines and creates `JsonBuffer()` inside that read. A partially received SSE JSON line is discarded when the function returns. The continuation on the next read does not start with `data: `, so it is ignored. Missing content can therefore be a whole delta, including part of a name, a verb, punctuation, or Markdown delimiters.

The current reader also constructs a new `TextDecoder` for every read. Split multibyte characters are a separate risk identified by inspection; they were not needed for the ASCII reproductions below.

The Markdown exporter inserts the stored summary text directly into the document. Its filename sanitizer does not transform the summary body. The confirmed loss occurs earlier in the shared response reader.

Synthetic replay results, with no model calls:

| Intended content and aligned-read result | Same bytes with the middle event split across reads |
| --- | --- |
| `Antonin Scalia` | `Antoninalia` |
| `Cory Doctorow` | `Coryow` |
| `Compuserve` | `Compve` |
| `People may use Facebook because their support groups are there.` | `People may use Facebook because their support groups there.` |

The first, second, and third corrupted outputs exactly match supplied files. The fourth demonstrates the same missing-verb pattern. This is a deterministic local reproduction of the reader, not a raw capture of the user's original requests.

### Reproduction

Run the following JavaScript as a Node ES module from the repository root, using `node --experimental-default-type=module --input-type=module`. It replaces fetch and Chrome storage only inside its own Node process and uses a dummy key. The response bytes are asserted identical for aligned and split reads.

```javascript
import assert from 'node:assert/strict';
import { fetchAndStream } from './src/gpt.js';
const encoder = new TextEncoder();
const event = (content) => 'data: ' + JSON.stringify({ choices: [{ delta: { content } }] }) + '\n\n';
globalThis.chrome = { storage: { sync: { async get(keys) {
  const stored = { apiKey: 'dummy-reproduction-key', defaultProfile: 'default',
    profile__default: { model: 'gpt-5.2' }, debug: false };
  return Object.fromEntries((Array.isArray(keys) ? keys : [keys]).map((key) => [key, stored[key]]));
} } } };
async function replay(chunks) {
  let summary;
  globalThis.fetch = async () => new Response(new ReadableStream({ start(controller) {
    for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
    controller.close();
  } }));
  await fetchAndStream({ onDisconnect: { addListener() {} }, postMessage(message) {
    if (message.action === 'GPT_DONE') summary = message.summary;
  } }, []);
  return summary;
}
for (const parts of [
  ['Antonin', ' Sc', 'alia'], ['Cory', ' Doctor', 'ow'], ['Comp', 'user', 've'],
  ['People may use Facebook because their support groups', ' are', ' there.'],
]) {
  const frames = parts.map(event);
  const wire = frames.join('') + 'data: [DONE]\n\n';
  const chunks = [frames[0] + frames[1].slice(0, 25),
    frames[1].slice(25) + frames[2] + 'data: [DONE]\n\n'];
  assert.equal(chunks.join(''), wire);
  const aligned = await replay([wire]);
  assert.equal(aligned, parts.join(''));
  console.log(JSON.stringify({ aligned, splitAcrossReads: await replay(chunks) }));
}
```

## Recommended first work

1. Preserve partial SSE lines/events across reads and use an incremental UTF-8 decoder. Test many byte-boundary placements, including inside names, JSON strings, newline delimiters, and multibyte characters.
2. Re-run the same article and configurations with captured complete response text and recorded request settings. The current request tests use a complete SSE stream in one read, so they miss this defect.
3. Compare names, sentence completeness, source links, and factual fidelity again. Only then decide whether any model or reasoning setting needs changing.

The reader and model settings remain unchanged in this analysis. Generated article links also require review: several exports use a path that could not be fetched, while others have additional missing substrings. The verified author page is linked above.

## Repair follow-up: version 2.1.4

Implemented November 30, 2026. `GptResponseReader` now keeps partial lines and event data across reads and uses one incremental UTF-8 decoder per connection. It processes complete events, including LF, CRLF, CR, multiline data, comments, and optional field spaces. Framing follows the [WHATWG SSE specification](https://html.spec.whatwg.org/multipage/server-sent-events.html#event-stream-interpretation); incremental decoding uses the [TextDecoder stream option](https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder/decode).

Role, finish, and usage-only events do not add text. A complete `[DONE]` event ends generation. Malformed JSON, invalid or truncated UTF-8, API errors, and EOF before `[DONE]` produce `GPT_ERROR` without `GPT_DONE`, keeping partial summaries from being treated as completed exports. The reader cancels and releases its stream when it finishes, fails, or exits after detecting a port disconnect.

Validation: all 38 Node tests passed on Node v22.14.0 with `node --experimental-default-type=module --test`. The 10 added tests in `tests/streaming.test.mjs` exercise the actual `fetchAndStream` entry point with synthetic responses. The name and UTF-8 regression tests failed against the old reader and passed after the fix. Coverage includes every two-chunk byte split in representative names, sentences, accents, punctuation, CJK, emoji, and combining marks, plus one-byte reads. Other cases cover SSE framing, non-content events, errors, premature EOF, incremental delivery, and reader cleanup.

The reproduction above remains as historical evidence and now returns identical, complete text for aligned and split reads. No live API calls or browser smoke tests were performed for this repair. The original six exports remain unchanged; reload the extension and regenerate all six configurations before comparing model quality again.

## Input fingerprints

Follow-up: the [live rerun with the user's ASD STE100 prompt](summary-rerun-2026-11-30-ste100/Comparison-Stop-hitting-yourself-STE100-261130-1339.md) found no corrupted names or broken sentences in the five newer configurations. All six outputs exactly matched their raw API text. GPT-5.2 had one minor list wording issue. The follow-up records input differences and the unknown original GPT-5.2 reasoning setting.

Common source folder: `C:/Users/rmhin/Downloads`. Each filename begins with the source article's title and ends with the suffix below. SHA-256 identifies the exact supplied artifact.

| Filename suffix | SHA-256 |
| --- | --- |
| `gpt-5.2-unknown.md` | `57DFF3A649183C6877CB1530D0E3AAF0FBBE3959218217D3FF33F0069CFAA45F` |
| `gpt-6-luna-none.md` | `631A4075847F9BFC8AC4992F27368BC51716B6682359A61A05BBCB1F63CD4147` |
| `gpt-6-sol-none.md` | `42B4486397BBA7C2844F57AFA25CFE0A0008BA7D28D66BBCB5199549123F0EC2` |
| `gpt-6.1-sol-low.md` | `38829BB82FE29C046D34AA80132249A48872CAD0BD8D42261E79A8E1185924BA` |
| `gpt-6.1-terra-low.md` | `2272DC21820C30F1243508D9D116F1B5515B2499C63484DF91C348DB9A5FA09F` |
| `gpt-6.2-sol-low.md` | `778AC040DA7BE834BE48766239D6EEFA07905BBC0501B12A72FF7653F0744EF9` |
