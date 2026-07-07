#!/usr/bin/env python3
"""Validate an independent capture submission request."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"
DEFAULT_REQUEST_PATH = ROOT / "app-interface" / "exports" / "independent-capture-submission.sample.json"

FORBIDDEN_RAW_MARKERS = [
    "evaluation_rubric",
    "regression/golden-results/",
    "regression/installed-skill-simulations/",
    "forward-tests/",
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


def find_task(manifest: dict, regression_id: str) -> dict:
    for task in manifest["tasks"]:
        if task["regression_id"] == regression_id:
            return task
    raise AssertionError(f"unknown regression_id {regression_id}")


def validate_request(request: dict, manifest: dict) -> None:
    require(request["schema_version"] == "ai-video-independent-capture-submission-v1", "wrong schema_version")
    require(request["run_id"] == manifest["run_id"], "run_id mismatch")
    task = find_task(manifest, request["regression_id"])
    regression_id = task["regression_id"]
    require(request["skill_name"] == task["skill_name"], f"{regression_id}: skill mismatch")
    require(request["target_capture_path"] == task["capture_path"], f"{regression_id}: capture path mismatch")
    require(request["target_output_path"] == task["output_path"], f"{regression_id}: output path mismatch")

    capture_path = resolve(request["target_capture_path"])
    output_path = resolve(request["target_output_path"])
    require(capture_path.parent == resolve(task["capture_path"]).parent, f"{regression_id}: capture parent mismatch")
    require(output_path.parent == resolve(task["output_path"]).parent, f"{regression_id}: output parent mismatch")
    require(capture_path.exists(), f"{regression_id}: capture stub must exist")

    write_policy = request["write_policy"]
    require(write_policy["allowed_direct_write"] == request["target_capture_path"], f"{regression_id}: allowed write must be capture")
    require(write_policy["forbidden_direct_write"] == request["target_output_path"], f"{regression_id}: forbidden write must be output")
    require("import_independent_capture_outputs.py" in write_policy["output_write_method"], f"{regression_id}: import method missing")
    validation_commands = "\n".join(write_policy["post_submit_validation"])
    for command in [
        "validate_independent_captures.py",
        "import_independent_capture_outputs.py",
        "generate_independent_run_ledger.py",
        "validate_independent_live_handoff.py",
    ]:
        require(command in validation_commands, f"{regression_id}: missing post-submit command {command}")

    raw_output = request["raw_agent_output"]
    require(raw_output.strip(), f"{regression_id}: raw output is empty")
    leaks = [marker for marker in FORBIDDEN_RAW_MARKERS if marker in raw_output]
    require(not leaks, f"{regression_id}: raw output leaks forbidden material {leaks}")
    for marker in ["evaluation_rubric", "golden output", "forward-test answer JSON", "installed-skill simulation output"]:
        require(marker in request["forbidden_material"], f"{regression_id}: forbidden material marker missing: {marker}")

    if request["sample_fixture"]:
        require(request["dry_run"] is True, f"{regression_id}: sample fixtures must be dry_run")
        require("SAMPLE_ONLY" in raw_output, f"{regression_id}: sample fixture marker missing")
    else:
        require("SAMPLE_ONLY" not in raw_output, f"{regression_id}: live request must not contain sample fixture marker")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", default=rel(DEFAULT_REQUEST_PATH))
    args = parser.parse_args()
    request_path = resolve(args.input)
    require(request_path.exists(), f"missing {rel(request_path)}")
    require(MANIFEST_PATH.exists(), f"missing {rel(MANIFEST_PATH)}")
    request = load_json(request_path)
    manifest = load_json(MANIFEST_PATH)
    validate_request(request, manifest)
    print(f"validated independent capture submission request: {request['regression_id']} dry_run={request['dry_run']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
