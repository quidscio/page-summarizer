# Summary comparison after the stream-reader fix

Completed November 30, 2026. All six live API calls completed successfully. No corrupted names or broken-sentence fragments were found in the five newer-model summaries. GPT-5.2 also preserved names and complete sentences, but has one minor list wording defect described below.

Every summary exactly matches the concatenated text deltas in its captured raw API response. All six streams contain `[DONE]` and report `finish_reason: stop`. The fixed reader dropped no response text in these runs.

## Results

The links below open the new Markdown exports. Their common filename prefix is `Stop-hitting-yourself-rerun-STE100-261130-1339_`.

| Model | Reasoning | Broken sentences | Corrupted names | Summary words |
| --- | --- | --- | --- | ---: |
| [GPT-5.2](Stop-hitting-yourself-rerun-STE100-261130-1339_gpt-5.2-none.md) | none | None found; one list wording issue | None found | 861 |
| [GPT-6.0 Luna](Stop-hitting-yourself-rerun-STE100-261130-1339_gpt-6-luna-none.md) | none | None found | None found | 679 |
| [GPT-6.0 Sol](Stop-hitting-yourself-rerun-STE100-261130-1339_gpt-6-sol-none.md) | none | None found | None found | 347 |
| [GPT-6.1 Sol](Stop-hitting-yourself-rerun-STE100-261130-1339_gpt-6.1-sol-low.md) | low | None found | None found | 720 |
| [GPT-6.1 Terra](Stop-hitting-yourself-rerun-STE100-261130-1339_gpt-6.1-terra-low.md) | low | None found | None found | 456 |
| [GPT-6.2 Sol](Stop-hitting-yourself-rerun-STE100-261130-1339_gpt-6.2-sol-low.md) | low | None found | None found | 500 |

All six spell Cory Doctorow, Antonin Scalia, Sarah Wynn-Williams, Jeffrey Piccolo, and Kanokporn Tangsuan correctly. The earlier strings `Coryow`, `Antoninalia`, `Anton Sc`, and `Kanporn` do not recur. The new GPT-5.2 uses `CompuServe`, a capitalization variant of the source's `Compuserve`, rather than the damaged `Compve`. GPT-6.1 Sol, GPT-6.1 Terra, and GPT-6.2 Sol correctly name the Electronic Frontier Foundation; abbreviating it as EFF elsewhere is not name corruption.

Headings, reference lists, and short bullet labels are intentional phrases. They were not counted as broken sentences. A shorter summary's omission of a person or example was not counted as a corrupted name.

## Remaining wording issue

GPT-5.2's housing bullet says `public housing limits on corporate landlords`. The source treats public housing and limitations on corporate landlordism as separate items. The summary needs a separator, for example `public housing, and limits on corporate landlords`.

This phrase is present in the raw GPT-5.2 response. It is a model wording defect, not text lost by the reader. The saved summary is unchanged so that the test artifact remains faithful to the API response.

The previous missing verbs and incomplete clauses do not recur in the newer outputs. For example, Luna now states that support groups `are there`, and Sol's opening comparison includes both parties. There is no evidence from this run that any of the five newer configurations needs a model-specific repair for the two requested problems.

## Method and limits

- Article: [Cory Doctorow, Stop hitting yourself, November 28, 2026](https://pluralistic.net/2026/11/28/power-player/).
- Used the author's full-text Pluralistic article, extracted from its heading through the next section heading. Navigation and other daily-post sections were excluded. A title, author, date, and source URL were included in the input.
- Used the popup prompt supplied by the user, including the instruction to use the spirit of 80% ASD STE100. The same source text and prompt were sent to all six configurations.
- Ran the repository's actual `fetchAndStreamSummary` and fixed `fetchAndStream` code at commit `704339b`, extension version 2.1.4, using live Chat Completions responses. These were API runs through Node, not automated clicks in Chrome. Browser policy prevented automated access to the extension page.
- GPT-5.2 used explicit `none` reasoning and returned `gpt-5.2-2025-12-11`. The prior export recorded `unknown`, so its original reasoning setting cannot be established. The other five configurations match their prior model/reasoning labels.
- This uses the same article, but is not a byte-identical replay of the old Medium page extraction. Each configuration ran once. These results support stream integrity and this text-quality check; they do not establish general model superiority, formal STE100 compliance, or independent factual verification of the article's claims.
- A preliminary default-prompt GPT-5.2 file without `STE100` in its name is retained in Downloads and excluded here. That batch was stopped while Luna was pending after the user supplied the additional prompt instruction.

The repository evidence folder `docs/summary-rerun-2026-11-30-ste100/` preserves the input, prompt, request payloads, raw SSE responses, exact Markdown copies, returned model IDs, and SHA-256 hashes in `manifest.json`. Downloads copies were checked against those hashes. No API key or authorization header is stored in the evidence.

Source SHA-256: `dfa6950a03270ec155281defbf1119336de7fb4bf4bf8fc1087ddda7c2505783`.

Prompt SHA-256: `490a0ca111c19fcc61c54f45b911adac156c0640033463c56faa5b70b22a4e9f`.
