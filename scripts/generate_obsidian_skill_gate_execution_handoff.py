from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


BOARD_PATH = KB / "50_Operations" / "skill-gate-closure-board.json"
INDEPENDENT_PACK_PATH = KB / "50_Operations" / "independent-missing-output-action-pack.json"
HUMAN_PACK_PATH = KB / "50_Operations" / "human-decision-action-pack.json"
POST_GATE_PLAN_PATH = KB / "50_Operations" / "skill-post-gate-patch-plan.json"
READINESS_AUDIT_PATH = KB / "50_Operations" / "skill-readiness-audit.json"
GOAL_AUDIT_PATH = KB / "50_Operations" / "skill-goal-objective-audit.json"
PACK_PATH = KB / "50_Operations" / "skill-gate-execution-handoff.json"
GUIDE_PATH = KB / "70_Guides" / "skill-gate-execution-handoff.zh.md"

FORBIDDEN_SHORTCUTS = [
    "no direct independent-results write",
    "no decision ledger write",
    "no installed skill patch",
    "no runtime router enablement",
    "no canon write",
    "no completion claim",
]


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def _phase(
    *,
    phase_id: str,
    title: str,
    purpose: str,
    regression_ids: list[str],
    source_paths: list[str],
    operator_action: str,
    validation_commands: list[str],
    completion_evidence: list[str],
) -> dict[str, object]:
    return {
        "id": phase_id,
        "title": title,
        "purpose": purpose,
        "regression_ids": regression_ids,
        "source_paths": source_paths,
        "operator_action": operator_action,
        "validation_commands": validation_commands,
        "completion_evidence": completion_evidence,
        "writes_allowed_by_handoff": False,
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
    }


def _summarize_independent_tasks(pack: dict[str, object]) -> list[dict[str, object]]:
    summaries: list[dict[str, object]] = []
    for task in pack.get("tasks", []):
        if not isinstance(task, dict):
            continue
        summaries.append(
            {
                "regression_id": task.get("regression_id"),
                "skill_name": task.get("skill_name"),
                "dispatch_packet_path": task.get("dispatch_packet_path"),
                "capture_path": task.get("capture_path"),
                "output_path": task.get("output_path"),
                "next_operator_action": task.get("next_operator_action"),
                "direct_result_write_allowed": task.get("direct_result_write_allowed"),
            }
        )
    return summaries


def _summarize_human_tasks(pack: dict[str, object]) -> list[dict[str, object]]:
    summaries: list[dict[str, object]] = []
    for task in pack.get("tasks", []):
        if not isinstance(task, dict):
            continue
        summaries.append(
            {
                "regression_id": task.get("regression_id"),
                "skill_name": task.get("skill_name"),
                "recommended_outcome": task.get("recommended_outcome"),
                "recommendation_confidence": task.get("recommendation_confidence"),
                "next_operator_action": task.get("next_operator_action"),
                "request_preview_command": task.get("request_preview_command"),
                "live_apply_allowed_by_pack": task.get("live_apply_allowed_by_pack"),
            }
        )
    return summaries


