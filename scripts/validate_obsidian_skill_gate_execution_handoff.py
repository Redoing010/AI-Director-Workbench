from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


PACK_PATH = KB / "50_Operations" / "skill-gate-execution-handoff.json"
GUIDE_PATH = KB / "70_Guides" / "skill-gate-execution-handoff.zh.md"

REQUIRED_INDEPENDENT_OUTPUTS = {"REG-010", "REG-011", "REG-012"}
REQUIRED_REMAINING_INDEPENDENT_OUTPUTS: set[str] = set()
REQUIRED_HUMAN_DECISIONS = {"REG-001", "REG-009"}
REQUIRED_BLOCKERS = {
    "skill_patch_allowed = False",
    "REG-001",
    "REG-009",
}
REQUIRED_SOURCE_PATHS = {
    "50_Operations/skill-gate-closure-board.json",
    "70_Guides/skill-gate-closure-board.zh.md",
    "50_Operations/independent-missing-output-action-pack.json",
    "70_Guides/independent-missing-output-action-pack.zh.md",
    "50_Operations/human-decision-action-pack.json",
    "70_Guides/human-decision-action-pack.zh.md",
    "50_Operations/skill-post-gate-patch-plan.json",
    "70_Guides/skill-post-gate-patch-plan.zh.md",
    "50_Operations/skill-readiness-audit.json",
    "50_Operations/skill-goal-objective-audit.json",
}
REQUIRED_PHASE_IDS = [
    "inspect_current_gate_state",
    "capture_independent_outputs",
    "prepare_human_decision_previews",
    "regenerate_gate_audits",
    "inspect_post_gate_patch_plan",
]
REQUIRED_FORBIDDEN_SHORTCUTS = {
    "no direct independent-results write",
    "no decision ledger write",
    "no installed skill patch",
    "no runtime router enablement",
    "no canon write",
    "no completion claim",
}
REQUIRED_GUIDE_MARKERS = {
    "Gate Execution Handoff",
    "门禁执行交接包",
    "未获明确授权不得启动子 agent",
    "AUTHORIZE_INDEPENDENT_AGENT_DISPATCH::REG-010::REG-011::REG-012",
    "authorized_in_current_thread = false",
    "闭环输入完整性",
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
    "Independent Missing Output Action Pack",
    "Human Decision Action Pack",
    "Skill Gate Closure Board",
    "Post-Gate Patch Plan",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "clip_boundary",
    "decision_review_packet",
    "future_beat_reserved",
    "project_and_layer_checkpoint_stated",
    "DGER-REG-009-PROTOCOL-001",
    "不要写 independent-results",
    "不要写 decision ledger",
    "不要 patch installed skills",
    "python3 scripts/validate_obsidian_skill_gate_execution_handoff.py",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not PACK_PATH.is_file():
        failures.append("missing skill gate execution handoff: 50_Operations/skill-gate-execution-handoff.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing skill gate execution handoff guide: 70_Guides/skill-gate-execution-handoff.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    from generate_obsidian_skill_gate_execution_handoff import (
        build_gate_execution_handoff,
        build_guide,
    )

    pack = json.loads(PACK_PATH.read_text(encoding="utf-8"))
    generated = build_gate_execution_handoff()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    generated_guide = build_guide(generated)

    if pack != generated:
        failures.append("skill gate execution handoff is out of date")
    if guide_text != generated_guide:
        failures.append("skill gate execution handoff guide is out of date")

    if pack.get("id") != "ai-director-skill-gate-execution-handoff":
        failures.append("skill gate execution handoff id mismatch")
    if pack.get("status") != "remaining_gate_execution_handoff_read_only":
        failures.append("skill gate execution handoff status mismatch")
    if pack.get("completion_claim_allowed") is not False:
        failures.append("completion_claim_allowed must remain false")
    if pack.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if pack.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")
    if pack.get("installed_skill_patch_authorized") is not False:
        failures.append("installed_skill_patch_authorized must remain false")
    if pack.get("read_only") is not True:
        failures.append("read_only must be true")
    if pack.get("remaining_gate_count") != 2:
        failures.append("remaining_gate_count must equal 2")
    if set(_string_list(pack.get("remaining_independent_output_ids"))) != REQUIRED_REMAINING_INDEPENDENT_OUTPUTS:
        failures.append("remaining_independent_output_ids mismatch")
    if set(_string_list(pack.get("closed_independent_output_ids"))) != REQUIRED_INDEPENDENT_OUTPUTS:
        failures.append("closed_independent_output_ids mismatch")
    if set(_string_list(pack.get("remaining_human_decision_ids"))) != REQUIRED_HUMAN_DECISIONS:
        failures.append("remaining_human_decision_ids mismatch")

    external_agent_authorization = pack.get("external_agent_authorization")
    if not isinstance(external_agent_authorization, dict):
        failures.append("external_agent_authorization must be an object")
        external_agent_authorization = {}
    if external_agent_authorization.get("subagent_dispatch_allowed_without_user_request") is not False:
        failures.append("external_agent_authorization.subagent_dispatch_allowed_without_user_request must be false")
    if external_agent_authorization.get("requires_explicit_user_authorization") is not True:
        failures.append("external_agent_authorization.requires_explicit_user_authorization must be true")
    if external_agent_authorization.get("authorized_in_current_thread") is not False:
        failures.append("external_agent_authorization.authorized_in_current_thread must remain false")
    if (
        external_agent_authorization.get("authorization_phrase")
        != "AUTHORIZE_INDEPENDENT_AGENT_DISPATCH::REG-010::REG-011::REG-012"
    ):
        failures.append("external_agent_authorization.authorization_phrase mismatch")
    if "Do not spawn subagents" not in str(external_agent_authorization.get("operator_rule", "")):
        failures.append("external_agent_authorization.operator_rule must forbid unapproved subagent dispatch")

    write_policy = pack.get("write_policy")
    if not isinstance(write_policy, dict):
        failures.append("write_policy must be an object")
        write_policy = {}
    for field in [
        "writes_independent_results",
        "writes_decision_ledger",
        "writes_canon",
        "writes_installed_skills",
        "enables_runtime_router",
    ]:
        if write_policy.get(field) is not False:
            failures.append(f"{field} must remain false")

    gate_state = pack.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}
    blockers = set(_string_list(gate_state.get("blockers")))
    for blocker in sorted(REQUIRED_BLOCKERS - blockers):
        failures.append(f"gate_state missing blocker: {blocker}")
    for closed_id in sorted(REQUIRED_INDEPENDENT_OUTPUTS):
        if closed_id in blockers:
            failures.append(f"gate_state must not keep closed independent output as blocker: {closed_id}")
    if set(_string_list(gate_state.get("missing_independent_outputs"))) != REQUIRED_REMAINING_INDEPENDENT_OUTPUTS:
        failures.append("missing_independent_outputs mismatch")
    if set(_string_list(gate_state.get("pending_human_decisions"))) != REQUIRED_HUMAN_DECISIONS:
        failures.append("pending_human_decisions mismatch")

    readiness_snapshot = pack.get("closure_board_readiness_snapshot")
    if not isinstance(readiness_snapshot, dict):
        failures.append("closure_board_readiness_snapshot must be an object")
        readiness_snapshot = {}
    if readiness_snapshot.get("source_path") != "50_Operations/skill-gate-closure-board.json":
        failures.append("closure_board_readiness_snapshot source_path mismatch")

    independent_checks = readiness_snapshot.get("independent_missing_output_action_pack")
    if not isinstance(independent_checks, dict):
        failures.append("readiness snapshot independent_missing_output_action_pack must be an object")
        independent_checks = {}
    if independent_checks.get("clip_boundary_present") is not True:
        failures.append("readiness snapshot clip_boundary_present must be true")
    if independent_checks.get("dispatch_task_count") != 0:
        failures.append("readiness snapshot dispatch_task_count must equal 0")
    if independent_checks.get("all_dispatch_packets_ready") is not True:
        failures.append("readiness snapshot all_dispatch_packets_ready must be true")
    if independent_checks.get("all_capture_templates_ready") is not True:
        failures.append("readiness snapshot all_capture_templates_ready must be true")
    for key, marker in [
        ("accepted_start", "S004"),
        ("current_clip", "S005"),
        ("reserved_for_later", "S006"),
    ]:
        value = str(independent_checks.get(key, ""))
        if marker not in value:
            failures.append(f"readiness snapshot {key} must contain {marker}")
    forbidden_leaks = set(_string_list(independent_checks.get("forbidden_current_clip_leaks")))
    for marker in ["phone UI in S005", "S006 opened before accepted S005 observed_end_state"]:
        if marker not in forbidden_leaks:
            failures.append(f"readiness snapshot missing forbidden leak marker: {marker}")

    human_checks = readiness_snapshot.get("human_decision_action_pack")
    if not isinstance(human_checks, dict):
        failures.append("readiness snapshot human_decision_action_pack must be an object")
        human_checks = {}
    if human_checks.get("decision_review_packet_count") != 2:
        failures.append("readiness snapshot decision_review_packet_count must equal 2")
    review_markers = set(_string_list(human_checks.get("review_evidence_markers")))
    for marker in [
        "future_beat_reserved",
        "project_and_layer_checkpoint_stated",
        "DGER-REG-009-PROTOCOL-001",
    ]:
        if marker not in review_markers:
            failures.append(f"readiness snapshot missing review evidence marker: {marker}")

    source_paths = set(_string_list(pack.get("source_paths")))
    for path in sorted(REQUIRED_SOURCE_PATHS - source_paths):
        failures.append(f"missing source path: {path}")
    for path in sorted(source_paths & REQUIRED_SOURCE_PATHS):
        if not (KB / path).is_file():
            failures.append(f"source path does not exist: {path}")

    sequence = pack.get("handoff_sequence")
    if not isinstance(sequence, list) or not sequence:
        failures.append("handoff_sequence must be a non-empty list")
        sequence = []
    phase_ids = [str(phase.get("id")) for phase in sequence if isinstance(phase, dict)]
    if phase_ids != REQUIRED_PHASE_IDS:
        failures.append(f"handoff phase order mismatch: {phase_ids}")

    phases_by_id = {
        str(phase.get("id")): phase
        for phase in sequence
        if isinstance(phase, dict)
    }
    independent_phase = phases_by_id.get("capture_independent_outputs", {})
    if set(_string_list(independent_phase.get("regression_ids"))) != REQUIRED_REMAINING_INDEPENDENT_OUTPUTS:
        failures.append("capture_independent_outputs regression_ids mismatch")
    if independent_phase.get("operator_action") != "no_remaining_independent_outputs":
        failures.append("capture_independent_outputs operator_action mismatch")
    human_phase = phases_by_id.get("prepare_human_decision_previews", {})
    if set(_string_list(human_phase.get("regression_ids"))) != REQUIRED_HUMAN_DECISIONS:
        failures.append("prepare_human_decision_previews regression_ids mismatch")

    for phase_id, phase in phases_by_id.items():
        if phase.get("writes_allowed_by_handoff") is not False:
            failures.append(f"{phase_id}: writes_allowed_by_handoff must be false")
        commands = _string_list(phase.get("validation_commands"))
        if not commands:
            failures.append(f"{phase_id}: validation_commands must be non-empty")

    forbidden_shortcuts = set(_string_list(pack.get("forbidden_shortcuts")))
    for marker in sorted(REQUIRED_FORBIDDEN_SHORTCUTS - forbidden_shortcuts):
        failures.append(f"missing forbidden shortcut marker: {marker}")

    for path in [
        "50_Operations/skill-gate-execution-handoff.json",
        "70_Guides/skill-gate-execution-handoff.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    for marker in REQUIRED_GUIDE_MARKERS:
        if marker not in guide_text:
            failures.append(f"skill gate execution handoff guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if (
            "skill gate execution handoff is out of date" in failures
            or "skill gate execution handoff guide is out of date" in failures
        ):
            print("run: python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --write")
        return 1

    print("obsidian skill gate execution handoff ok: 2 remaining gates")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
