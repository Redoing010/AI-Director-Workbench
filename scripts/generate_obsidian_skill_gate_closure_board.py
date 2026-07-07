from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


GOAL_AUDIT_PATH = KB / "50_Operations" / "skill-goal-objective-audit.json"
READINESS_AUDIT_PATH = KB / "50_Operations" / "skill-readiness-audit.json"
INDEPENDENT_GATE_PATH = KB / "50_Operations" / "independent-evidence-gate.json"
INDEPENDENT_ACTION_PACK_PATH = KB / "50_Operations" / "independent-missing-output-action-pack.json"
HUMAN_ACTION_PACK_PATH = KB / "50_Operations" / "human-decision-action-pack.json"
BOARD_PATH = KB / "50_Operations" / "skill-gate-closure-board.json"
GUIDE_PATH = KB / "70_Guides" / "skill-gate-closure-board.zh.md"

FORBIDDEN_SHORTCUTS = [
    "no direct installed skill patch",
    "no runtime router enablement",
    "no canon write",
    "no direct independent-results write",
    "no decision ledger write from board",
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


def _task_summaries(tasks: object) -> list[dict[str, object]]:
    if not isinstance(tasks, list):
        return []
    summaries: list[dict[str, object]] = []
    for task in tasks:
        if not isinstance(task, dict):
            continue
        summary: dict[str, object] = {
            "regression_id": task.get("regression_id"),
            "skill_name": task.get("skill_name"),
            "next_operator_action": task.get("next_operator_action"),
        }
        for key in [
            "dispatch_packet_path",
            "source_prompt_path",
            "source_prompt_sha256",
            "source_prompt_sha256_matches",
            "dispatch_packet_ready",
            "capture_template_ready",
            "capture_path",
            "output_path",
            "clip_boundary_ref",
            "request_preview_command",
            "request_validation_command",
            "recommended_outcome",
        ]:
            if task.get(key):
                summary[key] = task.get(key)
        if task.get("decision_review_packet"):
            packet = task.get("decision_review_packet")
            if isinstance(packet, dict):
                summary["decision_review_packet"] = {
                    "recommended_outcome": packet.get("recommended_outcome"),
                    "missing_or_partial_evidence": packet.get("missing_or_partial_evidence", []),
                    "protocol_followup_ids": packet.get("protocol_followup_ids", []),
                }
        summaries.append(summary)
    return summaries


def _action_pack_readiness_checks(
    independent_pack: dict[str, object],
    human_pack: dict[str, object],
) -> dict[str, object]:
    clip_boundary = independent_pack.get("clip_boundary")
    if not isinstance(clip_boundary, dict):
        clip_boundary = {}

    human_tasks = human_pack.get("tasks", [])
    independent_tasks = independent_pack.get("tasks", [])
    if not isinstance(independent_tasks, list):
        independent_tasks = []
    review_packets = [
        task.get("decision_review_packet")
        for task in human_tasks
        if isinstance(task, dict) and isinstance(task.get("decision_review_packet"), dict)
    ]
    review_evidence_markers: list[str] = []
    for packet in review_packets:
        if not isinstance(packet, dict):
            continue
        review_evidence_markers.extend(_string_list(packet.get("missing_or_partial_evidence")))
        review_evidence_markers.extend(_string_list(packet.get("protocol_followup_ids")))

    source_artifact_integrity = human_pack.get("source_artifact_integrity", [])
    if not isinstance(source_artifact_integrity, list):
        source_artifact_integrity = []
    declared_source_hash_entries = [
        entry
        for entry in source_artifact_integrity
        if isinstance(entry, dict) and entry.get("declared_sha256")
    ]
    authorization_gate = human_pack.get("authorization_gate", {})
    if not isinstance(authorization_gate, dict):
        authorization_gate = {}

    return {
        "independent_missing_output_action_pack": {
            "clip_boundary_present": bool(clip_boundary),
            "accepted_start": clip_boundary.get("accepted_start", ""),
            "current_clip": clip_boundary.get("current_clip", ""),
            "reserved_for_later": clip_boundary.get("reserved_for_later", ""),
            "forbidden_current_clip_leaks": _string_list(
                clip_boundary.get("forbidden_current_clip_leaks")
            ),
            "dispatch_task_count": len(independent_tasks),
            "all_dispatch_packets_ready": all(
                isinstance(task, dict) and task.get("dispatch_packet_ready") is True
                for task in independent_tasks
            ),
            "all_source_prompt_sha256_match": all(
                isinstance(task, dict) and task.get("source_prompt_sha256_matches") is True
                for task in independent_tasks
            ),
            "all_capture_templates_ready": all(
                isinstance(task, dict) and task.get("capture_template_ready") is True
                for task in independent_tasks
            ),
        },
        "human_decision_action_pack": {
            "decision_review_packet_count": len(review_packets),
            "review_evidence_markers": sorted(set(review_evidence_markers)),
            "source_artifact_integrity_count": len(source_artifact_integrity),
            "declared_source_sha256_count": len(declared_source_hash_entries),
            "all_declared_source_sha256_match": all(
                isinstance(entry, dict) and entry.get("sha256_matches") is True
                for entry in declared_source_hash_entries
            ),
            "authorization_gate_present": bool(authorization_gate),
            "authorization_status": authorization_gate.get("authorization_status", ""),
            "authorization_ready_for_live_preview": authorization_gate.get(
                "ready_for_live_decision_request_preview"
            ),
        },
    }


def _phase(
    *,
    phase_id: str,
    title: str,
    regression_ids: list[str],
    source_action_pack: str,
    operator_contract: str,
    completion_evidence: list[str],
    validation_commands: list[str],
    forbidden_shortcuts: list[str],
    patch_apply_allowed_by_board: bool = False,
) -> dict[str, object]:
    return {
        "id": phase_id,
        "title": title,
        "regression_ids": regression_ids,
        "source_action_pack": source_action_pack,
        "operator_contract": operator_contract,
        "completion_evidence": completion_evidence,
        "validation_commands": validation_commands,
        "writes_allowed_by_board": False,
        "patch_apply_allowed_by_board": patch_apply_allowed_by_board,
        "forbidden_shortcuts": forbidden_shortcuts,
    }


def build_gate_closure_board() -> dict[str, object]:
    goal_audit = read_json(GOAL_AUDIT_PATH)
    readiness_audit = read_json(READINESS_AUDIT_PATH)
    independent_gate = read_json(INDEPENDENT_GATE_PATH)
    independent_pack = read_json(INDEPENDENT_ACTION_PACK_PATH)
    human_pack = read_json(HUMAN_ACTION_PACK_PATH)

    independent_ids = sorted(
        set(_string_list(independent_pack.get("pending_required_output_ids")))
        or set(_string_list(independent_gate.get("pending_required_output_ids")))
    )
    closed_independent_ids = sorted(
        set(_string_list(independent_gate.get("required_missing_output_ids"))) - set(independent_ids)
    )
    human_ids = sorted(_string_list(human_pack.get("pending_human_decision_ids")))

    closure_sequence = [
        _phase(
            phase_id="capture_independent_outputs",
            title="Capture missing independent outputs before skill patch evaluation.",
            regression_ids=independent_ids,
            source_action_pack="50_Operations/independent-missing-output-action-pack.json",
            operator_contract=(
                "Use the action pack to dispatch only tested-agent-visible prompts, "
                "paste raw tested-agent output into capture files, then import through the capture importer."
            ),
            completion_evidence=[
                "all REG-010 REG-011 REG-012 capture files contain raw tested-agent final answers",
                "python3 scripts/import_independent_capture_outputs.py succeeds",
                "python3 scripts/validate_ifthen_s005_independent_results.py --require-all succeeds",
                "50_Operations/independent-evidence-gate.json no longer reports pending required outputs",
            ],
            validation_commands=[
                "python3 scripts/validate_independent_captures.py",
                "python3 scripts/import_independent_capture_outputs.py",
                "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
                "python3 scripts/generate_obsidian_independent_evidence_gate.py --write",
                "python3 scripts/validate_obsidian_independent_evidence_gate.py",
                "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write",
                "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
            ],
            forbidden_shortcuts=[
                "no hidden rubrics",
                "no golden outputs",
                "no direct independent-results write",
                "no sample fixture promotion",
            ],
        ),
        _phase(
            phase_id="review_human_decisions",
            title="Review pending human director decisions as dry-run previews first.",
            regression_ids=human_ids,
            source_action_pack="50_Operations/human-decision-action-pack.json",
            operator_contract=(
                "Use the action pack to prepare dry-run decision previews; ledger writes require a separate explicit apply action."
            ),
            completion_evidence=[
                "REG-001 has a human-approved decision recorded in the review decision ledger",
                "REG-009 has a human-approved decision recorded in the review decision ledger",
                "human decision console pending count becomes zero",
                "50_Operations/human-decision-action-pack.json no longer reports pending human decisions",
            ],
            validation_commands=[
                "python3 scripts/generate_director_goal_human_decision_request.py --regression-id REG-001 --review-outcome record_skill_gap",
                "python3 scripts/validate_director_goal_human_decision_request.py",
                "python3 scripts/generate_director_goal_human_decision_request.py --regression-id REG-009 --review-outcome promote_as_skill_evidence",
                "python3 scripts/validate_director_goal_human_decision_request.py",
                "python3 scripts/validate_director_goal_human_decision_console.py",
                "python3 scripts/generate_obsidian_human_decision_action_pack.py --write",
                "python3 scripts/validate_obsidian_human_decision_action_pack.py",
            ],
            forbidden_shortcuts=[
                "no decision ledger write from board",
                "no live apply from Obsidian action pack",
                "no sample fixture promotion",
                "no direct skill patch",
            ],
        ),
        _phase(
            phase_id="recheck_skill_patch_allowed",
            title="Regenerate audits and recheck the patch gate after upstream evidence changes.",
            regression_ids=[*independent_ids, *human_ids],
            source_action_pack="50_Operations/skill-gate-closure-board.json",
            operator_contract=(
                "Only after independent outputs and human decisions are truly recorded, regenerate audits and inspect gate state."
            ),
            completion_evidence=[
                "50_Operations/skill-readiness-audit.json is regenerated from current evidence",
                "50_Operations/skill-goal-objective-audit.json is regenerated from current evidence",
                "skill_patch_allowed changes only through validated upstream evidence",
                "installed skill patch still requires separate human-approved patch execution",
            ],
            validation_commands=[
                "python3 scripts/generate_obsidian_skill_readiness_audit.py --write",
                "python3 scripts/validate_obsidian_skill_readiness_audit.py",
                "python3 scripts/generate_obsidian_skill_goal_objective_audit.py --write",
                "python3 scripts/validate_obsidian_skill_goal_objective_audit.py",
                "python3 scripts/generate_obsidian_skill_gate_closure_board.py --check",
                "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
            ],
            forbidden_shortcuts=FORBIDDEN_SHORTCUTS,
        ),
    ]

    return {
        "id": "ai-director-skill-gate-closure-board",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "status": "remaining_gates_actionable_not_closed",
        "overall_goal_status": goal_audit.get("overall_goal_status"),
        "readiness_overall_status": readiness_audit.get("overall_status"),
        "completion_claim_allowed": False,
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "installed_skill_patch_authorized": False,
        "can_apply_installed_skill_patch_now": independent_gate.get("can_apply_installed_skill_patch_now"),
        "remaining_gate_count": len(independent_ids) + len(human_ids),
        "remaining_independent_output_ids": independent_ids,
        "remaining_independent_output_count": len(independent_ids),
        "closed_independent_output_ids": closed_independent_ids,
        "closed_independent_output_count": len(closed_independent_ids),
        "remaining_human_decision_ids": human_ids,
        "remaining_human_decision_count": len(human_ids),
        "source_audits": {
            "goal_objective_audit": "50_Operations/skill-goal-objective-audit.json",
            "readiness_audit": "50_Operations/skill-readiness-audit.json",
            "independent_evidence_gate": "50_Operations/independent-evidence-gate.json",
        },
        "source_action_packs": {
            "independent_missing_output_action_pack": "50_Operations/independent-missing-output-action-pack.json",
            "human_decision_action_pack": "50_Operations/human-decision-action-pack.json",
        },
        "action_pack_readiness_checks": _action_pack_readiness_checks(
            independent_pack,
            human_pack,
        ),
        "gate_state": {
            "blockers": [
                "skill_patch_allowed = False",
                *independent_ids,
                *human_ids,
            ],
            "missing_independent_outputs": independent_ids,
            "pending_human_decisions": human_ids,
        },
        "source_task_summaries": {
            "independent_missing_outputs": _task_summaries(independent_pack.get("tasks")),
            "independent_closed_outputs": _task_summaries(independent_pack.get("closed_tasks")),
            "human_decisions": _task_summaries(human_pack.get("tasks")),
        },
        "closure_sequence": closure_sequence,
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
        "next_operator_actions": [
            {
                "id": "open_independent_missing_output_action_pack",
                "action": "Review 50_Operations/independent-missing-output-action-pack.json and its Chinese guide before any independent capture work.",
                "validation": "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
            },
            {
                "id": "open_human_decision_action_pack",
                "action": "Review 50_Operations/human-decision-action-pack.json and its Chinese guide before any human decision preview work.",
                "validation": "python3 scripts/validate_obsidian_human_decision_action_pack.py",
            },
            {
                "id": "keep_closure_board_current",
                "action": "After upstream evidence changes, run python3 scripts/generate_obsidian_skill_gate_closure_board.py --check and python3 scripts/validate_obsidian_skill_gate_closure_board.py.",
                "validation": "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
            },
        ],
        "board_policy": {
            "read_only": True,
            "writes_ledger": False,
            "writes_independent_results": False,
            "writes_canon": False,
            "writes_installed_skills": False,
            "enables_runtime_router": False,
            "boundary": "This board consolidates remaining gates; it does not close them.",
        },
    }


def build_guide(board: dict[str, object] | None = None) -> str:
    if board is None:
        board = build_gate_closure_board()

    independent_ids = ", ".join(f"`{item}`" for item in board.get("remaining_independent_output_ids", []))
    closed_independent_ids = ", ".join(f"`{item}`" for item in board.get("closed_independent_output_ids", []))
    human_ids = ", ".join(f"`{item}`" for item in board.get("remaining_human_decision_ids", []))

    lines = [
        "# Skill Gate Closure Board",
        "",
        "tags: #gate-closure #obsidian #skills #zh #read-only",
        "",
        "status: skill_gate_closure_board_v1",
        "",
        "## 剩余门禁闭环板",
        "",
        "这份说明对应 [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]]，把缺失独立输出、人工决策、readiness audit 和 goal audit 合成一个只读入口。",
        "",
        "它不是 ledger，不是 independent-results，不是 runtime router，也不是 installed skill patch。",
        "",
        "## 当前状态",
        "",
        "- `completion_claim_allowed = false`",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- `installed_skill_patch_authorized = false`",
        f"- 待补独立输出：{independent_ids or '`无`'}",
        f"- 已关闭独立输出：{closed_independent_ids or '`无`'}",
        f"- 待人工决策：{human_ids}",
        "",
        "## 来源动作包",
        "",
        "- [[50_Operations/independent-missing-output-action-pack.json|Independent Missing Output Action Pack]] / [[70_Guides/independent-missing-output-action-pack.zh|缺失独立输出动作包]]",
        "- [[50_Operations/human-decision-action-pack.json|Human Decision Action Pack]] / [[70_Guides/human-decision-action-pack.zh|人工决策动作包]]",
        "- [[50_Operations/independent-evidence-gate.json|Independent Evidence Gate]]",
        "- [[50_Operations/skill-readiness-audit.json|Skill Readiness Audit]]",
        "- [[50_Operations/skill-goal-objective-audit.json|Skill Goal Objective Audit]]",
        "",
        "## 动作包完整性快照",
        "",
        "- independent action pack 必须带 `clip_boundary`，包括 S004 accepted_start、S005 current_clip、S006 reserved_for_later，以及 `phone UI in S005` / `S006 opened before accepted S005 observed_end_state` 等泄漏禁区。",
        "- independent action pack 还必须带 `dispatch_packet_ready`, `source_prompt_sha256`, `source_prompt_sha256_matches`, `capture_template_ready`，确保 REG-010/011/012 只发送 tested-agent-visible prompt。",
        "- human decision action pack 必须带 `decision_review_packet`，并暴露 `future_beat_reserved`, `project_and_layer_checkpoint_stated`, `DGER-REG-009-PROTOCOL-001` 等人审证据标记。",
        "- human decision action pack 还必须带 `source_artifact_integrity`, `sha256_matches`, `authorization_gate`，并保持 live preview 未打开。",
        "",
        "## 闭环顺序",
        "",
        "| 顺序 | phase | REG | source |",
        "| --- | --- | --- | --- |",
    ]
    for index, phase in enumerate(board.get("closure_sequence", []), start=1):
        if not isinstance(phase, dict):
            continue
        regression_ids = ", ".join(f"`{item}`" for item in phase.get("regression_ids", []))
        lines.append(
            f"| {index} | `{phase.get('id')}` | {regression_ids} | `{phase.get('source_action_pack')}` |"
        )

    lines.extend(
        [
            "",
            "## 禁止捷径",
            "",
            "- 不要写 independent-results。",
            "- 不要写 decision ledger。",
            "- 不要 patch installed skills。",
            "- 不要写 canon。",
            "- 不要启用 runtime router。",
            "- 不要宣布目标完成。",
            "",
            "## 验证",
            "",
            "```bash",
            "python3 scripts/generate_obsidian_skill_gate_closure_board.py --check",
            "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
            "python3 scripts/validate_obsidian_skill_knowledge_base.py",
            "```",
        ]
    )
    return "\n".join(lines) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill gate closure board."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated_board = build_gate_closure_board()
    generated_guide = build_guide(generated_board)

    if args.write:
        BOARD_PATH.write_text(normalized_json(generated_board), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {BOARD_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if not BOARD_PATH.exists():
            failures.append("skill gate closure board is missing")
        elif read_existing(BOARD_PATH) != generated_board:
            failures.append("skill gate closure board is out of date")
        if not GUIDE_PATH.exists():
            failures.append("skill gate closure board guide is missing")
        elif GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("skill gate closure board guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_skill_gate_closure_board.py --write")
            return 1
        print("skill gate closure board ok: 5 remaining gates")
        return 0

    print(normalized_json(generated_board), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
