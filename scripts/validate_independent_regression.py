#!/usr/bin/env python3
"""Validate independent skill regression task cards."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
TASK_DIR = ROOT / "regression" / "independent-calls"

EXPECTED = {
    "REG-001": "cinematic-director",
    "REG-002": "shengtu-director",
    "REG-003": "yu-seedance-director",
    "REG-004": "cinematic-deoil",
    "REG-005": "cinematic-director",
    "REG-006": "shengtu-director",
    "REG-007": "yu-seedance-director",
    "REG-008": "cinematic-deoil",
    "REG-009": "cinematic-director",
    "REG-010": "shengtu-director",
    "REG-011": "yu-seedance-director",
    "REG-012": "cinematic-deoil",
    "REG-013": "cinematic-director",
    "REG-014": "shengtu-director",
}

REQUIRED_TOP_LEVEL = [
    "regression_id",
    "skill_name",
    "skill_path",
    "workspace_example",
    "primary_forward_test",
    "project_diagnosis_card",
    "agent_visible_prompt",
    "evaluation_rubric",
    "expected_failure_signals",
]

REQUIRED_RUBRIC = [
    "must_include",
    "must_not_include",
    "pass_condition",
]


def load(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def validate_task(path: Path) -> str:
    data = load(path)
    for key in REQUIRED_TOP_LEVEL:
        require(key in data, f"{path}: missing {key}")

    regression_id = data["regression_id"]
    skill_name = data["skill_name"]
    require(EXPECTED.get(regression_id) == skill_name, f"{path}: unexpected skill for {regression_id}")
    require(Path(data["skill_path"]).exists(), f"{path}: installed skill_path does not exist")
    require((ROOT / data["workspace_example"]).exists(), f"{path}: workspace example missing")
    require((ROOT / data["primary_forward_test"]).exists(), f"{path}: forward-test missing")
    require((ROOT / data["project_diagnosis_card"]).exists(), f"{path}: project diagnosis card missing")

    prompt = data["agent_visible_prompt"]
    require(prompt.startswith(f"Use ${skill_name} at "), f"{path}: prompt must start with skill invocation")
    require("evaluation_rubric" not in prompt, f"{path}: prompt leaks rubric")
    require("expected_output_contract" not in prompt, f"{path}: prompt leaks example contract")
    require("forward-tests/" not in prompt, f"{path}: prompt should not expose answer artifact paths")

    rubric = data["evaluation_rubric"]
    for key in REQUIRED_RUBRIC:
        require(key in rubric, f"{path}: rubric missing {key}")
    require(len(rubric["must_include"]) >= 5, f"{path}: rubric must_include too small")
    require(len(rubric["must_not_include"]) >= 3, f"{path}: rubric must_not_include too small")
    require(data["expected_failure_signals"], f"{path}: expected_failure_signals must be non-empty")
    return regression_id


def main() -> int:
    paths = sorted(TASK_DIR.glob("REG-*.json"))
    require(paths, "no independent regression tasks found")
    observed = []
    for path in paths:
        regression_id = validate_task(path)
        observed.append(regression_id)
        print(f"ok {path.relative_to(ROOT)}")
    require(sorted(observed) == sorted(EXPECTED), f"expected {sorted(EXPECTED)}, observed {sorted(observed)}")
    print(f"validated {len(paths)} independent regression tasks")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
