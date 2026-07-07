from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


TRACEABILITY_PATH = KB / "50_Operations" / "source-to-skill-traceability.json"
BIBLIOGRAPHY_PATH = KB / "50_Operations" / "source-bibliography.json"
CURRENTNESS_PATH = KB / "50_Operations" / "source-currentness-registry.json"
GUIDE_PATH = KB / "70_Guides" / "source-to-skill-traceability.zh.md"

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

PENDING_LIVE_REFRESH_SOURCE_IDS = {
    "blender-manual-cameras",
    "blender-manual-keyframes",
    "blender-python-api-camera",
}

PENDING_LIVE_REFRESH_MARKERS = {
    "pending_live_refresh",
    "2026-07-06",
    "402 Payment Required",
    "current Codex environment",
    "no page content",
}

REQUIRED_GUIDE_MARKERS = {
    "Source To Skill Traceability",
    "资料到 Skill 证据链",
    "source-to-skill-traceability.json",
    "source-currentness-registry.json",
    "source_gate_route",
    "blocks_execution_without_refresh",
    "blocks_installed_skill_patch_without_refresh",
    "pending_live_refresh",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
    "Emily2040/seedance-2.0",
    "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
    "Blender Manual Cameras",
    "Lee Strasberg Method Acting",
    "Yale Film Analysis Guide",
    "REG-010",
    "REG-011",
    "REG-012",
}


def main() -> int:
    if not TRACEABILITY_PATH.is_file():
        print(f"missing source-to-skill traceability: {TRACEABILITY_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_source_to_skill_traceability import build_traceability

    traceability = json.loads(TRACEABILITY_PATH.read_text(encoding="utf-8"))
    generated = build_traceability()
    bibliography = json.loads(BIBLIOGRAPHY_PATH.read_text(encoding="utf-8"))
    currentness = json.loads(CURRENTNESS_PATH.read_text(encoding="utf-8"))

    failures: list[str] = []
    guide_relative_path = "70_Guides/source-to-skill-traceability.zh.md"
    if guide_relative_path not in REQUIRED_FILES:
        failures.append(f"{guide_relative_path}: not registered in REQUIRED_FILES")
    if not GUIDE_PATH.is_file():
        failures.append(f"missing source-to-skill traceability guide: {guide_relative_path}")
        guide_text = ""
    else:
        guide_text = GUIDE_PATH.read_text(encoding="utf-8")
        for marker in sorted(REQUIRED_GUIDE_MARKERS):
            if marker not in guide_text:
                failures.append(f"source-to-skill traceability guide missing marker: {marker}")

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
    currentness_by_source_id = {
        str(policy.get("source_id")): policy
        for policy in currentness.get("source_policies", [])
        if isinstance(policy, dict)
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
        currentness_policy = currentness_by_source_id.get(source_id)
        if not isinstance(currentness_policy, dict):
            failures.append(f"{source_id}: missing currentness policy")
            currentness_policy = {}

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
        if entry.get("refresh_lane") != currentness_policy.get("refresh_lane"):
            failures.append(f"{source_id}: refresh_lane mismatch against currentness registry")
        if entry.get("source_gate_route") != currentness_policy.get("usage_gate", {}).get("source_gate_route"):
            failures.append(f"{source_id}: source_gate_route mismatch against currentness registry")
        if (
            entry.get("blocks_execution_without_refresh")
            != currentness_policy.get("usage_gate", {}).get("blocks_execution_without_refresh")
        ):
            failures.append(
                f"{source_id}: blocks_execution_without_refresh mismatch against currentness registry"
            )
        if (
            entry.get("blocks_installed_skill_patch_without_refresh")
            != currentness_policy.get("usage_gate", {}).get("blocks_installed_skill_patch_without_refresh")
        ):
            failures.append(
                f"{source_id}: blocks_installed_skill_patch_without_refresh mismatch against currentness registry"
            )
        if entry.get("allowed_without_refresh") != currentness_policy.get("usage_gate", {}).get("allowed_without_refresh"):
            failures.append(f"{source_id}: allowed_without_refresh mismatch against currentness registry")
        if (
            entry.get("max_age_days_for_patch")
            != currentness_policy.get("refresh_policy", {}).get("max_age_days_for_patch")
        ):
            failures.append(f"{source_id}: max_age_days_for_patch mismatch against currentness registry")

        if source_id in PENDING_LIVE_REFRESH_SOURCE_IDS:
            if entry.get("web_fetch_status") != "pending_live_refresh":
                failures.append(f"{source_id}: web_fetch_status must be pending_live_refresh")
            marker_text = json.dumps(entry, ensure_ascii=False)
            for marker in sorted(PENDING_LIVE_REFRESH_MARKERS):
                if marker not in marker_text:
                    failures.append(f"{source_id}: missing pending live refresh marker: {marker}")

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
