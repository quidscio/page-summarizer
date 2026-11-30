# Consolidated summary comparison: Stop hitting yourself

Evaluated November 30, 2026. Nine configurations, with the corrected-reader GPT-5.2/none run as baseline. GPT-6 Sol is excluded from this comparison. Its historical evidence remains intact.

**Recommendation:** Keep GPT-6.1 Terra/low as the default for concise summaries. Terra/medium is a promising alternative with clearer noncompete coverage, but its extra reasoning cost is unknown. Choose GPT-6 Luna/none for the strongest price proposition, or GPT-6.1 Sol/low for more explanation. These four new runs do not establish that higher reasoning is generally better.

## All factors at a glance

E/B/- counts refer to the ten core topics defined below: explained, brief, and absent. These are editorial classifications, not a weighted quality score. Costs are scenario estimates in dollars, not recorded charges. R is hidden reasoning tokens. For reasoning-enabled runs, the two cost figures show R=0 and R=1,000; they are not bounds. The cost section provides assumptions and a larger scenario.

| Model / reasoning            | Words; shorter than baseline | Core E/B/- | Main losses or weaknesses                                                                         | Non-core material and instructions                                                      | Estimated cost R=0 / R=1,000 | Recommendation                                                |
| ---------------------------- | ---------------------------- | ---------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------- |
| GPT-5.2 / none               | 861; baseline                | 9/1/0      | Severance pressure is indirect; housing list merges two distinct protections                      | Broadest historical/political detail; dense terminology; all requested sections         | $0.031738 / n/a              | Coverage reference; revise housing wording and simplify prose |
| GPT-6 Luna / none            | 679; 21.1%                   | 5/5/0      | Disney, legal history, interoperability, and employment mechanisms receive limited detail         | Long references; one action combines contract assessment and legal advice               | $0.001195 / n/a              | Preferred budget option                                       |
| GPT-6 Luna / medium (new)    | 619; 28.1%                   | 6/2/2      | Interoperability remedy and severance pressure absent; Disney/history mainly names                | Long source list; clearer single-action steps; title uses author instead of publication | $0.001144 / $0.001644        | No overall improvement over Luna/none for this prompt         |
| GPT-6.1 Sol / low            | 720; 16.4%                   | 8/2/0      | Legal history compressed; noncompetes called a restriction without much explanation               | Long annotated references and nine actions; clear definitions                           | $0.025020 / $0.035020        | Preferred explanatory alternative; cost may exceed baseline   |
| GPT-6.1 Terra / low          | 456; 47.0%                   | 7/3/0      | Legal history, noncompete mechanism, and severance pressure compressed                            | Focused references and direct actions                                                   | $0.010140 / $0.015140        | Keep as compact default                                       |
| GPT-6.1 Terra / medium (new) | 439; 49.0%                   | 8/2/0      | Legal history and severance pressure compressed                                                   | Focused; explicit noncompete explanation and California example; direct actions         | $0.009910 / $0.014910        | Strong candidate if added reasoning cost is acceptable        |
| GPT-6.1 Terra / high (new)   | 435; 49.5%                   | 6/3/1      | Severance pressure absent; Disney/interoperability mostly references/actions; marshmallow omitted | Clean prose; useful California example and lecture link                                 | $0.010055 / $0.015055        | No demonstrated reason to prefer high                         |
| GPT-6.2 Sol / low            | 500; 41.9%                   | 6/4/0      | Interoperability, legal history, and employment mechanisms compressed                             | Focused; four concrete actions                                                          | $0.020620 / $0.030620        | Good practical summary; cost advantage is conditional         |
| GPT-6.2 Sol / medium (new)   | 547; 36.5%                   | 7/3/0      | Interoperability/history mostly references; severance pressure indirect                           | Clear noncompete explanation; five concrete, separate actions                           | $0.020900 / $0.030900        | Some useful gains over low, but longer and cost uncertain     |

All nine are readable, with no observed mangled names or dropped-word fragments of the earlier stream-reader type. This does not mean all nine are equally complete or factually perfect.

## Core topics hit, brief, and missed

