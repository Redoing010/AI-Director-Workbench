#!/usr/bin/env python3
"""Generate safe dispatch packets for independent agent runs.

Dispatch packets are the exact agent-visible payloads for REG-009..REG-012.
They are generated from `regression/agent-prompts` and the live-run manifest so
the operator does not hand-copy prompts or accidentally expose hidden evaluator
material.
"""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"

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


def validate_no_hidden_markers(path: Path, text: str) -> None:
    leaks = [marker for marker in FORBIDDEN_DISPATCH_MARKERS if marker in text]
    require(not leaks, f"{rel(path)} leaks hidden evaluator material: {leaks}")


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
    compiled = compiled.replace(
        "- Produce a concise but complete answer for the requested skill task.",
        "- Produce a concise but complete answer for the requested skill task.",
    )
    return compiled


def build_dispatch(task: dict, prompt_text: str) -> str:
    regression_id = task["regression_id"]
    prompt_sha = sha256_text(prompt_text)
    compiled_prompt = compile_capture_first_prompt(task, prompt_text)
    return f"""# {regression_id} Independent Agent Dispatch

dispatch_type: independent_agent_visible_dispatch
run_id: IFTHEN-S005-LIVE-INDEPENDENT-001
regression_id: {regression_id}
skill_name: {task["skill_name"]}
source_prompt_path: {task["prompt_path"]}
source_prompt_sha256: {prompt_sha}
capture_output_to: {task["capture_path"]}
result_output_via_import_only: {task["output_path"]}
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubric, golden outputs, forward-test answer files, installed-skill simulation outputs, capture templates, or independent-results files.

---

{compiled_prompt.rstrip()}

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
{task["capture_path"]}
```

Then run:

```bash
python3 scripts/import_independent_capture_outputs.py
python3 scripts/generate_independent_run_ledger.py
python3 scripts/validate_independent_run_ledger.py
```
"""


def main() -> int:
    require(MANIFEST_PATH.exists(), f"missing manifest {rel(MANIFEST_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    tasks = manifest.get("tasks", [])
    require(tasks, "manifest has no tasks")

    for task in tasks:
        prompt_path = resolve(task["prompt_path"])
        dispatch_path = resolve(task["dispatch_packet_path"])
        require(prompt_path.exists(), f"missing prompt {rel(prompt_path)}")
        prompt_text = prompt_path.read_text(encoding="utf-8")
        validate_no_hidden_markers(prompt_path, prompt_text)
        dispatch_text = build_dispatch(task, prompt_text)
        validate_no_hidden_markers(dispatch_path, dispatch_text)
        dispatch_path.parent.mkdir(parents=True, exist_ok=True)
        dispatch_path.write_text(dispatch_text, encoding="utf-8")
        print(f"generated {rel(dispatch_path)}")

    print(f"generated {len(tasks)} independent dispatch packets")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
