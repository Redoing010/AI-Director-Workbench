from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


TRACEABILITY_PATH = KB / "50_Operations" / "source-to-skill-traceability.json"
BIBLIOGRAPHY_PATH = KB / "50_Operations" / "source-bibliography.json"

EXPECTED_TARGET_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}

EXPECTED_FRAMEWORKS = {
    "30_Production_Frameworks/ai-video-os-protocol-map.md",
    "30_Production_Frameworks/script-to-shot-breakdown-map.md",
    "30_Production_Frameworks/motion-previs-gate.md",
    "30_Production_Frameworks/acting-performance-to-prompt-map.md",
    "30_Production_Frameworks/cinematography-to-prompt-map.md",
    "30_Production_Frameworks/editing-sound-continuity-map.md",
    "30_Production_Frameworks/production-design-to-prompt-map.md",
    "30_Production_Frameworks/continuity-tracking-map.md",
    "30_Production_Frameworks/blocking-performance-camera-map.md",
    "30_Production_Frameworks/color-pipeline-delivery-map.md",
    "30_Production_Frameworks/rights-clearance-reference-map.md",
    "30_Production_Frameworks/film-craft-qc-checklist.md",
    "30_Production_Frameworks/reference-role-boundary-matrix.md",
    "30_Production_Frameworks/shot-contract-field-dictionary.md",
    "30_Production_Frameworks/retake-qc-taxonomy.md",
    "30_Production_Frameworks/skill-routing-playbook.md",
}

EXPECTED_PATCH_ITEMS = {"PQ-001", "PQ-002", "PQ-003", "PQ-004", "PQ-005"}

EXPECTED_BOUNDARY_TERMS = {
    "Do Not Infer",
    "source-dated",
    "skill_patch_allowed = False",
}


def main() -> int:
    if not TRACEABILITY_PATH.is_file():
        print(f"missing source-to-skill traceability: {TRACEABILITY_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_source_to_skill_traceability import build_traceability

    traceability = json.loads(TRACEABILITY_PATH.read_text(encoding="utf-8"))
    generated = build_traceability()
    bibliography = json.loads(BIBLIOGRAPHY_PATH.read_text(encoding="utf-8"))

    failures: list[str] = []
    if traceability != generated:
        failures.append("source-to-skill traceability is out of date")

    if traceability.get("id") != "ai-director-source-to-skill-traceability":
        failures.append("traceability id mismatch")

    if traceability.get("source_count") != bibliography.get("source_count"):
        failures.append("source_count must match bibliography source_count")

    bibliography_source_ids = {
        str(source.get("id"))
        for source in bibliography.get("sources", [])
        if isinstance(source, dict)
    }

    entries = traceability.get("entries", [])
    if not isinstance(entries, list):
        failures.append("entries must be a list")
        entries = []

    trace_source_ids = {
        str(entry.get("source_id"))
        for entry in entries
        if isinstance(entry, dict)
    }
    for source_id in sorted(bibliography_source_ids - trace_source_ids):
        failures.append(f"missing trace source id: {source_id}")

    skill_targets: set[str] = set()
    framework_targets: set[str] = set()
    patch_items: set[str] = set()
    boundary_text_parts: list[str] = []

    for entry in entries:
        if not isinstance(entry, dict):
            failures.append("trace entry must be an object")
            continue

        source_id = str(entry.get("source_id", "<unknown>"))
        if not entry.get("source_category"):
            failures.append(f"{source_id}: missing source_category")
        if not entry.get("supports_notes"):
            failures.append(f"{source_id}: missing supports_notes")
        if not entry.get("skill_targets"):
            failures.append(f"{source_id}: missing skill_targets")
        if not entry.get("knowledge_targets"):
            failures.append(f"{source_id}: missing knowledge_targets")
        if not entry.get("do_not_infer"):
            failures.append(f"{source_id}: missing do_not_infer")

        skill_targets.update(str(item) for item in entry.get("skill_targets", []))
        framework_targets.update(str(item) for item in entry.get("knowledge_targets", []))
        patch_items.update(str(item) for item in entry.get("patch_queue_items", []))
        boundary_text_parts.append(str(entry.get("do_not_infer", "")))

        for path in entry.get("supports_notes", []):
            if not (KB / str(path)).is_file():
                failures.append(f"{source_id}: support note does not exist: {path}")
        for path in entry.get("knowledge_targets", []):
            if str(path).endswith(".md") and not (KB / str(path)).is_file():
                failures.append(f"{source_id}: knowledge target does not exist: {path}")

    for target in sorted(EXPECTED_TARGET_SKILLS - skill_targets):
        failures.append(f"missing target skill coverage: {target}")

    for framework in sorted(EXPECTED_FRAMEWORKS - framework_targets):
        failures.append(f"missing framework coverage: {framework}")

    for patch_item in sorted(EXPECTED_PATCH_ITEMS - patch_items):
        failures.append(f"missing patch queue coverage: {patch_item}")

    boundary_text = "\n".join(boundary_text_parts)
    for term in sorted(EXPECTED_BOUNDARY_TERMS):
        if term not in boundary_text and term not in json.dumps(traceability):
            failures.append(f"missing boundary term: {term}")

    if failures:
        for failure in failures:
            print(failure)
        if "source-to-skill traceability is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_source_to_skill_traceability.py --write")
        return 1

    print(f"obsidian source-to-skill traceability ok: {len(entries)} sources")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
