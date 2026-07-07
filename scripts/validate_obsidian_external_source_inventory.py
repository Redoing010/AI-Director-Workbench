from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB
from generate_obsidian_external_source_inventory import build_inventory


INVENTORY_PATH = KB / "50_Operations" / "external-source-inventory.json"
MANIFEST_PATH = KB / "50_Operations" / "external-source-manifest.md"

EXPECTED_SOURCES = {
    "Emily2040/seedance-2.0": {
        "upstream": "https://github.com/Emily2040/seedance-2.0.git",
        "commit": "e5d1a4972eba7d82ccf482970d6ef14083f77a17",
        "tracked_file_count": 194,
        "required_paths": [
            "README.md",
            "SKILL.md",
            "references/api-status.md",
            "references/continuation-handoff.md",
            "references/reference-transfer-contract.md",
            "examples/sequence-airport-arrival/project-state.json",
        ],
        "required_marker_paths": {
            "README.md": [
                "source-dated platform facts",
                "Native Language Start",
                "accepted generated footage",
                "Current Status Rule",
            ],
            "SKILL.md": [
                "Sequence Gate",
                "Do not write a continuation prompt",
            ],
            "references/continuation-handoff.md": [
                "accepted footage",
                "reserved future beats",
            ],
            "references/reference-transfer-contract.md": [
                "what transfers",
                "must not transfer",
            ],
        },
    },
    "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases": {
        "upstream": "https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases.git",
        "commit": "11afd4e945fef3a0b368d9c5b5d3756f8f7217c7",
        "tracked_file_count": 70,
        "required_paths": [
            "README.md",
            "blender-seedance-usecase-curated.json",
            "data/primary-use-case-posts-compact.json",
            "docs/usecase-originality-audit.md",
            "media/case1.mp4",
        ],
        "required_marker_paths": {
            "README.md": [
                "25 selected Blender + Seedance cases",
                "Blender MCP",
                "reference video",
            ],
            "blender-seedance-usecase-curated.json": [
                "camera control",
                "Agentic Blender MCP",
                "reference video",
            ],
            "docs/usecase-originality-audit.md": [
                "Keep",
                "Blender MCP",
            ],
        },
    },
}

REQUIRED_MANIFEST_MARKERS = [
    "Cache Integrity Signals",
    "origin matches upstream",
    "worktree clean",
    "selected paths present",
    "marker checks pass",
]


def main() -> int:
    if not INVENTORY_PATH.is_file():
        print(f"missing external source inventory: {INVENTORY_PATH.relative_to(KB)}")
        return 1
    if not MANIFEST_PATH.is_file():
        print(f"missing external source manifest: {MANIFEST_PATH.relative_to(KB)}")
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
        if source.get("upstream") != expected["upstream"]:
            failures.append(f"{source_id}: upstream mismatch")
        if source.get("commit") != expected["commit"]:
            failures.append(f"{source_id}: commit mismatch")
        if source.get("tracked_file_count") != expected["tracked_file_count"]:
            failures.append(f"{source_id}: tracked_file_count mismatch")
        selected_paths = {item.get("path") for item in source.get("selected_paths", [])}
        for path in expected["required_paths"]:
            if path not in selected_paths:
                failures.append(f"{source_id}: missing selected path {path}")

        cache_integrity = source.get("cache_integrity")
        if not isinstance(cache_integrity, dict):
            failures.append(f"{source_id}: cache_integrity must be an object")
            cache_integrity = {}
        if cache_integrity.get("origin_url") != expected["upstream"]:
            failures.append(f"{source_id}: origin_url mismatch")
        if cache_integrity.get("origin_matches_upstream") is not True:
            failures.append(f"{source_id}: origin_matches_upstream must be true")
        if cache_integrity.get("worktree_clean") is not True:
            failures.append(f"{source_id}: worktree_clean must be true")
        if cache_integrity.get("selected_paths_all_present") is not True:
            failures.append(f"{source_id}: selected_paths_all_present must be true")
        if cache_integrity.get("selected_path_count") != len(expected["required_paths"]):
            failures.append(f"{source_id}: selected_path_count mismatch")
        if not isinstance(cache_integrity.get("selected_path_total_size_bytes"), int):
            failures.append(f"{source_id}: selected_path_total_size_bytes must be an int")

        marker_checks = {
            item.get("path"): item
            for item in source.get("marker_checks", [])
            if isinstance(item, dict)
        }
        for path, required_markers in expected["required_marker_paths"].items():
            marker_check = marker_checks.get(path)
            if marker_check is None:
                failures.append(f"{source_id}: missing marker check for {path}")
                continue
            if marker_check.get("all_required_markers_present") is not True:
                failures.append(f"{source_id}: marker check failed for {path}")
            observed_markers = set(marker_check.get("required_markers", []))
            for marker in required_markers:
                if marker not in observed_markers:
                    failures.append(f"{source_id}: marker {marker} missing from marker check {path}")

    manifest_text = MANIFEST_PATH.read_text(encoding="utf-8")
    for marker in REQUIRED_MANIFEST_MARKERS:
        if marker not in manifest_text:
            failures.append(f"external source manifest missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print("obsidian external source inventory ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
