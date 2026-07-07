#!/usr/bin/env python3
"""Generate an app-facing operator console for live independent agent runs."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
RUN_BOARD_PATH = ROOT / "app-interface" / "exports" / "independent-run-board.current.json"
DISPATCH_BUNDLE_PATH = ROOT / "app-interface" / "exports" / "independent-dispatch-bundle.current.json"
LIVE_HANDOFF_PATH = ROOT / "app-interface" / "exports" / "independent-live-handoff.current.json"
CAPTURE_SUBMISSION_SAMPLE_PATH = ROOT / "app-interface" / "exports" / "independent-capture-submission.sample.json"
CAPTURE_SUBMISSION_PREVIEW_PATH = ROOT / "app-interface" / "exports" / "independent-capture-submission.preview.json"
EXPORT_PATH = ROOT / "app-interface" / "exports" / "independent-operator-console.current.json"


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def source_file(path: Path) -> dict:
    require(path.exists(), f"missing {rel(path)}")
    return {
        "path": rel(path),
        "sha256": sha256_bytes(path.read_bytes()),
    }


def by_regression_id(tasks: list[dict]) -> dict[str, dict]:
    return {task["regression_id"]: task for task in tasks}


def operator_stage(board_task: dict, handoff_task: dict) -> str:
    handoff_status = handoff_task["handoff_status"]
    board_status = board_task["status"]
    if handoff_status == "needs_review" or board_status == "needs_review":
        return "needs_review"
    if handoff_status == "pass" or board_status == "pass":
        return "passed_boundary_check"
    if handoff_status == "output_imported":
        return "review_output"
    if handoff_status == "capture_ready_for_import":
        return "import_capture"
    return "send_dispatch"


def build_status(board_task: dict, handoff_task: dict) -> dict:
    capture = handoff_task.get("capture", {})
    output = handoff_task.get("output", {})
    return {
        "run_board_status": board_task["status"],
        "handoff_status": handoff_task["handoff_status"],
        "capture_raw_output_status": capture.get("raw_output_status", "unknown"),
        "capture_raw_output_bytes": capture.get("raw_output_bytes", 0),
        "output_status": output.get("output_status", "unknown"),
        "validation_status": output.get("validation_status", "pending"),
    }


def build_capture_submission(
    handoff_task: dict,
    sample: dict,
    preview: dict,
) -> dict:
    write_policy = handoff_task["write_policy"]
    return {
        "target_capture_path": write_policy["allowed_direct_write"],
        "target_output_path": write_policy["forbidden_direct_write"],
        "default_sample_fixture": sample.get("sample_fixture", True),
        "default_dry_run": sample.get("dry_run", True),
        "latest_preview_applied": preview.get("applied", False),
        "latest_preview_path": rel(CAPTURE_SUBMISSION_PREVIEW_PATH),
        "forbidden_material": sample.get("forbidden_material", []),
        "write_policy": {
            "allowed_direct_write": write_policy["allowed_direct_write"],
            "forbidden_direct_write": write_policy["forbidden_direct_write"],
            "output_write_method": write_policy["output_write_method"],
        },
    }


def build_operator_steps(stage: str, dispatch_task: dict, handoff_task: dict) -> list[str]:
    capture_path = handoff_task["write_policy"]["allowed_direct_write"]
    output_path = handoff_task["write_policy"]["forbidden_direct_write"]
    steps = [
        f"Select {dispatch_task['regression_id']} in Independent Dispatch Bundle.",
        "Copy only the dispatch text from the app; do not attach hidden evaluator material.",
        f"Send the dispatch to the tested {dispatch_task['skill_name']} agent.",
        f"Paste the tested agent final answer into the capture form for {capture_path}.",
        "Use Submit Capture Preview first; this must stay dry-run and must not write output.",
        "For a real answer, uncheck Sample Fixture and Dry Run, then use Apply Live Capture.",
        f"Let the backend write {capture_path}, import through script, and refresh the board.",
        f"Never write {output_path} by hand.",
    ]
    if stage == "import_capture":
        steps.insert(0, "Capture contains raw agent output; import capture before reviewing result.")
    elif stage == "review_output":
        steps.insert(0, "Output has been imported; review skill answer before treating it as confidence.")
    elif stage == "needs_review":
        steps.insert(0, "Output failed lexical boundary checks; route to human review.")
    elif stage == "passed_boundary_check":
        steps.insert(0, "Output passed lexical boundary checks; human director review is still required.")
    return steps


def build_task(board_task: dict, dispatch_task: dict, handoff_task: dict, sample: dict, preview: dict) -> dict:
    stage = operator_stage(board_task, handoff_task)
    dispatch_text = dispatch_task["dispatch_text"]
    return {
        "regression_id": board_task["regression_id"],
        "skill_name": board_task["skill_name"],
        "expected_focus": board_task["expected_focus"],
        "operator_stage": stage,
        "status": build_status(board_task, handoff_task),
        "dispatch": {
            "dispatch_packet_path": dispatch_task["dispatch_packet_path"],
            "dispatch_packet_sha256": dispatch_task["dispatch_packet_sha256"],
            "capture_first": dispatch_task["capture_first"],
            "hidden_material_attached": dispatch_task["hidden_material_attached"],
            "dispatch_text": dispatch_text,
        },
        "capture_submission": build_capture_submission(handoff_task, sample, preview),
        "live_apply_requirements": {
            "sample_fixture": False,
            "dry_run": False,
            "raw_agent_output_required": True,
            "operator_must_paste_tested_agent_answer": True,
            "sample_only_marker_forbidden": True,
        },
        "ui_bindings": {
            "dispatch_select_id": "independent-dispatch-select",
            "capture_select_id": "independent-capture-regression-select",
            "preview_button_id": "submit-independent-capture-preview-server",
            "apply_button_id": "apply-independent-capture-server",
            "selected_value": board_task["regression_id"],
        },
        "operator_steps": build_operator_steps(stage, dispatch_task, handoff_task),
    }


def build_summary(tasks: list[dict]) -> dict:
    stages = [task["operator_stage"] for task in tasks]
    statuses = [task["status"] for task in tasks]
    return {
        "total_tasks": len(tasks),
        "dispatch_ready_count": sum(1 for task in tasks if task["dispatch"]["capture_first"]),
        "pending_agent_output_count": sum(1 for status in statuses if status["handoff_status"] == "pending_agent_output"),
        "capture_ready_count": sum(1 for status in statuses if status["capture_raw_output_status"] == "ready"),
        "output_ready_count": sum(1 for status in statuses if status["output_status"] == "imported"),
        "send_dispatch_count": stages.count("send_dispatch"),
        "import_capture_count": stages.count("import_capture"),
        "review_output_count": stages.count("review_output"),
        "pass_count": stages.count("passed_boundary_check"),
        "needs_review_count": stages.count("needs_review"),
    }


def build_console() -> dict:
    board = load_json(RUN_BOARD_PATH)
    dispatch_bundle = load_json(DISPATCH_BUNDLE_PATH)
    handoff = load_json(LIVE_HANDOFF_PATH)
    sample = load_json(CAPTURE_SUBMISSION_SAMPLE_PATH)
    preview = load_json(CAPTURE_SUBMISSION_PREVIEW_PATH)

    require(board["run_id"] == dispatch_bundle["run_id"] == handoff["run_id"], "run_id mismatch")
    require(board["project_id"] == dispatch_bundle["project_id"] == handoff["project_id"], "project_id mismatch")
    board_tasks = by_regression_id(board["tasks"])
    dispatch_tasks = by_regression_id(dispatch_bundle["tasks"])
    handoff_tasks = by_regression_id(handoff["tasks"])
    require(set(board_tasks) == set(dispatch_tasks) == set(handoff_tasks), "task id mismatch")

    tasks = [
        build_task(board_tasks[regression_id], dispatch_tasks[regression_id], handoff_tasks[regression_id], sample, preview)
        for regression_id in sorted(board_tasks)
    ]
    summary = build_summary(tasks)
    return {
        "schema_version": "ai-video-independent-operator-console-v1",
        "run_id": board["run_id"],
        "project_id": board["project_id"],
        "project_name": board.get("project_name", ""),
        "overall_status": handoff["handoff_status"],
        "source_artifacts": {
            "run_board": source_file(RUN_BOARD_PATH),
            "dispatch_bundle": source_file(DISPATCH_BUNDLE_PATH),
            "live_handoff": source_file(LIVE_HANDOFF_PATH),
            "capture_submission_sample": source_file(CAPTURE_SUBMISSION_SAMPLE_PATH),
            "capture_submission_preview": source_file(CAPTURE_SUBMISSION_PREVIEW_PATH),
        },
        "summary": summary,
        "workflow_policy": {
            "send_rule": "Send only the selected dispatch_text to the tested independent agent.",
            "capture_rule": "Paste the tested agent final answer into capture form / capture file, never into independent-results.",
            "preview_rule": "Submit Capture Preview must keep dry_run=true and sample fixtures must never apply.",
            "apply_rule": "Apply Live Capture requires sample_fixture=false, dry_run=false, and non-sample raw_agent_output.",
            "import_rule": "independent-results may be written only by scripts/import_independent_capture_outputs.py.",
            "forbidden_shortcuts": [
                "Do not attach rubric, golden output, forward-test answers, installed-skill simulations, or capture templates to the tested agent.",
                "Do not hand-write regression/independent-results files.",
                "Do not treat app sample fixtures as live independent agent output.",
            ],
        },
        "tasks": tasks,
    }


def main() -> int:
    console = build_console()
    write_json(EXPORT_PATH, console)
    print(f"generated {rel(EXPORT_PATH)}")
    print(f"independent operator console tasks: {len(console['tasks'])}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
