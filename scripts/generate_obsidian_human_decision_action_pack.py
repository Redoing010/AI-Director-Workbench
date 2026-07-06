from __future__ import annotations

import argparse
import hashlib
import json
from argparse import Namespace
from pathlib import Path
from typing import Optional

from apply_director_goal_review_decision import build_preview
from generate_director_goal_human_decision_request import build_request
from obsidian_skill_knowledge_base_config import KB, ROOT


CONSOLE_PATH = ROOT / "app-interface" / "exports" / "director-goal-human-decision-console.current.json"
LEDGER_PATH = ROOT / "app-interface" / "exports" / "director-goal-review-decision-ledger.current.json"
MARKDOWN_CONSOLE_PATH = ROOT / "docs" / "director-goal-human-decision-console.current.md"
AUTHORIZATION_REQUEST_PATH = ROOT / "docs" / "director-goal-human-verdict-authorization-request.current.md"
LEDGER_APPLY_GATE_PATH = ROOT / "docs" / "director-goal-human-verdict-ledger-apply-gate.current.md"
PACK_PATH = KB / "50_Operations" / "human-decision-action-pack.json"
GUIDE_PATH = KB / "70_Guides" / "human-decision-action-pack.zh.md"

POST_DECISION_PREVIEW_COMMAND_SEQUENCE = [
    "python3 scripts/generate_director_goal_human_decision_request.py --regression-id REG-001 --review-outcome record_skill_gap",
    "python3 scripts/validate_director_goal_human_decision_request.py",
    "python3 scripts/generate_director_goal_human_decision_request.py --regression-id REG-009 --review-outcome promote_as_skill_evidence",
    "python3 scripts/validate_director_goal_human_decision_request.py",
    "python3 scripts/validate_director_goal_human_decision_console.py",
    "python3 scripts/generate_obsidian_human_decision_action_pack.py --check",
    "python3 scripts/validate_obsidian_human_decision_action_pack.py",
]

FORBIDDEN_SHORTCUTS = [
    "no decision ledger write",
    "no direct skill patch",
    "no canon write",
    "no independent-results write",
    "no sample fixture promotion",
    "no live apply from Obsidian action pack",
]


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _source_integrity_entry(
    role: str,
    path: str,
    declared_sha256: Optional[str] = None,
) -> dict[str, object]:
    full_path = ROOT / path
    exists = full_path.is_file()
    actual_sha256 = _sha256(full_path) if exists else ""
    sha256_matches = None
    if declared_sha256:
        sha256_matches = exists and actual_sha256 == declared_sha256
    return {
        "role": role,
        "path": path,
        "exists": exists,
        "declared_sha256": declared_sha256 or "",
        "actual_sha256": actual_sha256,
        "sha256_matches": sha256_matches,
    }


def _build_source_artifact_integrity(console: dict[str, object]) -> list[dict[str, object]]:
    source_artifacts = console.get("source_artifacts", {})
    if not isinstance(source_artifacts, dict):
        source_artifacts = {}

    entries = [
        _source_integrity_entry(
            "human_decision_console_json",
            str(CONSOLE_PATH.relative_to(ROOT)),
        )
    ]
    for role in [
        "director_goal_evidence_decision_pack",
        "director_goal_review_decision_ledger",
        "current_human_preview_request",
        "current_human_preview",
        "markdown_export",
    ]:
        artifact = source_artifacts.get(role, {})
        if not isinstance(artifact, dict):
            artifact = {}
        path = str(artifact.get("path", ""))
        entries.append(
            _source_integrity_entry(
                role,
                path,
                str(artifact.get("sha256", "")) if artifact.get("sha256") else None,
            )
        )

    entries.extend(
        [
            _source_integrity_entry(
                "authorization_request",
                str(AUTHORIZATION_REQUEST_PATH.relative_to(ROOT)),
            ),
            _source_integrity_entry(
                "ledger_apply_gate",
                str(LEDGER_APPLY_GATE_PATH.relative_to(ROOT)),
            ),
        ]
    )
    return entries


def _markdown_field(path: Path, field: str) -> str:
    prefix = f"- {field}: `"
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith(prefix) and line.endswith("`"):
            return line.removeprefix(prefix)[:-1]
    return ""


