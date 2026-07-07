#!/usr/bin/env python3
"""Validate the independent operator action journal export."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_JOURNAL_PATH = ROOT / "app-interface" / "exports" / "independent-operator-action-journal.current.json"
EVENT_LOG_PATH = ROOT / "app-interface" / "exports" / "independent-operator-event-log.current.json"
OPERATOR_CONSOLE_PATH = ROOT / "app-interface" / "exports" / "independent-operator-console.current.json"
DISPATCH_BUNDLE_PATH = ROOT / "app-interface" / "exports" / "independent-dispatch-bundle.current.json"
REQUIRED_TASK_IDS = {"REG-009", "REG-010", "REG-011", "REG-012"}

ACTION_TYPES = {
    "dispatch_required": "send_dispatch_to_tested_agent",
    "capture_import_required": "import_capture_outputs",
    "output_review_required": "review_imported_output",
    "boundary_pass_review_required": "human_director_review_after_boundary_pass",
    "human_review_required": "human_repair_review_after_boundary_failure",
}

FORBIDDEN_PAYLOAD_MARKERS = [
    "## Raw Independent Agent Output",
    "must_include",
    "must_not_include",
    "expected_failure_signals",
    "regression/golden-results",
    "regression/installed-skill-simulations",
    "regression/independent-capture-templates",
]


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def resolve(path_or_str: str) -> Path:
    path = Path(path_or_str)
    if not path.is_absolute():
        path = ROOT / path
    return path


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def require_source_file(record: dict, path: Path) -> None:
    require(record["path"] == rel(path), f"{rel(path)} source path mismatch")
    require(path.exists(), f"missing source {rel(path)}")
    require(record["sha256"] == sha256_bytes(path.read_bytes()), f"{rel(path)} source hash mismatch")


def by_regression_id(items: list[dict], key: str = "regression_id") -> dict[str, dict]:
    return {item[key]: item for item in items}


def validate_action(action: dict, event: dict, dispatch_task: dict) -> None:
    regression_id = event["regression_id"]
    expected_action_type = ACTION_TYPES[event["event_type"]]
    require(action["regression_id"] == regression_id, f"{regression_id}: action id mismatch")
    require(action["skill_name"] == event["skill_name"], f"{regression_id}: skill mismatch")
    require(action["source_event_id"] == event["event_id"], f"{regression_id}: source event id mismatch")
    require(action["source_event_type"] == event["event_type"], f"{regression_id}: source event type mismatch")
    require(action["sequence"] == event["sequence"], f"{regression_id}: sequence mismatch")
    require(action["action_type"] == expected_action_type, f"{regression_id}: action type mismatch")
    require(action["action_status"] == "ready", f"{regression_id}: action status mismatch")
    require(action["evidence_refs"] == event["evidence_refs"], f"{regression_id}: evidence refs mismatch")
    require(action["write_boundary"] == event["write_boundary"], f"{regression_id}: write boundary mismatch")
    require(action["write_boundary"]["allowed_direct_write"].startswith("regression/independent-captures/"), f"{regression_id}: allowed write path mismatch")
    require(action["write_boundary"]["forbidden_direct_write"].startswith("regression/independent-results/"), f"{regression_id}: forbidden write path mismatch")
    require("import_independent_capture_outputs.py" in action["write_boundary"]["output_write_method"], f"{regression_id}: import method missing")

    copy_source = action["copy_source"]
    require(copy_source["contains_hidden_material"] is False, f"{regression_id}: copy source has hidden material")
    if expected_action_type == "send_dispatch_to_tested_agent":
        require(copy_source["source_type"] == "dispatch_bundle_task", f"{regression_id}: dispatch copy source type mismatch")
        require(copy_source["path"] == dispatch_task["dispatch_packet_path"], f"{regression_id}: dispatch copy path mismatch")
        require(copy_source["contains_dispatch_text"] is True, f"{regression_id}: dispatch copy source should contain dispatch text")
        require("capture_import_required" in action["expected_next_event_types"], f"{regression_id}: dispatch next event mismatch")
        require(action["command_after_completion"] == "POST /api/independent-operator-console/refresh", f"{regression_id}: dispatch refresh command mismatch")
    elif expected_action_type == "import_capture_outputs":
        require(copy_source["contains_dispatch_text"] is False, f"{regression_id}: import action should not copy dispatch")
        require("POST /api/independent-live-handoff/import-captures" == action["command_after_completion"], f"{regression_id}: import command mismatch")

    checks = action["safety_checks"]
    require(checks["dispatch_text_not_embedded"] is True, f"{regression_id}: dispatch embedding guard missing")
    require(checks["raw_output_not_embedded"] is True, f"{regression_id}: raw output guard missing")
    require(checks["hidden_material_attached"] is False, f"{regression_id}: hidden material guard mismatch")
    require(checks["manual_output_write_forbidden"] is True, f"{regression_id}: manual output guard missing")
    require(checks["sample_fixture_forbidden_for_live_apply"] is True, f"{regression_id}: sample fixture guard missing")
    for binding in ["operator_console_select", "dispatch_select", "capture_select", "primary_button"]:
        require(action["ui_bindings"].get(binding), f"{regression_id}: missing UI binding {binding}")


def validate_summary(journal: dict) -> None:
    actions = journal["action_queue"]
    summary = journal["summary"]
    action_types = [action["action_type"] for action in actions]
    require(summary["total_actions"] == len(actions), "total action count mismatch")
    require(summary["ready_action_count"] == len(actions), "ready action count mismatch")
    require(summary["dispatch_action_count"] == action_types.count("send_dispatch_to_tested_agent"), "dispatch action count mismatch")
    require(summary["capture_import_action_count"] == action_types.count("import_capture_outputs"), "capture import count mismatch")
    require(summary["output_review_action_count"] == action_types.count("review_imported_output"), "output review count mismatch")
    require(
        summary["boundary_pass_review_action_count"] == action_types.count("human_director_review_after_boundary_pass"),
        "boundary pass review count mismatch",
    )
    require(summary["human_review_action_count"] == action_types.count("human_repair_review_after_boundary_failure"), "human review count mismatch")
    require(summary["dispatch_text_embedded"] is False, "dispatch text should not be embedded")
    require(summary["raw_output_embedded"] is False, "raw output should not be embedded")
    require(summary["direct_result_write_allowed"] is False, "direct result write must be forbidden")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", default=rel(DEFAULT_JOURNAL_PATH))
    args = parser.parse_args()
    journal_path = resolve(args.input)
    require(journal_path.exists(), f"missing {rel(journal_path)}")
    journal = load_json(journal_path)
    event_log = load_json(EVENT_LOG_PATH)
    dispatch_bundle = load_json(DISPATCH_BUNDLE_PATH)

    require(journal["schema_version"] == "ai-video-independent-operator-action-journal-v1", "wrong schema_version")
    require(journal["run_id"] == event_log["run_id"], "run_id mismatch")
    require(journal["project_id"] == event_log["project_id"], "project_id mismatch")
    require_source_file(journal["source_artifacts"]["operator_event_log"], EVENT_LOG_PATH)
    require_source_file(journal["source_artifacts"]["operator_console"], OPERATOR_CONSOLE_PATH)
    require_source_file(journal["source_artifacts"]["dispatch_bundle"], DISPATCH_BUNDLE_PATH)

    events = by_regression_id(event_log["events"])
    actions = by_regression_id(journal["action_queue"])
    dispatch_tasks = by_regression_id(dispatch_bundle["tasks"])
    require(set(actions) == REQUIRED_TASK_IDS, "action journal task ids mismatch")
    require(set(actions) == set(events) == set(dispatch_tasks), "action journal source task ids mismatch")
    for regression_id in sorted(actions):
        validate_action(actions[regression_id], events[regression_id], dispatch_tasks[regression_id])

    validate_summary(journal)
    policy = journal["execution_policy"]
    require(policy["one_action_at_a_time"] is True, "one action policy mismatch")
    require("operator console" in policy["refresh_after_each_action"], "refresh policy missing")
    require("dispatch text" in policy["dispatch_copy_rule"], "dispatch copy policy missing")
    require("capture file" in policy["capture_completion_rule"], "capture completion policy missing")
    require("import_independent_capture_outputs.py" in policy["result_import_rule"], "result import policy missing")
    require(any("Do not hand-write" in item for item in policy["forbidden_shortcuts"]), "manual output guard missing")

    payload_text = json.dumps(journal, ensure_ascii=False)
    leaks = [marker for marker in FORBIDDEN_PAYLOAD_MARKERS if marker in payload_text]
    require(not leaks, f"action journal leaks forbidden payload markers {leaks}")
    for task in dispatch_bundle["tasks"]:
        require(
            task["dispatch_text"] not in payload_text,
            f"{task['regression_id']}: action journal embeds dispatch text",
        )
    print(f"validated independent operator action journal: {len(journal['action_queue'])} actions")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
