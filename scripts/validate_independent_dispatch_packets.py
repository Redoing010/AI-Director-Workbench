#!/usr/bin/env python3
"""Validate independent dispatch packets against their source prompts."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"

REQUIRED_MARKERS = [
    "dispatch_type: independent_agent_visible_dispatch",
    "hidden_material_attached: false",
    "## Send This To The Tested Agent",
    "## Operator After The Agent Responds",
    "import_independent_capture_outputs.py",
    "validate_independent_run_ledger.py",
]

FORBIDDEN_DISPATCH_MARKERS = [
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


def normalize(text: str) -> str:
    return " ".join(text.lower().split())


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


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def compile_capture_first_prompt(task: dict, prompt_text: str) -> str:
    output_path = task["output_path"]
    capture_path = task["capture_path"]
    compiled = prompt_text.replace(
        f"save_output_to: {output_path}",
        f"return_output_to_operator_capture: {capture_path}",
    )
    compiled = compiled.replace(
        f"- Save the final answer to `{output_path}` if you are running in a writable workspace.",
        f"- Return the final answer in this chat. The operator will paste it into `{capture_path}`.",
    )
    return compiled


def validate_packet(task: dict) -> None:
    regression_id = task["regression_id"]
    prompt_path = resolve(task["prompt_path"])
    dispatch_path = resolve(task["dispatch_packet_path"])
    output_path = task["output_path"]
    require(prompt_path.exists(), f"{regression_id}: missing prompt {rel(prompt_path)}")
    require(dispatch_path.exists(), f"{regression_id}: missing dispatch {rel(dispatch_path)}")

    prompt_text = prompt_path.read_text(encoding="utf-8")
    dispatch_text = dispatch_path.read_text(encoding="utf-8")
    normalized_dispatch = normalize(dispatch_text)

    markers = REQUIRED_MARKERS + [
        f"regression_id: {regression_id}",
        f"skill_name: {task['skill_name']}",
        f"source_prompt_path: {task['prompt_path']}",
        f"source_prompt_sha256: {sha256_text(prompt_text)}",
        f"capture_output_to: {task['capture_path']}",
        f"result_output_via_import_only: {output_path}",
    ]
    missing = [marker for marker in markers if normalize(marker) not in normalized_dispatch]
    require(not missing, f"{rel(dispatch_path)} missing markers: {missing}")

    compiled_prompt = compile_capture_first_prompt(task, prompt_text)
    require(compiled_prompt.rstrip() in dispatch_text, f"{rel(dispatch_path)} does not embed current capture-first prompt text")
    require(f"save_output_to: {output_path}" not in dispatch_text, f"{rel(dispatch_path)} asks agent to save result output directly")
    require(
        f"Save the final answer to `{output_path}`" not in dispatch_text,
        f"{rel(dispatch_path)} contains direct output write instruction",
    )
    require(task["capture_path"] in dispatch_text, f"{rel(dispatch_path)} missing capture path")
    leaks = [marker for marker in FORBIDDEN_DISPATCH_MARKERS if marker in dispatch_text]
    require(not leaks, f"{rel(dispatch_path)} leaks hidden evaluator material: {leaks}")


def main() -> int:
    require(MANIFEST_PATH.exists(), f"missing manifest {rel(MANIFEST_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    tasks = manifest.get("tasks", [])
    require(len(tasks) == 4, "manifest must contain four dispatch tasks")
    for task in tasks:
        validate_packet(task)
        print(f"ok {task['dispatch_packet_path']}")
    print(f"validated {len(tasks)} independent dispatch packets")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