def _build_authorization_gate() -> dict[str, object]:
    ready_text = _markdown_field(AUTHORIZATION_REQUEST_PATH, "ready_for_live_decision_request_preview")
    return {
        "source_path": str(AUTHORIZATION_REQUEST_PATH.relative_to(ROOT)),
        "authorization_status": _markdown_field(AUTHORIZATION_REQUEST_PATH, "authorization_status"),
        "authorization_id": _markdown_field(AUTHORIZATION_REQUEST_PATH, "authorization_id"),
        "regression_id": _markdown_field(AUTHORIZATION_REQUEST_PATH, "regression_id"),
        "selected_outcome": _markdown_field(AUTHORIZATION_REQUEST_PATH, "selected_outcome"),
        "decision_id": _markdown_field(AUTHORIZATION_REQUEST_PATH, "decision_id"),
        "ready_for_live_decision_request_preview": ready_text == "True",
        "confirmation_phrase_required": _markdown_field(
            AUTHORIZATION_REQUEST_PATH,
            "confirmation_phrase_required",
        ),
        "ledger_apply_gate_path": str(LEDGER_APPLY_GATE_PATH.relative_to(ROOT)),
    }


def _decision_role(outcome: str) -> str:
    if outcome == "record_skill_gap":
        return "gap_evidence_gate"
    if outcome == "promote_as_skill_evidence":
        return "confidence_evidence_gate"
    if outcome == "revise_skill_protocol":
        return "protocol_revision_gate"
    if outcome == "reject_as_unusable":
        return "rejection_gate"
    return "pending_gate"


def _recorded_decisions_by_id(ledger: dict[str, object]) -> dict[str, dict[str, object]]:
    decisions = ledger.get("decisions", [])
    if not isinstance(decisions, list):
        return {}
    return {
        str(decision.get("regression_id")): decision
        for decision in decisions
        if isinstance(decision, dict)
    }


def _dry_run_preview_summary(regression_id: str, recommended_outcome: str) -> dict[str, object]:
    request = build_request(
        Namespace(
            regression_id=regression_id,
            review_outcome=recommended_outcome,
            decision_id="",
            reviewer_id="human-director-pending",
            review_time="pending-human-director-approval",
            notes=["HUMAN_DIRECTOR_DECISION_CONSOLE", "OBSIDIAN_DRY_RUN_PREVIEW"],
            decision_summary="",
            override_reason="",
            live=False,
            output="",
        )
    )
    preview = build_preview(request, applied=False)
    return {
        "decision_id": request["decision_id"],
        "request_schema_version": request["schema_version"],
        "request_review_outcome": request["review_outcome"],
        "request_dry_run": request["dry_run"],
        "request_sample_fixture": request["sample_fixture"],
        "preview_schema_version": preview["schema_version"],
        "preview_applied": preview["applied"],
        "target_ledger_path": preview["target_ledger_path"],
        "next_operator_action": preview["next_operator_action"],
        "safety_checks": {
            "ledger_write_only": preview["safety_checks"]["ledger_write_only"],
            "capture_not_written": preview["safety_checks"]["capture_not_written"],
            "result_not_written": preview["safety_checks"]["result_not_written"],
            "canon_not_written": preview["safety_checks"]["canon_not_written"],
            "skill_not_written": preview["safety_checks"]["skill_not_written"],
            "sample_fixture_not_applied": preview["safety_checks"]["sample_fixture_not_applied"],
        },
    }


def _decision_review_packet(card: dict[str, object]) -> dict[str, object]:
    recommended_option = card.get("recommended_option")
    if not isinstance(recommended_option, dict):
        recommended_option = {}
    return {
        "recommended_outcome": card.get("recommended_outcome"),
        "decision_option_count": card.get("decision_option_count"),
        "missing_or_partial_evidence": card.get("missing_or_partial_evidence", []),
        "protocol_followup_ids": card.get("protocol_followup_ids", []),
        "recommended_option": {
            "outcome": recommended_option.get("outcome"),
            "choose_when": recommended_option.get("choose_when", []),
            "downstream_effect": recommended_option.get("downstream_effect", []),
            "risk_if_wrong": recommended_option.get("risk_if_wrong", ""),
            "requires_before_apply": recommended_option.get("requires_before_apply", []),
        },
    }


