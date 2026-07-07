#!/usr/bin/env python3
"""Generate or refresh independent operator action history."""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ACTION_JOURNAL_PATH = ROOT / "app-interface" / "exports" / "independent-operator-action-journal.current.json"
EXPORT_PATH = ROOT / "app-interface" / "exports" / "independent-operator-action-history.current.json"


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


def load_existing_receipts(action_ids: set[str], run_id: str) -> list[dict]:
    if not EXPORT_PATH.exists():
        return []
    existing = load_json(EXPORT_PATH)
    if existing.get("schema_version") != "ai-video-independent-operator-action-history-v1":
        return []
    if existing.get("run_id") != run_id:
        return []
    receipts = []
    seen = set()
    for receipt in existing.get("receipts", []):
        if receipt.get("receipt_status") != "recorded":
            continue
        if receipt.get("action_id") not in action_ids:
            continue
        if receipt.get("receipt_id") in seen:
            continue
        seen.add(receipt["receipt_id"])
        receipts.append(receipt)
    return receipts


def build_summary(receipts: list[dict]) -> dict:
    action_types = [receipt["action_type"] for receipt in receipts]
    return {
        "total_receipts": len(receipts),
        "recorded_receipt_count": len(receipts),
        "dispatch_sent_count": action_types.count("send_dispatch_to_tested_agent"),
        "capture_import_recorded_count": action_types.count("import_capture_outputs"),
        "review_recorded_count": sum(
            1
            for action_type in action_types
            if action_type
            in {
                "review_imported_output",
                "human_director_review_after_boundary_pass",
                "human_repair_review_after_boundary_failure",
            }
        ),
        "sample_fixture_count": 0,
        "dispatch_text_embedded": False,
        "raw_output_embedded": False,
        "direct_capture_write_allowed": False,
        "direct_result_write_allowed": False,
    }


def build_history() -> dict:
    action_journal = load_json(ACTION_JOURNAL_PATH)
    action_ids = {action["action_id"] for action in action_journal["action_queue"]}
    receipts = load_existing_receipts(action_ids, action_journal["run_id"])
    receipts = sorted(receipts, key=lambda receipt: (receipt["receipt_metadata"].get("receipt_time", ""), receipt["receipt_id"]))
    return {
        "schema_version": "ai-video-independent-operator-action-history-v1",
        "run_id": action_journal["run_id"],
        "project_id": action_journal["project_id"],
        "project_name": action_journal.get("project_name", ""),
        "source_artifacts": {
            "action_journal": source_file(ACTION_JOURNAL_PATH),
        },
        "summary": build_summary(receipts),
        "receipts": receipts,
        "history_policy": {
            "records_metadata_only": True,
            "capture_write_rule": "Capture files are written only by capture submission, never by action receipt history.",
            "result_write_rule": "Independent result files are written only by scripts/import_independent_capture_outputs.py.",
            "forbidden_payloads": [
                "dispatch text",
                "raw independent agent answer",
                "capture template",
                "golden output",
                "forward-test answer JSON",
                "installed-skill simulation output",
            ],
        },
    }


def main() -> int:
    history = build_history()
    write_json(EXPORT_PATH, history)
    print(f"generated {rel(EXPORT_PATH)}")
    print(f"independent operator action history receipts: {history['summary']['total_receipts']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
