#!/usr/bin/env python3
"""Validate the app-facing independent dispatch bundle."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"
EXPORT_PATH = ROOT / "app-interface" / "exports" / "independent-dispatch-bundle.current.json"

FORBIDDEN_MARKERS = [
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


def validate_task(observed: dict, expected: dict) -> None:
    regression_id = expected["regression_id"]
    dispatch_path = resolve(expected["dispatch_packet_path"])
    require(dispatch_path.exists(), f"{regression_id}: missing dispatch")
    dispatch_bytes = dispatch_path.read_bytes()
    dispatch_text = dispatch_bytes.decode("utf-8")

    require(observed["regression_id"] == regression_id, f"{regression_id}: id mismatch")
    require(observed["skill_name"] == expected["skill_name"], f"{regression_id}: skill mismatch")
    require(observed["expected_focus"] == expected["expected_focus"], f"{regression_id}: focus mismatch")
    require(observed["dispatch_packet_path"] == expected["dispatch_packet_path"], f"{regression_id}: dispatch path mismatch")
    require(observed["dispatch_packet_sha256"] == sha256_bytes(dispatch_bytes), f"{regression_id}: dispatch hash mismatch")
    require(observed["capture_path"] == expected["capture_path"], f"{regression_id}: capture path mismatch")
    require(observed["output_path"] == expected["output_path"], f"{regression_id}: output path mismatch")
    require(observed["capture_first"] is True, f"{regression_id}: capture_first must be true")
    require(observed["hidden_material_attached"] is False, f"{regression_id}: hidden material flag must be false")
    require(observed["dispatch_text"] == dispatch_text, f"{regression_id}: dispatch text stale")

    text = observed["dispatch_text"]
    leaks = [marker for marker in FORBIDDEN_MARKERS if marker in text]
    require(not leaks, f"{regression_id}: dispatch leaks hidden material {leaks}")
    require(f"capture_output_to: {expected['capture_path']}" in text, f"{regression_id}: capture output path missing")
    require(f"result_output_via_import_only: {expected['output_path']}" in text, f"{regression_id}: import-only result path missing")
    require(f"return_output_to_operator_capture: {expected['capture_path']}" in text, f"{regression_id}: capture-first prompt missing")
    require(f"save_output_to: {expected['output_path']}" not in text, f"{regression_id}: direct output save present")
    require(
        f"Save the final answer to `{expected['output_path']}`" not in text,
        f"{regression_id}: direct output write sentence present",
    )


def main() -> int:
    require(EXPORT_PATH.exists(), f"missing {rel(EXPORT_PATH)}")
    require(MANIFEST_PATH.exists(), f"missing {rel(MANIFEST_PATH)}")
    bundle = load_json(EXPORT_PATH)
    manifest = load_json(MANIFEST_PATH)

    require(bundle["schema_version"] == "ai-video-independent-dispatch-bundle-v1", "wrong schema_version")
    require(bundle["run_id"] == manifest["run_id"], "run_id mismatch")
    require(bundle["project_id"] == manifest["project_id"], "project_id mismatch")
    require(bundle["source_manifest"]["path"] == rel(MANIFEST_PATH), "manifest path mismatch")
    require(bundle["source_manifest"]["sha256"] == sha256_bytes(MANIFEST_PATH.read_bytes()), "manifest hash mismatch")
    require(len(bundle["tasks"]) == len(manifest["tasks"]) == 4, "task count mismatch")

    for observed, expected in zip(bundle["tasks"], manifest["tasks"]):
        validate_task(observed, expected)

    summary = bundle["summary"]
    require(summary["total_tasks"] == 4, "summary total mismatch")
    require(summary["capture_first_count"] == 4, "summary capture-first mismatch")
    require(summary["hidden_material_attached_count"] == 0, "summary hidden material mismatch")
    require(bundle["dispatch_policy"]["send_only_dispatch_text"] is True, "send-only policy mismatch")
    require("scripts/import_independent_capture_outputs.py" in bundle["dispatch_policy"]["result_write_rule"], "import-only rule missing")
    for marker in ["evaluation_rubric", "golden output", "forward-test answer JSON", "installed-skill simulation output"]:
        require(marker in bundle["forbidden_material"], f"forbidden marker missing: {marker}")

    print(f"validated independent dispatch bundle: {len(bundle['tasks'])} tasks")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
