#!/usr/bin/env python3
"""Generate an app-facing bundle of capture-first independent dispatch packets."""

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


def validate_dispatch_text(task: dict, text: str) -> None:
    regression_id = task["regression_id"]
    leaks = [marker for marker in FORBIDDEN_MARKERS if marker in text]
    require(not leaks, f"{regression_id}: dispatch leaks hidden material {leaks}")
    require("hidden_material_attached: false" in text, f"{regression_id}: hidden material flag missing")
    require(f"capture_output_to: {task['capture_path']}" in text, f"{regression_id}: capture output path missing")
    require(f"result_output_via_import_only: {task['output_path']}" in text, f"{regression_id}: import-only output path missing")
    require(f"return_output_to_operator_capture: {task['capture_path']}" in text, f"{regression_id}: capture-first prompt missing")
    require(f"save_output_to: {task['output_path']}" not in text, f"{regression_id}: direct output save instruction present")
    require(
        f"Save the final answer to `{task['output_path']}`" not in text,
        f"{regression_id}: direct output write sentence present",
    )


def build_task(task: dict) -> dict:
    dispatch_path = resolve(task["dispatch_packet_path"])
    require(dispatch_path.exists(), f"missing {rel(dispatch_path)}")
    data = dispatch_path.read_bytes()
    text = data.decode("utf-8")
    validate_dispatch_text(task, text)
    return {
        "regression_id": task["regression_id"],
        "skill_name": task["skill_name"],
        "expected_focus": task["expected_focus"],
        "dispatch_packet_path": task["dispatch_packet_path"],
        "dispatch_packet_sha256": sha256_bytes(data),
        "capture_path": task["capture_path"],
        "output_path": task["output_path"],
        "capture_first": True,
        "hidden_material_attached": False,
        "dispatch_text": text,
    }


def build_bundle() -> dict:
    require(MANIFEST_PATH.exists(), f"missing {rel(MANIFEST_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    tasks = [build_task(task) for task in manifest["tasks"]]
    return {
        "schema_version": "ai-video-independent-dispatch-bundle-v1",
        "run_id": manifest["run_id"],
        "project_id": manifest["project_id"],
        "project_name": manifest.get("project_name", ""),
        "source_manifest": {
            "path": rel(MANIFEST_PATH),
            "sha256": sha256_bytes(MANIFEST_PATH.read_bytes()),
        },
        "summary": {
            "total_tasks": len(tasks),
            "capture_first_count": sum(1 for task in tasks if task["capture_first"]),
            "hidden_material_attached_count": sum(1 for task in tasks if task["hidden_material_attached"]),
        },
        "forbidden_material": [
            "evaluation_rubric",
            "golden output",
            "forward-test answer JSON",
            "installed-skill simulation output",
            "capture template",
            "independent-results files",
        ],
        "dispatch_policy": {
            "send_only_dispatch_text": True,
            "tested_agent_must_not_receive": [
                "evaluation_rubric",
                "golden output",
                "forward-test answer JSON",
                "installed-skill simulation output",
                "capture template",
                "independent-results files",
            ],
            "operator_capture_rule": "Paste tested agent final answer into the matching independent-captures file.",
            "result_write_rule": "Write independent-results only through scripts/import_independent_capture_outputs.py.",
        },
        "tasks": tasks,
    }


def main() -> int:
    bundle = build_bundle()
    write_json(EXPORT_PATH, bundle)
    print(f"generated {rel(EXPORT_PATH)}")
    print(f"independent dispatch bundle tasks: {len(bundle['tasks'])}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
