from __future__ import annotations

import hashlib
import json

from obsidian_skill_knowledge_base_config import KB, ROOT


PACK_PATH = KB / "50_Operations" / "human-decision-action-pack.json"
GUIDE_PATH = KB / "70_Guides" / "human-decision-action-pack.zh.md"

REQUIRED_PENDING_DECISIONS = {
    "REG-001": "record_skill_gap",
    "REG-009": "promote_as_skill_evidence",
}
REQUIRED_GUIDE_MARKERS = {
    "人工决策动作包",
    "REG-001",
    "REG-009",
    "record_skill_gap",
    "promote_as_skill_evidence",
    "choose_when",
    "downstream_effect",
    "risk_if_wrong",
    "future_beat_reserved",
    "project_and_layer_checkpoint_stated",
    "DGER-REG-009-PROTOCOL-001",
    "只生成 dry-run preview",
    "不要写 decision ledger",
    "不要 patch installed skills",
    "python3 scripts/generate_director_goal_human_decision_request.py",
    "python3 scripts/validate_director_goal_human_decision_request.py",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "source_artifact_integrity",
    "sha256_matches",
    "authorization_status",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def _sha256(path: str) -> str:
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def main() -> int:
    failures: list[str] = []

    if not PACK_PATH.is_file():
        failures.append("missing human decision action pack: 50_Operations/human-decision-action-pack.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing human decision action guide: 70_Guides/human-decision-action-pack.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    from generate_obsidian_human_decision_action_pack import (
        build_human_decision_action_pack,
    )

    pack = json.loads(PACK_PATH.read_text(encoding="utf-8"))
    generated = build_human_decision_action_pack()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")

    if pack != generated:
        failures.append("human decision action pack is out of date")

    if pack.get("id") != "ai-director-human-decision-action-pack":
        failures.append("human decision action pack id mismatch")
    if pack.get("status") != "awaiting_human_director_decisions":
        failures.append("human decision action pack status mismatch")
    if pack.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if pack.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")
    if pack.get("decision_ledger_apply_allowed") is not False:
        failures.append("decision_ledger_apply_allowed must remain false")
    if pack.get("direct_result_write_allowed") is not False:
        failures.append("direct_result_write_allowed must remain false")
    if pack.get("direct_skill_write_allowed") is not False:
        failures.append("direct_skill_write_allowed must remain false")

    source_integrity = pack.get("source_artifact_integrity")
    if not isinstance(source_integrity, list):
        failures.append("source_artifact_integrity must be a list")
        source_integrity = []
    integrity_by_role = {
        str(entry.get("role")): entry
        for entry in source_integrity
        if isinstance(entry, dict)
    }
    for role in [
        "human_decision_console_json",
        "director_goal_evidence_decision_pack",
        "director_goal_review_decision_ledger",
        "current_human_preview_request",
        "current_human_preview",
        "markdown_export",
        "authorization_request",
        "ledger_apply_gate",
    ]:
        entry = integrity_by_role.get(role)
        if not isinstance(entry, dict):
            failures.append(f"source_artifact_integrity missing role: {role}")
            continue
        path = str(entry.get("path", ""))
        if not path or not (ROOT / path).is_file():
            failures.append(f"{role}: path must point to an existing file")
            continue
        if entry.get("exists") is not True:
            failures.append(f"{role}: exists must be true")
        if entry.get("actual_sha256") != _sha256(path):
            failures.append(f"{role}: actual_sha256 mismatch")
        if entry.get("declared_sha256"):
            if entry.get("sha256_matches") is not True:
                failures.append(f"{role}: sha256_matches must be true")
        else:
            if entry.get("sha256_matches") is not None:
                failures.append(f"{role}: sha256_matches must be null when no declared sha exists")

    authorization_gate = pack.get("authorization_gate")
    if not isinstance(authorization_gate, dict):
        failures.append("authorization_gate must be an object")
        authorization_gate = {}
    if authorization_gate.get("authorization_status") != "pending_human_apply_authorization":
        failures.append("authorization_gate.authorization_status mismatch")
    if authorization_gate.get("ready_for_live_decision_request_preview") is not False:
        failures.append("authorization_gate.ready_for_live_decision_request_preview must be false")
    if "AUTHORIZE_DIRECTOR_GOAL_DECISION::" not in str(
        authorization_gate.get("confirmation_phrase_required", "")
    ):
        failures.append("authorization_gate confirmation phrase missing")

    pending_ids = set(_string_list(pack.get("pending_human_decision_ids")))
    for regression_id in sorted(set(REQUIRED_PENDING_DECISIONS) - pending_ids):
        failures.append(f"missing pending human decision id: {regression_id}")
    if pack.get("pending_human_decision_count") != len(REQUIRED_PENDING_DECISIONS):
        failures.append("pending_human_decision_count must equal 2")
    if pack.get("recorded_decision_count") != 0:
        failures.append("recorded_decision_count must remain 0")

    tasks = pack.get("tasks")
    if not isinstance(tasks, list):
        failures.append("tasks must be a list")
        tasks = []

    tasks_by_id = {
        str(task.get("regression_id")): task
        for task in tasks
        if isinstance(task, dict)
    }
    for regression_id, expected_outcome in sorted(REQUIRED_PENDING_DECISIONS.items()):
        task = tasks_by_id.get(regression_id)
        if not task:
            failures.append(f"missing human decision task: {regression_id}")
            continue

        if task.get("recommended_outcome") != expected_outcome:
            failures.append(f"{regression_id}: recommended_outcome mismatch")
        if task.get("next_operator_action") != "prepare_human_decision_preview":
            failures.append(f"{regression_id}: next_operator_action mismatch")
        if task.get("recorded_decision_exists") is not False:
            failures.append(f"{regression_id}: recorded_decision_exists must be false")
        if task.get("live_apply_allowed_by_pack") is not False:
            failures.append(f"{regression_id}: live_apply_allowed_by_pack must be false")
        if task.get("skill_patch_allowed") is not False:
            failures.append(f"{regression_id}: skill_patch_allowed must be false")
        if task.get("canon_write_allowed") is not False:
            failures.append(f"{regression_id}: canon_write_allowed must be false")
        if task.get("direct_result_write_allowed") is not False:
            failures.append(f"{regression_id}: direct_result_write_allowed must be false")

        review_packet = task.get("decision_review_packet")
        if not isinstance(review_packet, dict):
            failures.append(f"{regression_id}: decision_review_packet must be an object")
            review_packet = {}
        if review_packet.get("recommended_outcome") != expected_outcome:
            failures.append(f"{regression_id}: decision_review_packet recommended_outcome mismatch")
        if review_packet.get("decision_option_count") != 5:
            failures.append(f"{regression_id}: decision_review_packet decision_option_count must equal 5")
        recommended_option = review_packet.get("recommended_option")
        if not isinstance(recommended_option, dict):
            failures.append(f"{regression_id}: decision_review_packet recommended_option must be an object")
            recommended_option = {}
        if recommended_option.get("outcome") != expected_outcome:
            failures.append(f"{regression_id}: recommended_option outcome mismatch")
        for field in [
            "choose_when",
            "downstream_effect",
            "risk_if_wrong",
            "requires_before_apply",
        ]:
            if not recommended_option.get(field):
                failures.append(f"{regression_id}: recommended_option missing {field}")

        preview = task.get("dry_run_preview")
        if not isinstance(preview, dict):
            failures.append(f"{regression_id}: dry_run_preview must be an object")
            preview = {}
        if preview.get("request_dry_run") is not True:
            failures.append(f"{regression_id}: dry_run_preview request_dry_run must be true")
        if preview.get("request_sample_fixture") is not False:
            failures.append(f"{regression_id}: dry_run_preview request_sample_fixture must be false")
        if preview.get("preview_applied") is not False:
            failures.append(f"{regression_id}: dry_run_preview preview_applied must be false")
        if preview.get("target_ledger_path") != "app-interface/exports/director-goal-review-decision-ledger.current.json":
            failures.append(f"{regression_id}: dry_run_preview ledger path mismatch")
        safety_checks = preview.get("safety_checks")
        if not isinstance(safety_checks, dict):
            failures.append(f"{regression_id}: dry_run_preview safety_checks must be an object")
            safety_checks = {}
        for check_name in [
            "capture_not_written",
            "result_not_written",
            "canon_not_written",
            "skill_not_written",
            "sample_fixture_not_applied",
        ]:
            if safety_checks.get(check_name) is not True:
                failures.append(f"{regression_id}: dry_run_preview safety check failed: {check_name}")
        if "Dry run only" not in str(preview.get("next_operator_action", "")):
            failures.append(f"{regression_id}: dry_run_preview next action must stay dry-run only")

        for field in [
            "project_id",
            "skill_name",
            "decision_role",
            "recommendation_confidence",
            "summary",
            "allowed_outcomes",
            "request_preview_command",
            "request_validation_command",
            "ledger_apply_gate",
            "forbidden_shortcuts",
        ]:
            if not task.get(field):
                failures.append(f"{regression_id}: missing field {field}")

        request_command = str(task.get("request_preview_command", ""))
        if "generate_director_goal_human_decision_request.py" not in request_command:
            failures.append(f"{regression_id}: request command missing generator")
        if "--live" in request_command:
            failures.append(f"{regression_id}: request command must not be live")
        if f"--regression-id {regression_id}" not in request_command:
            failures.append(f"{regression_id}: request command missing regression id")
        if f"--review-outcome {expected_outcome}" not in request_command:
            failures.append(f"{regression_id}: request command missing recommended outcome")

        if task.get("request_validation_command") != "python3 scripts/validate_director_goal_human_decision_request.py":
            failures.append(f"{regression_id}: request validation command mismatch")

        forbidden_shortcuts = " ".join(_string_list(task.get("forbidden_shortcuts")))
        for marker in [
            "no decision ledger write",
            "no direct skill patch",
            "no canon write",
            "no independent-results write",
            "no sample fixture promotion",
        ]:
            if marker not in forbidden_shortcuts:
                failures.append(f"{regression_id}: missing forbidden shortcut marker {marker}")

    for marker in REQUIRED_GUIDE_MARKERS:
        if marker not in guide_text:
            failures.append(f"human decision guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "human decision action pack is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_human_decision_action_pack.py --write")
        return 1

    print(
        "obsidian human decision action pack ok: "
        f"{pack.get('pending_human_decision_count')} pending decisions"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
