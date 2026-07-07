#!/usr/bin/env python3
"""Validate live independent capture files before output import."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"

REQUIRED_MARKERS = [
    "capture_type: independent_agent_result",
    "run_id: IFTHEN-S005-LIVE-INDEPENDENT-001",
    "tested_agent_context: agent_visible_prompt_only",
    "## Dispatch Checklist",
    "## Boundary Reminder For Operator",
    "## Raw Independent Agent Output",
    "## Operator Notes",
    "## Post-Capture Validation",
    "import_independent_capture_outputs.py",
    "generate_independent_run_ledger.py",
    "validate_independent_run_ledger.py",
    "validate_ifthen_s005_independent_results.py --require-all",
]

FORBIDDEN_CAPTURE_LEAKS = [
    "evaluation_rubric\":",
    "regression/golden-results/",
    "regression/installed-skill-simulations/",
    "forward-tests/if-then-structure/FT-010-reference-role-map.s005-reality-pressure.json",
]


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def normalize(text: str) -> str:
    return " ".join(text.lower().split())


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


def raw_output_section(text: str) -> str:
    raw_heading = "## Raw Independent Agent Output"
    notes_heading = "## Operator Notes"
    require(raw_heading in text, "missing raw output heading")
    require(notes_heading in text, "missing operator notes heading")
    between = text.split(raw_heading, 1)[1].split(notes_heading, 1)[0]
    if "---" in between:
        between = between.split("---", 1)[1]
    return between.strip()


def validate_capture(task: dict) -> tuple[str, int]:
    regression_id = task["regression_id"]
    path = resolve(task["capture_path"])
    require(path.exists(), f"{regression_id}: missing capture {display(path)}")
    text = path.read_text(encoding="utf-8")
    normalized = normalize(text)

    markers = REQUIRED_MARKERS + [
        f"regression_id: {regression_id}",
        f"skill_name: {task['skill_name']}",
        f"prompt_path: {task['prompt_path']}",
        f"output_path: {task['output_path']}",
        f"capture_path: {task['capture_path']}",
    ]
    missing = [marker for marker in markers if normalize(marker) not in normalized]
    require(not missing, f"{display(path)} missing markers: {missing}")

    leaks = [marker for marker in FORBIDDEN_CAPTURE_LEAKS if marker in text]
    require(not leaks, f"{display(path)} leaks hidden evaluator material: {leaks}")
    raw_output = raw_output_section(text)
    return display(path), len(raw_output.encode("utf-8"))


def main() -> int:
    require(MANIFEST_PATH.exists(), f"missing manifest {display(MANIFEST_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    tasks = manifest.get("tasks", [])
    require(len(tasks) == 4, "manifest must contain four capture tasks")
    for task in tasks:
        capture_path, raw_bytes = validate_capture(task)
        state = "ready" if raw_bytes else "pending"
        print(f"ok {capture_path} raw_output={state} bytes={raw_bytes}")
    print(f"validated {len(tasks)} independent captures")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
