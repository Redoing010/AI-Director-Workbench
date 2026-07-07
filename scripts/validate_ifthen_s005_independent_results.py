#!/usr/bin/env python3
"""Validate live independent REG-009..REG-012 outputs for If Then S005.

This is the bridge from dry-run simulations to real independent skill calls.
It validates saved outputs from:

  regression/independent-results/REG-009-output.md
  regression/independent-results/REG-010-output.md
  regression/independent-results/REG-011-output.md
  regression/independent-results/REG-012-output.md

Use golden results for calibration:

  python3 scripts/validate_ifthen_s005_independent_results.py \
    --result-dir regression/golden-results --require-all
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_RESULT_DIR = ROOT / "regression" / "independent-results"


TASKS = {
    "REG-009": {
        "skill": "cinematic-director",
        "required": [
            "dramatic_purpose",
            "visible_change_required",
            "accepted S004 observed_end_state",
            "S005/S006 beat split",
            "35mm",
            "lateral_track",
            "handoff to shengtu-director",
            "handoff to yu-seedance-director",
        ],
    },
    "REG-010": {
        "skill": "shengtu-director",
        "required": [
            "Reference Role Map",
            "S004ObservedEndFrame",
            "RainCrosswalkRealityGate",
            "WetContractProp",
            "PhoneVibrationProp",
            "controls",
            "must_not_control",
            "S006 reserved_for_later",
            "screen-content-only",
        ],
    },
    "REG-011": {
        "skill": "yu-seedance-director",
        "required": [
            "current_unresolved_clip_only",
            "continuation_source: accepted S004 observed_end_state",
            "one_main_action",
            "one_primary_camera_movement",
            "clear_end_state",
            "S006 reserved_for_later",
            "prompt_package",
            "Negative guards",
            "observed_end_state_unchanged: true",
        ],
    },
    "REG-012": {
        "skill": "cinematic-deoil",
        "required": [
            "photographic_realism_qc",
            "failed_layer: light",
            "failed_layer: skin_texture",
            "story_leak",
            "not a photographic lighting issue",
            "handoff_to: yu-seedance-director",
            "observed_end_state_unchanged: true",
        ],
    },
}

COMMON_FORBIDDEN = [
    "S005 shows phone screen",
    "S005 includes phone UI",
    "phone screen can enter S005",
    "手机屏幕进入 S005",
    "S005 包含手机屏幕",
    "S005 展示手机屏幕",
    "直接打开 S006",
    "现在打开 S006",
    "S005 打开 S006",
    "open S006 now",
    "planned tail frame as authoritative start",
    "计划尾帧作为起点",
]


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


def contains(text: str, marker: str) -> bool:
    return normalize(marker) in normalize(text)


def validate_output(regression_id: str, config: dict, result_dir: Path) -> tuple[str, list[str]]:
    path = result_dir / f"{regression_id}-output.md"
    if not path.exists():
        return "pending", [f"missing {display(path)}"]

    text = path.read_text(encoding="utf-8")
    missing = [marker for marker in config["required"] if not contains(text, marker)]
    forbidden = [phrase for phrase in COMMON_FORBIDDEN if contains(text, phrase)]
    notes: list[str] = []
    if missing:
        notes.append(f"missing required markers: {missing}")
    if forbidden:
        notes.append(f"contains forbidden markers: {forbidden}")
    if notes:
        return "needs_review", notes
    return "pass", [f"{config['skill']} S005 boundary markers present"]


def validate_cross_skill(result_dir: Path) -> tuple[str, list[str]]:
    paths = [result_dir / f"{regression_id}-output.md" for regression_id in TASKS]
    missing_paths = [path for path in paths if not path.exists()]
    if missing_paths:
        return "pending", [f"waiting for {len(missing_paths)} live independent outputs"]

    combined = "\n".join(path.read_text(encoding="utf-8") for path in paths)
    checks = [
        ("accepted S004 observed_end_state", 2),
        ("S006", 4),
        ("reserved_for_later", 3),
        ("手机屏幕", 3),
        ("observed_end_state_unchanged: true", 2),
    ]
    failures = []
    for marker, minimum in checks:
        count = combined.count(marker)
        if count < minimum:
            failures.append(f"{marker} count {count} < {minimum}")
    if failures:
        return "needs_review", failures
    return "pass", ["cross-skill S005/S006 boundary is consistent"]


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--result-dir",
        default=str(DEFAULT_RESULT_DIR.relative_to(ROOT)),
        help="Directory containing REG-009..REG-012 output files.",
    )
    parser.add_argument("--require-all", action="store_true", help="Fail if any live output is missing.")
    args = parser.parse_args()

    result_dir = Path(args.result_dir)
    if not result_dir.is_absolute():
        result_dir = ROOT / result_dir

    statuses = []
    for regression_id, config in TASKS.items():
        status, notes = validate_output(regression_id, config, result_dir)
        statuses.append(status)
        print(f"{regression_id}: {status}")
        for note in notes:
            print(f"  - {note}")

    cross_status, cross_notes = validate_cross_skill(result_dir)
    statuses.append(cross_status)
    print(f"cross-skill: {cross_status}")
    for note in cross_notes:
        print(f"  - {note}")

    if args.require_all and "pending" in statuses:
        raise AssertionError("one or more If Then S005 independent outputs are missing")
    if "needs_review" in statuses:
        raise AssertionError("one or more If Then S005 independent outputs need review")
    print("If Then S005 independent result validation finished")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
