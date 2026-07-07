#!/usr/bin/env python3
"""Generate an operator handoff queue for live independent skill runs."""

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


def write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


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


def handoff_status(task: dict, raw_output_bytes: int) -> str:
    status = task["status"]
    output_exists = task["files"]["output"]["exists"]
    if status == "pass":
        return "pass"
    if status == "needs_review":
        return "needs_review"
    if output_exists:
        return "output_imported"
    if raw_output_bytes:
        return "capture_ready_for_import"
    return "pending_agent_output"


def build_task(task: dict) -> dict:
    capture_path = task["paths"]["capture_path"]
    output_path = task["paths"]["output_path"]
    raw_output = raw_output_from_capture(capture_path)
    raw_output_bytes = len(raw_output.encode("utf-8"))
    status = handoff_status(task, raw_output_bytes)
    return {
        "regression_id": task["regression_id"],
        "skill_name": task["skill_name"],
        "expected_focus": task["expected_focus"],
        "handoff_status": status,
        "dispatch": {
            "dispatch_packet": task["files"]["dispatch_packet"],
            "source_prompt": task["files"]["prompt"],
            "send_to_tested_agent": task["paths"]["dispatch_packet_path"],
            "hidden_material_attached": False,
        },
        "capture": {
            "capture_file": task["files"]["capture"],
            "raw_output_status": "ready" if raw_output_bytes else "empty",
            "raw_output_bytes": raw_output_bytes,
            "paste_below_heading": RAW_HEADING,
        },
        "output": {
            "output_file": task["files"]["output"],
            "output_status": "imported" if task["files"]["output"]["exists"] else "missing",
            "validation_status": "pending" if task["status"] == "pending_output" else task["status"],
        },
        "write_policy": {
            "allowed_direct_write": capture_path,
            "forbidden_direct_write": output_path,
            "output_write_method": "python3 scripts/import_independent_capture_outputs.py",
        },
        "operator_steps": [
            f"Send only {task['paths']['dispatch_packet_path']} to the tested independent agent.",
            f"Paste the complete final answer below `{RAW_HEADING}` in {capture_path}.",
            "Run python3 scripts/import_independent_capture_outputs.py after saving capture text.",
            "Run python3 scripts/generate_independent_run_ledger.py and python3 scripts/validate_independent_run_ledger.py.",
            "Run python3 scripts/validate_ifthen_s005_independent_results.py --require-all only after all four outputs exist.",
        ],
        "validation_notes": task["validation_notes"],
    }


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


def build_summary(tasks: list[dict]) -> dict:
    return {
        "total_tasks": len(tasks),
        "pending_agent_output_count": sum(1 for task in tasks if task["handoff_status"] == "pending_agent_output"),
        "capture_ready_count": sum(1 for task in tasks if task["capture"]["raw_output_status"] == "ready"),
        "output_ready_count": sum(1 for task in tasks if task["output"]["output_status"] == "imported"),
        "needs_review_count": sum(1 for task in tasks if task["handoff_status"] == "needs_review"),
        "pass_count": sum(1 for task in tasks if task["handoff_status"] == "pass"),
    }


def build_handoff() -> dict:
    require(BOARD_PATH.exists(), f"missing {rel(BOARD_PATH)}")
    board = load_json(BOARD_PATH)
    tasks = [build_task(task) for task in board["tasks"]]
    capture_paths = [task["write_policy"]["allowed_direct_write"] for task in tasks]
    output_paths = [task["write_policy"]["forbidden_direct_write"] for task in tasks]
    return {
        "schema_version": "ai-video-independent-live-handoff-v1",
        "run_id": board["run_id"],
        "project_id": board["project_id"],
        "project_name": board.get("project_name", ""),
        "source_board": {
            "path": rel(BOARD_PATH),
            "sha256": sha256_bytes(BOARD_PATH.read_bytes()),
        },
        "handoff_status": derive_handoff_status(tasks),
        "boundary_contract": board["boundary_contract"],
        "operator_protocol": {
            "agent_visible_input_rule": "Send only the dispatch packet to the tested independent agent.",
            "capture_rule": f"Paste the complete final answer below `{RAW_HEADING}` in the matching capture file.",
            "import_rule": "Write independent-results only by running python3 scripts/import_independent_capture_outputs.py.",
            "validation_rule": [
                "python3 scripts/validate_independent_captures.py",
                "python3 scripts/import_independent_capture_outputs.py",
                "python3 scripts/generate_independent_run_ledger.py",
                "python3 scripts/validate_independent_run_ledger.py",
                "python3 scripts/generate_independent_run_board_export.py",
                "python3 scripts/validate_independent_run_board_export.py",
                "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
            ],
            "allowed_direct_writes": capture_paths,
            "forbidden_direct_writes": output_paths,
            "forbidden_material": [
                "evaluation_rubric",
                "golden output",
                "forward-test answer JSON",
                "installed-skill simulation output",
            ],
        },
        "summary": build_summary(tasks),
        "tasks": tasks,
    }


def main() -> int:
    handoff = build_handoff()
    write_json(EXPORT_PATH, handoff)
    print(f"generated {rel(EXPORT_PATH)}")
    print(f"independent live handoff status: {handoff['handoff_status']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