def _build_task(card: dict[str, object], recorded_decision: dict[str, object] | None) -> dict[str, object]:
    regression_id = str(card.get("regression_id", ""))
    recommended_outcome = str(card.get("recommended_outcome", ""))
    return {
        "regression_id": regression_id,
        "project_id": card.get("project_id"),
        "skill_name": card.get("skill_name"),
        "active_layers": card.get("active_layers", []),
        "decision_role": _decision_role(recommended_outcome),
        "next_operator_action": "prepare_human_decision_preview",
        "recommended_outcome": recommended_outcome,
        "recommendation_confidence": card.get("recommendation_confidence"),
        "summary": card.get("director_verdict_summary"),
        "missing_or_partial_evidence": card.get("missing_or_partial_evidence", []),
        "protocol_followup_ids": card.get("protocol_followup_ids", []),
        "allowed_outcomes": card.get("allowed_outcomes", []),
        "recorded_decision_exists": recorded_decision is not None,
        "recorded_decision_id": recorded_decision.get("decision_id", "") if recorded_decision else "",
        "decision_review_packet": _decision_review_packet(card),
        "dry_run_preview": _dry_run_preview_summary(regression_id, recommended_outcome),
        "request_preview_command": (
            "python3 scripts/generate_director_goal_human_decision_request.py "
            f"--regression-id {regression_id} --review-outcome {recommended_outcome}"
        ),
        "request_validation_command": "python3 scripts/validate_director_goal_human_decision_request.py",
        "ledger_apply_gate": [
            "human_director_explicitly_confirms_this_card",
            "reviewer_id_is_not_pending",
            "review_time_is_not_pending",
            "dry_run_is_false",
            "sample_fixture_is_false",
            "apply_confirm_is_true",
            "request_passes_validate_director_goal_review_decision_request",
            "separate_explicit_apply_action_required",
        ],
        "live_apply_allowed_by_pack": False,
        "skill_patch_allowed": False,
        "canon_write_allowed": False,
        "prompt_generation_allowed": False,
        "direct_result_write_allowed": False,
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
    }


def build_human_decision_action_pack() -> dict[str, object]:
    console = read_json(CONSOLE_PATH)
    ledger = read_json(LEDGER_PATH)
    recorded = _recorded_decisions_by_id(ledger)
    cards = [
        card for card in console.get("decision_cards", [])
        if isinstance(card, dict) and str(card.get("regression_id")) in {"REG-001", "REG-009"}
    ]
    tasks = [_build_task(card, recorded.get(str(card.get("regression_id")))) for card in cards]
    pending_tasks = [task for task in tasks if task["recorded_decision_exists"] is False]

    return {
        "id": "ai-director-human-decision-action-pack",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "status": "awaiting_human_director_decisions",
        "console_status": console.get("console_status"),
        "pending_human_decision_ids": [str(task["regression_id"]) for task in pending_tasks],
        "pending_human_decision_count": len(pending_tasks),
        "recorded_decision_count": ledger.get("summary", {}).get("recorded_decision_count", 0),
        "recommended_outcomes": {
            str(task["regression_id"]): task["recommended_outcome"]
            for task in tasks
        },
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "decision_ledger_apply_allowed": False,
        "direct_result_write_allowed": False,
        "direct_skill_write_allowed": False,
        "canon_write_allowed": False,
        "prompt_generation_allowed": False,
        "gate_policy": {
            "decision_request_mode": "dry_run_preview_only",
            "ledger_write_requires_separate_explicit_apply": True,
            "installed_skill_patch_allowed_after_pack": False,
            "completion_claim_allowed": False,
            "boundary": "This pack makes pending human decisions actionable; it does not record a human decision.",
        },
        "source_paths": {
            "human_decision_console_json": str(CONSOLE_PATH.relative_to(ROOT)),
            "human_decision_console_markdown": str(MARKDOWN_CONSOLE_PATH.relative_to(ROOT)),
            "decision_ledger": str(LEDGER_PATH.relative_to(ROOT)),
            "authorization_request": str(AUTHORIZATION_REQUEST_PATH.relative_to(ROOT)),
            "ledger_apply_gate": str(LEDGER_APPLY_GATE_PATH.relative_to(ROOT)),
        },
        "source_artifact_integrity": _build_source_artifact_integrity(console),
        "authorization_gate": _build_authorization_gate(),
        "post_decision_preview_command_sequence": POST_DECISION_PREVIEW_COMMAND_SEQUENCE,
        "tasks": tasks,
    }


