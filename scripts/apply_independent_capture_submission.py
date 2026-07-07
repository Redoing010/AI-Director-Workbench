#!/usr/bin/env python3
"""Apply or preview an independent capture submission request."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from validate_independent_capture_submission_request import (
    DEFAULT_REQUEST_PATH,
    MANIFEST_PATH,
    load_json,
    rel,
    require,
    resolve,
    validate_request,
)


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PREVIEW_PATH = ROOT / "app-interface" / "exports" / "independent-capture-submission.preview.json"
RAW_HEADING = "## Raw Independent Agent Output"
NOTES_HEADING = "## Operator Notes"


def write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def replace_raw_output(capture_text: str, raw_output: str) -> str:
    require(RAW_HEADING in capture_text, "capture missing raw output heading")
    require(NOTES_HEADING in capture_text, "capture missing operator notes heading")
    before, rest = capture_text.split(RAW_HEADING, 1)
    raw_section, after = rest.split(NOTES_HEADING, 1)
    prefix = raw_section.split("---", 1)[0] if "---" in raw_section else "\n\n"
    replacement = f"{before}{RAW_HEADING}{prefix}---\n\n{raw_output.strip()}\n\n{NOTES_HEADING}{after}"
    return replacement


def build_preview(request: dict, output_text: str, applied: bool) -> dict:
    return {
        "schema_version": "ai-video-independent-capture-submission-preview-v1",
        "request_id": request["request_id"],
        "run_id": request["run_id"],
        "regression_id": request["regression_id"],
        "skill_name": request["skill_name"],
        "sample_fixture": request["sample_fixture"],
        "dry_run": request["dry_run"],
        "applied": applied,
        "target_capture_path": request["target_capture_path"],
        "forbidden_output_path": request["target_output_path"],
        "would_write_bytes": len(output_text.encode("utf-8")),
        "raw_output_bytes": len(request["raw_agent_output"].strip().encode("utf-8")),
        "write_policy": request["write_policy"],
        "post_submit_validation": request["write_policy"]["post_submit_validation"],
        "next_operator_action": (
            "Dry run only; review preview before saving capture."
            if not applied
            else "Capture saved; run import and handoff refresh validation."
        ),
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", default=rel(DEFAULT_REQUEST_PATH))
    parser.add_argument("--preview-output", default=rel(DEFAULT_PREVIEW_PATH))
    parser.add_argument("--apply", action="store_true", help="Write the capture file. Sample fixtures are never applied.")
    args = parser.parse_args()

    request_path = resolve(args.input)
    preview_path = resolve(args.preview_output)
    require(request_path.exists(), f"missing {rel(request_path)}")
    require(MANIFEST_PATH.exists(), f"missing {rel(MANIFEST_PATH)}")
    request = load_json(request_path)
    manifest = load_json(MANIFEST_PATH)
    validate_request(request, manifest)

    capture_path = resolve(request["target_capture_path"])
    capture_text = capture_path.read_text(encoding="utf-8")
    output_text = replace_raw_output(capture_text, request["raw_agent_output"])
    applied = False
    if args.apply and not request["dry_run"]:
        require(not request["sample_fixture"], "sample fixtures cannot be applied")
        capture_path.write_text(output_text, encoding="utf-8")
        applied = True
    elif args.apply:
        require(False, "dry_run requests cannot be applied")

    preview = build_preview(request, output_text, applied)
    write_json(preview_path, preview)
    print(f"generated {rel(preview_path)}")
    print(f"capture submission preview: {preview['regression_id']} applied={preview['applied']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
