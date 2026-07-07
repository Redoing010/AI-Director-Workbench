#!/usr/bin/env python3
"""Validate the film-language decision matrix against shot-contract vocabulary."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MATRIX_PATH = ROOT / "director-matrices" / "film-language-decision-matrix.v1.json"
DOC_PATH = ROOT / "docs" / "film-language-decision-matrix-v1.md"
SCHEMA_PATH = ROOT / "schemas" / "shot-contract.schema.json"

REQUIRED_PROJECT_TYPES = {
    "mythic_epic",
    "evidence_chain_thriller",
    "screenplay_storyboard_hybrid",
    "short_fragment_storyboard",
}
REQUIRED_MOVEMENTS = {
    "locked_static",
    "lateral_track",
    "slow_push_in",
    "orbit",
    "pov_handheld",
    "tilt",
    "dolly",
}
REQUIRED_TASKS = {
    "first_realization",
    "spatial_orientation",
    "force_generation",
    "action_result",
    "relationship_shift",
    "mythic_fate_presence",
    "contamination_or_seduction",
    "evidence_denial_physical_ui",
    "responsibility_decision_object",
    "threshold_crossing",
}
FORBIDDEN_GENERIC = [
    "电影感即可",
    "高级感",
    "震撼即可",
    "cinematic vibes",
    "make it cinematic",
]


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def require_keys(obj: dict, keys: list[str], label: str) -> None:
    missing = [key for key in keys if key not in obj]
    require(not missing, f"{label}: missing keys {missing}")


def shot_contract_vocab() -> tuple[set[str], set[str], set[str], set[str]]:
    schema = load_json(SCHEMA_PATH)
    shot_sizes = set(schema["$defs"]["shot_size"]["enum"])
    camera = schema["properties"]["camera_contract"]["properties"]
    movements = set(camera["movement"]["properties"]["type"]["enum"])
    heights = set(camera["camera_height"]["enum"])
    angles = set(camera["camera_angle"]["enum"])
    return shot_sizes, movements, heights, angles


def validate_card(card: dict, shot_sizes: set[str], movements: set[str], heights: set[str], angles: set[str]) -> None:
    label = card.get("decision_id", "<missing>")
    require_keys(
        card,
        [
            "decision_id",
            "dramatic_task",
            "project_types",
            "when_to_use",
            "audience_visible_change",
            "shot_size_policy",
            "composition_policy",
            "camera_policy",
            "light_policy",
            "sound_policy",
            "performance_policy",
            "execution_policy",
            "avoid",
        ],
        label,
    )
    require(card["decision_id"].startswith("FL-"), f"{label}: decision_id must start with FL-")
    require(card["project_types"], f"{label}: project_types must be non-empty")
    require(card["when_to_use"], f"{label}: when_to_use must be non-empty")
    require(card["avoid"], f"{label}: avoid must be non-empty")

    preferred = card["shot_size_policy"]["preferred"]
    require(preferred, f"{label}: shot_size_policy.preferred must be non-empty")
    for shot_size in preferred:
        require(shot_size in shot_sizes, f"{label}: unknown shot size {shot_size}")

    camera = card["camera_policy"]
    require(camera["primary_movement"] in movements, f"{label}: unknown movement {camera['primary_movement']}")
    require(camera["camera_height"] in heights, f"{label}: unknown camera height {camera['camera_height']}")
    require(camera["camera_angle"] in angles, f"{label}: unknown camera angle {camera['camera_angle']}")
    require(camera["movement_reason"], f"{label}: movement_reason must be non-empty")
    require(camera["forbidden"], f"{label}: camera forbidden list must be non-empty")

    for section in ["light_policy", "sound_policy", "performance_policy", "execution_policy"]:
        require(isinstance(card[section], dict), f"{label}: {section} must be object")
    require(card["light_policy"]["motivated_sources"], f"{label}: motivated_sources must be non-empty")
    require(card["light_policy"]["forbidden"], f"{label}: light forbidden list must be non-empty")
    require(card["sound_policy"]["sync_sound_or_silence"], f"{label}: sound choices must be non-empty")
    require(card["performance_policy"]["emotion_carriers"], f"{label}: emotion carriers must be non-empty")
    require(card["performance_policy"]["microbeats"], f"{label}: microbeats must be non-empty")
    require(card["execution_policy"]["split_if"], f"{label}: split_if must be non-empty")
    require(card["execution_policy"]["handoff"], f"{label}: handoff must be non-empty")

    text = json.dumps(card, ensure_ascii=False).lower()
    for forbidden in FORBIDDEN_GENERIC:
        require(forbidden.lower() not in text, f"{label}: generic style substitute present: {forbidden}")


def validate_doc() -> None:
    require(DOC_PATH.exists(), f"missing {rel(DOC_PATH)}")
    text = DOC_PATH.read_text(encoding="utf-8")
    for marker in [
        "视听语言决策矩阵",
        "dramatic_task",
        "shot_size_policy",
        "camera_policy",
        "performance_policy",
        "FL-001",
        "FL-010",
    ]:
        require(marker in text, f"{rel(DOC_PATH)}: missing marker {marker}")


def main() -> int:
    require(MATRIX_PATH.exists(), f"missing {rel(MATRIX_PATH)}")
    data = load_json(MATRIX_PATH)
    require(data["schema_version"] == "ai-video-film-language-decision-matrix-v1", "wrong schema_version")
    cards = data["decision_cards"]
    require(len(cards) >= 10, "matrix needs at least 10 decision cards")

    shot_sizes, movements, heights, angles = shot_contract_vocab()
    observed_project_types: set[str] = set()
    observed_movements: set[str] = set()
    observed_tasks: set[str] = set()
    observed_ids: set[str] = set()

    for card in cards:
        validate_card(card, shot_sizes, movements, heights, angles)
        require(card["decision_id"] not in observed_ids, f"duplicate decision_id {card['decision_id']}")
        observed_ids.add(card["decision_id"])
        observed_project_types.update(card["project_types"])
        observed_movements.add(card["camera_policy"]["primary_movement"])
        observed_tasks.add(card["dramatic_task"])

    missing_project_types = REQUIRED_PROJECT_TYPES - observed_project_types
    require(not missing_project_types, f"missing project type coverage {sorted(missing_project_types)}")
    missing_movements = REQUIRED_MOVEMENTS - observed_movements
    require(not missing_movements, f"missing movement coverage {sorted(missing_movements)}")
    missing_tasks = REQUIRED_TASKS - observed_tasks
    require(not missing_tasks, f"missing dramatic task coverage {sorted(missing_tasks)}")

    validate_doc()
    print(f"validated {len(cards)} film-language decision cards")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
