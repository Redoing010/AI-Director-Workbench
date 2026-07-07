from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


AUDIT_PATH = KB / "50_Operations" / "skill-goal-objective-audit.json"
GUIDE_PATH = KB / "70_Guides" / "skill-goal-objective-audit.zh.md"

EXPECTED_CLAUSE_IDS = {
    "OBJ-001",
    "OBJ-002",
    "OBJ-003",
    "OBJ-004",
    "OBJ-005",
    "OBJ-006",
    "OBJ-007",
    "OBJ-008",
}

EXPECTED_EVIDENCE_PATHS = {
    "10_Skills/dc-master.md",
    "10_Skills/cinematic-director.md",
    "10_Skills/cinematic-deoil.md",
    "10_Skills/yu-seedance-director.md",
    "10_Skills/skill-system-gap-map.md",
    "50_Operations/skill-optimization-registry.json",
    "50_Operations/skill-patch-preview-registry.json",
    "50_Operations/skill-post-gate-patch-plan.json",
    "70_Guides/skill-post-gate-patch-plan.zh.md",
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
    "50_Operations/skill-readiness-audit.json",
    "50_Operations/skill-knowledge-coverage-matrix.md",
    "50_Operations/skill-app-import-manifest.json",
    "50_Operations/skill-app-load-smoke-report.json",
    "50_Operations/skill-release-bundle.json",
    "70_Guides/skill-release-bundle.zh.md",
    "50_Operations/skill-app-query-roundtrip-fixtures.json",
    "50_Operations/skill-evaluation-scenarios.json",
    "70_Guides/skill-evaluation-scenarios.zh.md",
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
    "50_Operations/external-source-inventory.json",
    "50_Operations/performance-translation-gate.json",
    "70_Guides/performance-translation-gate.zh.md",
    "20_Source_Registry/seedance-2.0-import.md",
    "20_Source_Registry/blender-seedance-import.md",
    "20_Source_Registry/blender-official-tooling-core.md",
    "30_Production_Frameworks/blender-previs-tooling-map.md",
    "20_Source_Registry/film-studies-core.md",
    "20_Source_Registry/performance-acting-core.md",
    "20_Source_Registry/acting-schools-core.md",
}

EXPECTED_BLOCKERS = {
    "skill_patch_allowed = False",
    "REG-001",
    "REG-009",
}
EXPECTED_CLOSED_INDEPENDENT_OUTPUTS = {"REG-010", "REG-011", "REG-012"}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def _load_audit() -> dict[str, object]:
    return json.loads(AUDIT_PATH.read_text(encoding="utf-8"))


def main() -> int:
    failures: list[str] = []

    if not AUDIT_PATH.is_file():
        print(f"missing skill goal objective audit: {AUDIT_PATH.relative_to(KB)}")
        return 1

    if not GUIDE_PATH.is_file():
        print(f"missing skill goal objective audit guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_goal_objective_audit import build_goal_objective_audit

    audit = _load_audit()
    generated = build_goal_objective_audit()

    if audit != generated:
        failures.append("skill goal objective audit is out of date")

    if audit.get("id") != "ai-director-skill-goal-objective-audit":
        failures.append("goal objective audit id mismatch")

    if audit.get("overall_goal_status") != "in_progress_kb_ready_patch_blocked":
        failures.append("overall_goal_status must keep the active goal in progress")

    if audit.get("completion_claim_allowed") is not False:
        failures.append("completion_claim_allowed must be false while patch gate is blocked")

    gate_state = audit.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must be false")
    if gate_state.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must be false")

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

    blockers = {
        str(item)
        for key in ("blocked_by", "missing_independent_outputs", "pending_human_decisions")
        for item in gate_state.get(key, [])
    }
    for blocker in sorted(EXPECTED_BLOCKERS - blockers):
        failures.append(f"missing goal gate blocker: {blocker}")
    for closed_id in sorted(EXPECTED_CLOSED_INDEPENDENT_OUTPUTS):
        if closed_id in blockers:
            failures.append(f"closed independent output must not remain a goal gate blocker: {closed_id}")

    clauses = audit.get("objective_clauses")
    if not isinstance(clauses, list):
        failures.append("objective_clauses must be a list")
        clauses = []

    clause_ids = {str(clause.get("id")) for clause in clauses if isinstance(clause, dict)}
    for clause_id in sorted(EXPECTED_CLAUSE_IDS - clause_ids):
        failures.append(f"missing objective clause: {clause_id}")

    evidence_paths: set[str] = set()
    blocked_clause_found = False
    for clause in clauses:
        if not isinstance(clause, dict):
            failures.append("objective clause entry must be an object")
            continue

        clause_id = str(clause.get("id", "<unknown>"))
        status = str(clause.get("status", ""))
        proof_strength = str(clause.get("proof_strength", ""))
        evidence_items = clause.get("evidence", [])

        if not clause.get("objective_text"):
            failures.append(f"{clause_id}: objective_text missing")
        if not clause.get("objective_text_zh"):
            failures.append(f"{clause_id}: objective_text_zh missing")
        if status == "complete":
            failures.append(f"{clause_id}: objective clauses must not claim complete")
        if proof_strength not in {"strong", "bounded", "blocked"}:
            failures.append(f"{clause_id}: unsupported proof_strength {proof_strength!r}")
        if not isinstance(evidence_items, list) or not evidence_items:
            failures.append(f"{clause_id}: missing evidence")
            continue

        for item in evidence_items:
            if not isinstance(item, dict):
                failures.append(f"{clause_id}: evidence item must be an object")
                continue
            path = item.get("path")
            if not isinstance(path, str) or not path:
                failures.append(f"{clause_id}: evidence path missing")
                continue
            evidence_paths.add(path)
            if not (KB / path).is_file():
                failures.append(f"{clause_id}: evidence path does not exist: {path}")

        if clause_id == "OBJ-008":
            blocked_clause_found = status == "blocked" and proof_strength == "blocked"

    if not blocked_clause_found:
        failures.append("OBJ-008 must remain blocked until installed skill patch gates unlock")

    for path in sorted(EXPECTED_EVIDENCE_PATHS - evidence_paths):
        failures.append(f"missing objective evidence path: {path}")

    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    for marker in [
        "目标审计",
        "不能宣布总目标完成",
        "skill_patch_allowed = False",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
        "预检状态",
        "remaining_external_input_count",
        "表演翻译门禁",
        "Performance Translation Gate",
    ]:
        if marker not in guide_text:
            failures.append(f"goal objective audit guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill goal objective audit is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_goal_objective_audit.py --write")
        return 1

    print(f"obsidian skill goal objective audit ok: {len(clauses)} clauses")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
