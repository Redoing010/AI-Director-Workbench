#!/usr/bin/env python3
"""Validate independent-run manifests and report live output readiness."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MANIFEST = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"


REQUIRED_TOP_LEVEL = [
    "schema_version",
    "run_id",
    "project_id",
    "status",
    "boundary_contract",
    "run_policy",
    "tasks",
    "validation_commands",
    "calibration_commands",
]

REQUIRED_TASK_KEYS = [
    "regression_id",
    "skill_name",
    "task_card_path",
    "prompt_path",
    "dispatch_packet_path",
    "capture_template_path",
    "capture_path",
    "output_path",
    "expected_focus",
    "status",
]

EXPECTED_TASKS = {
    "REG-009": "cinematic-director",
    "REG-010": "shengtu-director",
    "REG-011": "yu-seedance-director",
    "REG-012": "cinematic-deoil",
}

FORBIDDEN_PROMPT_LEAKS = [
    "evaluation_rubric",
    "expected_output_contract",
    "forward-tests/",
    "regression/golden-results",
    "installed-skill-simulations",
]


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def display(path: Path) -> str:
    try:
        return str(path.relative_to(ROOT))
    except ValueError:
        return str(path)


def resolve(path_or_str: str) -> Path:
    path = Path(path_or_str)
    if not path.is_absolute():
        path = ROOT / path
    return path


def validate_prompt(prompt_path: Path) -> None:
    require(prompt_path.exists(), f"missing prompt {display(prompt_path)}")
    text = prompt_path.read_text(encoding="utf-8")
    leaks = [marker for marker in FORBIDDEN_PROMPT_LEAKS if marker in text]
    require(not leaks, f"{display(prompt_path)} leaks hidden evaluator material: {leaks}")
    require("save_output_to:" in text, f"{display(prompt_path)} missing save_output_to")


def validate_task(task: dict) -> tuple[str, bool]:
    for key in REQUIRED_TASK_KEYS:
        require(key in task, f"task missing {key}")
    regression_id = task["regression_id"]
    skill_name = task["skill_name"]
    require(EXPECTED_TASKS.get(regression_id) == skill_name, f"{regression_id}: skill mismatch")

    task_card_path = resolve(task["task_card_path"])
    prompt_path = resolve(task["prompt_path"])
    dispatch_packet_path = resolve(task["dispatch_packet_path"])
    capture_template_path = resolve(task["capture_template_path"])
    capture_path = resolve(task["capture_path"])
    output_path = resolve(task["output_path"])
    require(task_card_path.exists(), f"{regression_id}: missing task card {display(task_card_path)}")
    validate_prompt(prompt_path)
    require(dispatch_packet_path.parent.exists(), f"{regression_id}: missing dispatch directory {display(dispatch_packet_path.parent)}")
    require(capture_template_path.exists(), f"{regression_id}: missing capture template {display(capture_template_path)}")
    require(capture_path.parent.exists(), f"{regression_id}: missing capture directory {display(capture_path.parent)}")
    require(output_path.parent.exists(), f"{regression_id}: missing output directory {display(output_path.parent)}")
    require(task["status"] in {"pending_output", "output_saved", "validated", "needs_review"}, f"{regression_id}: invalid status")

    prompt_text = prompt_path.read_text(encoding="utf-8")
    require(str(Path(task["output_path"])) in prompt_text, f"{regression_id}: prompt does not point to manifest output")
    return regression_id, output_path.exists()


def validate_manifest(path: Path, require_outputs: bool) -> int:
    manifest = load_json(path)
    for key in REQUIRED_TOP_LEVEL:
        require(key in manifest, f"manifest missing {key}")
    require(manifest["schema_version"] == "independent-run-manifest-v1", "unsupported schema_version")
    require(manifest["status"] in {"awaiting_independent_outputs", "outputs_partial", "outputs_ready", "validated", "needs_review"}, "invalid manifest status")
    require(manifest["project_id"] == "if-then-chenzhen", "manifest must target if-then-chenzhen")

    policy = manifest["run_policy"]
    require(policy.get("agent_visible_input_only") is True, "manifest must enforce agent_visible_input_only")
    for item in ["evaluation_rubric", "golden output", "forward-test answer JSON"]:
        require(item in policy.get("do_not_send_to_tested_agent", []), f"run_policy missing no-leak item: {item}")

    tasks = manifest["tasks"]
    require(len(tasks) == 4, "manifest must contain four S005 tasks")
    observed_ids = []
    output_ready = []
    for task in tasks:
        regression_id, has_output = validate_task(task)
        observed_ids.append(regression_id)
        output_ready.append(has_output)
        computed = "ready" if has_output else "pending"
        print(f"{regression_id}: {computed} -> {task['output_path']}")

    require(sorted(observed_ids) == sorted(EXPECTED_TASKS), f"unexpected task ids {observed_ids}")

    commands = "\n".join(manifest["validation_commands"])
    require("generate_independent_dispatch_packets.py" in commands, "dispatch generation command missing")
    require("validate_independent_dispatch_packets.py" in commands, "dispatch validation command missing")
    require("generate_independent_run_ledger.py" in commands, "ledger generation command missing")
    require("validate_independent_run_ledger.py" in commands, "ledger validation command missing")
    require("generate_independent_capture_stubs.py" in commands, "capture stub generation command missing")
    require("validate_independent_captures.py" in commands, "capture validation command missing")
    require("import_independent_capture_outputs.py" in commands, "capture import command missing")
    require("validate_ifthen_s005_independent_results.py --require-all" in commands, "strict validation command missing")
    require("validate_ifthen_s005_independent_results.py" in commands, "pending validation command missing")
    calibration = "\n".join(manifest["calibration_commands"])
    require("--result-dir regression/golden-results --require-all" in calibration, "golden calibration command missing")

    if require_outputs and not all(output_ready):
        missing = [task["output_path"] for task, ready in zip(tasks, output_ready) if not ready]
        raise AssertionError(f"missing live independent outputs: {missing}")

    if all(output_ready):
        print("independent run manifest outputs_ready")
    else:
        print(f"independent run manifest awaiting {output_ready.count(False)} outputs")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", default=str(DEFAULT_MANIFEST.relative_to(ROOT)))
    parser.add_argument("--require-outputs", action="store_true")
    args = parser.parse_args()

    manifest_path = resolve(args.manifest)
    require(manifest_path.exists(), f"missing manifest {display(manifest_path)}")
    return validate_manifest(manifest_path, args.require_outputs)


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