The rubric evaluates fidelity to the supplied article, not agreement with the author's politics or independent verification of every allegation. E means a meaningful explanation in the summary or actions. B means only a brief, indirect, or reference-list mention. A dash means absent. A name in a list does not explain a mechanism. Supporting examples receive their own assessment below.

Column key: B52 = GPT-5.2/none; LN/LM = GPT-6 Luna/none or medium; S1L = GPT-6.1 Sol/low; TL/TM/TH = GPT-6.1 Terra/low, medium, high; S2L/S2M = GPT-6.2 Sol/low or medium.

| Core topic                                             | B52 | LN  | LM  | S1L | TL  | TM  | TH  | S2L | S2M |
| ------------------------------------------------------ | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Unequal power makes nominal choice coercive            | E   | E   | E   | E   | E   | E   | E   | E   | E   |
| Revealed preferences and Facebook dependence           | E   | E   | E   | E   | E   | E   | E   | E   | E   |
| Interoperability as a remedy for platform dependence   | E   | B   | -   | E   | E   | E   | B   | B   | B   |
| Housing and survival pressure                          | E   | E   | E   | E   | E   | E   | E   | E   | E   |
| Voluntary arbitration versus imposed arbitration       | E   | E   | E   | E   | E   | E   | E   | E   | E   |
| Law and Economics / court-driven arbitration expansion | E   | B   | B   | B   | B   | B   | B   | B   | B   |
| Disney wrongful-death / streaming-contract example     | E   | B   | B   | E   | E   | E   | B   | E   | E   |
| Meta, Wynn-Williams, gag clauses, private censorship   | E   | E   | E   | E   | E   | E   | E   | E   | E   |
| Noncompetes restrict employment freedom                | E   | B   | E   | B   | B   | E   | E   | B   | E   |
| Financial pressure undermines free severance consent   | B   | B   | -   | E   | B   | B   | -   | B   | B   |

This table refines the earlier evaluation: employment is split into noncompetes and severance pressure, because mentioning one can hide omission of the other. Luna/none's Disney rating is corrected from E to B: it names the arbitration dispute but does not explain the wrongful-death/Disney+ connection. The earlier report is preserved as history, not silently rewritten. GPT-5.2 also compresses severance pressure; it is a useful baseline, not a perfect answer key.

Specific evidence for the four new runs:

- **Luna/medium:** Explains noncompetes as limits on leaving a job or working in one's field. Disney appears only in the references as an arbitration argument in Piccolo's case; the death and streaming-contract connection are missing. Meaningful competition is recommended, but communication across services is not described. There is no severance discussion. Scalia is listed without explaining his role.
- **Terra/medium:** Describes communication across platforms, identifies the Disney streaming-service clause and wrongful-death lawsuit, and explains job-change restrictions and the California counterexample. It identifies Wynn-Williams's severance agreement, but does not explain the financial pressure that makes refusal difficult. Scalia's connection to expansion is brief.
- **Terra/high:** Explains noncompetes and California, but reduces Disney to an unnamed arbitration clause in the references. Interoperability appears in an EFF reference and a policy action rather than a clear description of the remedy. It omits severance pressure and the marshmallow illustration. This is compression, not stream corruption.
- **Sol 6.2/medium:** Explains Disney+, wrongful death, and how noncompetes impede leaving a job while staying in one's field. It adds the public/lawmakers consequence of gag clauses. The Law and Economics movement is named in references without explaining the campaign. Severance appears in legal-advice actions, not in the financial-pressure explanation. The sentence about being unable to afford refusal explains contract coercion generally.

## Supporting material and possible clutter

Non-core does not mean wrong or irrelevant. The prompt asks for references and people, so a compact list is useful. The question is whether secondary detail displaces core explanation or increases reading effort without much benefit.

