# Topics, instructions, length, and cost

Evaluated November 30, 2026. Baseline: the corrected-reader GPT-5.2/none output, not the earlier corrupted export. This evaluation uses the six summaries with prefix `Stop-hitting-yourself-rerun-STE100-261130-1339_`. Their source, prompt, and hashes are recorded in `manifest.json`. No additional model calls were made for this evaluation.

My preference for this sample is GPT-6.1 Terra/low for a compact summary with broad coverage, GPT-6 Luna/none when token price matters most, and GPT-6.1 Sol/low when preserving more explanation matters more than brevity. GPT-6.2 Sol/low has particularly direct prose and practical actions, but this one article does not show a clear overall advantage over Terra. GPT-6 Sol/none is concise enough to lose a major section.

## Core-topic coverage

Core means the thesis, main mechanisms, and principal examples needed to explain the article. The classification is an editorial judgment, not a benchmark score. It includes the expansion of arbitration through law and courts, since the article explains how that mechanism arose. Supporting illustrations can be useful without receiving equal space.

E = explained in the summary or actions; B = brief or indirect mention, including a reference-list mention; - = absent. A name in the references is not equivalent to explaining that person's role in the argument.

| Core topic | 5.2 | 6 Luna | 6 Sol | 6.1 Sol | 6.1 Terra | 6.2 Sol |
| --- | --- | --- | --- | --- | --- | --- |
| Unequal power makes nominal choice coercive | E | E | E | E | E | E |
| Revealed preferences and Facebook network effects | E | E | E | E | E | E |
| Interoperability as an alternative to platform captivity | E | B | B | E | E | B |
| Housing and survival pressure | E | E | - | E | E | E |
| Voluntary arbitration versus imposed arbitration | E | E | E | E | E | E |
| Law and Economics / court-driven expansion of arbitration | E | B | B | B | B | B |
| Disney wrongful-death arbitration example | E | E | E | E | E | E |
| Meta, Wynn-Williams, gag clauses, and private censorship | E | E | E | E | E | E |
| Employment coercion: severance and noncompetes | E | E | B | E | B | B |

GPT-5.2 has the broadest historical and political explanation. Its housing list has the previously identified wording defect, so coverage does not imply perfect accuracy.

- **6 Luna:** Retains nearly all major themes with clear explanations. It gives less attention to how arbitration became widespread and to interoperability as a specific remedy. Its action about communicating across services touches the latter indirectly.
- **6 Sol:** Keeps the thesis and Disney/Meta examples, but omits housing entirely. Interoperability appears only in the sources list. Employment restrictions receive little explanation. These are meaningful losses against the instruction to summarize each major section.
- **6.1 Sol:** Closest to 5.2's useful explanatory coverage. It defines interoperability and explains financial pressure on departing workers. It says court decisions expanded arbitration, but does not reproduce 5.2's explanation of the Law and Economics campaign.
- **6.1 Terra:** Retains housing, cross-platform communication, the arbitration distinction, and both major corporate examples in much less space. It compresses the employment-pressure mechanism and legal history.
- **6.2 Sol:** Explains housing and the central arbitration examples clearly. It substitutes a practical email/text workaround for an explanation of interoperability. Noncompetes and severance appear, but receive less causal explanation than in 5.2 or 6.1 Sol.

The marshmallow test is a supporting illustration of the main thesis and appears in all six. Its inclusion is useful, but does not compensate for losing a major mechanism or section.

## Non-core material

None introduces a substantial unrelated topic. Most differences concern how much space is spent on secondary material already in the article. The prompt explicitly requests references and people, so a concise name list should not automatically count as a negative.

| Model | Secondary material and possible cost to the reader |
| --- | --- |
| 5.2 | Most space on systemic-research hostility, Dobbs, marriage equality, press freedoms, divorce/abortion politics, and repeated concept/source lists. These support the author's broader argument, but make the answer longer than needed for a practical overview. |
| 6 Luna | A long people/concepts list, including Bork and DOGE, retains breadth without explaining every name. Little unrelated prose. The no-software-tools sentence adds little value. |
| 6 Sol | Very little peripheral material. Its brevity also removes core content, so low clutter is not an unqualified win. |
| 6.1 Sol | Long annotated references, a no-software-tools statement, an independent-verification disclaimer, and nine action bullets. Generally relevant, but there is more scaffolding than Terra or 6.2 Sol. |
| 6.1 Terra | Limited secondary detail. Reference annotations are short and mostly explain the main examples. |
| 6.2 Sol | Limited secondary detail. Compact references and four practical actions keep attention on the main argument. |

Actions such as consulting a lawyer or changing tracking settings are reasonable generated suggestions in the requested action section. They should not be mistaken for actions explicitly prescribed by Doctorow.

## Adherence to instructions

All six provide the requested sections in the correct order: one executive-summary paragraph, section bullets, references/people, actions, content link, and a title_source string. All title strings use hyphens instead of spaces and avoid invalid Windows filename characters. The prompt sets no word limit and says actions may be immediate or future; it does not require separate time categories.

The STE100 assessment below is qualitative and limited to the user's stated preferences: direct sentences, one action per procedural step, and restrained synonym use. It is not a formal STE100 vocabulary/rules audit, and there is no defensible numeric interpretation of "80%" here.

