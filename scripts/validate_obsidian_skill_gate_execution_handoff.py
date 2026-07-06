from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


PACK_PATH = KB / "50_Operations" / "skill-gate-execution-handoff.json"
GUIDE_PATH = KB / "70_Guides" / "skill-gate-execution-handoff.zh.md"

REQUIRED_INDEPENDENT_OUTPUTS = {"REG-010", "REG-011", "REG-012"}
REQUIRED_HUMAN_DECISIONS = {"REG-001", "REG-009"}
REQUIRED_BLOCKERS = {
    "skill_patch_allowed = False",
    "REG-010",
    "REG-011",
    "REG-012",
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
    if set(_string_list(gate_state.get("missing_independent_outputs"))) != REQUIRED_INDEPENDENT_OUTPUTS:
        failures.append("missing_independent_outputs mismatch")
    if set(_string_list(gate_state.get("pending_human_decisions"))) != REQUIRED_HUMAN_DECISIONS:
        failures.append("pending_human_decisions mismatch")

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
    if set(_string_list(independent_phase.get("regression_ids"))) != REQUIRED_INDEPENDENT_OUTPUTS:
        failures.append("capture_independent_outputs regression_ids mismatch")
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

    print("obsidian skill gate execution handoff ok: 5 remaining gates")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
