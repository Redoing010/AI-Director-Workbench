from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB, generate_search_index


SEARCH_INDEX_PATH = KB / "50_Operations" / "skill-search-index.json"


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing_index(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill search index."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if the checked-in search index differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite the search index with generated content.",
    )
    args = parser.parse_args()

    generated = generate_search_index()

    if args.write:
        SEARCH_INDEX_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {SEARCH_INDEX_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing_index(SEARCH_INDEX_PATH)
        if existing != generated:
            print("skill search index is out of date")
            print("run: python3 scripts/generate_obsidian_skill_search_index.py --write")
            return 1
        print(f"skill search index ok: {generated['entry_count']} entries")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