| Model | Assessment against the supplied prompt |
| --- | --- |
| 5.2 | Strongest section breadth, weakest plain-language style of this group. Terms such as "ex parte" and "privatization of justice" are not explained. Dense lists and the housing-list defect reduce clarity. |
| 6 Luna | Generally direct prose. Explicit immediate/future labels are useful. One action bullet combines "Assess workplace contracts" and "seek qualified legal advice"; it should be split into two steps. |
| 6 Sol | Clear sentences and single-action bullets. The major-section coverage requirement suffers because housing is absent and several mechanisms are only named. |
| 6.1 Sol | Clear definitions, good action separation, and useful immediate/future grouping. It uses more qualifications and reference scaffolding than the shorter outputs. |
| 6.1 Terra | Strong direct style, short action bullets, and clear reference descriptions. It generally meets the requested style while compressing some section detail. |
| 6.2 Sol | Strongest practical action list and among the clearest prose. "Ask a Facebook-only group to share essential updates by email or text" is specific and actionable. Some core mechanisms are compressed. |

## Length

Counts are measured from the actual model response, including its headings, references, actions, links, and title string. Export metadata is excluded. The counting method splits on whitespace, so these are consistent comparison counts rather than linguistic token counts.

| Model / reasoning | Words | Change from 5.2 |
| --- | ---: | ---: |
| 5.2 / none | 861 | Baseline |
| 6 Luna / none | 679 | 21.1% shorter |
| 6 Sol / none | 347 | 59.7% shorter |
| 6.1 Sol / low | 720 | 16.4% shorter |
| 6.1 Terra / low | 456 | 47.0% shorter |
| 6.2 Sol / low | 500 | 41.9% shorter |

Terra offers the most attractive coverage-to-length tradeoff in this sample. Sol 6.0 is shortest, but its omissions matter for this prompt. Sol 6.1 is the more complete explanation, with modest savings in reading length versus 5.2.

## Cost

The saved requests did not request streaming usage totals, and none of the saved SSE responses contains a usage object. Exact billed input, cached input, output, and reasoning-token counts are unavailable. SSE event counts and word counts are not substitutes for billing tokens. I cannot report the actual cost of these six calls from this evidence.

Verified November 30, 2026. Standard short-context API prices in dollars per 1 million tokens:

| Model | Uncached input | Cached input | Output |
| --- | ---: | ---: | ---: |
| [5.2](https://developers.openai.com/api/docs/models/gpt-5.2) | $1.75 | $0.175 | $14.00 |
| [6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) | $0.10 | $0.01 | $0.50 |
| [6 Sol](https://developers.openai.com/api/docs/models/gpt-6-sol) | $2.00 | $0.20 | $10.00 |
| [6.1 Sol](https://developers.openai.com/api/docs/pricing) | $2.00 | $0.10 | $10.00 |
| [6.1 Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) | $1.00 | $0.05 | $5.00 |
| [6.2 Sol](https://developers.openai.com/api/docs/pricing) | $2.00 | $0.10 | $10.00 |

For an equal-work illustration of 6,000 uncached input tokens and 1,000 total billed output tokens, the calculation is:

| Model group | Illustrative cost | Versus 5.2 |
| --- | ---: | ---: |
| 5.2 | $0.0245 | Baseline |
| 6 Luna | $0.0011 | 95.5% lower |
| 6.1 Terra | $0.0110 | 55.1% lower |
| All three tested Sol versions | $0.0220 | 10.2% lower |

These are normalized examples, not estimates of the actual saved summaries. They exclude cache writes, discounts, regional premiums, and account-specific terms. The assumed 1,000 billed output tokens include any reasoning tokens; they do not mean 1,000 visible tokens plus free reasoning. [OpenAI bills reasoning tokens as output](https://developers.openai.com/api/docs/guides/reasoning).

Luna has the clearest price advantage. Terra has much lower input and output rates than 5.2, but its low-reasoning run has an unmeasured reasoning-token component. The Sol variants cost more per uncached input token and less per output token than 5.2; shorter visible answers alone cannot establish their total-cost order. At identical uncached input and billed output counts, Sol costs no more than 5.2 when output is at least 1/16 of input. That threshold does not establish break-even for these unequal-length outputs.

For an exact-cost comparison in a future run, request streaming usage totals and preserve cached-input and reasoning-token details. This evaluation does not modify the extension or rerun the paid requests.

## Decision for this sample

- Start with **6.1 Terra/low** for a shorter, readable summary that preserves the main examples.
- Choose **6 Luna/none** for the strongest price proposition and more retained detail, accepting a longer answer and the need to split its combined action step.
- Choose **6.1 Sol/low** when explanation and coverage matter more than brevity.
- Consider **6.2 Sol/low** for its direct prose and useful actions, but this sample does not demonstrate a cost or coverage win over Terra.
- Use **6 Sol/none** when a very short overview is the goal. It is less well matched to the current instruction to cover each major section.

These are judgments about one article and one output per configuration, not measured general rankings. All six used the same author's-version input and the supplied ASD STE100 prompt. GPT-5.2 used none reasoning; the earlier pre-fix baseline's reasoning remains unknown.
