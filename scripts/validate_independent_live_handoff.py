#!/usr/bin/env python3
"""Validate the operator handoff queue for live independent skill runs."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BOARD_PATH = ROOT / "app-interface" / "exports" / "independent-run-board.current.json"
EXPORT_PATH = ROOT / "app-interface" / "exports" / "independent-live-handoff.current.json"

RAW_HEADING = "## Raw Independent Agent Output"
NOTES_HEADING = "## Operator Notes"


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


def raw_output_from_capture(path_or_str: str) -> str:
    path = resolve(path_or_str)
    if not path.exists():
        return ""
    text = path.read_text(encoding="utf-8")
    require(RAW_HEADING in text, f"{rel(path)} missing raw output heading")
    require(NOTES_HEADING in text, f"{rel(path)} missing operator notes heading")
    between = text.split(RAW_HEADING, 1)[1].split(NOTES_HEADING, 1)[0]
    if "---" in between:
        between = between.split("---", 1)[1]
    return between.strip()


def validate_file_record(label: str, observed: dict, expected: dict) -> None:
    for key in ["path", "exists", "bytes", "sha256"]:
        require(observed.get(key) == expected.get(key), f"{label}: {key} mismatch")


def expected_handoff_status(board_task: dict, raw_output_bytes: int) -> str:
    status = board_task["status"]
    if status == "pass":
        return "pass"
    if status == "needs_review":
        return "needs_review"
    if board_task["files"]["output"]["exists"]:
        return "output_imported"
    if raw_output_bytes:
        return "capture_ready_for_import"
    return "pending_agent_output"


def derive_handoff_status(tasks: list[dict]) -> str:
    statuses = [task["handoff_status"] for task in tasks]
    if "needs_review" in statuses:
        return "needs_review"
    if all(status == "pass" for status in statuses):
        return "pass"
    if any(status == "capture_ready_for_import" for status in statuses):
        return "partial_captures_ready"
    if any(status in {"output_imported", "pass"} for status in statuses):
        return "partial_outputs_imported"
    return "awaiting_agent_outputs"


def validate_task(observed: dict, board_task: dict) -> None:
    regression_id = board_task["regression_id"]
    raw_output = raw_output_from_capture(board_task["paths"]["capture_path"])
    raw_output_bytes = len(raw_output.encode("utf-8"))
    require(observed["regression_id"] == regression_id, f"{regression_id}: id mismatch")
    require(observed["skill_name"] == board_task["skill_name"], f"{regression_id}: skill mismatch")
    require(observed["expected_focus"] == board_task["expected_focus"], f"{regression_id}: focus mismatch")
    require(observed["handoff_status"] == expected_handoff_status(board_task, raw_output_bytes), f"{regression_id}: handoff status mismatch")

    validate_file_record(f"{regression_id}.dispatch", observed["dispatch"]["dispatch_packet"], board_task["files"]["dispatch_packet"])
    validate_file_record(f"{regression_id}.prompt", observed["dispatch"]["source_prompt"], board_task["files"]["prompt"])
    require(observed["dispatch"]["send_to_tested_agent"] == board_task["paths"]["dispatch_packet_path"], f"{regression_id}: dispatch path mismatch")
    require(observed["dispatch"]["hidden_material_attached"] is False, f"{regression_id}: hidden material flag must be false")

    validate_file_record(f"{regression_id}.capture", observed["capture"]["capture_file"], board_task["files"]["capture"])
    require(observed["capture"]["raw_output_bytes"] == raw_output_bytes, f"{regression_id}: raw output byte count mismatch")
    require(observed["capture"]["raw_output_status"] == ("ready" if raw_output_bytes else "empty"), f"{regression_id}: raw output status mismatch")
    require(observed["capture"]["paste_below_heading"] == RAW_HEADING, f"{regression_id}: paste heading mismatch")

    validate_file_record(f"{regression_id}.output", observed["output"]["output_file"], board_task["files"]["output"])
    require(observed["output"]["output_status"] == ("imported" if board_task["files"]["output"]["exists"] else "missing"), f"{regression_id}: output status mismatch")
    expected_validation = "pending" if board_task["status"] == "pending_output" else board_task["status"]
    require(observed["output"]["validation_status"] == expected_validation, f"{regression_id}: validation status mismatch")

    write_policy = observed["write_policy"]
    require(write_policy["allowed_direct_write"] == board_task["paths"]["capture_path"], f"{regression_id}: allowed write must be capture")
    require(write_policy["forbidden_direct_write"] == board_task["paths"]["output_path"], f"{regression_id}: forbidden write must be output")
    require("import_independent_capture_outputs.py" in write_policy["output_write_method"], f"{regression_id}: importer missing")
    require(board_task["paths"]["output_path"] not in observed["operator_steps"][0], f"{regression_id}: first operator step should not point to output")
    require(any("validate_ifthen_s005_independent_results.py --require-all" in step for step in observed["operator_steps"]), f"{regression_id}: strict validation step missing")
    require(observed["validation_notes"] == board_task["validation_notes"], f"{regression_id}: validation notes mismatch")


def main() -> int:
    require(EXPORT_PATH.exists(), f"missing {rel(EXPORT_PATH)}")
    require(BOARD_PATH.exists(), f"missing {rel(BOARD_PATH)}")
    handoff = load_json(EXPORT_PATH)
    board = load_json(BOARD_PATH)

    require(handoff["schema_version"] == "ai-video-independent-live-handoff-v1", "wrong schema_version")
    require(handoff["run_id"] == board["run_id"], "run_id mismatch")
    require(handoff["project_id"] == board["project_id"], "project_id mismatch")
    require(handoff["source_board"]["path"] == rel(BOARD_PATH), "source board path mismatch")
    require(handoff["source_board"]["sha256"] == sha256_bytes(BOARD_PATH.read_bytes()), "source board hash mismatch")
    require(handoff["boundary_contract"] == board["boundary_contract"], "boundary contract mismatch")
    require(len(handoff["tasks"]) == len(board["tasks"]) == 4, "task count mismatch")

    for observed, board_task in zip(handoff["tasks"], board["tasks"]):
        validate_task(observed, board_task)

    protocol = handoff["operator_protocol"]
    allowed_writes = set(protocol["allowed_direct_writes"])
    forbidden_writes = set(protocol["forbidden_direct_writes"])
    expected_capture_paths = {task["paths"]["capture_path"] for task in board["tasks"]}
    expected_output_paths = {task["paths"]["output_path"] for task in board["tasks"]}
    require(allowed_writes == expected_capture_paths, "allowed direct writes must be exactly capture paths")
    require(forbidden_writes == expected_output_paths, "forbidden direct writes must be exactly output paths")
    require(not allowed_writes.intersection(forbidden_writes), "allowed and forbidden write paths overlap")
    require("import_independent_capture_outputs.py" in protocol["import_rule"], "import rule missing importer")
    require("validate_independent_captures.py" in "\n".join(protocol["validation_rule"]), "capture validation missing")
    require("validate_ifthen_s005_independent_results.py --require-all" in "\n".join(protocol["validation_rule"]), "strict validation missing")
    for marker in ["evaluation_rubric", "golden output", "forward-test answer JSON", "installed-skill simulation output"]:
        require(marker in protocol["forbidden_material"], f"missing forbidden material marker: {marker}")

    summary = handoff["summary"]
    require(summary["total_tasks"] == len(handoff["tasks"]), "summary total mismatch")
    require(summary["pending_agent_output_count"] == sum(1 for task in handoff["tasks"] if task["handoff_status"] == "pending_agent_output"), "pending count mismatch")
    require(summary["capture_ready_count"] == sum(1 for task in handoff["tasks"] if task["capture"]["raw_output_status"] == "ready"), "capture ready count mismatch")
    require(summary["output_ready_count"] == sum(1 for task in handoff["tasks"] if task["output"]["output_status"] == "imported"), "output ready count mismatch")
    require(summary["needs_review_count"] == sum(1 for task in handoff["tasks"] if task["handoff_status"] == "needs_review"), "needs_review count mismatch")
    require(summary["pass_count"] == sum(1 for task in handoff["tasks"] if task["handoff_status"] == "pass"), "pass count mismatch")
    require(handoff["handoff_status"] == derive_handoff_status(handoff["tasks"]), "handoff status mismatch")

    serialized = json.dumps(handoff, ensure_ascii=False)
    require("regression/golden-results/" not in serialized, "handoff must not link golden result files")
    require("forward-tests/if-then-structure/" not in serialized, "handoff must not link forward-test answers")

    print(f"validated independent live handoff: {handoff['handoff_status']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
