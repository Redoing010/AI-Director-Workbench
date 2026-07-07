from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


AUDIT_PATH = KB / "50_Operations" / "skill-readiness-audit.json"

EXPECTED_REQUIREMENT_IDS = {
    "REQ-001",
    "REQ-002",
    "REQ-003",
    "REQ-004",
    "REQ-005",
    "REQ-006",
}

EXPECTED_EVIDENCE_PATHS = {
    "10_Skills/dc-master.md",
    "10_Skills/cinematic-director.md",
    "10_Skills/cinematic-deoil.md",
    "10_Skills/yu-seedance-director.md",
    "50_Operations/skill-optimization-registry.json",
    "50_Operations/independent-evidence-gate.json",
    "70_Guides/independent-evidence-gate.zh.md",
    "50_Operations/independent-missing-output-action-pack.json",
    "70_Guides/independent-missing-output-action-pack.zh.md",
    "50_Operations/human-decision-action-pack.json",
    "70_Guides/human-decision-action-pack.zh.md",
    "50_Operations/skill-gate-closure-board.json",
    "70_Guides/skill-gate-closure-board.zh.md",
    "50_Operations/skill-gate-execution-handoff.json",
    "70_Guides/skill-gate-execution-handoff.zh.md",
    "50_Operations/skill-post-gate-patch-plan.json",
    "70_Guides/skill-post-gate-patch-plan.zh.md",
    "50_Operations/skill-object-registry.json",
    "50_Operations/skill-invocation-packets.json",
    "50_Operations/skill-app-query-roundtrip-fixtures.json",
    "50_Operations/skill-evaluation-scenarios.json",
    "70_Guides/skill-evaluation-scenarios.zh.md",
    "50_Operations/skill-knowledge-manifest.json",
    "50_Operations/skill-search-index.json",
    "50_Operations/skill-link-report.json",
    "50_Operations/skill-sync-snapshot.json",
    "50_Operations/skill-release-bundle.json",
    "70_Guides/skill-release-bundle.zh.md",
    "50_Operations/skill-app-import-manifest.json",
    "50_Operations/skill-goal-objective-audit.json",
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
    "50_Operations/source-claim-routing-fixtures.json",
    "70_Guides/source-claim-routing.zh.md",
    "50_Operations/source-to-skill-traceability.json",
    "50_Operations/source-refresh-log.md",
    "20_Source_Registry/blender-official-tooling-core.md",
    "30_Production_Frameworks/blender-previs-tooling-map.md",
    "20_Source_Registry/film-studies-core.md",
    "20_Source_Registry/performance-acting-core.md",
    "40_Patch_Queue/skill-patch-queue.md",
    "50_Operations/skill-patch-preview-registry.json",
}

