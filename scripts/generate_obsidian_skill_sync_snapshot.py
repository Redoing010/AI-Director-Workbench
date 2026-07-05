from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


SNAPSHOT_PATH = KB / "50_Operations" / "skill-sync-snapshot.json"
SNAPSHOT_RELATIVE_PATH = "50_Operations/skill-sync-snapshot.json"


def file_entry(path: str) -> dict[str, object]:
    data = (KB / path).read_bytes()
    return {
        "path": path,
        "size_bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    }


def build_snapshot() -> dict[str, object]:
    paths = [path for path in REQUIRED_FILES if path != SNAPSHOT_RELATIVE_PATH]
    entries = [file_entry(path) for path in paths]
    return {
        "id": "ai-director-skill-sync-snapshot",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "hash_algorithm": "sha256",
        "snapshot_scope": "All required vault files except this snapshot file, to avoid self-referential hash drift.",
        "entry_count": len(entries),
        "entries": entries,
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill KB sync snapshot."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if checked-in sync snapshot differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite sync snapshot with generated content.",
    )
    args = parser.parse_args()

    generated = build_snapshot()

    if args.write:
        SNAPSHOT_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {SNAPSHOT_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(SNAPSHOT_PATH)
        if existing != generated:
            print("skill sync snapshot is out of date")
            print("run: python3 scripts/generate_obsidian_skill_sync_snapshot.py --write")
            return 1
        print(f"skill sync snapshot ok: {generated['entry_count']} files")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
