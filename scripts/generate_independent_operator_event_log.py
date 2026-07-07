#!/usr/bin/env python3
"""Generate an audit event log for independent operator actions."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
RUN_BOARD_PATH = ROOT / "app-interface" / "exports" / "independent-run-board.current.json"
LIVE_HANDOFF_PATH = ROOT / "app-interface" / "exports" / "independent-live-handoff.current.json"
OPERATOR_CONSOLE_PATH = ROOT / "app-interface" / "exports" / "independent-operator-console.current.json"
EXPORT_PATH = ROOT / "app-interface" / "exports" / "independent-operator-event-log.current.json"

EVENT_TYPES = {
    "send_dispatch": "dispatch_required",
    "import_capture": "capture_import_required",
    "review_output": "output_review_required",
    "passed_boundary_check": "boundary_pass_review_required",
    "needs_review": "human_review_required",
}

OPERATOR_ACTIONS = {
    "send_dispatch": "send_dispatch_to_tested_agent",
    "import_capture": "import_capture_outputs",
    "review_output": "review_imported_output",
    "passed_boundary_check": "human_director_review_after_boundary_pass",
    "needs_review": "human_repair_review_after_boundary_failure",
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


def build_event(task: dict, sequence: int, run_id: str) -> dict:
    stage = task["operator_stage"]
    require(stage in EVENT_TYPES, f"{task['regression_id']}: unsupported operator stage {stage}")
    status = task["status"]
    dispatch = task["dispatch"]
    capture = task["capture_submission"]
    requirements = task["live_apply_requirements"]
    write_policy = capture["write_policy"]
    regression_id = task["regression_id"]
    return {
        "event_id": f"{run_id}-{regression_id}-{stage}",
        "sequence": sequence,
        "event_type": EVENT_TYPES[stage],
        "event_status": "open",
        "regression_id": regression_id,
        "skill_name": task["skill_name"],
        "operator_stage": stage,
        "expected_focus": task["expected_focus"],
        "required_operator_action": OPERATOR_ACTIONS[stage],
        "evidence_refs": {
            "dispatch_packet_path": dispatch["dispatch_packet_path"],
            "capture_path": capture["target_capture_path"],
            "output_path": capture["target_output_path"],
            "capture_raw_output_status": status["capture_raw_output_status"],
            "capture_raw_output_bytes": status["capture_raw_output_bytes"],
            "output_status": status["output_status"],
            "validation_status": status["validation_status"],
        },
        "write_boundary": {
            "allowed_direct_write": write_policy["allowed_direct_write"],
            "forbidden_direct_write": write_policy["forbidden_direct_write"],
            "output_write_method": write_policy["output_write_method"],
        },
        "safety_checks": {
            "capture_first": dispatch["capture_first"],
            "hidden_material_attached": dispatch["hidden_material_attached"],
            "sample_fixture_default_true": capture["default_sample_fixture"],
            "live_apply_requires_sample_fixture_false": requirements["sample_fixture"] is False,
            "live_apply_requires_dry_run_false": requirements["dry_run"] is False,
            "manual_output_write_forbidden": capture["target_output_path"] == write_policy["forbidden_direct_write"],
            "raw_output_not_embedded": True,
        },
    }


def build_summary(events: list[dict]) -> dict:
    event_types = [event["event_type"] for event in events]
    return {
        "total_events": len(events),
        "open_event_count": sum(1 for event in events if event["event_status"] == "open"),
        "dispatch_required_count": event_types.count("dispatch_required"),
        "capture_import_required_count": event_types.count("capture_import_required"),
        "output_review_required_count": event_types.count("output_review_required"),
        "boundary_pass_review_required_count": event_types.count("boundary_pass_review_required"),
        "human_review_required_count": event_types.count("human_review_required"),
        "raw_output_embedded": False,
        "output_direct_write_allowed": False,
    }


def build_event_log() -> dict:
    console = load_json(OPERATOR_CONSOLE_PATH)
    events = [
        build_event(task, index, console["run_id"])
        for index, task in enumerate(console["tasks"], start=1)
    ]
    return {
        "schema_version": "ai-video-independent-operator-event-log-v1",
        "run_id": console["run_id"],
        "project_id": console["project_id"],
        "project_name": console.get("project_name", ""),
        "source_artifacts": {
            "operator_console": source_file(OPERATOR_CONSOLE_PATH),
            "run_board": source_file(RUN_BOARD_PATH),
            "live_handoff": source_file(LIVE_HANDOFF_PATH),
        },
        "summary": build_summary(events),
        "events": events,
        "audit_policy": {
            "derived_from_operator_console": True,
            "raw_agent_output_storage": "regression/independent-captures/REG-*-capture.md only",
            "result_output_storage": "regression/independent-results/REG-*-output.md via import script only",
            "forbidden_event_payloads": [
                "raw independent agent answer text",
                "evaluation_rubric",
                "golden output",
                "forward-test answer JSON",
                "installed-skill simulation output",
            ],
        },
    }


def main() -> int:
    event_log = build_event_log()
    write_json(EXPORT_PATH, event_log)
    print(f"generated {rel(EXPORT_PATH)}")
    print(f"independent operator event log events: {len(event_log['events'])}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
