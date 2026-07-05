from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, generate_skill_object_registry


REGISTRY_PATH = KB / "50_Operations" / "skill-object-registry.json"

EXPECTED_IDS = [
    "dc-master-skill-object",
    "cinematic-director-skill-object",
    "cinematic-deoil-skill-object",
    "yu-seedance-director-skill-object",
]


def main() -> int:
    if not REGISTRY_PATH.is_file():
        print(f"missing skill object registry: {REGISTRY_PATH.relative_to(KB)}")
        return 1

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    generated = generate_skill_object_registry()
    if registry != generated:
        print("skill object registry is out of date")
        print("run: python3 scripts/generate_obsidian_skill_object_registry.py --write")
        return 1

    entries = registry.get("entries", [])
    observed_ids = [entry.get("id") for entry in entries]

    failures: list[str] = []
    if registry.get("id") != "ai-director-skill-object-registry":
        failures.append("registry id mismatch")
    if registry.get("entry_count") != len(EXPECTED_IDS):
        failures.append("registry entry_count mismatch")
    if observed_ids != EXPECTED_IDS:
        failures.append(f"registry ids mismatch: {observed_ids}")

    for entry in entries:
        path = str(entry.get("path", ""))
        app_sync = entry.get("app_sync", {})
        if entry.get("type") != "skill_object_v1":
            failures.append(f"{path}: type mismatch")
        if app_sync.get("expose_to_skill_router") is not False:
            failures.append(f"{path}: router exposure must stay false")
        if app_sync.get("requires_gate") is not True:
            failures.append(f"{path}: requires_gate must stay true")
        for field in [
            "applicable_input",
            "analysis_method",
            "output_format",
            "quality_criteria",
            "prompt_template",
        ]:
            if field not in entry:
                failures.append(f"{path}: missing {field}")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print("obsidian skill object registry ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
