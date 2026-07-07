#!/usr/bin/env python3
"""Validate the independent operator event log export."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_EVENT_LOG_PATH = ROOT / "app-interface" / "exports" / "independent-operator-event-log.current.json"
OPERATOR_CONSOLE_PATH = ROOT / "app-interface" / "exports" / "independent-operator-console.current.json"
RUN_BOARD_PATH = ROOT / "app-interface" / "exports" / "independent-run-board.current.json"
LIVE_HANDOFF_PATH = ROOT / "app-interface" / "exports" / "independent-live-handoff.current.json"
REQUIRED_TASK_IDS = {"REG-009", "REG-010", "REG-011", "REG-012"}

EVENT_TYPES = {
    "send_dispatch": "dispatch_required",
    "import_capture": "capture_import_required",
    "review_output": "output_review_required",
    "passed_boundary_check": "boundary_pass_review_required",
    "needs_review": "human_review_required",
}

OPERATOR_ACTIONS = {
    "send_dispatch": "send_dispatch_to_tested_agent",
    "import_capture": "import_capture_outputs",
    "review_output": "review_imported_output",
    "passed_boundary_check": "human_director_review_after_boundary_pass",
    "needs_review": "human_repair_review_after_boundary_failure",
}

FORBIDDEN_PAYLOAD_MARKERS = [
    "## Raw Independent Agent Output",
    "must_include",
    "must_not_include",
    "expected_failure_signals",
    "regression/golden-results",
    "regression/installed-skill-simulations",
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


def by_regression_id(items: list[dict]) -> dict[str, dict]:
    return {item["regression_id"]: item for item in items}


def validate_event(event: dict, console_task: dict) -> None:
    regression_id = console_task["regression_id"]
    stage = console_task["operator_stage"]
    status = console_task["status"]
    dispatch = console_task["dispatch"]
    capture = console_task["capture_submission"]
    requirements = console_task["live_apply_requirements"]
    evidence = event["evidence_refs"]
    write_boundary = event["write_boundary"]
    checks = event["safety_checks"]

    require(event["regression_id"] == regression_id, f"{regression_id}: event id mismatch")
    require(event["skill_name"] == console_task["skill_name"], f"{regression_id}: skill mismatch")
    require(event["operator_stage"] == stage, f"{regression_id}: stage mismatch")
    require(event["event_type"] == EVENT_TYPES[stage], f"{regression_id}: event type mismatch")
    require(event["event_status"] == "open", f"{regression_id}: event status mismatch")
    require(event["required_operator_action"] == OPERATOR_ACTIONS[stage], f"{regression_id}: action mismatch")
    require(evidence["dispatch_packet_path"] == dispatch["dispatch_packet_path"], f"{regression_id}: dispatch path mismatch")
    require(evidence["capture_path"] == capture["target_capture_path"], f"{regression_id}: capture path mismatch")
    require(evidence["output_path"] == capture["target_output_path"], f"{regression_id}: output path mismatch")
    require(
        evidence["capture_raw_output_status"] == status["capture_raw_output_status"],
        f"{regression_id}: capture status mismatch",
    )
    require(
        evidence["capture_raw_output_bytes"] == status["capture_raw_output_bytes"],
        f"{regression_id}: capture bytes mismatch",
    )
    require(evidence["output_status"] == status["output_status"], f"{regression_id}: output status mismatch")
    require(evidence["validation_status"] == status["validation_status"], f"{regression_id}: validation status mismatch")
    require(write_boundary["allowed_direct_write"] == capture["target_capture_path"], f"{regression_id}: allowed write mismatch")
    require(write_boundary["forbidden_direct_write"] == capture["target_output_path"], f"{regression_id}: forbidden write mismatch")
    require(
        write_boundary["output_write_method"] == capture["write_policy"]["output_write_method"],
        f"{regression_id}: output write method mismatch",
    )
    require(checks["capture_first"] is True, f"{regression_id}: capture-first check missing")
    require(dispatch["capture_first"] is True, f"{regression_id}: console capture-first mismatch")
    require(checks["hidden_material_attached"] is False, f"{regression_id}: hidden material check mismatch")
    require(dispatch["hidden_material_attached"] is False, f"{regression_id}: dispatch hidden material mismatch")
    require(checks["sample_fixture_default_true"] is True, f"{regression_id}: sample default check mismatch")
    require(capture["default_sample_fixture"] is True, f"{regression_id}: console sample default mismatch")
    require(checks["live_apply_requires_sample_fixture_false"] is True, f"{regression_id}: sample live guard missing")
    require(requirements["sample_fixture"] is False, f"{regression_id}: live sample requirement mismatch")
    require(checks["live_apply_requires_dry_run_false"] is True, f"{regression_id}: dry-run live guard missing")
    require(requirements["dry_run"] is False, f"{regression_id}: live dry-run requirement mismatch")
    require(checks["manual_output_write_forbidden"] is True, f"{regression_id}: manual output guard missing")
    require(checks["raw_output_not_embedded"] is True, f"{regression_id}: raw output embedding guard missing")


def validate_summary(event_log: dict) -> None:
    events = event_log["events"]
    summary = event_log["summary"]
    event_types = [event["event_type"] for event in events]
    require(summary["total_events"] == len(events), "total event count mismatch")
    require(summary["open_event_count"] == len(events), "open event count mismatch")
    require(summary["dispatch_required_count"] == event_types.count("dispatch_required"), "dispatch count mismatch")
    require(summary["capture_import_required_count"] == event_types.count("capture_import_required"), "capture import count mismatch")
    require(summary["output_review_required_count"] == event_types.count("output_review_required"), "output review count mismatch")
    require(
        summary["boundary_pass_review_required_count"] == event_types.count("boundary_pass_review_required"),
        "boundary pass count mismatch",
    )
    require(summary["human_review_required_count"] == event_types.count("human_review_required"), "human review count mismatch")
    require(summary["raw_output_embedded"] is False, "event log must not embed raw output")
    require(summary["output_direct_write_allowed"] is False, "event log must not allow direct output writes")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", default=rel(DEFAULT_EVENT_LOG_PATH))
    args = parser.parse_args()
    event_log_path = resolve(args.input)
    require(event_log_path.exists(), f"missing {rel(event_log_path)}")
    event_log = load_json(event_log_path)
    console = load_json(OPERATOR_CONSOLE_PATH)

    require(event_log["schema_version"] == "ai-video-independent-operator-event-log-v1", "wrong schema_version")
    require(event_log["run_id"] == console["run_id"], "run_id mismatch")
    require(event_log["project_id"] == console["project_id"], "project_id mismatch")
    require_source_file(event_log["source_artifacts"]["operator_console"], OPERATOR_CONSOLE_PATH)
    require_source_file(event_log["source_artifacts"]["run_board"], RUN_BOARD_PATH)
    require_source_file(event_log["source_artifacts"]["live_handoff"], LIVE_HANDOFF_PATH)

    console_tasks = by_regression_id(console["tasks"])
    events = by_regression_id(event_log["events"])
    require(set(events) == REQUIRED_TASK_IDS, "event log task ids mismatch")
    require(set(events) == set(console_tasks), "event log and console task ids differ")
    for regression_id in sorted(events):
        validate_event(events[regression_id], console_tasks[regression_id])

    validate_summary(event_log)
    require(event_log["audit_policy"]["derived_from_operator_console"] is True, "event log must be derived")
    payload_text = json.dumps(event_log, ensure_ascii=False)
    leaks = [marker for marker in FORBIDDEN_PAYLOAD_MARKERS if marker in payload_text]
    require(not leaks, f"event log leaks forbidden payload markers {leaks}")
    print(f"validated independent operator event log: {len(event_log['events'])} events")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