def build_guide(pack: dict[str, object] | None = None) -> str:
    if pack is None:
        pack = build_human_decision_action_pack()

    lines = [
        "# 人工决策动作包",
        "",
        "tags: #human-decision #action-pack #obsidian #skills #zh",
        "",
        "status: human_decision_action_pack_v1",
        "",
        "## 当前状态",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- 状态：`awaiting_human_director_decisions`",
        f"- 待人工决策：`{', '.join(pack['pending_human_decision_ids'])}`",
        "- 这是 dry-run preview 动作包，不是人工决策 ledger。",
        "- 只生成 dry-run preview。",
        "- 不要写 decision ledger。",
        "- 不要 patch installed skills。",
        "",
        "## 推荐决策",
        "",
        "| REG | skill | recommended outcome | action | confidence |",
        "| --- | --- | --- | --- | --- |",
    ]
    for task in pack.get("tasks", []):
        if not isinstance(task, dict):
            continue
        lines.append(
            "| "
            f"`{task['regression_id']}` | "
            f"`{task['skill_name']}` | "
            f"`{task['recommended_outcome']}` | "
            f"`{task['next_operator_action']}` | "
            f"`{task['recommendation_confidence']}` |"
        )

    lines.extend(
        [
            "",
            "## Source Artifact Integrity",
            "",
            "- machine_field: `source_artifact_integrity`",
            "",
            "| role | path | actual_sha256 | sha256_matches |",
            "| --- | --- | --- | --- |",
        ]
    )
    for artifact in pack.get("source_artifact_integrity", []):
        if not isinstance(artifact, dict):
            continue
        lines.append(
            "| "
            f"`{artifact['role']}` | "
            f"`{artifact['path']}` | "
            f"`{artifact['actual_sha256']}` | "
            f"`{artifact['sha256_matches']}` |"
        )

    authorization_gate = pack.get("authorization_gate", {})
    if not isinstance(authorization_gate, dict):
        authorization_gate = {}
    lines.extend(
        [
            "",
            "## Authorization Gate",
            "",
            f"- authorization_status: `{authorization_gate.get('authorization_status', '')}`",
            f"- ready_for_live_decision_request_preview: `{authorization_gate.get('ready_for_live_decision_request_preview')}`",
            f"- confirmation_phrase_required: `{authorization_gate.get('confirmation_phrase_required', '')}`",
        ]
    )

    lines.extend(
        [
            "",
            "## 操作边界",
            "",
            "- REG-001 推荐 `record_skill_gap`，用于记录 skill/protocol gap。",
            "- REG-009 推荐 `promote_as_skill_evidence`，用于记录 cinematic-director 信心证据，但仍保留 protocol followup。",
            "- 任何 live ledger apply 都必须由独立的显式 apply 动作触发。",
            "- 本动作包不能写 canon、不能写 independent-results、不能生成 prompt、不能改 installed skills。",
            "",
            "## Dry-Run Preview 摘要",
            "",
            "| REG | dry_run | applied | target ledger | next action |",
            "| --- | --- | --- | --- | --- |",
        ]
    )
    for task in pack.get("tasks", []):
        if not isinstance(task, dict):
            continue
        preview = task.get("dry_run_preview", {})
        if not isinstance(preview, dict):
            preview = {}
        lines.append(
            "| "
            f"`{task['regression_id']}` | "
            f"`{preview.get('request_dry_run')}` | "
            f"`{preview.get('preview_applied')}` | "
            f"`{preview.get('target_ledger_path')}` | "
            f"{preview.get('next_operator_action', '')} |"
        )

    lines.extend(
        [
            "",
            "## 人审判断依据",
            "",
        ]
    )
    for task in pack.get("tasks", []):
        if not isinstance(task, dict):
            continue
        packet = task.get("decision_review_packet", {})
        if not isinstance(packet, dict):
            packet = {}
        option = packet.get("recommended_option", {})
        if not isinstance(option, dict):
            option = {}
        lines.extend(
            [
                f"### {task['regression_id']} / {task['recommended_outcome']}",
                "",
                f"- missing_or_partial_evidence: `{', '.join(packet.get('missing_or_partial_evidence', [])) or 'none'}`",
                f"- protocol_followup_ids: `{', '.join(packet.get('protocol_followup_ids', [])) or 'none'}`",
                "- choose_when:",
            ]
        )
        lines.extend(f"  - {item}" for item in option.get("choose_when", []))
        lines.append("- downstream_effect:")
        lines.extend(f"  - {item}" for item in option.get("downstream_effect", []))
        lines.extend(
            [
                f"- risk_if_wrong: {option.get('risk_if_wrong', '')}",
                "- requires_before_apply:",
            ]
        )
        lines.extend(f"  - {item}" for item in option.get("requires_before_apply", []))
        lines.append("")

    lines.extend(
        [
            "",
            "## 预览命令",
            "",
            "```bash",
        ]
    )
    lines.extend(str(command) for command in pack.get("post_decision_preview_command_sequence", []))
    lines.extend(
        [
            "```",
            "",
            "## 验证",
            "",
            "```bash",
            "python3 scripts/generate_obsidian_human_decision_action_pack.py --check",
            "python3 scripts/validate_obsidian_human_decision_action_pack.py",
            "```",
        ]
    )
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian human decision action pack."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_human_decision_action_pack()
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
            failures.append("human decision action pack is missing")
        elif read_json(PACK_PATH) != generated:
            failures.append("human decision action pack is out of date")
        if not GUIDE_PATH.exists():
            failures.append("human decision action guide is missing")
        elif GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("human decision action guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_human_decision_action_pack.py --write")
            return 1
        print(
            "human decision action pack ok: "
            f"{generated['pending_human_decision_count']} pending decisions"
        )
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
