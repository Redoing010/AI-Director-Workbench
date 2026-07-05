from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "skill-optimization-registry.json"

EXPECTED_TARGETS = {
    "cinematic-director",
    "yu-seedance-director",
    "cinematic-deoil",
    "dc-master",
}

EXPECTED_ITEM_IDS = {
    "PQ-001",
    "PQ-002",
    "PQ-003",
    "PQ-004",
    "PQ-005",
}

EXPECTED_SOURCE_NOTES = {
    "20_Source_Registry/performance-acting-core.md",
    "20_Source_Registry/seedance-2.0-import.md",
    "30_Production_Frameworks/motion-previs-gate.md",
    "20_Source_Registry/film-studies-core.md",
    "10_Skills/dc-master.md",
    "40_Patch_Queue/skill-patch-queue.md",
    "40_Patch_Queue/minimal-patch-scope-proposal.md",
}

EXPECTED_BLOCKERS = {
    "REG-001",
    "REG-009",
    "REG-010",
    "REG-011",
    "REG-012",
    "skill_patch_allowed = False",
    "minimal patch scope",
}


def main() -> int:
    if not REGISTRY_PATH.is_file():
        print(f"missing skill optimization registry: {REGISTRY_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_optimization_registry import build_registry

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    generated = build_registry()

    failures: list[str] = []
    if registry != generated:
        failures.append("skill optimization registry is out of date")

    if registry.get("id") != "ai-director-skill-optimization-registry":
        failures.append("registry id mismatch")

    entries = registry.get("entries", [])
    entry_ids = {entry.get("id") for entry in entries}
    targets = {entry.get("target_skill") for entry in entries}

    for item_id in sorted(EXPECTED_ITEM_IDS - entry_ids):
        failures.append(f"missing optimization item: {item_id}")

    for target in sorted(EXPECTED_TARGETS - targets):
        failures.append(f"missing target skill: {target}")

    source_notes: set[str] = set()
    blockers: set[str] = set()
    for entry in entries:
        item_id = entry.get("id", "<unknown>")
        if entry.get("status") != "blocked":
            failures.append(f"{item_id}: status must remain blocked")
        if entry.get("can_apply_now") is not False:
            failures.append(f"{item_id}: can_apply_now must be false")
        if not entry.get("optimization_intent"):
            failures.append(f"{item_id}: missing optimization_intent")
        if not entry.get("proposed_patch"):
            failures.append(f"{item_id}: missing proposed_patch")
        if not entry.get("validation_required"):
            failures.append(f"{item_id}: missing validation_required")
        source_notes.update(str(note) for note in entry.get("source_notes", []))
        blockers.update(str(blocker) for blocker in entry.get("blocked_by", []))

    for note in sorted(EXPECTED_SOURCE_NOTES - source_notes):
        failures.append(f"missing source note: {note}")

    for blocker in sorted(EXPECTED_BLOCKERS - blockers):
        failures.append(f"missing blocker: {blocker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill optimization registry is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_optimization_registry.py --write")
        return 1

    print(f"obsidian skill optimization registry ok: {len(entries)} items")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
