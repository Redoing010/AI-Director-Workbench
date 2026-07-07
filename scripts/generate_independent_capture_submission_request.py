#!/usr/bin/env python3
"""Generate a sample independent capture submission request."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"
DEFAULT_OUTPUT_PATH = ROOT / "app-interface" / "exports" / "independent-capture-submission.sample.json"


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


def find_task(manifest: dict, regression_id: str) -> dict:
    for task in manifest["tasks"]:
        if task["regression_id"] == regression_id:
            return task
    raise AssertionError(f"unknown regression_id {regression_id}")


def build_request(manifest: dict, task: dict) -> dict:
    regression_id = task["regression_id"]
    return {
        "schema_version": "ai-video-independent-capture-submission-v1",
        "request_id": f"{regression_id}-CAPTURE-SUBMISSION-SAMPLE",
        "run_id": manifest["run_id"],
        "regression_id": regression_id,
        "skill_name": task["skill_name"],
        "sample_fixture": True,
        "dry_run": True,
        "target_capture_path": task["capture_path"],
        "target_output_path": task["output_path"],
        "raw_agent_output": (
            f"SAMPLE_ONLY for {regression_id}: paste the tested independent agent final answer here. "
            "This sample must remain dry_run and must not be imported as a live result."
        ),
        "capture_metadata": {
            "capture_by": "operator",
            "capture_time": "fill-after-agent-run",
            "source_agent_id": "tested-independent-agent",
            "notes": [
                "sample fixture only",
                "replace raw_agent_output with the tested agent final answer before non-dry-run submission",
            ],
        },
        "write_policy": {
            "allowed_direct_write": task["capture_path"],
            "forbidden_direct_write": task["output_path"],
            "output_write_method": "python3 scripts/import_independent_capture_outputs.py",
            "post_submit_validation": [
                "python3 scripts/validate_independent_captures.py",
                "python3 scripts/import_independent_capture_outputs.py",
                "python3 scripts/generate_independent_run_ledger.py",
                "python3 scripts/validate_independent_run_ledger.py",
                "python3 scripts/generate_independent_run_board_export.py",
                "python3 scripts/validate_independent_run_board_export.py",
                "python3 scripts/generate_independent_live_handoff.py",
                "python3 scripts/validate_independent_live_handoff.py",
            ],
        },
        "forbidden_material": [
            "evaluation_rubric",
            "golden output",
            "forward-test answer JSON",
            "installed-skill simulation output",
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--regression-id", default="REG-009")
    parser.add_argument("--output", default=rel(DEFAULT_OUTPUT_PATH))
    args = parser.parse_args()

    require(MANIFEST_PATH.exists(), f"missing {rel(MANIFEST_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    task = find_task(manifest, args.regression_id)
    output_path = ROOT / args.output
    request = build_request(manifest, task)
    write_json(output_path, request)
    print(f"generated {rel(output_path)}")
    print(f"capture submission request: {request['regression_id']} dry_run={request['dry_run']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
