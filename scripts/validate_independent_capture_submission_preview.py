#!/usr/bin/env python3
"""Validate an independent capture submission preview or applied capture record."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PREVIEW_PATH = ROOT / "app-interface" / "exports" / "independent-capture-submission.preview.json"
DEFAULT_REQUEST_PATH = ROOT / "app-interface" / "exports" / "independent-capture-submission.sample.json"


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


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", default=rel(DEFAULT_PREVIEW_PATH))
    parser.add_argument("--request", default=rel(DEFAULT_REQUEST_PATH))
    args = parser.parse_args()
    preview_path = resolve(args.preview)
    request_path = resolve(args.request)
    require(preview_path.exists(), f"missing {rel(preview_path)}")
    require(request_path.exists(), f"missing {rel(request_path)}")
    preview = load_json(preview_path)
    request = load_json(request_path)

    require(preview["schema_version"] == "ai-video-independent-capture-submission-preview-v1", "wrong schema_version")
    require(preview["request_id"] == request["request_id"], "request id mismatch")
    require(preview["run_id"] == request["run_id"], "run id mismatch")
    require(preview["regression_id"] == request["regression_id"], "regression id mismatch")
    require(preview["target_capture_path"] == request["target_capture_path"], "capture path mismatch")
    require(preview["forbidden_output_path"] == request["target_output_path"], "output path mismatch")
    require(preview["write_policy"]["allowed_direct_write"] == request["target_capture_path"], "allowed write mismatch")
    require(preview["write_policy"]["forbidden_direct_write"] == request["target_output_path"], "forbidden write mismatch")
    require(preview["raw_output_bytes"] == len(request["raw_agent_output"].strip().encode("utf-8")), "raw byte count mismatch")
    require(preview["would_write_bytes"] > preview["raw_output_bytes"], "preview should include capture wrapper text")
    require(preview["dry_run"] == request["dry_run"], "dry_run mismatch")
    if request["dry_run"]:
        require(preview["applied"] is False, "dry-run preview must not apply capture")
        require("Dry run only" in preview["next_operator_action"], "dry-run next action mismatch")
    else:
        require(request["sample_fixture"] is False, "non-dry-run previews cannot be sample fixtures")
        require(preview["applied"] is True, "non-dry-run preview must record applied capture")
        require("Capture saved" in preview["next_operator_action"], "applied next action mismatch")
    require("import_independent_capture_outputs.py" in "\n".join(preview["post_submit_validation"]), "import validation missing")
    require(preview["forbidden_output_path"] != preview["target_capture_path"], "capture and output paths must differ")

    print(f"validated independent capture submission preview: {preview['regression_id']} applied={preview['applied']}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
