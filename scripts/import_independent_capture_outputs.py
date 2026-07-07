#!/usr/bin/env python3
"""Import raw independent-agent capture output into standard result files."""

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


def extract_raw_output(text: str) -> str:
    raw_heading = "## Raw Independent Agent Output"
    notes_heading = "## Operator Notes"
    require(raw_heading in text, "missing raw output heading")
    require(notes_heading in text, "missing operator notes heading")
    between = text.split(raw_heading, 1)[1].split(notes_heading, 1)[0]
    if "---" in between:
        between = between.split("---", 1)[1]
    return between.strip()


def import_task(task: dict, force: bool) -> str:
    capture_path = resolve(task["capture_path"])
    output_path = resolve(task["output_path"])
    if not capture_path.exists():
        return f"pending {rel(capture_path)} missing"

    raw_output = extract_raw_output(capture_path.read_text(encoding="utf-8"))
    if not raw_output:
        return f"pending {rel(capture_path)} empty"

    output_text = raw_output.rstrip() + "\n"
    output_path.parent.mkdir(parents=True, exist_ok=True)
    if output_path.exists():
        existing = output_path.read_text(encoding="utf-8")
        if existing == output_text:
            return f"unchanged {rel(output_path)}"
        require(force, f"{rel(output_path)} exists with different content; pass --force to overwrite")

    output_path.write_text(output_text, encoding="utf-8")
    return f"imported {rel(output_path)}"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Overwrite existing output files when capture raw output differs.")
    parser.add_argument("--require-any", action="store_true", help="Fail when no capture output was imported or already present.")
    args = parser.parse_args()

    require(MANIFEST_PATH.exists(), f"missing manifest {rel(MANIFEST_PATH)}")
    manifest = load_json(MANIFEST_PATH)
    imported_or_ready = 0
    for task in manifest["tasks"]:
        status = import_task(task, args.force)
        if status.startswith(("imported", "unchanged")):
            imported_or_ready += 1
        print(status)

    if args.require_any:
        require(imported_or_ready > 0, "no independent capture outputs were importable")
    print(f"capture output import finished: {imported_or_ready} ready outputs")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
