from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


BUNDLE_PATH = KB / "50_Operations" / "skill-release-bundle.json"
GUIDE_PATH = KB / "70_Guides" / "skill-release-bundle.zh.md"

EXPECTED_SECTION_IDS = [
    "bootstrap",
    "schemas_and_skill_objects",
    "retrieval_and_roundtrip",
    "examples_and_templates",
    "source_evidence",
    "governance_and_patch_gate",
    "app_import_and_sync",
    "validation_commands",
]

EXPECTED_ARTIFACT_PATHS = {
    "README.md",
    "00_Index.md",
    "50_Operations/skill-release-bundle.json",
    "70_Guides/skill-release-bundle.zh.md",
    "50_Operations/obsidian-frontmatter-schema.md",
    "50_Operations/skill-frontmatter-schema.json",
    "50_Operations/skill-object-note-template.md",
    "50_Operations/skill-object-registry.json",
    "10_Skills/dc-master-skill-object.md",
    "10_Skills/cinematic-director-skill-object.md",
    "10_Skills/cinematic-deoil-skill-object.md",
    "10_Skills/yu-seedance-director-skill-object.md",
    "50_Operations/skill-search-index.json",
    "50_Operations/skill-search-fixtures.json",
    "50_Operations/skill-object-routing-fixtures.json",
    "50_Operations/skill-invocation-packets.json",
    "50_Operations/skill-query-aliases.json",
    "50_Operations/skill-app-query-roundtrip-fixtures.json",
    "50_Operations/skill-evaluation-scenarios.json",
    "70_Guides/skill-evaluation-scenarios.zh.md",
    "50_Operations/source-claim-routing-fixtures.json",
    "70_Guides/source-claim-routing.zh.md",
    "50_Operations/skill-example-registry.json",
    "50_Operations/skill-template-registry.json",
    "60_Examples/skill-example-library.md",
    "60_Examples/skill-template-library.md",
    "50_Operations/external-source-inventory.json",
    "50_Operations/source-bibliography.json",
    "50_Operations/source-coverage-audit.json",
    "70_Guides/source-coverage-audit.zh.md",
    "50_Operations/source-currentness-registry.json",
    "70_Guides/source-currentness-gate.zh.md",
    "50_Operations/craft-term-registry.json",
    "70_Guides/craft-term-registry.zh.md",
    "50_Operations/source-claim-registry.json",
    "70_Guides/source-claim-registry.zh.md",
    "50_Operations/source-to-skill-traceability.json",
    "50_Operations/source-refresh-log.md",
    "50_Operations/skill-readiness-audit.json",
    "50_Operations/skill-goal-objective-audit.json",
    "50_Operations/skill-optimization-registry.json",
    "50_Operations/skill-patch-preview-registry.json",
    "50_Operations/skill-post-gate-patch-plan.json",
    "70_Guides/skill-post-gate-patch-plan.zh.md",
    "50_Operations/skill-gate-execution-handoff.json",
    "70_Guides/skill-gate-execution-handoff.zh.md",
    "50_Operations/independent-evidence-gate.json",
    "70_Guides/independent-evidence-gate.zh.md",
    "50_Operations/independent-missing-output-action-pack.json",
    "70_Guides/independent-missing-output-action-pack.zh.md",
    "50_Operations/human-decision-action-pack.json",
    "70_Guides/human-decision-action-pack.zh.md",
    "50_Operations/skill-gate-closure-board.json",
    "70_Guides/skill-gate-closure-board.zh.md",
    "50_Operations/skill-app-import-manifest.json",
    "50_Operations/skill-app-load-smoke-report.json",
    "50_Operations/skill-knowledge-manifest.json",
    "50_Operations/skill-link-report.json",
    "50_Operations/skill-sync-snapshot.json",
}

EXPECTED_BLOCKERS = {
    "skill_patch_allowed = False",
    "REG-001",
    "REG-009",
}
EXPECTED_CLOSED_INDEPENDENT_OUTPUTS = {"REG-010", "REG-011", "REG-012"}
EXPECTED_REMAINING_INDEPENDENT_OUTPUTS: set[str] = set()
EXPECTED_PENDING_HUMAN_DECISIONS = {"REG-001", "REG-009"}


