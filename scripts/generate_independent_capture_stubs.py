#!/usr/bin/env python3
"""Create editable capture stubs for real independent agent outputs."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"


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


def build_capture_text(task: dict) -> str:
    template_path = resolve(task["capture_template_path"])
    require(template_path.exists(), f"{task['regression_id']}: missing template {rel(template_path)}")
    text = template_path.read_text(encoding="utf-8")
    capture_line = f"capture_path: {task['capture_path']}  "
    if "capture_path:" not in text:
        text = text.replace(
            f"output_path: {task['output_path']}  \n",
            f"output_path: {task['output_path']}  \n{capture_line}\n",
        )
    return text


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Overwrite existing capture stubs.")
    args = parser.parse_args()

    require(MANIFEST_PATH.exists(), f"missing manifest {rel(MANIFEST_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    created = 0
    kept = 0

    for task in manifest["tasks"]:
        capture_path = resolve(task["capture_path"])
        capture_path.parent.mkdir(parents=True, exist_ok=True)
        if capture_path.exists() and not args.force:
            kept += 1
            print(f"exists {rel(capture_path)}")
            continue
        capture_path.write_text(build_capture_text(task), encoding="utf-8")
        created += 1
        print(f"generated {rel(capture_path)}")

    print(f"capture stubs ready: {created} generated, {kept} existing")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
