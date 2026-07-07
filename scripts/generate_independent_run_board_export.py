#!/usr/bin/env python3
"""Generate an app-facing board for the If Then S005 independent run."""

from __future__ import annotations

import json
import hashlib
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"
LEDGER_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-ledger.json"
EXPORT_PATH = ROOT / "app-interface" / "exports" / "independent-run-board.current.json"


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


def task_status(ledger_task: dict) -> str:
    validation_status = ledger_task["output"]["validation_status"]
    if validation_status == "pending":
        return "pending_output"
    if validation_status == "needs_review":
        return "needs_review"
    return "pass"


def next_operator_action(status: str, task: dict) -> str:
    if status == "pending_output":
        return f"Send {task['paths']['dispatch_packet_path']}, paste the tested agent answer into {task['paths']['capture_path']}, then import outputs."
    if status == "needs_review":
        return f"Review {task['paths']['output_path']} against the S005/S006 boundary before accepting the skill result."
    return "Result passed lexical boundary checks; keep human director review before treating it as production confidence."


def build_task(manifest_task: dict, ledger_task: dict) -> dict:
    status = task_status(ledger_task)
    task = {
        "regression_id": manifest_task["regression_id"],
        "skill_name": manifest_task["skill_name"],
        "expected_focus": manifest_task["expected_focus"],
        "status": status,
        "paths": {
            "dispatch_packet_path": manifest_task["dispatch_packet_path"],
            "capture_path": manifest_task["capture_path"],
            "output_path": manifest_task["output_path"],
        },
        "files": {
            "prompt": ledger_task["prompt"],
            "dispatch_packet": ledger_task["dispatch_packet"],
            "capture_template": ledger_task["capture_template"],
            "capture": ledger_task["capture"],
            "output": {
                "path": ledger_task["output"]["path"],
                "exists": ledger_task["output"]["exists"],
                "bytes": ledger_task["output"]["bytes"],
                "sha256": ledger_task["output"]["sha256"],
            },
        },
        "validation_notes": ledger_task["output"]["validation_notes"],
        "next_operator_action": "",
    }
    task["next_operator_action"] = next_operator_action(status, task)
    return task


def board_overall_status(tasks: list[dict], ledger_status: str) -> str:
    statuses = [task["status"] for task in tasks]
    if "needs_review" in statuses or ledger_status == "needs_review":
        return "needs_review"
    if all(status == "pass" for status in statuses):
        return "pass"
    if any(status == "pass" for status in statuses):
        return "partial_outputs"
    return "awaiting_outputs"


def build_summary(tasks: list[dict]) -> dict:
    return {
        "total_tasks": len(tasks),
        "dispatch_ready_count": sum(1 for task in tasks if task["files"]["dispatch_packet"]["exists"]),
        "capture_ready_count": sum(1 for task in tasks if task["files"]["capture"]["exists"]),
        "output_ready_count": sum(1 for task in tasks if task["files"]["output"]["exists"]),
        "pending_output_count": sum(1 for task in tasks if task["status"] == "pending_output"),
        "needs_review_count": sum(1 for task in tasks if task["status"] == "needs_review"),
        "pass_count": sum(1 for task in tasks if task["status"] == "pass"),
    }


def build_board() -> dict:
    require(MANIFEST_PATH.exists(), f"missing {rel(MANIFEST_PATH)}")
    require(LEDGER_PATH.exists(), f"missing {rel(LEDGER_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    ledger = load_json(LEDGER_PATH)
    require(manifest["run_id"] == ledger["run_id"], "manifest/ledger run_id mismatch")
    require(len(manifest["tasks"]) == len(ledger["tasks"]), "manifest/ledger task count mismatch")
    tasks = [build_task(manifest_task, ledger_task) for manifest_task, ledger_task in zip(manifest["tasks"], ledger["tasks"])]
    overall_status = board_overall_status(tasks, ledger["overall_status"])
    return {
        "schema_version": "ai-video-independent-run-board-v1",
        "run_id": manifest["run_id"],
        "project_id": manifest["project_id"],
        "project_name": manifest.get("project_name", ""),
        "source_manifest": {
            "path": rel(MANIFEST_PATH),
            "sha256": ledger["source_manifest_sha256"],
        },
        "source_ledger": {
            "path": rel(LEDGER_PATH),
            "sha256": sha256_bytes(LEDGER_PATH.read_bytes()),
        },
        "overall_status": overall_status,
        "boundary_contract": manifest["boundary_contract"],
        "summary": build_summary(tasks),
        "tasks": tasks,
        "operator_next_actions": ledger["operator_next_steps"],
        "app_contract": {
            "page_candidate": "independent_run_board",
            "visible_in_app": True,
            "read_only_fields": [
                "source_manifest",
                "source_ledger",
                "boundary_contract",
                "task file hashes",
            ],
            "write_targets": [
                "regression/independent-captures/REG-*-capture.md",
                "regression/independent-results/REG-*-output.md via import script only",
            ],
            "forbidden_shortcuts": [
                "Do not paste hidden evaluator material into dispatch packets.",
                "Do not write independent-results manually when capture import can be used.",
                "Do not treat golden-results as live independent output.",
            ],
        },
    }


def main() -> int:
    board = build_board()
    write_json(EXPORT_PATH, board)
    print(f"generated {rel(EXPORT_PATH)}")
    print(f"independent run board status: {board['overall_status']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
