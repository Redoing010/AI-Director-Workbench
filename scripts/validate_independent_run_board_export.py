#!/usr/bin/env python3
"""Validate the app-facing independent-run board export."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"
LEDGER_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-ledger.json"
EXPORT_PATH = ROOT / "app-interface" / "exports" / "independent-run-board.current.json"


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def expected_task_status(ledger_task: dict) -> str:
    validation_status = ledger_task["output"]["validation_status"]
    if validation_status == "pending":
        return "pending_output"
    if validation_status == "needs_review":
        return "needs_review"
    return "pass"


def validate_file_record(label: str, observed: dict, expected: dict) -> None:
    for key in ["path", "exists", "bytes", "sha256"]:
        require(observed.get(key) == expected.get(key), f"{label}: {key} mismatch")


def main() -> int:
    require(EXPORT_PATH.exists(), f"missing {rel(EXPORT_PATH)}")
    require(MANIFEST_PATH.exists(), f"missing {rel(MANIFEST_PATH)}")
    require(LEDGER_PATH.exists(), f"missing {rel(LEDGER_PATH)}")
    export = load_json(EXPORT_PATH)
    manifest = load_json(MANIFEST_PATH)
    ledger = load_json(LEDGER_PATH)

    require(export["schema_version"] == "ai-video-independent-run-board-v1", "wrong schema_version")
    require(export["run_id"] == manifest["run_id"] == ledger["run_id"], "run_id mismatch")
    require(export["project_id"] == manifest["project_id"], "project_id mismatch")
    require(export["source_manifest"]["path"] == rel(MANIFEST_PATH), "manifest path mismatch")
    require(export["source_manifest"]["sha256"] == sha256_bytes(MANIFEST_PATH.read_bytes()), "manifest hash mismatch")
    require(export["source_ledger"]["path"] == rel(LEDGER_PATH), "ledger path mismatch")
    require(export["source_ledger"]["sha256"] == sha256_bytes(LEDGER_PATH.read_bytes()), "ledger hash mismatch")
    require(export["boundary_contract"] == manifest["boundary_contract"], "boundary contract mismatch")
    require(len(export["tasks"]) == len(manifest["tasks"]) == len(ledger["tasks"]), "task count mismatch")

    for observed, manifest_task, ledger_task in zip(export["tasks"], manifest["tasks"], ledger["tasks"]):
        regression_id = manifest_task["regression_id"]
        require(observed["regression_id"] == regression_id, f"{regression_id}: regression id mismatch")
        require(observed["skill_name"] == manifest_task["skill_name"], f"{regression_id}: skill mismatch")
        require(observed["expected_focus"] == manifest_task["expected_focus"], f"{regression_id}: expected focus mismatch")
        require(observed["status"] == expected_task_status(ledger_task), f"{regression_id}: status mismatch")
        require(observed["paths"]["dispatch_packet_path"] == manifest_task["dispatch_packet_path"], f"{regression_id}: dispatch path mismatch")
        require(observed["paths"]["capture_path"] == manifest_task["capture_path"], f"{regression_id}: capture path mismatch")
        require(observed["paths"]["output_path"] == manifest_task["output_path"], f"{regression_id}: output path mismatch")
        validate_file_record(f"{regression_id}.prompt", observed["files"]["prompt"], ledger_task["prompt"])
        validate_file_record(f"{regression_id}.dispatch", observed["files"]["dispatch_packet"], ledger_task["dispatch_packet"])
        validate_file_record(f"{regression_id}.capture_template", observed["files"]["capture_template"], ledger_task["capture_template"])
        validate_file_record(f"{regression_id}.capture", observed["files"]["capture"], ledger_task["capture"])
        expected_output = {
            "path": ledger_task["output"]["path"],
            "exists": ledger_task["output"]["exists"],
            "bytes": ledger_task["output"]["bytes"],
            "sha256": ledger_task["output"]["sha256"],
        }
        validate_file_record(f"{regression_id}.output", observed["files"]["output"], expected_output)
        require(observed["validation_notes"] == ledger_task["output"]["validation_notes"], f"{regression_id}: validation notes mismatch")
        require("hidden evaluator" not in json.dumps(observed, ensure_ascii=False), f"{regression_id}: board leaks evaluator wording")

    summary = export["summary"]
    require(summary["total_tasks"] == len(export["tasks"]), "summary total mismatch")
    require(summary["dispatch_ready_count"] == 4, "dispatch ready count mismatch")
    require(summary["capture_ready_count"] == 4, "capture ready count mismatch")
    require(summary["output_ready_count"] == sum(1 for task in export["tasks"] if task["files"]["output"]["exists"]), "output ready count mismatch")
    require(summary["pending_output_count"] == sum(1 for task in export["tasks"] if task["status"] == "pending_output"), "pending count mismatch")
    require(summary["needs_review_count"] == sum(1 for task in export["tasks"] if task["status"] == "needs_review"), "needs_review count mismatch")
    require(summary["pass_count"] == sum(1 for task in export["tasks"] if task["status"] == "pass"), "pass count mismatch")
    contract = export["app_contract"]
    require(contract["visible_in_app"] is True, "board must be visible in app")
    require("regression/independent-captures/REG-*-capture.md" in contract["write_targets"], "capture write target missing")
    require(any("golden-results" in item for item in contract["forbidden_shortcuts"]), "golden shortcut guard missing")

    print(f"validated independent run board export: {export['overall_status']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
