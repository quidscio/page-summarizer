"""Recompute comparison measurements locally; no API calls or dependencies."""
import hashlib
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PRIOR = ROOT / "archive" / "docs" / "summary-rerun-2026-11-30-ste100"
CONFIGS = [
    ("gpt-5.2", "none", False, 1.75, 14),
    ("gpt-6-luna", "none", False, 0.10, 0.50),
    ("gpt-6-luna", "medium", True, 0.10, 0.50),
    ("gpt-6.1-sol", "low", False, 2, 10),
    ("gpt-6.1-terra", "low", False, 1, 5),
    ("gpt-6.1-terra", "medium", True, 1, 5),
    ("gpt-6.1-terra", "high", True, 1, 5),
    ("gpt-6.2-sol", "low", False, 2, 10),
    ("gpt-6.2-sol", "medium", True, 2, 10),
]


def measure():
    manifest = json.loads((PRIOR / "manifest.json").read_text(encoding="utf-8"))
    old_runs = {(r["model"], r["reasoning"]): r for r in manifest["runs"]}
    rows = []
    for model, effort, new, input_rate, output_rate in CONFIGS:
        old = old_runs.get((model, effort))
        path = (ROOT / "inputs" / f"{model}-{effort}.md" if new
                else PRIOR / old["filename"])
        raw = path.read_bytes()
        text = raw.decode("utf-8").replace("\r\n", "\n")
        assert f"Model: {model}\n" in text
        assert f"Reasoning: {effort}\n" in text
        body = text.split("\n---\n", 1)[1].strip()
        words = len(body.split())
        if not new:
            assert hashlib.sha256(raw).hexdigest() == old["markdownSha256"]
            assert words == old["summaryWords"]
        visible = math.ceil(len(body) / 4)
        base = (6000 * input_rate + visible * output_rate) / 1_000_000
        rows.append({
            "model": model, "reasoning": effort, "new_user_export": new,
            "file": path.relative_to(ROOT).as_posix(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "words": words, "characters": len(body),
            "shorter_than_baseline_percent": round((861 - words) / 861 * 100, 1),
            "estimated_visible_tokens_characters_div_4": visible,
            "assumed_uncached_input_tokens": 6000,
            "input_dollars_per_million": input_rate,
            "output_dollars_per_million": output_rate,
            "estimated_cost_zero_reasoning": round(base, 8),
            "estimated_cost_1000_reasoning": None if effort == "none" else round(base + output_rate / 1000, 8),
            "estimated_cost_5000_reasoning": None if effort == "none" else round(base + output_rate / 200, 8),
            "elapsed_seconds": None if new else old["elapsedSeconds"],
        })
    return {
        "date": "2026-11-30",
        "word_method": "Whitespace split of response after first export separator; export metadata excluded.",
        "cost_method": "Scenario estimate: 6000 uncached input tokens; ceil(response Unicode characters / 4) visible output tokens; separate hidden reasoning scenarios. Not measured token counts or bills.",
        "runs": rows,
    }


if __name__ == "__main__":
    result = measure()
    (ROOT / "metrics.json").write_text(json.dumps(result, indent=2) + "\n", encoding="ascii")
    for r in result["runs"]:
        print(f"{r['model']}/{r['reasoning']}: {r['words']} words, {r['characters']} chars, "
              f"{r['shorter_than_baseline_percent']}% shorter, approx tokens {r['estimated_visible_tokens_characters_div_4']}, "
              f"cost R=0 {r['estimated_cost_zero_reasoning']:.5f}, "
              f"R=1000 {r['estimated_cost_1000_reasoning']}, R=5000 {r['estimated_cost_5000_reasoning']}, "
              f"seconds {r['elapsed_seconds']}")