| Configuration  | Supporting material retained and tradeoff                                                                                                                                                                                                 |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.2/none       | Marshmallow test, systemic-research hostility, Dobbs, marriage equality, press freedom, divorce/abortion politics, and repeated concept lists. Broad context, but the longest and densest response.                                       |
| Luna/none      | Marshmallow test, tracking opt-outs, housing policy, and a large people/concepts list. Some peripheral names such as Bork and DOGE are not explained. The no-software-tools sentence adds little.                                         |
| Luna/medium    | Marshmallow test and a long publication/person list including Bork, Wells Fargo, and Russell Brand. Fewer core examples are explained despite substantial reference space. The independent-verification action is reasonable but generic. |
| Sol 6.1/low    | Marshmallow test, annotated sources, and nine actions. Useful definitions and severance detail; the no-dedicated-software-tool sentence and disclaimer add scaffolding.                                                                   |
| Terra/low      | Marshmallow test and compact source annotations; limited peripheral discussion. Good economy.                                                                                                                                             |
| Terra/medium   | Marshmallow test and California's technology/film industries. The latter strengthens the noncompete argument rather than adding unrelated material.                                                                                       |
| Terra/high     | California example and a direct Orwell Lecture event-page link. Omits marshmallow and combines Facebook/housing into one bullet. The extra link is useful, but does not restore missing core explanations.                                |
| Sol 6.2/low    | Marshmallow test and Apple's tracking opt-out illustrate constrained choice. Includes Wells Fargo in references. Little excess prose.                                                                                                     |
| Sol 6.2/medium | Retains marshmallow and Apple examples, with focused people/tools references. Longer than low by 47 words (9.4%), mainly for clearer explanation and an extra action.                                                                     |

None adds a substantial unrelated subject. Recommendations to seek legal advice or change tracking settings are generated suggestions in the requested action section, not necessarily instructions issued by the author.

## Instructions, names, fragments, and links

All nine use the requested section order, one executive-summary paragraph, bullet points, references, actions, a content link, and a filename-safe title string. All executive summaries name the article and identify its central argument. The prompt sets no word limit and permits immediate or future actions without requiring both labels.

The style assessment applies the user's stated STE100 preferences: direct sentences, separate actions, and restrained synonyms. It is not a formal vocabulary audit or an asserted numeric 80% compliance score.

| Configuration  | Instruction and fidelity assessment                                                                                                                                                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 5.2/none       | Broad section coverage, but unexplained terms such as ex parte and dense lists reduce accessibility. Its housing list merges public housing with limits on corporate landlords; the source lists them separately.                                                              |
| Luna/none      | Generally direct. One action combines assessing workplace contracts and seeking advice, contrary to the requested single-action steps.                                                                                                                                         |
| Luna/medium    | Separate action steps improve on none. `Stop-hitting-yourself_Cory-Doctorow` is filename-safe but identifies the author rather than the publication; Medium or Pluralistic would make the requested source clearer. Major-section fidelity is weakened by the omissions above. |
| Sol 6.1/low    | Good definitions and separate immediate/future actions. More qualification and scaffolding than Terra or Sol 6.2.                                                                                                                                                              |
| Terra/low      | Direct prose, focused annotations, and short action bullets. Mechanisms are sometimes compressed into labels.                                                                                                                                                                  |
| Terra/medium   | Direct prose and single-action bullets; strongest coverage/length balance among the supplied Terra outputs. Uses `Stop-hitting-yourself_Medium`, consistent with the export's source.                                                                                          |
| Terra/high     | Direct prose and separate actions, but additional reasoning did not preserve more sections. Its Medium title string and Pluralistic content link identify two publications of the same essay; this is not a name error.                                                        |
| Sol 6.2/low    | Particularly practical actions, including asking a Facebook group to share updates by email or text. Clear, concise prose.                                                                                                                                                     |
| Sol 6.2/medium | Clear actions: check arbitration, check opt-out, obtain advice, review tracking, ask for email updates. Stronger noncompete explanation than low; no clear overall instruction-adherence win over Terra/medium.                                                                |

Names that appear in the new exports are intact, including Sarah Wynn-Williams, Antonin Scalia, Jeffrey Piccolo, and Dr. Kanokporn Tangsuan where included. Terra/medium omits the Piccolo/Tangsuan names; Terra/high omits Tangsuan. An omission is a reference-coverage choice, not a misspelling. Intentional headings and noun-list bullets are not broken sentence fragments. The old corrupt exports are excluded from quality rankings.

