from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


BOARD_PATH = KB / "50_Operations" / "skill-gate-closure-board.json"
GUIDE_PATH = KB / "70_Guides" / "skill-gate-closure-board.zh.md"

REQUIRED_INDEPENDENT_OUTPUTS = {"REG-010", "REG-011", "REG-012"}
REQUIRED_HUMAN_DECISIONS = {"REG-001", "REG-009"}
REQUIRED_SOURCE_PATHS = {
    "50_Operations/skill-goal-objective-audit.json",
    "50_Operations/skill-readiness-audit.json",
    "50_Operations/independent-evidence-gate.json",
    "50_Operations/independent-missing-output-action-pack.json",
    "50_Operations/human-decision-action-pack.json",
}
REQUIRED_PHASE_IDS = {
    "capture_independent_outputs",
    "review_human_decisions",
    "recheck_skill_patch_allowed",
}
REQUIRED_FORBIDDEN_SHORTCUTS = {
    "no direct installed skill patch",
    "no runtime router enablement",
    "no canon write",
    "no direct independent-results write",
    "no decision ledger write from board",
    "no completion claim",
}
REQUIRED_GUIDE_MARKERS = {
    "剩余门禁闭环板",
    "Skill Gate Closure Board",
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
    "Independent Missing Output Action Pack",
    "Human Decision Action Pack",
    "completion_claim_allowed = false",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "不要写 independent-results",
    "不要写 decision ledger",
    "不要 patch installed skills",
    "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not BOARD_PATH.is_file():
        failures.append("missing skill gate closure board: 50_Operations/skill-gate-closure-board.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing skill gate closure board guide: 70_Guides/skill-gate-closure-board.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    from generate_obsidian_skill_gate_closure_board import (
        build_gate_closure_board,
        build_guide,
    )

    board = json.loads(BOARD_PATH.read_text(encoding="utf-8"))
    generated = build_gate_closure_board()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    generated_guide = build_guide(generated)

    if board != generated:
        failures.append("skill gate closure board is out of date")
    if guide_text != generated_guide:
        failures.append("skill gate closure board guide is out of date")

    if board.get("id") != "ai-director-skill-gate-closure-board":
        failures.append("skill gate closure board id mismatch")
    if board.get("status") != "remaining_gates_actionable_not_closed":
        failures.append("skill gate closure board status mismatch")
    if board.get("completion_claim_allowed") is not False:
        failures.append("completion_claim_allowed must remain false")
    if board.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if board.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")
    if board.get("installed_skill_patch_authorized") is not False:
        failures.append("installed_skill_patch_authorized must remain false")
    if board.get("can_apply_installed_skill_patch_now") is not False:
        failures.append("can_apply_installed_skill_patch_now must remain false")

    independent_ids = set(_string_list(board.get("remaining_independent_output_ids")))
    human_ids = set(_string_list(board.get("remaining_human_decision_ids")))
    if independent_ids != REQUIRED_INDEPENDENT_OUTPUTS:
        failures.append(f"remaining_independent_output_ids mismatch: {sorted(independent_ids)}")
    if human_ids != REQUIRED_HUMAN_DECISIONS:
        failures.append(f"remaining_human_decision_ids mismatch: {sorted(human_ids)}")
    if board.get("remaining_gate_count") != 5:
        failures.append("remaining_gate_count must equal 5")
    if board.get("remaining_independent_output_count") != 3:
        failures.append("remaining_independent_output_count must equal 3")
    if board.get("remaining_human_decision_count") != 2:
        failures.append("remaining_human_decision_count must equal 2")

    source_paths = set()
    for group_name in ("source_audits", "source_action_packs"):
        group = board.get(group_name)
        if not isinstance(group, dict):
            failures.append(f"{group_name} must be an object")
            group = {}
        source_paths.update(str(path) for path in group.values() if isinstance(path, str))

    for path in sorted(REQUIRED_SOURCE_PATHS - source_paths):
        failures.append(f"missing source path: {path}")
    for path in sorted(source_paths):
        if path in REQUIRED_SOURCE_PATHS and not (KB / path).is_file():
            failures.append(f"source path does not exist: {path}")

    closure_sequence = board.get("closure_sequence")
    if not isinstance(closure_sequence, list) or not closure_sequence:
        failures.append("closure_sequence must be a non-empty list")
        closure_sequence = []

    phase_ids = {
        str(phase.get("id"))
        for phase in closure_sequence
        if isinstance(phase, dict)
    }
    for phase_id in sorted(REQUIRED_PHASE_IDS - phase_ids):
        failures.append(f"missing closure phase: {phase_id}")

    phases_by_id = {
        str(phase.get("id")): phase
        for phase in closure_sequence
        if isinstance(phase, dict)
    }
    independent_phase = phases_by_id.get("capture_independent_outputs", {})
    if set(_string_list(independent_phase.get("regression_ids"))) != REQUIRED_INDEPENDENT_OUTPUTS:
        failures.append("capture_independent_outputs regression_ids mismatch")
    if independent_phase.get("source_action_pack") != "50_Operations/independent-missing-output-action-pack.json":
        failures.append("capture_independent_outputs source_action_pack mismatch")
    if independent_phase.get("writes_allowed_by_board") is not False:
        failures.append("capture_independent_outputs writes_allowed_by_board must be false")

    human_phase = phases_by_id.get("review_human_decisions", {})
    if set(_string_list(human_phase.get("regression_ids"))) != REQUIRED_HUMAN_DECISIONS:
        failures.append("review_human_decisions regression_ids mismatch")
    if human_phase.get("source_action_pack") != "50_Operations/human-decision-action-pack.json":
        failures.append("review_human_decisions source_action_pack mismatch")
    if human_phase.get("writes_allowed_by_board") is not False:
        failures.append("review_human_decisions writes_allowed_by_board must be false")

    recheck_phase = phases_by_id.get("recheck_skill_patch_allowed", {})
    if recheck_phase.get("writes_allowed_by_board") is not False:
        failures.append("recheck_skill_patch_allowed writes_allowed_by_board must be false")
    if recheck_phase.get("patch_apply_allowed_by_board") is not False:
        failures.append("recheck_skill_patch_allowed patch_apply_allowed_by_board must be false")

    forbidden_shortcuts = set(_string_list(board.get("forbidden_shortcuts")))
    for marker in sorted(REQUIRED_FORBIDDEN_SHORTCUTS - forbidden_shortcuts):
        failures.append(f"missing forbidden shortcut marker: {marker}")

    next_actions = board.get("next_operator_actions")
    if not isinstance(next_actions, list) or not next_actions:
        failures.append("next_operator_actions must be a non-empty list")
        next_actions = []
    action_text = json.dumps(next_actions, ensure_ascii=False)
    for marker in [
        "independent-missing-output-action-pack.json",
        "human-decision-action-pack.json",
        "generate_obsidian_skill_gate_closure_board.py --check",
        "validate_obsidian_skill_gate_closure_board.py",
    ]:
        if marker not in action_text:
            failures.append(f"next_operator_actions missing marker: {marker}")

    for marker in REQUIRED_GUIDE_MARKERS:
        if marker not in guide_text:
            failures.append(f"skill gate closure board guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill gate closure board is out of date" in failures or "skill gate closure board guide is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_gate_closure_board.py --write")
        return 1

    print("obsidian skill gate closure board ok: 5 remaining gates")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