def main() -> int:
    failures: list[str] = []

    if not BUNDLE_PATH.is_file():
        print(f"missing skill release bundle: {BUNDLE_PATH.relative_to(KB)}")
        return 1

    if not GUIDE_PATH.is_file():
        print(f"missing skill release bundle guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_release_bundle import build_release_bundle

    bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
    generated = build_release_bundle()

    if bundle != generated:
        failures.append("skill release bundle is out of date")

    if bundle.get("id") != "ai-director-skill-release-bundle":
        failures.append("release bundle id mismatch")

    if bundle.get("release_contract") != "obsidian_skill_kb_read_only_handoff_v1":
        failures.append("release_contract mismatch")

    if bundle.get("vault_root") != "docs/obsidian-skill-knowledge-base":
        failures.append("vault_root mismatch")

    gate_state = bundle.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    if gate_state.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    if gate_state.get("installed_skill_patch_authorized") is not False:
        failures.append("installed_skill_patch_authorized must remain false")

    blockers = {
        str(item)
        for key in ("blockers", "missing_independent_outputs", "pending_human_decisions")
        for item in gate_state.get(key, [])
    }
    for blocker in sorted(EXPECTED_BLOCKERS - blockers):
        failures.append(f"release bundle missing blocker: {blocker}")
    for closed_id in sorted(EXPECTED_CLOSED_INDEPENDENT_OUTPUTS):
        if closed_id in set(str(item) for item in gate_state.get("blockers", [])):
            failures.append(f"release bundle must not keep closed independent output as blocker: {closed_id}")
    if gate_state.get("remaining_gate_count") != 2:
        failures.append("release bundle remaining_gate_count must equal 2")
    if set(str(item) for item in gate_state.get("missing_independent_outputs", [])) != EXPECTED_REMAINING_INDEPENDENT_OUTPUTS:
        failures.append("release bundle missing_independent_outputs mismatch")
    if set(str(item) for item in gate_state.get("closed_independent_outputs", [])) != EXPECTED_CLOSED_INDEPENDENT_OUTPUTS:
        failures.append("release bundle closed_independent_outputs mismatch")
    if set(str(item) for item in gate_state.get("pending_human_decisions", [])) != EXPECTED_PENDING_HUMAN_DECISIONS:
        failures.append("release bundle pending_human_decisions mismatch")

    sections = bundle.get("release_sections")
    if not isinstance(sections, list) or not sections:
        failures.append("release_sections must be a non-empty list")
        sections = []

    section_ids = [
        str(section.get("id"))
        for section in sections
        if isinstance(section, dict)
    ]
    if section_ids != EXPECTED_SECTION_IDS:
        failures.append(f"release section order mismatch: {section_ids}")

    artifact_paths: set[str] = set()
    for section in sections:
        if not isinstance(section, dict):
            failures.append("release section entry must be an object")
            continue

        for field in ["id", "purpose", "artifact_paths", "acceptance_checks"]:
            if field not in section:
                failures.append(f"release section missing field: {field}")

        paths = section.get("artifact_paths", [])
        if not isinstance(paths, list) or not paths:
            failures.append(f"{section.get('id')}: artifact_paths must be non-empty")
            continue

        for path in paths:
            if not isinstance(path, str):
                failures.append(f"{section.get('id')}: artifact path must be a string")
                continue
            artifact_paths.add(path)
            if path not in REQUIRED_FILES:
                failures.append(f"{path}: not registered in REQUIRED_FILES")
            if not (KB / path).is_file():
                failures.append(f"{path}: release artifact path does not exist")

        checks = section.get("acceptance_checks", [])
        if not isinstance(checks, list) or not checks:
            failures.append(f"{section.get('id')}: acceptance_checks must be non-empty")

    for path in sorted(EXPECTED_ARTIFACT_PATHS - artifact_paths):
        failures.append(f"release bundle missing artifact path: {path}")

    artifact_counts = bundle.get("artifact_counts")
    if not isinstance(artifact_counts, dict):
        failures.append("artifact_counts must be an object")
        artifact_counts = {}

    count_expectations = {
        "required_file_count": len(REQUIRED_FILES),
        "release_section_count": len(EXPECTED_SECTION_IDS),
        "independent_evidence_gate_required_output_count": 3,
        "independent_evidence_gate_pending_output_count": 0,
        "independent_missing_output_action_count": 0,
        "human_decision_action_count": 2,
        "gate_closure_remaining_gate_count": 2,
        "gate_execution_handoff_phase_count": 5,
        "post_gate_patch_target_skill_count": 4,
        "post_gate_patch_candidate_block_count": 5,
        "source_coverage_domain_count": 16,
        "source_coverage_missing_domain_count": 0,
    }
    for key, expected_value in count_expectations.items():
        if artifact_counts.get(key) != expected_value:
            failures.append(f"{key} mismatch")

    if artifact_counts.get("independent_evidence_gate_can_apply_now") is not False:
        failures.append("independent evidence gate must not allow installed skill patch")

    validation_commands = bundle.get("validation_commands")
    if not isinstance(validation_commands, list) or not validation_commands:
        failures.append("validation_commands must be a non-empty list")
        validation_commands = []

    for command in [
        "python3 scripts/validate_obsidian_skill_release_bundle.py",
        "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
        "python3 scripts/validate_obsidian_human_decision_action_pack.py",
        "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
        "python3 scripts/validate_obsidian_skill_gate_execution_handoff.py",
        "python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py",
        "python3 scripts/generate_obsidian_skill_release_bundle.py --check",
        "python3 scripts/validate_obsidian_skill_knowledge_base.py",
    ]:
        if command not in validation_commands:
            failures.append(f"release bundle missing validation command: {command}")

    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    for marker in [
        "发布交接包",
        "Skill Release Bundle",
        "只读导入",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
        "Skill Gate Closure Board",
        "剩余门禁闭环板",
        "Gate Execution Handoff",
        "门禁执行交接包",
        "Post-Gate Patch Plan",
        "门禁后最小 patch 计划",
    ]:
        if marker not in guide_text:
            failures.append(f"release bundle guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill release bundle is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_release_bundle.py --write")
        return 1

    print(f"obsidian skill release bundle ok: {bundle.get('section_count')} sections")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
