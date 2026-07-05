from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB
from generate_obsidian_external_source_inventory import build_inventory


INVENTORY_PATH = KB / "50_Operations" / "external-source-inventory.json"

EXPECTED_SOURCES = {
    "Emily2040/seedance-2.0": {
        "commit": "e5d1a4972eba7d82ccf482970d6ef14083f77a17",
        "tracked_file_count": 194,
        "required_paths": [
            "SKILL.md",
            "references/api-status.md",
            "references/continuation-handoff.md",
            "references/reference-transfer-contract.md",
            "examples/sequence-airport-arrival/project-state.json",
        ],
    },
    "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases": {
        "commit": "11afd4e945fef3a0b368d9c5b5d3756f8f7217c7",
        "tracked_file_count": 70,
        "required_paths": [
            "README.md",
            "blender-seedance-usecase-curated.json",
            "data/primary-use-case-posts-compact.json",
            "docs/usecase-originality-audit.md",
            "media/case1.mp4",
        ],
    },
}


def main() -> int:
    if not INVENTORY_PATH.is_file():
        print(f"missing external source inventory: {INVENTORY_PATH.relative_to(KB)}")
        return 1

    inventory = json.loads(INVENTORY_PATH.read_text(encoding="utf-8"))
    generated = build_inventory()
    if inventory != generated:
        print("external source inventory is out of date")
        print("run: python3 scripts/generate_obsidian_external_source_inventory.py --write")
        return 1

    sources = {source.get("id"): source for source in inventory.get("sources", [])}

    failures: list[str] = []
    if inventory.get("id") != "ai-director-external-source-inventory":
        failures.append("inventory id mismatch")
    if inventory.get("source_count") != len(EXPECTED_SOURCES):
        failures.append("inventory source_count mismatch")

    for source_id, expected in EXPECTED_SOURCES.items():
        source = sources.get(source_id)
        if source is None:
            failures.append(f"missing source: {source_id}")
            continue
        if source.get("commit") != expected["commit"]:
            failures.append(f"{source_id}: commit mismatch")
        if source.get("tracked_file_count") != expected["tracked_file_count"]:
            failures.append(f"{source_id}: tracked_file_count mismatch")
        selected_paths = {item.get("path") for item in source.get("selected_paths", [])}
        for path in expected["required_paths"]:
            if path not in selected_paths:
                failures.append(f"{source_id}: missing selected path {path}")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print("obsidian external source inventory ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
