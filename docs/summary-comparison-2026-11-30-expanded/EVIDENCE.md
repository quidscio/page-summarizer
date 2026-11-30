# Post-fix experiment evidence

Start with the [consolidated analysis](README.md). This folder contains the available post-fix inputs, outputs, supporting reports, cost references, and reproduction materials. It can be copied elsewhere without depending on sibling experiment folders or Downloads to recompute the comparison.

## Collection index

| Location | Contents and applicability |
| --- | --- |
| [README.md](README.md) | Current nine-configuration analysis and recommendations. |
| [metrics.json](metrics.json) | Word/character measurements, estimated token counts, cost scenarios, and available timings. File paths are relative to this folder. |
| [inputs](inputs) | The four additional user-supplied Markdown exports and their companion PDF exports. Markdown supplied the scored text; PDFs are preserved companion artifacts. |
| [Controlled rerun](archive/docs/summary-rerun-2026-11-30-ste100) | All six post-fix STE100 outputs, raw SSE streams, request manifest, exact prompt, source text, and source HTML/extraction. GPT-6 Sol is retained as part of the complete historical batch but excluded from current rankings. |
| [Earlier coverage/cost report](archive/docs/summary-rerun-2026-11-30-ste100/Evaluation-Topics-Instructions-Length-Cost-2026-11-30.md) | Earlier six-run interpretation, preserved unchanged. The current analysis refines its rubric and cost scenarios. |
| [Reader rerun report](archive/docs/summary-rerun-2026-11-30-ste100/Comparison-Stop-hitting-yourself-STE100-261130-1339.md) | Post-fix names/fragments comparison and stream-integrity results. |
| [Preliminary run](archive/docs/summary-rerun-2026-11-30/README.md) | Post-fix GPT-5.2 run made before the STE100 prompt clarification. Source, output, raw stream, and manifest retained; excluded from the current comparison because its prompt differs. |
| [Delivered report snapshot](archive/delivered-reports/Comparison-Stop-hitting-yourself-All-Factors-2026-11-30.md) | Downloads report copied exactly as found. Its original absolute links are historical delivery evidence; use the current README and this index for portable local links. |
| [Official references](archive/references) | Captured OpenAI pricing/model/reasoning documentation supporting the cost assumptions. Retrieval URLs, timestamps, content types, and hashes are in the archive manifest. These are documentation snapshots, not measured billing records. |
| [Implementation snapshot](implementation/rerun-harness-7c42077.zip) | Relevant tracked source, tests, scripts, Markdown parser asset, extension manifest, and license from commit 7c42077. Its reader matches repair commit 704339b byte-for-byte. ZIP packaging prevents duplicate automatic test discovery in the main repository. |
| [Reader repair patch](implementation/stream-reader-fix.patch) | The reader fix and regression tests from 780d363 to 704339b. This records the repair supporting the post-fix experiment; it is not a pre-fix input dataset. |
| [Import provenance](imports.json) | Original locations and hashes of the four additional Markdown exports. Original paths are provenance only. |
| [Archive manifest](archive-manifest.json) | Origins, roles, sizes, and SHA256 hashes for preserved artifacts. |

## Scope and authority

Only inputs generated after the stream-reader fix belong in this collection. The six pre-fix exports and pre-fix implementation snapshot are intentionally excluded, as requested. The old corruption report remains in its original repository location, outside this collection. There is no outstanding request to locate the old exports.

The original repository and Downloads files were retained. Historical captures were copied without editing their contents. The Downloads report was preserved as found so any user changes remain available. Current conclusions are maintained in README.md; historical reports are not competing current recommendations.

The four new exports have no saved raw streams, exact submitted input/prompt, token usage, or timings. Consolidation cannot supply evidence that was never recorded. All cost figures remain estimates under the documented assumptions. Article HTML is preserved from the earlier source download; the folder does not mirror every outbound article reference.

## Local verification and reproduction

From this folder, run:

```text
python verify.py
python measure.py
```

`verify.py` checks preserved file hashes, safe local paths, current evidence links, and agreement between metrics.json and independently recomputed measurements. It makes no network calls and does not require the original Downloads files. `measure.py` regenerates metrics.json using only files in this folder.

To reproduce the reader regression checks, extract the implementation ZIP into a separate directory, then run from that directory:

```text
node --experimental-default-type=module --test tests/streaming.test.mjs
```

The archived live-rerun script is preserved for provenance. Executing it makes paid API requests and requires an API key supplied through the environment. No key is included. No live model requests were made during consolidation.

Consolidation validation on November 30, 2026: artifact hashes and local links passed; all nine metric rows reproduced unchanged except for localized file paths; the measurements also reproduced from a separate temporary copy with no sibling evidence folders. All 10 reader regression tests passed from the extracted implementation snapshot. Companion PDFs were copied and hashed, not visually re-reviewed.
