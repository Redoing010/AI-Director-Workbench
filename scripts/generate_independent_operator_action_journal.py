#!/usr/bin/env python3
"""Generate the current action queue for independent operator execution."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
EVENT_LOG_PATH = ROOT / "app-interface" / "exports" / "independent-operator-event-log.current.json"
OPERATOR_CONSOLE_PATH = ROOT / "app-interface" / "exports" / "independent-operator-console.current.json"
DISPATCH_BUNDLE_PATH = ROOT / "app-interface" / "exports" / "independent-dispatch-bundle.current.json"
EXPORT_PATH = ROOT / "app-interface" / "exports" / "independent-operator-action-journal.current.json"

ACTION_TYPES = {
    "dispatch_required": "send_dispatch_to_tested_agent",
    "capture_import_required": "import_capture_outputs",
    "output_review_required": "review_imported_output",
    "boundary_pass_review_required": "human_director_review_after_boundary_pass",
    "human_review_required": "human_repair_review_after_boundary_failure",
}

PRIMARY_BUTTONS = {
    "send_dispatch_to_tested_agent": "generate-independent-dispatch",
    "import_capture_outputs": "import-independent-captures-server",
    "review_imported_output": "generate-independent-operator-console",
    "human_director_review_after_boundary_pass": "generate-independent-operator-event-log",
    "human_repair_review_after_boundary_failure": "generate-independent-operator-event-log",
}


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


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def source_file(path: Path) -> dict:
    require(path.exists(), f"missing {rel(path)}")
    return {
        "path": rel(path),
        "sha256": sha256_bytes(path.read_bytes()),
    }


def by_regression_id(items: list[dict]) -> dict[str, dict]:
    return {item["regression_id"]: item for item in items}


def instruction_for(action_type: str, event: dict) -> str:
    regression_id = event["regression_id"]
    skill_name = event["skill_name"]
    if action_type == "send_dispatch_to_tested_agent":
        return f"Select {regression_id}, copy only its dispatch text, and send it to the tested {skill_name} agent."
    if action_type == "import_capture_outputs":
        return f"Import the ready capture for {regression_id}; do not edit the independent-results file by hand."
    if action_type == "review_imported_output":
        return f"Review the imported {regression_id} output before accepting the skill answer as useful evidence."
    if action_type == "human_director_review_after_boundary_pass":
        return f"Boundary markers passed for {regression_id}; complete human director review before promoting confidence."
    return f"Route {regression_id} to human repair review because the independent skill boundary failed."


def completion_signal_for(action_type: str, event: dict) -> str:
    capture_path = event["evidence_refs"]["capture_path"]
    output_path = event["evidence_refs"]["output_path"]
    if action_type == "send_dispatch_to_tested_agent":
        return f"Tested agent final answer is pasted into {capture_path}, then operator refresh shows capture_import_required."
    if action_type == "import_capture_outputs":
        return f"{output_path} is created by scripts/import_independent_capture_outputs.py and validation refreshes the event log."
    if action_type == "review_imported_output":
        return "Human review records whether the imported output is usable, needs repair, or can inform skill upgrades."
    if action_type == "human_director_review_after_boundary_pass":
        return "Human director review confirms the lexical pass is creatively valid before using it as evidence."
    return "Human reviewer identifies the failed boundary and records the repair direction."


def expected_next_events(action_type: str) -> list[str]:
    if action_type == "send_dispatch_to_tested_agent":
        return ["capture_import_required"]
    if action_type == "import_capture_outputs":
        return ["boundary_pass_review_required", "output_review_required", "human_review_required"]
    if action_type == "review_imported_output":
        return ["boundary_pass_review_required", "human_review_required"]
    if action_type == "human_director_review_after_boundary_pass":
        return ["closed_after_human_review"]
    return ["repair_required"]


def command_after_completion(action_type: str) -> str:
    if action_type == "send_dispatch_to_tested_agent":
        return "POST /api/independent-operator-console/refresh"
    if action_type == "import_capture_outputs":
        return "POST /api/independent-live-handoff/import-captures"
    return "python3 scripts/validate_ifthen_s005_independent_results.py"


def copy_source(action_type: str, event: dict, dispatch_task: dict) -> dict:
    if action_type == "send_dispatch_to_tested_agent":
        return {
            "source_type": "dispatch_bundle_task",
            "path": dispatch_task["dispatch_packet_path"],
            "contains_dispatch_text": True,
            "contains_hidden_material": False,
        }
    return {
        "source_type": "operator_status",
        "path": event["evidence_refs"]["capture_path"],
        "contains_dispatch_text": False,
        "contains_hidden_material": False,
    }


def build_action(event: dict, dispatch_task: dict) -> dict:
    action_type = ACTION_TYPES[event["event_type"]]
    return {
        "action_id": f"{event['event_id']}-{action_type}",
        "sequence": event["sequence"],
        "action_type": action_type,
        "action_status": "ready",
        "regression_id": event["regression_id"],
        "skill_name": event["skill_name"],
        "source_event_id": event["event_id"],
        "source_event_type": event["event_type"],
        "operator_instruction": instruction_for(action_type, event),
        "copy_source": copy_source(action_type, event, dispatch_task),
        "completion_signal": completion_signal_for(action_type, event),
        "expected_next_event_types": expected_next_events(action_type),
        "command_after_completion": command_after_completion(action_type),
        "ui_bindings": {
            "operator_console_select": "independent-operator-console-select",
            "dispatch_select": "independent-dispatch-select",
            "capture_select": "independent-capture-regression-select",
            "primary_button": PRIMARY_BUTTONS[action_type],
        },
        "write_boundary": event["write_boundary"],
        "evidence_refs": event["evidence_refs"],
        "safety_checks": {
            "dispatch_text_not_embedded": True,
            "raw_output_not_embedded": True,
            "hidden_material_attached": False,
            "manual_output_write_forbidden": True,
            "sample_fixture_forbidden_for_live_apply": True,
        },
    }


def build_summary(actions: list[dict]) -> dict:
    action_types = [action["action_type"] for action in actions]
    return {
        "total_actions": len(actions),
        "ready_action_count": sum(1 for action in actions if action["action_status"] == "ready"),
        "dispatch_action_count": action_types.count("send_dispatch_to_tested_agent"),
        "capture_import_action_count": action_types.count("import_capture_outputs"),
        "output_review_action_count": action_types.count("review_imported_output"),
        "boundary_pass_review_action_count": action_types.count("human_director_review_after_boundary_pass"),
        "human_review_action_count": action_types.count("human_repair_review_after_boundary_failure"),
        "dispatch_text_embedded": False,
        "raw_output_embedded": False,
        "direct_result_write_allowed": False,
    }


def build_journal() -> dict:
    event_log = load_json(EVENT_LOG_PATH)
    console = load_json(OPERATOR_CONSOLE_PATH)
    dispatch_bundle = load_json(DISPATCH_BUNDLE_PATH)
    require(event_log["run_id"] == console["run_id"] == dispatch_bundle["run_id"], "run_id mismatch")
    dispatch_tasks = by_regression_id(dispatch_bundle["tasks"])
    actions = [
        build_action(event, dispatch_tasks[event["regression_id"]])
        for event in event_log["events"]
    ]
    return {
        "schema_version": "ai-video-independent-operator-action-journal-v1",
        "run_id": event_log["run_id"],
        "project_id": event_log["project_id"],
        "project_name": event_log.get("project_name", ""),
        "source_artifacts": {
            "operator_event_log": source_file(EVENT_LOG_PATH),
            "operator_console": source_file(OPERATOR_CONSOLE_PATH),
            "dispatch_bundle": source_file(DISPATCH_BUNDLE_PATH),
        },
        "summary": build_summary(actions),
        "action_queue": actions,
        "execution_policy": {
            "one_action_at_a_time": True,
            "refresh_after_each_action": "Refresh operator console and action journal after each dispatch, capture, or import action.",
            "dispatch_copy_rule": "Send only the selected dispatch text from the dispatch bundle to the tested agent.",
            "capture_completion_rule": "A tested agent answer is complete only after it is saved into the matching capture file.",
            "result_import_rule": "Independent result files may be created only by scripts/import_independent_capture_outputs.py.",
            "forbidden_shortcuts": [
                "Do not paste raw agent output into the action journal.",
                "Do not paste dispatch text into the action journal.",
                "Do not hand-write regression/independent-results files.",
                "Do not send golden results, rubrics, forward-test answers, or installed-skill simulations to tested agents.",
            ],
        },
    }


def main() -> int:
    journal = build_journal()
    write_json(EXPORT_PATH, journal)
    print(f"generated {rel(EXPORT_PATH)}")
    print(f"independent operator action journal actions: {len(journal['action_queue'])}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
