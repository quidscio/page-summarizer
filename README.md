# Page Summarizer Plus (Local Fork)

Page Summarizer Plus is a Chrome extension that utilizes OpenAI's chat completions
API to summarize text from a web page. Just highlight the text you want to
summarize, click the extension icon, and get a concise summary.

This repository is a local fork of [sysread/page-summarizer](https://github.com/sysread/page-summarizer) with custom behavior. Its `origin` is [quidscio/page-summarizer](https://github.com/quidscio/page-summarizer), configured as `git@github.com:quidscio/page-summarizer.git`. No remote named `upstream` is configured.

Baseline comparison checked November 30, 2026 after fetching both repositories, before committing the local model and build-timestamp update: local `main` and `origin/main` both pointed to `0d7b25d1a896f1ca5089cd833e621629a85e89d1`. Each was 10 commits ahead of and 17 commits behind upstream `main` at `4509d31c79d48d3bc7e8f92f2ff635980cb4e27f`. No upstream changes were merged for this update.

## Summary model evaluation

The [consolidated nine-run comparison](docs/summary-comparison-2026-11-30-expanded/README.md) covers topic coverage, omissions, instruction adherence, text quality, length, timing, estimated cost, and recommendations against GPT-5.2. It includes the four additional reasoning runs and excludes GPT-6 Sol from the current comparison. Historical reports and captured outputs remain preserved.

## Features

- Summarize the content of any web page
- Summarize the contents of selected text
- Fill in text with GPT
- Customize instructions to get the information you want
- Add persistent custom instructions for all summaries
- Keep the popup pinned to the top while summary content streams
- Export completed summaries directly to PDF or Markdown in the default Downloads folder
- Copy or export chat context containing the original page text and summary, with an Open ChatGPT link after copying
- Action icon context menu batch actions:
  - `Summarize All Tabs`
  - `Summarize All Selected Tabs`
- Safety controls for batch open:
  - Internal browser URLs are skipped (`chrome://`, `edge://`, etc.)
  - Warning confirmation appears for more than 15 tabs
- Uses the OpenAI conversations API

![Summarize a web page](./docs/summarize-page.gif)

![Summarize selected text](./docs/summarize-selection.gif)

## Installation

### Prerequisites

You'll need to have Google Chrome or a Chromium-based browser installed. This
_might_ work on Firefox, but I took exactly zero minutes ensuring my API calls
were cross platform. It does work on Opera, though.

- Sign up for an [OpenAI API account](https://platform.openai.com/signup)
- Create an [API key](https://platform.openai.com/api-keys)

### Installation from the Chrome Web Store

Go [here](https://chromewebstore.google.com/detail/page-summarizer/mcebcgkikhcjigekcekkicnppoldnikf).

### Installation from latest release

1. Go to the [Releases](https://github.com/sysread/page-summarizer/releases) page of this repository.
2. Download the latest `chrome-extension.zip` or `firefox-extension.zip` based on your browser.
3. Unzip the downloaded ZIP file.
4. Open Google Chrome and navigate to `chrome://extensions/`.
5. Enable "Developer mode" in the top-right corner.
6. Click "Load unpacked" and select the directory where you unzipped the downloaded ZIP file.
7. The extension icon should now appear in your Chrome toolbar.
8. Right-click the extension icon and choose "Options", then enter your OpenAI API key and preferred model.

### Manual Installation from repo

1. Clone this repository to your local machine:

```bash
   git clone https://github.com/sysread/page-summarizer.git
```
2. Open Google Chrome and navigate to chrome://extensions/.
3. Enable "Developer mode" in the top-right corner.
4. Click "Load unpacked" and select the directory where you cloned the repository.
5. The extension icon should now appear in your Chrome toolbar.
6. Right-click the extension icon and choose "Options", then enter your OpenAI API key and preferred model.

## Usage

### Summarize the entire page

- Click the Page Summarizer extension icon
- Click "Summarize page"
- Optional: toggle `Pin view to top while streaming` to prevent auto-scroll while content grows

### Summarize tabs from the action icon context menu

- Right click the extension action icon
- Choose either top-level command: `Summarize All Tabs` or `Summarize All Selected Tabs`.

Behavior:
- New summary tabs are inserted immediately after each source tab
- Unsupported browser-internal URLs are ignored
- If more than 15 valid tabs are included, a confirmation popup is shown before opening tabs

### Export a summary

The **PDF** and **MD** buttons appear immediately after Copy. They become available once a summary is complete and download directly to Chrome's default Downloads folder without a Save As dialog.

Both formats share the filename `filename_model-reasoning`, with only the extension changing. For example, `Article-title_gpt-6-sol-max.pdf` and `Article-title_gpt-6-sol-max.md`. Version 2.1.3 applies the local filerenamer application's default naming rules: spaces, other non-control whitespace, and commas become hyphens; problematic punctuation and control characters become underscores; repeated hyphens and underscores collapse; trailing dots are removed; Windows device names receive an underscore prefix. The rules include curly quotes, mapped fullwidth punctuation, and superscript-number device names. Letters, accents, and other safe Unicode characters are preserved. Existing files are preserved; Chrome applies its usual duplicate-file suffix when necessary.

The authoritative source is `sanitize_filename(..., camelcase=False)` and `CHAR_MAP` in `C:/q/arc/projects/filerenamer/filerenamer.py`, inspected November 30, 2026. The source file's SHA-256 was `315B9FEF1270612EF8E30822FC42E8C078582D979BB4DFE7882FC437AA133361`. The JavaScript port is maintained in `src/filename.js`; the export-specific length limit and model/reasoning suffix are retained. The local application is read-only for this change and is not needed at extension runtime.

Validation for 2.1.3: all 28 Node regression tests passed. A read-only comparison executed the authoritative Python function with bytecode writes disabled and matched the JavaScript port for 376 filenames, covering Latin-1/control characters, mapped Unicode punctuation, whitespace, reserved device names, and extension chains. PDF and Markdown filenames were also checked for identical bases, no spaces, collapsed separators, and the recorded model/reasoning suffix. Export content and PDF rendering were unchanged by this naming update.

Exports include the source URL, model, reasoning effort, and summary. The recorded generation settings are used even if the popup controls or active tab change afterward. These settings are saved with new cached summaries. Older cache entries without recorded reasoning use `unknown` rather than guessing from the current controls.

Markdown preserves the original summary text. PDF generation runs locally using bundled pdfmake and fonts, with selectable text, headings, emphasis, lists, tables, code blocks, links, and page numbers. Raw HTML is treated as text and images are represented by their alt text; no remote image or font requests are made. Font coverage follows bundled Roboto; CJK and emoji output are not qualified. Dependency versions, licenses, integrity, and sources are recorded in [the vendor notes](assets/vendor/README.md).

Validation for 2.1.2: 25 Node tests cover timestamp minutes, matching filenames, Markdown preservation, PDF structure, download options, top-level menus, batch filtering/confirmation, and existing model support. An isolated Chrome smoke test generated a five-page PDF with the actual bundled library under a self-only script policy. All five pages were rendered and visually reviewed. Text extraction checked formatted content and representative accented Latin/Greek characters. Browser checks also verified button order, completed-summary gating, matching PDF/MD names, cached reasoning, and generation metadata after changing controls. Chrome storage and download APIs were mocked for the browser test; live model calls and an installed extension's native download permission flow were not exercised.

### Summarize selected text

- Select the text you wish to summarize
- Right click and choose "Summarize selection" in the context menu

### Fill in text

- Click on the text area you want to fill in
- Right click and choose "Fill with text using GPT"
- In the dialog box that appears, explain what you want GPT to say
- Optionally check 'Include page contents?' if context may be needed
- Click "Submit"

## Troubleshooting

- Make sure you've entered the correct OpenAI API key.
- Make sure your OpenAI account has sufficient API quota.
- Check the JavaScript console for any errors.
- If `manifest.json` permissions changed, reload the extension in `chrome://extensions`.
- Find the bugs in my code and submit a PR

## Fork Changes

This fork includes the following customizations relative to upstream:

- Branding/UI title updated to `Page Summarizer Plus`
- Default prompt template replaced with a structured summary format including:
  - Executive summary
  - Section key points
  - References/tools/people
  - Immediate/future actions
  - Source link
  - Windows-safe `title_source` string output
- Popup scroll control: `Pin view to top while streaming`
- Top-level action context commands for summarizing all tabs or all selected tabs
- Batch safety guardrails (URL filtering + warning threshold at 15 tabs)
- Added permissions: `tabs` and host permissions `<all_urls>` for reliable multi-tab summarization

## Follow up in ChatGPT

After the PDF and MD buttons, **Copy Chat Context** and **Export Chat Context to MD** produce the same Markdown document. It contains the title, URL, model, reasoning setting, capture time, original page text, completed summary, recorded summary prompt, and follow-up instructions.

Copying shows **Chat context copied. Open ChatGPT**. The link opens a new ChatGPT tab; paste the context and add your question. The extension does not send a message automatically. The export button saves the identical text to the default Downloads folder as `title-chat-context_model-reasoning.md`, using the existing filerenamer rules and avoiding overwrites.

New completed summaries retain the exact page text submitted for summarization, even if the page later changes. Context is restored with the saved summary. Older summaries remain readable and exportable, but their context buttons stay disabled until the page is summarized again. They are not paired with newly fetched text that might differ from the original.

Summary records are stored locally per URL so concurrent summaries of different pages do not overwrite each other's records. No existing results are automatically deleted. If local storage is full or saving fails, the popup reports the failure and allows copying or exporting the current context before closing. The latest completed summary replaces the saved record for that URL.

Validation: 10 new automated tests cover identical clipboard/file content, Unicode and code fences, filename rules, per-page persistence, legacy records, popup restoration, changed or closed source tabs, and storage/clipboard/download failures. They exercise the actual popup handlers with mocked Chrome/DOM APIs. Browser smoke testing and live model calls were not performed for this change.

## Model support and reasoning

The [November 30 summary comparison](docs/summary-comparison-2026-11-30.md) identifies fragments in all six supplied exports and name corruption in several, including GPT-5.2. A deterministic reproduction confirmed that the shared stream reader discarded content when an SSE event spanned reads. Version 2.1.4 fixes partial-event buffering and incremental UTF-8 decoding. All 38 Node tests pass, including 10 stream regression tests. Reload the extension and regenerate summaries before repeating the model comparison; previously saved summaries are unchanged. Live model calls were not rerun for this repair.

Local version 2.1.1 retains GPT-5.2 and existing model choices, and accepts API-discovered Luna, Terra, and Sol IDs for GPT-6.0, GPT-6.1, and GPT-6.2. OpenAI uses `gpt-6-...` for the original generation, without `.0`. The extension labels those choices as GPT-6.0 while sending the original API IDs.

Availability checked November 30, 2026 against the [OpenAI model catalog](https://developers.openai.com/api/docs/models):

| Generation | Luna | Terra | Sol |
| --- | --- | --- | --- |
| 6.0 | `gpt-6-luna` | Not listed | `gpt-6-sol` |
| 6.1 | Not listed | `gpt-6.1-terra` | `gpt-6.1-sol` |
| 6.2 | Not listed | Not listed | `gpt-6.2-sol` |

The four unlisted combinations are not inserted into the model selector. Their family IDs pass the discovery filter if OpenAI returns them in a future model refresh. Until their reasoning capabilities are documented, they use the API default with no explicit reasoning parameter. The extension does not substitute another model for an unavailable combination.

Both the popup and settings page rebuild their reasoning choices for the selected model:

| Models | Reasoning efforts | Default when no valid preference is saved |
| --- | --- | --- |
| [GPT-5.2](https://developers.openai.com/api/docs/models/gpt-5.2) | none, low, medium, high, xhigh | none |
| [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna), [GPT-6 Sol](https://developers.openai.com/api/docs/models/gpt-6-sol), [GPT-6.1 Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) | none, low, medium, high, xhigh, max | none |
| [GPT-6.1 Sol](https://developers.openai.com/api/docs/models/gpt-6.1-sol), [GPT-6.2 Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol) | low, medium, high, xhigh, max | low |
| Existing `oN-mini` choices | low, medium, high | high, preserving previous behavior |

Valid saved preferences are preserved. Unsupported preferences use the defaults above. Popup overrides apply to that request; the profile is changed only by saving in settings. Selected-text summaries and form filling use the saved profile preference. GPT-5.2's dated snapshot uses the same reasoning settings as its alias.

To use the update:

1. Reload this unpacked extension in `chrome://extensions` and reopen any existing extension tabs.
2. Open Options and click **Refresh available models** to discover models available to your API account.
3. Select a model and reasoning effort, then save the profile. For a temporary override, use the popup's controls.

Validation for 2.1.1: 14 Node regression tests passed. Isolated headless Chrome smoke checks passed for the actual popup and settings pages using synthetic Chrome storage and model-list responses. These checks covered all six documented choices (including GPT-5.2), popup message forwarding, profile restoration, discovery filtering, and saving settings. They did not exercise an installed extension's real Chrome APIs or make live OpenAI calls. API account access, summary quality, latency, and actual token cost remain unmeasured.

Run regression tests with Node.js 22 or later:

```powershell
node --experimental-default-type=module --test
```

## OpenAI model cost comparison

Checked November 30, 2026 against OpenAI's model documentation. For a GPT-6 or later replacement for `gpt-5.2`, evaluate `gpt-6.1-terra` first for routine summaries and writing, and `gpt-6-luna` for the lowest token prices. These are candidates for evaluation; summary quality and actual request costs have not been measured in this extension.

Standard API prices in dollars per 1 million text tokens:

| Model | Input | Cached input | Output | Cost condition versus GPT-5.2 |
| --- | ---: | ---: | ---: | --- |
| [GPT-5.2](https://developers.openai.com/api/docs/models/gpt-5.2) | $1.75 | $0.175 | $14.00 | Current baseline |
| [GPT-6.1 Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) | $1.00 | $0.05 | $5.00 | Lower prices for all three token categories |
| [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) | $0.10 | $0.01 | $0.50 | Lower prices for all three token categories |
| [GPT-6.2 Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol) | $2.00 | $0.10 | $10.00 | Higher uncached input price; lower output and cached input prices |

For identical uncached input and billed output counts, GPT-6.2 Sol costs no more than GPT-5.2 when billed output is at least 6.25% of input (1 output token per 16 input tokens). This follows from `2I + 10O <= 1.75I + 14O`, or `O >= I / 16`, with token counts in millions. Cached requests require a separate calculation.

Illustrative costs for 10,000 uncached input tokens and 1,000 total billed output tokens are $0.0315 for GPT-5.2, $0.0150 for Terra, $0.0015 for Luna, and $0.0300 for GPT-6.2 Sol. These are calculations, not measured summary costs. At 20,000 input and 1,000 billed output tokens, GPT-5.2 costs $0.0490 and Sol costs $0.0500.

[GPT-6 Sol](https://developers.openai.com/api/docs/models/gpt-6-sol) and [GPT-6.1 Sol](https://developers.openai.com/api/docs/models/gpt-6.1-sol) also cost $2.00 input and $10.00 output per million tokens. They have the same uncached break-even condition. GPT-6 Sol cached input costs $0.20, while GPT-6.1 Sol costs $0.10. The original GPT-6 generation remains an evaluation option: the API IDs are `gpt-6-sol`, `gpt-6-luna`, and `gpt-6-astra`, without `.0`. Their model pages list Chat Completions, Responses, and streaming support, and the [deprecations page](https://developers.openai.com/api/docs/deprecations) lists no retirement for these three as of November 30, 2026. Actual account access has not been checked. The user's experience in other applications favors GPT-6.0 for some tasks; this has not been benchmarked in this extension. Include GPT-6 Sol in comparisons rather than assuming newer versions produce better summaries. GPT-6 Sol supports `none` reasoning, unlike GPT-6.1 Sol and GPT-6.2 Sol, so it also offers a different cost-control option. The Astra models exceed the baseline input and output rates: [current pricing](https://developers.openai.com/api/docs/pricing) lists GPT-6.2 Astra at $8.00/$40.00 and GPT-6 Astra at $10.00/$50.00.

Cost assumptions and integration limits:

- These rates use Standard processing and at most 272,000 input tokens. The listed GPT-6 candidates apply higher rates above that input threshold. Discounts for Batch, Flex, and background completion windows are excluded because the extension currently streams interactive Chat Completions requests. Cache-write charges, regional premiums, and account-specific terms are excluded.
- [Reasoning tokens are billed as output](https://developers.openai.com/api/docs/guides/reasoning). Lower token prices do not guarantee a cheaper completed summary if a replacement generates more tokens. GPT-5.2 defaults to `none`; Terra and Luna default to `medium`. For routine summaries, evaluate Terra and Luna with explicit `none`, then `low` if needed. GPT-6.2 Sol rejects `none`; evaluate it with `low` initially.
- Before local version 2.1.1, `src/gpt.js` filtered out GPT-6 IDs and recognized only `oN-mini` reasoning controls. Version 2.1.1 centralizes model capabilities in `src/models.js`, exposes API-discovered requested families, and sends validated reasoning settings through the popup and background request path.
- The recommended model pages confirm support for Chat Completions and streaming. Endpoint support is documented compatibility, not a successful live test of this extension. No model calls, account-availability checks, quality benchmarks, or latency measurements were performed for this comparison.

## Development 

The extension name shown at the top of Chrome's extension context menu includes a fixed build timestamp, for example `Page Summarizer Plus (Local) 261130-1459`. The format is `yymmdd-hhmm`, using 24-hour hours and minutes in `America/New_York`. The same stamp appears in `version_name`. It records when the build was stamped, rather than when the popup was opened. Version 2.1.2 corrects the hours-and-seconds format used in 2.1.1.

For local unpacked builds, stamp the manifest after changing the code, then reload the extension:

```powershell
node scripts/stamp-build.mjs
```

Both GitHub build workflows run this command before creating their ZIP. Running it again replaces the previous stamp.

* Windows is ok
* Make changes locally
* In chrome:extension, update extensions 
* Reload and retry 

## Contributing

Pull requests are welcome! For major changes, please open an issue first to
discuss what you would like to change.