EXPECTED_BLOCKERS = {
    "REG-001",
    "REG-009",
    "skill_patch_allowed = False",
}
EXPECTED_CLOSED_INDEPENDENT_OUTPUTS = {"REG-010", "REG-011", "REG-012"}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    if not AUDIT_PATH.is_file():
        print(f"missing skill readiness audit: {AUDIT_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_readiness_audit import build_audit

    audit = json.loads(AUDIT_PATH.read_text(encoding="utf-8"))
    generated = build_audit()

    failures: list[str] = []
    if audit != generated:
        failures.append("skill readiness audit is out of date")

    if audit.get("id") != "ai-director-skill-readiness-audit":
        failures.append("audit id mismatch")

    if audit.get("overall_status") != "kb_layer_ready_installed_patch_blocked":
        failures.append("overall_status must keep installed skill patch blocked")

    gate_state = audit.get("gate_state", {})
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must be false")
    if gate_state.get("installed_skill_patch_authorized") is not False:
        failures.append("installed_skill_patch_authorized must be false")

    preflight_state = audit.get("gate_preflight_state")
    if not isinstance(preflight_state, dict):
        failures.append("gate_preflight_state must be an object")
        preflight_state = {}
    if preflight_state.get("independent_dispatch_preflight_ready") is not False:
        failures.append("gate_preflight_state.independent_dispatch_preflight_ready must be false after independent outputs close")
    if preflight_state.get("human_decision_preflight_ready") is not True:
        failures.append("gate_preflight_state.human_decision_preflight_ready must be true")
    if preflight_state.get("obsidian_action_packs_ready_for_external_inputs") is not False:
        failures.append("gate_preflight_state.obsidian_action_packs_ready_for_external_inputs must be false until human apply authorization")
    if preflight_state.get("installed_skill_patch_still_blocked") is not True:
        failures.append("gate_preflight_state.installed_skill_patch_still_blocked must be true")
    if preflight_state.get("completion_claim_allowed") is not False:
        failures.append("gate_preflight_state.completion_claim_allowed must be false")
    if preflight_state.get("remaining_external_input_count") != 2:
        failures.append("gate_preflight_state.remaining_external_input_count must equal 2")
    remaining_external_inputs = preflight_state.get("remaining_external_inputs")
    if not isinstance(remaining_external_inputs, dict):
        failures.append("gate_preflight_state.remaining_external_inputs must be an object")
        remaining_external_inputs = {}
    if set(_string_list(remaining_external_inputs.get("independent_agent_outputs"))) != set():
        failures.append("gate_preflight_state independent_agent_outputs mismatch")
    if set(_string_list(remaining_external_inputs.get("human_director_decisions"))) != {
        "REG-001",
        "REG-009",
    }:
        failures.append("gate_preflight_state human_director_decisions mismatch")
    preflight_evidence = " ".join(_string_list(preflight_state.get("preflight_evidence")))
    for marker in [
        "dispatch_packet_ready",
        "source_prompt_sha256_matches",
        "capture_template_ready",
        "source_artifact_integrity",
        "authorization_gate",
    ]:
        if marker not in preflight_evidence:
            failures.append(f"gate_preflight_state missing evidence marker: {marker}")

    gate_blockers = {
        str(item)
        for key in ("missing_independent_outputs", "pending_human_decisions", "blocked_by")
        for item in gate_state.get(key, [])
    }
    for blocker in sorted(EXPECTED_BLOCKERS - gate_blockers):
        failures.append(f"missing gate blocker: {blocker}")
    for closed_id in sorted(EXPECTED_CLOSED_INDEPENDENT_OUTPUTS):
        if closed_id in gate_blockers:
            failures.append(f"closed independent output must not remain a gate blocker: {closed_id}")

    requirements = audit.get("requirements", [])
    if not isinstance(requirements, list):
        failures.append("requirements must be a list")
        requirements = []

    requirement_ids = {str(item.get("id")) for item in requirements if isinstance(item, dict)}
    for requirement_id in sorted(EXPECTED_REQUIREMENT_IDS - requirement_ids):
        failures.append(f"missing requirement: {requirement_id}")

    evidence_paths: set[str] = set()
    for requirement in requirements:
        if not isinstance(requirement, dict):
            failures.append("requirement entry must be an object")
            continue

        requirement_id = str(requirement.get("id", "<unknown>"))
        status = str(requirement.get("status", ""))
        evidence = requirement.get("evidence", [])
        if not evidence:
            failures.append(f"{requirement_id}: missing evidence")
        for item in evidence:
            if isinstance(item, dict):
                path = item.get("path")
                if path:
                    evidence_paths.add(str(path))

        if requirement_id == "REQ-006" and status == "complete":
            failures.append("REQ-006 must not claim installed skill patches are complete")

    for evidence_path in sorted(EXPECTED_EVIDENCE_PATHS - evidence_paths):
        failures.append(f"missing evidence path: {evidence_path}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill readiness audit is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_readiness_audit.py --write")
        return 1

    print(f"obsidian skill readiness audit ok: {len(requirements)} requirements")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
