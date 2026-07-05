from __future__ import annotations

import json

from generate_obsidian_skill_example_registry import build_example_registry
from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "skill-example-registry.json"
LIBRARY_PATH = KB / "60_Examples" / "skill-example-library.md"

REQUIRED_EXAMPLE_IDS = {
    "EX-CIN-001",
    "EX-CIN-BAD-001",
    "EX-SEE-001",
    "EX-SEE-BAD-001",
    "EX-DEOIL-001",
    "EX-DEOIL-BAD-001",
    "EX-DC-001",
    "EX-DC-BAD-001",
}

TARGET_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}


def main() -> int:
    failures: list[str] = []

    if not REGISTRY_PATH.is_file():
        failures.append("missing skill example registry: 50_Operations/skill-example-registry.json")
    if not LIBRARY_PATH.is_file():
        failures.append("missing skill example library: 60_Examples/skill-example-library.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    generated = build_example_registry()
    library_text = LIBRARY_PATH.read_text(encoding="utf-8")

    if registry != generated:
        failures.append("skill example registry is out of date")

    if registry.get("id") != "ai-director-skill-example-registry":
        failures.append("skill example registry id mismatch")

    gate_state = registry.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    if gate_state.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    entries = registry.get("examples")
    if not isinstance(entries, list):
        failures.append("examples must be a list")
        entries = []

    ids = [str(entry.get("id")) for entry in entries if isinstance(entry, dict)]
    if len(ids) != len(set(ids)):
        failures.append("example ids must be unique")

    missing_ids = REQUIRED_EXAMPLE_IDS - set(ids)
    if missing_ids:
        failures.append(f"missing required example ids: {', '.join(sorted(missing_ids))}")

    if registry.get("example_count") != len(entries):
        failures.append("example_count does not match examples length")

    skill_type_coverage: dict[str, set[str]] = {
        skill: set() for skill in TARGET_SKILLS
    }
    seen_types: set[str] = set()

    for entry in entries:
        if not isinstance(entry, dict):
            failures.append("example entry must be an object")
            continue

        example_id = str(entry.get("id"))
        example_type = str(entry.get("type"))
        seen_types.add(example_type)

        if example_type not in {"good_example", "bad_example"}:
            failures.append(f"{example_id}: unsupported example type {example_type!r}")

        if example_id not in library_text:
            failures.append(f"{example_id}: missing from skill example library")

        owner_skills = entry.get("owner_skills")
        if not isinstance(owner_skills, list) or not owner_skills:
            failures.append(f"{example_id}: owner_skills must be a non-empty list")
            owner_skills = []

        for skill in owner_skills:
            if skill not in TARGET_SKILLS:
                failures.append(f"{example_id}: unsupported owner skill {skill!r}")
                continue
            skill_type_coverage[str(skill)].add(example_type)

        for field in [
            "task_signal",
            "input_summary",
            "expected_route",
            "expected_output_contract",
            "evidence_paths",
            "gate_markers",
        ]:
            if field not in entry:
                failures.append(f"{example_id}: missing field {field}")

        expected_output_contract = entry.get("expected_output_contract")
        if not isinstance(expected_output_contract, list) or not expected_output_contract:
            failures.append(f"{example_id}: expected_output_contract must be non-empty")

        evidence_paths = entry.get("evidence_paths")
        if not isinstance(evidence_paths, list) or not evidence_paths:
            failures.append(f"{example_id}: evidence_paths must be non-empty")
            evidence_paths = []

        for path in evidence_paths:
            if not isinstance(path, str):
                failures.append(f"{example_id}: evidence path must be a string")
                continue
            if not (KB / path).is_file():
                failures.append(f"{example_id}: evidence path does not exist: {path}")

        gate_markers = entry.get("gate_markers")
        if not isinstance(gate_markers, list):
            failures.append(f"{example_id}: gate_markers must be a list")
            gate_markers = []

        for marker in ["skill_patch_allowed = False", "runtime_router_enabled = false"]:
            if marker not in gate_markers:
                failures.append(f"{example_id}: missing gate marker {marker}")

    if seen_types != {"good_example", "bad_example"}:
        failures.append(f"example corpus must include good and bad examples: {sorted(seen_types)}")

    for skill, example_types in sorted(skill_type_coverage.items()):
        if example_types != {"good_example", "bad_example"}:
            failures.append(
                f"{skill}: must have one good_example and one bad_example, got {sorted(example_types)}"
            )

    for marker in ["skill_patch_allowed = False", "runtime_router_enabled = false"]:
        if marker not in library_text:
            failures.append(f"skill example library missing gate marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill example registry is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_example_registry.py --write")
        return 1

    print(f"obsidian skill examples ok: {len(entries)} examples")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
