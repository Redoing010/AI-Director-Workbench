#!/usr/bin/env python3
"""Validate the independent operator console export."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CONSOLE_PATH = ROOT / "app-interface" / "exports" / "independent-operator-console.current.json"
REQUIRED_TASK_IDS = {"REG-009", "REG-010", "REG-011", "REG-012"}

FORBIDDEN_DISPATCH_MARKERS = [
    "evaluation_rubric",
    "must_include",
    "must_not_include",
    "expected_failure_signals",
    "primary_forward_test",
    "project_diagnosis_card",
    "forward-tests/",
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


def validate_source_file(record: dict) -> None:
    path = resolve(record["path"])
    require(path.exists(), f"missing source artifact {record['path']}")
    require(sha256_bytes(path.read_bytes()) == record["sha256"], f"stale source artifact hash {record['path']}")


def validate_task(task: dict) -> None:
    regression_id = task["regression_id"]
    dispatch = task["dispatch"]
    capture = task["capture_submission"]
    requirements = task["live_apply_requirements"]
    text = dispatch["dispatch_text"]

    require(task["operator_stage"] in {"send_dispatch", "import_capture", "review_output", "passed_boundary_check", "needs_review"}, f"{regression_id}: invalid operator stage")
    require(dispatch["capture_first"] is True, f"{regression_id}: dispatch must be capture-first")
    require(dispatch["hidden_material_attached"] is False, f"{regression_id}: hidden material must not be attached")
    require(f"return_output_to_operator_capture: {capture['target_capture_path']}" in text, f"{regression_id}: capture-first prompt missing")
    require(f"capture_output_to: {capture['target_capture_path']}" in text, f"{regression_id}: dispatch capture path missing")
    require(f"result_output_via_import_only: {capture['target_output_path']}" in text, f"{regression_id}: import-only output path missing")
    require(f"save_output_to: {capture['target_output_path']}" not in text, f"{regression_id}: direct output save instruction present")
    require(f"Save the final answer to `{capture['target_output_path']}`" not in text, f"{regression_id}: direct output write sentence present")
    leaks = [marker for marker in FORBIDDEN_DISPATCH_MARKERS if marker in text]
    require(not leaks, f"{regression_id}: dispatch leaks hidden material {leaks}")

    require(capture["default_sample_fixture"] is True, f"{regression_id}: default sample fixture should stay true")
    require(capture["default_dry_run"] is True, f"{regression_id}: default dry run should stay true")
    require(requirements["sample_fixture"] is False, f"{regression_id}: live apply must require sample_fixture false")
    require(requirements["dry_run"] is False, f"{regression_id}: live apply must require dry_run false")
    require(requirements["raw_agent_output_required"] is True, f"{regression_id}: live apply must require raw output")
    require(requirements["sample_only_marker_forbidden"] is True, f"{regression_id}: live apply must reject sample markers")
    require(capture["target_capture_path"] != capture["target_output_path"], f"{regression_id}: capture/output path collision")
    require("import_independent_capture_outputs.py" in capture["write_policy"]["output_write_method"], f"{regression_id}: import method missing")
    require(task["ui_bindings"]["selected_value"] == regression_id, f"{regression_id}: UI selected value mismatch")
    for marker in ["Submit Capture Preview", "Apply Live Capture"]:
        require(any(marker in step for step in task["operator_steps"]), f"{regression_id}: missing operator step {marker}")


def validate_summary(console: dict) -> None:
    tasks = console["tasks"]
    summary = console["summary"]
    stages = [task["operator_stage"] for task in tasks]
    statuses = [task["status"] for task in tasks]
    require(summary["total_tasks"] == len(tasks), "summary total mismatch")
    require(summary["dispatch_ready_count"] == sum(1 for task in tasks if task["dispatch"]["capture_first"]), "dispatch count mismatch")
    require(summary["pending_agent_output_count"] == sum(1 for status in statuses if status["handoff_status"] == "pending_agent_output"), "pending count mismatch")
    require(summary["capture_ready_count"] == sum(1 for status in statuses if status["capture_raw_output_status"] == "ready"), "capture ready count mismatch")
    require(summary["output_ready_count"] == sum(1 for status in statuses if status["output_status"] == "imported"), "output ready count mismatch")
    require(summary["send_dispatch_count"] == stages.count("send_dispatch"), "send dispatch count mismatch")
    require(summary["import_capture_count"] == stages.count("import_capture"), "import capture count mismatch")
    require(summary["review_output_count"] == stages.count("review_output"), "review output count mismatch")
    require(summary["pass_count"] == stages.count("passed_boundary_check"), "pass count mismatch")
    require(summary["needs_review_count"] == stages.count("needs_review"), "needs review count mismatch")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", default=rel(DEFAULT_CONSOLE_PATH))
    args = parser.parse_args()
    console_path = resolve(args.input)
    require(console_path.exists(), f"missing {rel(console_path)}")
    console = load_json(console_path)

    require(console["schema_version"] == "ai-video-independent-operator-console-v1", "wrong schema_version")
    for record in console["source_artifacts"].values():
        validate_source_file(record)
    require({task["regression_id"] for task in console["tasks"]} == REQUIRED_TASK_IDS, "operator console task ids mismatch")
    for task in console["tasks"]:
        validate_task(task)
    validate_summary(console)
    require("independent-results may be written only by scripts/import_independent_capture_outputs.py" in console["workflow_policy"]["import_rule"], "import rule mismatch")
    require(any("Do not hand-write" in item for item in console["workflow_policy"]["forbidden_shortcuts"]), "manual output shortcut guard missing")
    print(f"validated independent operator console: {len(console['tasks'])} tasks")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
