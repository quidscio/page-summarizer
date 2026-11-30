# Follow-up chat options

Reviewed November 30, 2026. The design assessment below is preserved as research history.

Implementation follow-up, local version 2.1.5: Copy Chat Context and Export Chat Context to MD now use one shared Markdown formatter. Completed summaries save their original page text, prompt, capture time, and generation settings. A successful copy offers an Open ChatGPT link; it does not open or submit a chat automatically. Legacy summaries without source text require regeneration for context sharing. See the [current usage documentation](../README.md#follow-up-in-chatgpt). The alternatives and verification limits below describe the original assessment.

## Recommendation

Add a Discuss in ChatGPT action that prepares the article text and completed summary together, copies the context, and opens ChatGPT. The user pastes the context and enters a follow-up question. Offer a context Markdown download for longer documents. This is the preferred first implementation because it uses normal ChatGPT input and attachment workflows without depending on its page structure.

## Options

| Option | Workflow | Tradeoff |
| --- | --- | --- |
| Copy context and open ChatGPT | Extension copies title, URL, captured page text, summary, and summary settings; opens ChatGPT; user pastes and submits. | Small implementation; one manual paste; usable in a new or existing chat. |
| Export a context file | Extension downloads a Markdown file containing both source and summary; user attaches it in ChatGPT. | Good for long articles, later reuse, or a Project; requires file attachment. Existing exports contain only the summary and metadata. |
| Use OpenAI's browser extension | In ChatGPT web, select the article tab or mention Chrome, then paste the existing summary and ask follow-up questions. | No change to this summarizer; requires OpenAI's extension and available browser integration. The page is read at chat time, so it may differ from the summarization snapshot. |
| Fill ChatGPT automatically | This extension opens a ChatGPT tab and a content script inserts the prepared context into the composer, leaving submission to the user. | Feasible engineering approach, not a tested feature or documented import API. Needs handling for login, editor changes, long inputs, and failure fallback. More maintenance than clipboard/file transfer. |
| Add chat inside this extension | Preserve source and message history, then send follow-up turns through the API. | Greatest control over model/reasoning and context. Produces an extension conversation rather than a ChatGPT web conversation; API billing applies. |

ChatGPT supports Markdown and text attachments, subject to account and plan limits. Projects support uploaded reference files and pasted text. Sources: [file uploads](https://help.openai.com/en/articles/8555545-uploading-files-and-audio-to-chatgpt), [Projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt).

OpenAI documents Chrome integration from ChatGPT on the web through an installed extension, using an @Chrome mention or selecting a tab from the plus menu. It also documents browser side chat. Availability and settings can vary. Sources: [browser integration](https://help.openai.com/en/articles/20001277-using-the-built-in-browser-in-the-chatgpt-desktop-app), [browser extension and side chat](https://learn.chatgpt.com/docs/chrome-extension).

The API supports conversation state, but the reviewed documentation does not establish a public endpoint for importing this extension's API conversation into ChatGPT web history. Treat a direct API-to-ChatGPT-history bridge as unverified, not as an implementation dependency. Sources: [API conversation state](https://developers.openai.com/api/docs/guides/conversation-state), [separate ChatGPT and API billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform).

## Existing extension and required changes

Inspection of src/pages/popup.js found that getReferenceText extracts document.body.innerText for ordinary pages and PDF text for supported PDF URLs. requestNewSummary passes that content to the API. setSummary caches model, summary, title, and reasoning keyed by URL, but does not cache the source text or prompt. src/summary_export.js exports the summary and metadata, without original page text.

Preserve the exact text submitted for each completed summary, along with URL, title, prompt, model, reasoning, and capture time. That gives a follow-up chat the same evidence the summarizer received. For existing cached summaries without captured text, offer a fresh extraction and identify it as a later capture. It cannot recover the original snapshot if the page has changed.

Use separate, labeled sections for source text, generated summary, and the user's follow-up request. Treat the page and generated summary as reference material, with the source taking precedence when checking the summary. A short handoff instruction can ask ChatGPT to answer follow-up questions without producing another summary unless requested.

File export should follow the existing filename sanitization and model-reasoning suffix conventions. Local retention needs a bounded cache because article snapshots increase storage use. A handoff through the ChatGPT website uses that account's available models and limits; it should not promise to select the same API model or reasoning setting.

## Verification limits

Repository behavior was inspected directly. ChatGPT attachment, project, and browser capabilities were checked against the linked official documentation. Clipboard handoff, automatic composer insertion, and combined context export are proposed designs, not implemented or browser-tested paths. No paid API calls or extension code changes were made for this assessment.
