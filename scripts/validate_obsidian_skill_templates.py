from __future__ import annotations

import json

from generate_obsidian_skill_template_registry import build_template_registry
from obsidian_skill_knowledge_base_config import KB, generate_skill_object_registry


REGISTRY_PATH = KB / "50_Operations" / "skill-template-registry.json"
LIBRARY_PATH = KB / "60_Examples" / "skill-template-library.md"
SKILL_OBJECT_REGISTRY_PATH = KB / "50_Operations" / "skill-object-registry.json"

REQUIRED_TEMPLATE_IDS = {
    "TPL-CIN-SHOT-CONTRACT",
    "TPL-SEE-CURRENT-CLIP",
    "TPL-DEOIL-RETAKE-QC",
    "TPL-DC-STORYBOARD-WORKSHOP",
}

EXPECTED_TEMPLATE_BY_SKILL_OBJECT = {
    "dc-master-skill-object": "60_Examples/skill-template-library#TPL-DC-STORYBOARD-WORKSHOP",
    "cinematic-director-skill-object": "60_Examples/skill-template-library#TPL-CIN-SHOT-CONTRACT",
    "cinematic-deoil-skill-object": "60_Examples/skill-template-library#TPL-DEOIL-RETAKE-QC",
    "yu-seedance-director-skill-object": "60_Examples/skill-template-library#TPL-SEE-CURRENT-CLIP",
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
        failures.append("missing skill template registry: 50_Operations/skill-template-registry.json")
    if not LIBRARY_PATH.is_file():
        failures.append("missing skill template library: 60_Examples/skill-template-library.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    generated = build_template_registry()
    library_text = LIBRARY_PATH.read_text(encoding="utf-8")

    if registry != generated:
        failures.append("skill template registry is out of date")

    if registry.get("id") != "ai-director-skill-template-registry":
        failures.append("skill template registry id mismatch")

    gate_state = registry.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    if gate_state.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    entries = registry.get("templates")
    if not isinstance(entries, list):
        failures.append("templates must be a list")
        entries = []

    ids = [str(entry.get("id")) for entry in entries if isinstance(entry, dict)]
    if len(ids) != len(set(ids)):
        failures.append("template ids must be unique")

    missing_ids = REQUIRED_TEMPLATE_IDS - set(ids)
    if missing_ids:
        failures.append(f"missing required template ids: {', '.join(sorted(missing_ids))}")

    if registry.get("template_count") != len(entries):
        failures.append("template_count does not match templates length")

    owner_coverage: set[str] = set()
    template_paths: set[str] = set()

    for entry in entries:
        if not isinstance(entry, dict):
            failures.append("template entry must be an object")
            continue

        template_id = str(entry.get("id"))
        template_type = str(entry.get("type"))
        owner_skill = str(entry.get("owner_skill"))
        template_path = str(entry.get("template_path"))

        if template_type != "output_template":
            failures.append(f"{template_id}: type must be output_template")

        if owner_skill not in TARGET_SKILLS:
            failures.append(f"{template_id}: unsupported owner skill {owner_skill!r}")
        else:
            owner_coverage.add(owner_skill)

        template_paths.add(template_path)

        if not template_path.startswith("60_Examples/skill-template-library#"):
            failures.append(f"{template_id}: template_path must point into skill-template-library")

        if template_id not in library_text:
            failures.append(f"{template_id}: missing from skill template library")

        for field in [
            "applicable_inputs",
            "required_sections",
            "required_fields",
            "evidence_paths",
            "gate_markers",
        ]:
            value = entry.get(field)
            if not isinstance(value, list) or not value:
                failures.append(f"{template_id}: {field} must be a non-empty list")

        for path in entry.get("evidence_paths", []):
            if not isinstance(path, str):
                failures.append(f"{template_id}: evidence path must be a string")
                continue
            if not (KB / path).is_file():
                failures.append(f"{template_id}: evidence path does not exist: {path}")

        gate_markers = entry.get("gate_markers", [])
        for marker in ["skill_patch_allowed = False", "runtime_router_enabled = false"]:
            if marker not in gate_markers:
                failures.append(f"{template_id}: missing gate marker {marker}")

    if owner_coverage != TARGET_SKILLS:
        failures.append(f"template owner coverage mismatch: {sorted(owner_coverage)}")

    for marker in ["skill_patch_allowed = False", "runtime_router_enabled = false"]:
        if marker not in library_text:
            failures.append(f"skill template library missing gate marker: {marker}")

    if SKILL_OBJECT_REGISTRY_PATH.is_file():
        object_registry = json.loads(SKILL_OBJECT_REGISTRY_PATH.read_text(encoding="utf-8"))
    else:
        object_registry = generate_skill_object_registry()

    for entry in object_registry.get("entries", []):
        if not isinstance(entry, dict):
            continue
        object_id = str(entry.get("id"))
        expected_template = EXPECTED_TEMPLATE_BY_SKILL_OBJECT.get(object_id)
        if expected_template is None:
            continue
        observed_template = entry.get("prompt_template")
        if observed_template != expected_template:
            failures.append(
                f"{object_id}: prompt_template must be {expected_template}, got {observed_template}"
            )
        if expected_template not in template_paths:
            failures.append(f"{object_id}: prompt_template target missing from registry")

    if failures:
        for failure in failures:
            print(failure)
        if "skill template registry is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_template_registry.py --write")
        return 1

    print(f"obsidian skill templates ok: {len(entries)} templates")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
