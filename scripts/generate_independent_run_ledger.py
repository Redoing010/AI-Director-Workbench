#!/usr/bin/env python3
"""Generate a current ledger for the If Then S005 independent run."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

from validate_ifthen_s005_independent_results import TASKS, validate_cross_skill, validate_output


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"
LEDGER_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-ledger.json"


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


def file_record(path_or_str: str) -> dict:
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


def build_task_record(task: dict, result_dir: Path) -> dict:
    regression_id = task["regression_id"]
    require(regression_id in TASKS, f"unknown regression task {regression_id}")
    validation_status, validation_notes = validate_output(regression_id, TASKS[regression_id], result_dir)
    return {
        "regression_id": regression_id,
        "skill_name": task["skill_name"],
        "manifest_status": task["status"],
        "expected_focus": task["expected_focus"],
        "task_card": file_record(task["task_card_path"]),
        "prompt": file_record(task["prompt_path"]),
        "dispatch_packet": file_record(task["dispatch_packet_path"]),
        "capture_template": file_record(task["capture_template_path"]),
        "capture": file_record(task["capture_path"]),
        "output": {
            **file_record(task["output_path"]),
            "validation_status": validation_status,
            "validation_notes": validation_notes,
        },
    }


def derive_overall_status(task_records: list[dict], cross_skill: dict) -> str:
    statuses = [task["output"]["validation_status"] for task in task_records]
    statuses.append(cross_skill["validation_status"])
    if "needs_review" in statuses:
        return "needs_review"
    if "pending" in statuses:
        return "awaiting_outputs"
    return "pass"


def main() -> int:
    require(MANIFEST_PATH.exists(), f"missing manifest {rel(MANIFEST_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    result_dir = result_dir_from_manifest(manifest)

    task_records = [build_task_record(task, result_dir) for task in manifest["tasks"]]
    cross_status, cross_notes = validate_cross_skill(result_dir)
    cross_skill = {
        "validation_status": cross_status,
        "validation_notes": cross_notes,
    }
    manifest_bytes = MANIFEST_PATH.read_bytes()
    ledger = {
        "schema_version": "independent-run-ledger-v1",
        "run_id": manifest["run_id"],
        "project_id": manifest["project_id"],
        "project_name": manifest.get("project_name", ""),
        "source_manifest_path": rel(MANIFEST_PATH),
        "source_manifest_sha256": sha256_bytes(manifest_bytes),
        "result_dir": rel(result_dir),
        "overall_status": derive_overall_status(task_records, cross_skill),
        "tasks": task_records,
        "cross_skill": cross_skill,
        "operator_next_steps": [
            "Send each regression/independent-dispatch/REG-*-dispatch.md packet to a separate tested agent.",
            "Paste each tested agent final answer into the matching regression/independent-captures/REG-*-capture.md file.",
            "Run python3 scripts/import_independent_capture_outputs.py to write standard output files.",
            "Regenerate this ledger after every saved output.",
            "Run python3 scripts/validate_ifthen_s005_independent_results.py --require-all after all outputs exist.",
        ],
    }

    LEDGER_PATH.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"generated {rel(LEDGER_PATH)}")
    print(f"independent run ledger status: {ledger['overall_status']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