def build_gate_execution_handoff() -> dict[str, object]:
    board = read_json(BOARD_PATH)
    independent_pack = read_json(INDEPENDENT_PACK_PATH)
    human_pack = read_json(HUMAN_PACK_PATH)
    post_gate_plan = read_json(POST_GATE_PLAN_PATH)
    readiness = read_json(READINESS_AUDIT_PATH)
    goal_audit = read_json(GOAL_AUDIT_PATH)

    independent_ids = _string_list(board.get("remaining_independent_output_ids"))
    closed_independent_ids = _string_list(board.get("closed_independent_output_ids"))
    human_ids = _string_list(board.get("remaining_human_decision_ids"))
    remaining_gate_count = board.get("remaining_gate_count")
    blockers = [
        "skill_patch_allowed = False",
        *independent_ids,
        *human_ids,
    ]
    action_pack_readiness = board.get("action_pack_readiness_checks")
    if not isinstance(action_pack_readiness, dict):
        action_pack_readiness = {}
    closure_board_readiness_snapshot = {
        "source_path": "50_Operations/skill-gate-closure-board.json",
        **action_pack_readiness,
    }

    source_paths = [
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
    ]

    handoff_sequence = [
        _phase(
            phase_id="inspect_current_gate_state",
            title="Inspect current gate state before any external action.",
            purpose=(
                "Confirm the Obsidian KB is read-only and the remaining blockers match "
                f"the current gate board: {' '.join([*independent_ids, *human_ids]) or 'none'}."
            ),
            regression_ids=[*independent_ids, *human_ids],
            source_paths=[
                "50_Operations/skill-gate-closure-board.json",
                "50_Operations/skill-readiness-audit.json",
                "50_Operations/skill-goal-objective-audit.json",
            ],
            operator_action="read_only_inspection",
            validation_commands=[
                "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
                "python3 scripts/validate_obsidian_skill_readiness_audit.py",
                "python3 scripts/validate_obsidian_skill_goal_objective_audit.py",
            ],
            completion_evidence=[
                f"remaining_gate_count is {remaining_gate_count}",
                "completion_claim_allowed is false",
                "skill_patch_allowed is false",
            ],
        ),
        _phase(
            phase_id="capture_independent_outputs",
            title="Capture missing independent outputs through capture-first workflow.",
            purpose=(
                "If independent outputs remain, give a tested independent agent only the dispatch packet prompt, "
                "capture raw final output, then import through the importer."
            ),
            regression_ids=independent_ids,
            source_paths=[
                "50_Operations/independent-missing-output-action-pack.json",
                "70_Guides/independent-missing-output-action-pack.zh.md",
                "50_Operations/independent-evidence-gate.json",
            ],
            operator_action=(
                "no_remaining_independent_outputs"
                if not independent_ids
                else "external_independent_agent_required"
            ),
            validation_commands=[
                "python3 scripts/validate_independent_captures.py",
                "python3 scripts/import_independent_capture_outputs.py",
                "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
                "python3 scripts/generate_obsidian_independent_evidence_gate.py --write",
                "python3 scripts/validate_obsidian_independent_evidence_gate.py",
                "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write",
                "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
            ],
            completion_evidence=[
                (
                    "REG-010 REG-011 REG-012 are already imported and closed"
                    if not independent_ids
                    else "REG-010 REG-011 REG-012 capture files contain raw tested-agent final answers"
                ),
                "independent-results are produced only by import_independent_capture_outputs.py",
                "independent evidence gate reports no pending required outputs",
            ],
        ),
        _phase(
            phase_id="prepare_human_decision_previews",
            title="Prepare dry-run human decision previews.",
            purpose="Use the action pack to show recommended REG-001 and REG-009 decisions without writing the decision ledger.",
            regression_ids=human_ids,
            source_paths=[
                "50_Operations/human-decision-action-pack.json",
                "70_Guides/human-decision-action-pack.zh.md",
            ],
            operator_action="human_director_review_required",
            validation_commands=[
                "python3 scripts/generate_director_goal_human_decision_request.py --regression-id REG-001 --review-outcome record_skill_gap",
                "python3 scripts/validate_director_goal_human_decision_request.py",
                "python3 scripts/generate_director_goal_human_decision_request.py --regression-id REG-009 --review-outcome promote_as_skill_evidence",
                "python3 scripts/validate_director_goal_human_decision_request.py",
                "python3 scripts/validate_director_goal_human_decision_console.py",
                "python3 scripts/generate_obsidian_human_decision_action_pack.py --write",
                "python3 scripts/validate_obsidian_human_decision_action_pack.py",
            ],
            completion_evidence=[
                "REG-001 human decision is explicitly approved and recorded by separate apply action",
                "REG-009 human decision is explicitly approved and recorded by separate apply action",
                "human decision action pack reports zero pending decisions",
            ],
        ),
        _phase(
            phase_id="regenerate_gate_audits",
            title="Regenerate gate audits after upstream evidence changes.",
            purpose="Recompute readiness, objective, gate board, release bundle, smoke, and sync outputs from current evidence.",
            regression_ids=[*independent_ids, *human_ids],
            source_paths=[
                "50_Operations/skill-readiness-audit.json",
                "50_Operations/skill-goal-objective-audit.json",
                "50_Operations/skill-gate-closure-board.json",
            ],
            operator_action="regenerate_read_only_obsidian_audits",
            validation_commands=[
                "python3 scripts/generate_obsidian_skill_readiness_audit.py --write",
                "python3 scripts/validate_obsidian_skill_readiness_audit.py",
                "python3 scripts/generate_obsidian_skill_goal_objective_audit.py --write",
                "python3 scripts/validate_obsidian_skill_goal_objective_audit.py",
                "python3 scripts/generate_obsidian_skill_gate_closure_board.py --write",
                "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
                "python3 scripts/validate_obsidian_skill_knowledge_base.py",
            ],
            completion_evidence=[
                "gate_state is regenerated from actual independent outputs and human decisions",
                "readiness audit no longer reports missing REG blockers before any patch work",
                "goal objective audit allows no completion claim unless all objective clauses are verified",
            ],
        ),
        _phase(
            phase_id="inspect_post_gate_patch_plan",
            title="Inspect post-gate patch plan only after gate closure.",
            purpose="Use the post-gate patch plan as the future patch execution map; this handoff still cannot apply installed skill patches.",
            regression_ids=[*independent_ids, *human_ids],
            source_paths=[
                "50_Operations/skill-post-gate-patch-plan.json",
                "70_Guides/skill-post-gate-patch-plan.zh.md",
            ],
            operator_action="future_patch_plan_inspection_only",
            validation_commands=[
                "python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check",
                "python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py",
            ],
            completion_evidence=[
                "current_write_allowed remains false until an explicit human patch authorization exists",
                "target skill count remains 4",
                "candidate patch block count remains 5",
            ],
        ),
    ]

    return {
        "id": "ai-director-skill-gate-execution-handoff",
        "title": "Gate Execution Handoff",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "status": "remaining_gate_execution_handoff_read_only",
        "read_only": True,
        "completion_claim_allowed": False,
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "installed_skill_patch_authorized": False,
        "external_agent_authorization": {
            "subagent_dispatch_allowed_without_user_request": False,
            "requires_explicit_user_authorization": True,
            "authorized_in_current_thread": False,
            "authorization_phrase": "AUTHORIZE_INDEPENDENT_AGENT_DISPATCH::REG-010::REG-011::REG-012",
            "operator_rule": "Do not spawn subagents or parallel agents for REG-010 REG-011 REG-012 until the user explicitly authorizes independent agent dispatch.",
        },
        "overall_goal_status": goal_audit.get("overall_goal_status"),
        "readiness_overall_status": readiness.get("overall_status"),
        "remaining_gate_count": remaining_gate_count,
        "remaining_independent_output_ids": independent_ids,
        "closed_independent_output_ids": closed_independent_ids,
        "remaining_human_decision_ids": human_ids,
        "gate_state": {
            "blockers": blockers,
            "missing_independent_outputs": independent_ids,
            "pending_human_decisions": human_ids,
        },
        "closure_board_readiness_snapshot": closure_board_readiness_snapshot,
        "source_paths": source_paths,
        "handoff_sequence": handoff_sequence,
        "task_summaries": {
            "independent_missing_outputs": _summarize_independent_tasks(independent_pack),
            "human_decisions": _summarize_human_tasks(human_pack),
        },
        "post_gate_patch_plan_state": {
            "status": post_gate_plan.get("status"),
            "can_apply_now": post_gate_plan.get("can_apply_now"),
            "current_write_allowed": post_gate_plan.get("current_write_allowed"),
            "target_skill_count": post_gate_plan.get("target_skill_count"),
            "candidate_block_count": post_gate_plan.get("candidate_block_count"),
        },
        "write_policy": {
            "writes_independent_results": False,
            "writes_decision_ledger": False,
            "writes_canon": False,
            "writes_installed_skills": False,
            "enables_runtime_router": False,
        },
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
        "validation_commands": [
            "python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check",
            "python3 scripts/validate_obsidian_skill_gate_execution_handoff.py",
            "python3 scripts/validate_obsidian_skill_knowledge_base.py",
        ],
    }


