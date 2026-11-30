"""Verify the self-contained post-fix evidence collection without network access."""
import hashlib
import json
import re
from pathlib import Path

from measure import measure

ROOT = Path(__file__).resolve().parent


def local_path(relative):
    path = (ROOT / relative).resolve()
    assert path.is_relative_to(ROOT), f"Path escapes collection: {relative}"
    assert path.exists(), f"Missing evidence: {relative}"
    return path


manifest = json.loads((ROOT / "archive-manifest.json").read_text(encoding="ascii"))
for record in manifest["records"]:
    data = local_path(record["path"]).read_bytes()
    assert len(data) == record["bytes"], record["path"]
    assert hashlib.sha256(data).hexdigest() == record["sha256"], record["path"]

for record in json.loads((ROOT / "imports.json").read_text(encoding="ascii")):
    data = local_path(record["copy"]).read_bytes()
    assert hashlib.sha256(data).hexdigest() == record["sha256"], record["copy"]

for name in ("README.md", "EVIDENCE.md"):
    text = (ROOT / name).read_text(encoding="ascii")
    for target in re.findall(r"\]\(([^)]+)\)", text):
        if not target.startswith("https://"):
            local_path(target)

saved = json.loads((ROOT / "metrics.json").read_text(encoding="ascii"))
assert saved == measure(), "Saved measurements differ from local reproduction"
for run in saved["runs"]:
    local_path(run["file"])
assert len(saved["runs"]) == 9
assert all(run["model"] != "gpt-6-sol" for run in saved["runs"])
print(f"PASS: {len(manifest['records'])} preserved artifacts, import hashes, local links, and nine reproduced metric rows.")
