from __future__ import annotations

import hashlib
import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


SNAPSHOT_PATH = KB / "50_Operations" / "skill-sync-snapshot.json"
SNAPSHOT_RELATIVE_PATH = "50_Operations/skill-sync-snapshot.json"


def file_digest(path: str) -> dict[str, object]:
    data = (KB / path).read_bytes()
    return {
        "path": path,
        "size_bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    }


def main() -> int:
    if not SNAPSHOT_PATH.is_file():
        print(f"missing skill sync snapshot: {SNAPSHOT_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_sync_snapshot import build_snapshot

    snapshot = json.loads(SNAPSHOT_PATH.read_text(encoding="utf-8"))
    generated = build_snapshot()
    failures: list[str] = []

    if snapshot != generated:
        failures.append("skill sync snapshot is out of date")

    if snapshot.get("id") != "ai-director-skill-sync-snapshot":
        failures.append("snapshot id mismatch")

    if snapshot.get("hash_algorithm") != "sha256":
        failures.append("hash_algorithm must be sha256")

    expected_paths = set(REQUIRED_FILES) - {SNAPSHOT_RELATIVE_PATH}
    entries = snapshot.get("entries", [])
    if not isinstance(entries, list):
        failures.append("entries must be a list")
        entries = []

    entry_paths = {
        str(entry.get("path"))
        for entry in entries
        if isinstance(entry, dict)
    }
    for path in sorted(expected_paths - entry_paths):
        failures.append(f"snapshot missing required file: {path}")
    for path in sorted(entry_paths - expected_paths):
        failures.append(f"snapshot contains unexpected file: {path}")

    if snapshot.get("entry_count") != len(expected_paths):
        failures.append("entry_count mismatch")

    for entry in entries:
        if not isinstance(entry, dict):
            failures.append("snapshot entry must be an object")
            continue
        path = str(entry.get("path"))
        if path not in expected_paths:
            continue
        expected = file_digest(path)
        if entry.get("size_bytes") != expected["size_bytes"]:
            failures.append(f"{path}: size_bytes mismatch")
        if entry.get("sha256") != expected["sha256"]:
            failures.append(f"{path}: sha256 mismatch")

    if failures:
        for failure in failures:
            print(failure)
        if "skill sync snapshot is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_sync_snapshot.py --write")
        return 1

    print(f"obsidian skill sync snapshot ok: {len(entries)} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