def build_guide(pack: dict[str, object] | None = None) -> str:
    if pack is None:
        pack = build_gate_execution_handoff()

    gate_state = pack.get("gate_state", {})
    independent_ids = _string_list(gate_state.get("missing_independent_outputs")) if isinstance(gate_state, dict) else []
    human_ids = _string_list(gate_state.get("pending_human_decisions")) if isinstance(gate_state, dict) else []
    closed_independent_ids = _string_list(pack.get("closed_independent_output_ids"))
    readiness_snapshot = pack.get("closure_board_readiness_snapshot", {})
    if not isinstance(readiness_snapshot, dict):
        readiness_snapshot = {}
    independent_checks = readiness_snapshot.get("independent_missing_output_action_pack", {})
    if not isinstance(independent_checks, dict):
        independent_checks = {}
    human_checks = readiness_snapshot.get("human_decision_action_pack", {})
    if not isinstance(human_checks, dict):
        human_checks = {}
    forbidden_leaks = _string_list(independent_checks.get("forbidden_current_clip_leaks"))
    review_markers = _string_list(human_checks.get("review_evidence_markers"))

    lines = [
        "# Gate Execution Handoff",
        "",
        "tags: #gate-execution #handoff #obsidian #skills #zh #read-only",
        "",
        "status: gate_execution_handoff_v1",
        "",
        "## 门禁执行交接包",
        "",
        "这份说明对应 [[50_Operations/skill-gate-execution-handoff.json|Gate Execution Handoff]]，把剩余门禁动作包、闭环板和门禁后 patch 计划串成一个只读执行入口。",
        "",
        "它不是 independent-results，不是 decision ledger，不是 canon，不是 runtime router，也不是 installed skill patch。",
        "",
        "## 当前状态",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- `installed_skill_patch_authorized = false`",
        f"- 剩余 gate 数：`{pack.get('remaining_gate_count', '')}`",
        f"- 待补独立输出：`{', '.join(independent_ids) or '无'}`",
        f"- 已关闭独立输出：`{', '.join(closed_independent_ids) or '无'}`",
        f"- 待人工决策：`{', '.join(human_ids) or '无'}`",
        "",
        "## 外部独立 agent 授权",
        "",
        "- 未获明确授权不得启动子 agent。",
        "- `authorized_in_current_thread = false`",
        "- 授权短语：`AUTHORIZE_INDEPENDENT_AGENT_DISPATCH::REG-010::REG-011::REG-012`",
        "- 这只授权把 dispatch packet 发给独立 agent；仍然不能手写 independent-results、decision ledger、canon 或 installed skill patch。",
        "",
        "## 入口文件",
        "",
        "- [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]] / [[70_Guides/skill-gate-closure-board.zh|剩余门禁闭环板]]",
        "- [[50_Operations/independent-missing-output-action-pack.json|Independent Missing Output Action Pack]] / [[70_Guides/independent-missing-output-action-pack.zh|缺失独立输出动作包]]",
        "- [[50_Operations/human-decision-action-pack.json|Human Decision Action Pack]] / [[70_Guides/human-decision-action-pack.zh|人工决策动作包]]",
        "- [[50_Operations/skill-post-gate-patch-plan.json|Post-Gate Patch Plan]] / [[70_Guides/skill-post-gate-patch-plan.zh|门禁后最小 patch 计划]]",
        "",
        "## 闭环输入完整性",
        "",
        f"- source: `{readiness_snapshot.get('source_path', '50_Operations/skill-gate-closure-board.json')}`",
        f"- independent action pack 必须带 `clip_boundary`：accepted_start=`{independent_checks.get('accepted_start', '')}`",
        f"- current_clip=`{independent_checks.get('current_clip', '')}`",
        f"- reserved_for_later=`{independent_checks.get('reserved_for_later', '')}`",
        f"- forbidden_current_clip_leaks: `{', '.join(forbidden_leaks)}`",
        f"- human decision action pack 必须带 `decision_review_packet`，count=`{human_checks.get('decision_review_packet_count', 0)}`",
        f"- review_evidence_markers: `{', '.join(review_markers)}`",
        "",
        "## 执行顺序",
        "",
        "| 顺序 | phase | REG | action |",
        "| --- | --- | --- | --- |",
    ]
    for index, phase in enumerate(pack.get("handoff_sequence", []), start=1):
        if not isinstance(phase, dict):
            continue
        lines.append(
            "| "
            f"{index} | "
            f"`{phase['id']}` | "
            f"`{', '.join(phase.get('regression_ids', [])) or '无'}` | "
            f"{phase['operator_action']} |"
        )

    lines.extend(
        [
            "",
            "## 禁止捷径",
            "",
            "- 不要写 independent-results。",
            "- 不要写 decision ledger。",
            "- 不要写 canon。",
            "- 不要启用 runtime router。",
            "- 不要 patch installed skills。",
            "- 不要宣布目标完成。",
            "",
            "## 验证",
            "",
            "```bash",
        ]
    )
    lines.extend(str(command) for command in pack.get("validation_commands", []))
    lines.extend(["```"])

    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian Skill gate execution handoff pack."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_gate_execution_handoff()
    generated_guide = build_guide(generated)

    if args.write:
        PACK_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {PACK_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if not PACK_PATH.exists():
            failures.append("skill gate execution handoff is missing")
        elif read_json(PACK_PATH) != generated:
            failures.append("skill gate execution handoff is out of date")
        if not GUIDE_PATH.exists():
            failures.append("skill gate execution handoff guide is missing")
        elif GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("skill gate execution handoff guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --write")
            return 1
        print(f"skill gate execution handoff ok: {generated.get('remaining_gate_count')} remaining gates")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