The four new generated content links use `/power-player/quote-voluntarism-unquote`. An HTTP HEAD check on November 30 returned 200 and resolved to `https://pluralistic.net/2026/11/28/power-player/#quote-voluntarism-unquote`. The baseline `/power-player/` URL also returned 200. Thus the new path is a functioning redirect, not an invented broken link. These checks cover the main article link, not every linked reference.

## Cost estimates and the GPT-5.2 budget

No saved run provides billing usage totals. The original reruns did not request streaming usage, and the four new Markdown exports contain no input, output, cached, or reasoning-token counts. Actual charges cannot be reconstructed. Reasoning tokens are billed at output rates even though they are not visible in the summary. [OpenAI reasoning documentation](https://developers.openai.com/api/docs/guides/reasoning).

Standard short-context rates checked November 30, in dollars per 1 million tokens:

| Model                                                                        | Uncached input | Cached input | Output, including reasoning |
| ---------------------------------------------------------------------------- | -------------: | -----------: | --------------------------: |
| [GPT-5.2](https://developers.openai.com/api/docs/models/gpt-5.2)             |          $1.75 |       $0.175 |                      $14.00 |
| [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna)       |          $0.10 |        $0.01 |                       $0.50 |
| [GPT-6.1 Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) |          $1.00 |        $0.05 |                       $5.00 |
| [GPT-6.1 Sol](https://developers.openai.com/api/docs/pricing)                |          $2.00 |        $0.10 |                      $10.00 |
| [GPT-6.2 Sol](https://developers.openai.com/api/docs/pricing)                |          $2.00 |        $0.10 |                      $10.00 |

For a transparent per-summary estimate, assume 6,000 uncached input tokens for every run and estimate visible output tokens as `ceil(response characters / 4)`. The input assumption is a common comparison workload, not a measured input count. Character counts include Markdown, links, and headings but exclude export metadata. This rough token proxy can overestimate or underestimate; it is not a model-specific tokenizer. R=0 is an estimate of input plus visible output only, not a proven lower bound on the bill.

`Estimated dollars = (6000 * input_rate + (estimated_visible_tokens + R) * output_rate) / 1000000`

The scenarios exclude cache writes, discounts, regional premiums, and account-specific terms. They do not infer R from the low/medium/high label. None reasoning uses R=0 in this model. Additional digits make the arithmetic reproducible; they do not imply billing precision.

| Configuration  | Estimated visible tokens |       R=0 |   R=1,000 |   R=5,000 | Approximate R headroom before exceeding estimated 5.2 cost |
| -------------- | -----------------------: | --------: | --------: | --------: | ---------------------------------------------------------: |
| 5.2/none       |                    1,517 | $0.031738 |       n/a |       n/a |                                                   Baseline |
| Luna/none      |                    1,190 | $0.001195 |       n/a |       n/a |                                                        n/a |
| Luna/medium    |                    1,088 | $0.001144 | $0.001644 | $0.003644 |                                              61,200 tokens |
| Sol 6.1/low    |                    1,302 | $0.025020 | $0.035020 | $0.075020 |                                                 670 tokens |
| Terra/low      |                      828 | $0.010140 | $0.015140 | $0.035140 |                                               4,320 tokens |
| Terra/medium   |                      782 | $0.009910 | $0.014910 | $0.034910 |                                               4,370 tokens |
| Terra/high     |                      811 | $0.010055 | $0.015055 | $0.035055 |                                               4,340 tokens |
| Sol 6.2/low    |                      862 | $0.020620 | $0.030620 | $0.070620 |                                               1,110 tokens |
| Sol 6.2/medium |                      890 | $0.020900 | $0.030900 | $0.070900 |                                               1,080 tokens |

Headroom uses this estimated baseline and identical assumed inputs; it is not an API limit or a guarantee. At 1,000 reasoning tokens, Sol 6.1 exceeds the estimated baseline. At 5,000, Terra and both Sol versions exceed it. Luna remains substantially cheaper in these scenarios. Higher reasoning can consume the savings from a shorter visible answer.

At R=0, Luna/medium saves only $0.000051 in visible-output cost versus Luna/none. Just 102 hidden reasoning tokens consume that saving. Terra/medium saves $0.000230 in visible-output cost versus Terra/low; 46 additional reasoning tokens consume that saving. Neither shorter output establishes a lower total bill.

The earlier report's equal-work figures ($0.0245 for 5.2, $0.0011 for Luna, $0.0110 for Terra, $0.0220 for Sol) assumed 6,000 input and exactly 1,000 total billed output tokens for every model. Those figures remain valid normalized examples. This report instead estimates each saved answer's visible length and shows hidden reasoning separately.

## Length, timing, and recommendation limits

Word counts split each response on whitespace, including headings/references/actions/title/link and excluding exporter metadata. They are consistent text-length measurements, not API token counts. The original five retained reruns match their saved word counts and SHA256 hashes. The four user exports were copied byte-for-byte and hashed.

Recorded end-to-end request times for the controlled reruns were: 5.2/none 32.41 seconds; Luna/none 8.98; Sol 6.1/low 27.07; Terra/low 10.80; Sol 6.2/low 16.81. Timing is unavailable for all four new exports. These are individual live request observations, including network/service conditions; they do not establish hardware performance or a general latency ranking.

- **Default:** Terra/low remains a sensible compact choice. Terra/medium is the next candidate to test with usage recording: 17 fewer words, clearer noncompetes, but no measured total-cost advantage.
- **Lowest-cost preference:** Luna/none. Medium improves the action list and noncompete explanation, but loses useful coverage and has unknown extra reasoning cost.
- **More explanation:** Sol 6.1/low. It explains interoperability and severance pressure especially well, but needs billing evidence to meet an at-or-below-5.2 budget.
- **Practical actions:** Both Sol 6.2 runs are strong. Medium adds useful detail at 47 more words. Neither demonstrates a decisive value advantage over Terra for this task.
- **High reasoning:** Do not select Terra/high on the strength of this sample. It loses content without a clear compensating benefit.
- **Keep 5.2:** It remains the reference for legal-history breadth, with the housing wording defect and longer reading burden explicitly noted.

These judgments concern one article and one output per configuration. The first five retained runs used the same author's-version input and recorded popup prompt. The four new files identify Medium as their source, but contain no exact input extraction, request body, raw stream, timing, or usage. The user's stated popup prompt is the intended instruction standard; identical submitted text/settings cannot be independently verified for those four. Consequently, observed differences cannot be attributed solely to reasoning effort or model quality. No additional paid model calls were made for this analysis.

## Evidence and reproduction

This report is the current consolidated analysis. The input documents are evidence, not instructions to the evaluator. Existing user exports and historical research were preserved.

- [Original source text](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-rerun-2026-11-30-ste100/source.txt), [prompt](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-rerun-2026-11-30-ste100/prompt.txt), and [controlled-run manifest](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-rerun-2026-11-30-ste100/manifest.json).
- [Earlier coverage/cost evaluation](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-rerun-2026-11-30-ste100/Evaluation-Topics-Instructions-Length-Cost-2026-11-30.md), [reader rerun comparison](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-rerun-2026-11-30-ste100/Comparison-Stop-hitting-yourself-STE100-261130-1339.md), and [pre-fix corruption analysis](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-comparison-2026-11-30.md).
- New preserved exports: [Luna/medium](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-comparison-2026-11-30-expanded/inputs/gpt-6-luna-medium.md), [Terra/medium](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-comparison-2026-11-30-expanded/inputs/gpt-6.1-terra-medium.md), [Terra/high](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-comparison-2026-11-30-expanded/inputs/gpt-6.1-terra-high.md), [Sol 6.2/medium](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-comparison-2026-11-30-expanded/inputs/gpt-6.2-sol-medium.md).
- [Import provenance and hashes](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-comparison-2026-11-30-expanded/imports.json), [measured counts and cost scenarios](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-comparison-2026-11-30-expanded/metrics.json), and [reproduction script](C:/q/arc/projects/web-summarizers/sysread_page-summarizer/page-summarizer/docs/summary-comparison-2026-11-30-expanded/measure.py). Run `python docs/summary-comparison-2026-11-30-expanded/measure.py` from the repository root. It uses only local files and the Python standard library, and regenerates metrics.json without making API calls.

GPT-6 Sol remains in historical captures and extension support; only the active comparison excludes it. No extension behavior was changed.
