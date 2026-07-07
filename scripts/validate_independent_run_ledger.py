#!/usr/bin/env python3
"""Validate the If Then S005 independent-run ledger against current files."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

from validate_ifthen_s005_independent_results import TASKS, validate_cross_skill, validate_output


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"
LEDGER_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-ledger.json"

REQUIRED_OPERATOR_STEPS = [
    "Send each regression/independent-dispatch/REG-*-dispatch.md packet to a separate tested agent.",
    "Paste each tested agent final answer into the matching regression/independent-captures/REG-*-capture.md file.",
    "Run python3 scripts/import_independent_capture_outputs.py to write standard output files.",
    "Regenerate this ledger after every saved output.",
    "Run python3 scripts/validate_ifthen_s005_independent_results.py --require-all after all outputs exist.",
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


def expected_file_record(path_or_str: str) -> dict:
    path = resolve(path_or_str)
    record = {
        "path": rel(path),
        "exists": path.exists(),
        "bytes": 0,
        "sha256": None,
    }
    if path.exists():
        data = path.read_bytes()
        record["bytes"] = len(data)
        record["sha256"] = sha256_bytes(data)
    return record


def result_dir_from_manifest(manifest: dict) -> Path:
    save_dir = manifest.get("run_policy", {}).get("save_outputs_under", "regression/independent-results")
    return resolve(save_dir)


def derive_overall_status(task_records: list[dict], cross_skill: dict) -> str:
    statuses = [task["output"]["validation_status"] for task in task_records]
    statuses.append(cross_skill["validation_status"])
    if "needs_review" in statuses:
        return "needs_review"
    if "pending" in statuses:
        return "awaiting_outputs"
    return "pass"


def require_file_record_matches(label: str, observed: dict, expected: dict) -> None:
    for key in ["path", "exists", "bytes", "sha256"]:
        require(observed.get(key) == expected[key], f"{label}: {key} mismatch")


def validate_task_record(task: dict, record: dict, result_dir: Path) -> None:
    regression_id = task["regression_id"]
    require(record.get("regression_id") == regression_id, f"{regression_id}: id mismatch")
    require(record.get("skill_name") == task["skill_name"], f"{regression_id}: skill mismatch")
    require(record.get("manifest_status") == task["status"], f"{regression_id}: manifest status mismatch")
    require(record.get("expected_focus") == task["expected_focus"], f"{regression_id}: expected focus mismatch")

    file_fields = [
        ("task_card", "task_card_path"),
        ("prompt", "prompt_path"),
        ("dispatch_packet", "dispatch_packet_path"),
        ("capture_template", "capture_template_path"),
        ("capture", "capture_path"),
    ]
    for record_key, task_key in file_fields:
        require_file_record_matches(f"{regression_id}.{record_key}", record[record_key], expected_file_record(task[task_key]))

    expected_output = expected_file_record(task["output_path"])
    require_file_record_matches(f"{regression_id}.output", record["output"], expected_output)
    validation_status, validation_notes = validate_output(regression_id, TASKS[regression_id], result_dir)
    require(record["output"].get("validation_status") == validation_status, f"{regression_id}: validation status mismatch")
    require(record["output"].get("validation_notes") == validation_notes, f"{regression_id}: validation notes mismatch")


def main() -> int:
    require(MANIFEST_PATH.exists(), f"missing manifest {rel(MANIFEST_PATH)}")
    require(LEDGER_PATH.exists(), f"missing ledger {rel(LEDGER_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    ledger = load_json(LEDGER_PATH)
    result_dir = result_dir_from_manifest(manifest)

    require(ledger.get("schema_version") == "independent-run-ledger-v1", "unsupported ledger schema")
    require(ledger.get("run_id") == manifest["run_id"], "run_id mismatch")
    require(ledger.get("project_id") == manifest["project_id"], "project_id mismatch")
    require(ledger.get("source_manifest_path") == rel(MANIFEST_PATH), "source_manifest_path mismatch")
    require(ledger.get("source_manifest_sha256") == sha256_bytes(MANIFEST_PATH.read_bytes()), "manifest hash mismatch")
    require(ledger.get("result_dir") == rel(result_dir), "result_dir mismatch")

    observed_records = ledger.get("tasks", [])
    require(len(observed_records) == len(manifest["tasks"]), "task count mismatch")
    for task, record in zip(manifest["tasks"], observed_records):
        validate_task_record(task, record, result_dir)
        print(f"ok {task['regression_id']} ledger")

    cross_status, cross_notes = validate_cross_skill(result_dir)
    require(ledger["cross_skill"].get("validation_status") == cross_status, "cross-skill status mismatch")
    require(ledger["cross_skill"].get("validation_notes") == cross_notes, "cross-skill notes mismatch")
    require(ledger.get("overall_status") == derive_overall_status(observed_records, ledger["cross_skill"]), "overall status mismatch")

    for step in REQUIRED_OPERATOR_STEPS:
        require(step in ledger.get("operator_next_steps", []), f"missing operator step: {step}")

    print(f"validated independent run ledger: {ledger['overall_status']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
