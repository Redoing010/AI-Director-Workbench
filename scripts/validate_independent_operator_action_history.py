#!/usr/bin/env python3
"""Validate independent operator action history."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_HISTORY_PATH = ROOT / "app-interface" / "exports" / "independent-operator-action-history.current.json"
ACTION_JOURNAL_PATH = ROOT / "app-interface" / "exports" / "independent-operator-action-journal.current.json"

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


def by_action_id(actions: list[dict]) -> dict[str, dict]:
    return {action["action_id"]: action for action in actions}


def validate_receipt(receipt: dict, action: dict, expected_run_id: str, expected_project_id: str) -> None:
    action_id = action["action_id"]
    require(receipt["receipt_status"] == "recorded", f"{action_id}: receipt status mismatch")
    require(receipt["run_id"] == expected_run_id, f"{action_id}: run mismatch")
    require(receipt["project_id"] == expected_project_id, f"{action_id}: project mismatch")
    require(receipt["action_id"] == action_id, f"{action_id}: action id mismatch")
    require(receipt["regression_id"] == action["regression_id"], f"{action_id}: regression id mismatch")
    require(receipt["action_type"] == action["action_type"], f"{action_id}: action type mismatch")
    metadata = receipt["receipt_metadata"]
    for key in ["operator_id", "receipt_time", "source_agent_id", "notes"]:
        require(key in metadata, f"{action_id}: missing receipt metadata {key}")
    snapshot = receipt["action_snapshot"]
    require(snapshot["source_event_id"] == action["source_event_id"], f"{action_id}: source event id mismatch")
    require(snapshot["source_event_type"] == action["source_event_type"], f"{action_id}: source event type mismatch")
    require(snapshot["copy_source_path"] == action["copy_source"]["path"], f"{action_id}: copy source path mismatch")
    require(snapshot["command_after_completion"] == action["command_after_completion"], f"{action_id}: command mismatch")
    policy = receipt["write_policy"]
    require(policy["no_dispatch_text_storage"] is True, f"{action_id}: dispatch text storage guard missing")
    require(policy["no_raw_output_storage"] is True, f"{action_id}: raw output storage guard missing")
    require(policy["forbidden_capture_write"] == action["write_boundary"]["allowed_direct_write"], f"{action_id}: capture guard mismatch")
    require(policy["forbidden_result_write"] == action["write_boundary"]["forbidden_direct_write"], f"{action_id}: result guard mismatch")


def validate_summary(history: dict) -> None:
    receipts = history["receipts"]
    summary = history["summary"]
    action_types = [receipt["action_type"] for receipt in receipts]
    require(summary["total_receipts"] == len(receipts), "total receipt count mismatch")
    require(summary["recorded_receipt_count"] == len(receipts), "recorded receipt count mismatch")
    require(summary["dispatch_sent_count"] == action_types.count("send_dispatch_to_tested_agent"), "dispatch sent count mismatch")
    require(summary["capture_import_recorded_count"] == action_types.count("import_capture_outputs"), "capture import count mismatch")
    require(summary["sample_fixture_count"] == 0, "sample fixtures must not enter history")
    require(summary["dispatch_text_embedded"] is False, "history must not embed dispatch text")
    require(summary["raw_output_embedded"] is False, "history must not embed raw output")
    require(summary["direct_capture_write_allowed"] is False, "history must not allow capture writes")
    require(summary["direct_result_write_allowed"] is False, "history must not allow result writes")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", default=rel(DEFAULT_HISTORY_PATH))
    args = parser.parse_args()
    history_path = resolve(args.input)
    require(history_path.exists(), f"missing {rel(history_path)}")
    history = load_json(history_path)
    action_journal = load_json(ACTION_JOURNAL_PATH)

    require(history["schema_version"] == "ai-video-independent-operator-action-history-v1", "wrong schema_version")
    require(history["run_id"] == action_journal["run_id"], "run_id mismatch")
    require(history["project_id"] == action_journal["project_id"], "project_id mismatch")
    require_source_file(history["source_artifacts"]["action_journal"], ACTION_JOURNAL_PATH)
    actions = by_action_id(action_journal["action_queue"])
    seen = set()
    for receipt in history["receipts"]:
        receipt_id = receipt["receipt_id"]
        require(receipt_id not in seen, f"duplicate receipt {receipt_id}")
        seen.add(receipt_id)
        require(receipt["action_id"] in actions, f"{receipt_id}: unknown action_id")
        validate_receipt(receipt, actions[receipt["action_id"]], history["run_id"], history["project_id"])

    validate_summary(history)
    policy = history["history_policy"]
    require(policy["records_metadata_only"] is True, "history must record metadata only")
    require("never by action receipt history" in policy["capture_write_rule"], "capture write rule mismatch")
    require("import_independent_capture_outputs.py" in policy["result_write_rule"], "result write rule mismatch")
    payload_text = json.dumps(history, ensure_ascii=False)
    leaks = [marker for marker in FORBIDDEN_PAYLOAD_MARKERS if marker in payload_text]
    require(not leaks, f"history leaks forbidden payload markers {leaks}")
    print(f"validated independent operator action history: {len(history['receipts'])} receipts")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
