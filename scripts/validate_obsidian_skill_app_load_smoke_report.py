from __future__ import annotations

import json

from generate_obsidian_skill_app_load_smoke_report import build_smoke_report
from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


REPORT_PATH = KB / "50_Operations" / "skill-app-load-smoke-report.json"

REQUIRED_BLOCKERS = {
    "skill_patch_allowed = False",
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
}


def main() -> int:
    if not REPORT_PATH.is_file():
        print(f"missing skill app load smoke report: {REPORT_PATH.relative_to(KB)}")
        return 1

    report = json.loads(REPORT_PATH.read_text(encoding="utf-8"))
    generated = build_smoke_report()
    failures: list[str] = []

    if report != generated:
        failures.append("skill app load smoke report is out of date")

    if report.get("id") != "ai-director-skill-app-load-smoke-report":
        failures.append("smoke report id mismatch")

    if report.get("app_import_contract") != "ordered_load_plan_v1":
        failures.append("smoke report app_import_contract mismatch")

    if report.get("required_file_count") != len(REQUIRED_FILES):
        failures.append("required_file_count mismatch")

    stage_results = report.get("stage_results")
    if not isinstance(stage_results, list) or not stage_results:
        failures.append("stage_results must be a non-empty list")
        stage_results = []

    if report.get("stage_count") != len(stage_results):
        failures.append("stage_count must equal stage_results length")

    for stage in stage_results:
        if not isinstance(stage, dict):
            failures.append("stage result must be an object")
            continue
        if stage.get("missing_paths"):
            failures.append(f"{stage.get('id')}: missing paths {stage.get('missing_paths')}")
        if stage.get("unregistered_paths"):
            failures.append(
                f"{stage.get('id')}: unregistered paths {stage.get('unregistered_paths')}"
            )

    artifact_counts = report.get("artifact_counts")
    if not isinstance(artifact_counts, dict):
        failures.append("artifact_counts must be an object")
        artifact_counts = {}

    minimum_counts = {
        "chinese_alias_count": 33,
        "chinese_roundtrip_fixture_count": 33,
        "chinese_source_claim_routing_fixture_count": 20,
        "chinese_search_fixture_count": 29,
        "zh_guide_count": 22,
    }
    for key, minimum in minimum_counts.items():
        observed = artifact_counts.get(key)
        if not isinstance(observed, int) or observed < minimum:
            failures.append(f"{key} must be at least {minimum}; got {observed}")

    gate_counts = {
        "independent_evidence_gate_required_output_count": 3,
        "independent_evidence_gate_pending_output_count": 3,
        "independent_missing_output_action_count": 3,
        "human_decision_action_count": 2,
        "gate_closure_remaining_gate_count": 5,
        "gate_execution_handoff_phase_count": 5,
        "post_gate_patch_target_skill_count": 4,
        "post_gate_patch_candidate_block_count": 5,
        "source_coverage_domain_count": 16,
        "source_coverage_missing_domain_count": 0,
    }
    for key, expected in gate_counts.items():
        observed = artifact_counts.get(key)
        if observed != expected:
            failures.append(f"{key} must equal {expected}; got {observed}")

    if artifact_counts.get("independent_evidence_gate_can_apply_now") is not False:
        failures.append("independent_evidence_gate_can_apply_now must remain false")

    for observed_key, generated_key in [
        ("manifest_entry_count", "generated_manifest_entry_count"),
        ("search_entry_count", "generated_search_entry_count"),
        ("skill_object_count", "generated_skill_object_count"),
        ("invocation_packet_count", "generated_invocation_packet_count"),
        ("query_alias_count", "generated_query_alias_count"),
        ("app_query_roundtrip_count", "generated_app_query_roundtrip_count"),
        ("skill_evaluation_scenario_count", "generated_skill_evaluation_scenario_count"),
        ("example_count", "generated_example_count"),
        ("template_count", "generated_template_count"),
        ("goal_objective_clause_count", "generated_goal_objective_clause_count"),
        ("patch_preview_count", "generated_patch_preview_count"),
        ("gate_execution_handoff_phase_count", "generated_gate_execution_handoff_phase_count"),
        ("post_gate_patch_target_skill_count", "generated_post_gate_patch_target_skill_count"),
        ("post_gate_patch_candidate_block_count", "generated_post_gate_patch_candidate_block_count"),
        ("release_section_count", "generated_release_section_count"),
        ("release_bundle_artifact_path_count", "generated_release_bundle_artifact_path_count"),
        ("source_currentness_source_count", "generated_source_currentness_source_count"),
        ("source_currentness_lane_count", "generated_source_currentness_lane_count"),
        ("craft_term_count", "generated_craft_term_count"),
        ("source_claim_count", "generated_source_claim_count"),
        ("source_claim_routing_fixture_count", "generated_source_claim_routing_fixture_count"),
        ("independent_evidence_gate_required_output_count", "generated_independent_evidence_gate_required_output_count"),
        ("independent_evidence_gate_pending_output_count", "generated_independent_evidence_gate_pending_output_count"),
        ("independent_evidence_gate_can_apply_now", "generated_independent_evidence_gate_can_apply_now"),
        ("independent_missing_output_action_count", "generated_independent_missing_output_action_count"),
        ("human_decision_action_count", "generated_human_decision_action_count"),
        ("gate_closure_remaining_gate_count", "generated_gate_closure_remaining_gate_count"),
        ("source_coverage_domain_count", "generated_source_coverage_domain_count"),
        ("source_coverage_missing_domain_count", "generated_source_coverage_missing_domain_count"),
    ]:
        if artifact_counts.get(observed_key) != artifact_counts.get(generated_key):
            failures.append(f"{observed_key} mismatch against {generated_key}")

    drift_checks = report.get("drift_checks")
    if not isinstance(drift_checks, dict):
        failures.append("drift_checks must be an object")
        drift_checks = {}

    for check_name, passed in drift_checks.items():
        if passed is not True:
            failures.append(f"drift check failed: {check_name}")

    gate_state = report.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("app_import_skill_patch_allowed") is not False:
        failures.append("app import skill_patch_allowed must remain false")

    if gate_state.get("app_import_runtime_router_enabled") is not False:
        failures.append("app import runtime_router_enabled must remain false")

    if gate_state.get("readiness_skill_patch_allowed") is not False:
        failures.append("readiness skill_patch_allowed must remain false")

    if gate_state.get("readiness_overall_status") != "kb_layer_ready_installed_patch_blocked":
        failures.append("readiness overall status mismatch")

    if gate_state.get("goal_overall_status") != "in_progress_kb_ready_patch_blocked":
        failures.append("goal objective overall status mismatch")

    if gate_state.get("goal_completion_claim_allowed") is not False:
        failures.append("goal completion_claim_allowed must remain false")

    if gate_state.get("patch_preview_can_apply_now") is not False:
        failures.append("patch preview can_apply_now must remain false")

    if gate_state.get("gate_execution_handoff_read_only") is not True:
        failures.append("gate execution handoff read_only must remain true")

    if gate_state.get("post_gate_patch_current_write_allowed") is not False:
        failures.append("post gate patch current_write_allowed must remain false")

    blockers = set(gate_state.get("blockers", []))
    for blocker in REQUIRED_BLOCKERS:
        if blocker not in blockers and gate_state.get("marker") != blocker:
            failures.append(f"smoke report missing blocker: {blocker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill app load smoke report is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write")
        return 1

    print(f"obsidian skill app load smoke report ok: {report.get('stage_count')} stages")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
