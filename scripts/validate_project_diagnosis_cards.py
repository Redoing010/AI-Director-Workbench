#!/usr/bin/env python3
"""Validate project diagnosis cards for the AI video director-system corpus."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CARD_DIR = ROOT / "project-corpus" / "diagnosis-cards"

EXPECTED = {
    "gesar-huoling.json": {
        "project_id": "gesar-huoling",
        "project_type": "mythic_epic",
        "stage": "generation_review",
        "blocker": "reference_roles",
        "markers": ["observed_end_state", "神话光", "旧视频截帧", "one_main_action"],
        "skills": ["cinematic-director", "shengtu-director", "yu-seedance-director", "cinematic-deoil"],
    },
    "alive-evidence-chain.json": {
        "project_id": "alive",
        "project_type": "evidence_chain_thriller",
        "stage": "clip_compile",
        "blocker": "execution",
        "markers": ["screen-content-only", "物理手机", "右侧窗光", "UI"],
        "skills": ["cinematic-director", "shengtu-director", "yu-seedance-director", "cinematic-deoil"],
    },
    "if-then-chenzhen.json": {
        "project_id": "if-then-chenzhen",
        "project_type": "screenplay_storyboard_hybrid",
        "stage": "retake",
        "blocker": "reference_roles",
        "markers": ["46 镜", "600 秒", "surgical patch", "mirror_reflection_lock"],
        "skills": ["yu-seedance-director", "cinematic-director", "shengtu-director", "cinematic-deoil"],
    },
    "unfinished-short-storyboard.json": {
        "project_id": "unfinished-short-storyboard",
        "project_type": "short_fragment_storyboard",
        "stage": "intake",
        "blocker": "film_language",
        "markers": ["mini diagnosis", "storyboard table", "minimum geography", "不跳过分镜表"],
        "skills": ["cinematic-director", "shengtu-director", "yu-seedance-director", "cinematic-deoil"],
    },
    "production-asset-system.json": {
        "project_id": "production-asset-system",
        "project_type": "asset_system",
        "stage": "asset_planning",
        "blocker": "assets",
        "markers": ["mood frame", "camera lighting map", "reference-role registry", "controls"],
        "skills": ["shengtu-director", "cinematic-director", "yu-seedance-director", "cinematic-deoil"],
    },
}

VALID_TYPES = {
    "mythic_epic",
    "evidence_chain_thriller",
    "screenplay_storyboard_hybrid",
    "short_fragment_storyboard",
    "asset_system",
    "other",
}
VALID_STAGES = {
    "intake",
    "story",
    "director_design",
    "asset_planning",
    "clip_compile",
    "generation_review",
    "retake",
    "continuation",
    "workflow_design",
}
VALID_BLOCKERS = {
    "story_logic",
    "film_language",
    "continuity",
    "assets",
    "reference_roles",
    "execution",
    "qc",
    "runtime",
    "state_memory",
    "unclear",
    "none",
}
VALID_SKILLS = {
    "cinematic-director",
    "shengtu-director",
    "yu-seedance-director",
    "cinematic-deoil",
    "manual",
}


def load(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def require_keys(obj: dict, keys: list[str], label: str) -> None:
    missing = [key for key in keys if key not in obj]
    require(not missing, f"{label}: missing keys {missing}")


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def validate_card(path: Path, data: dict, expected: dict) -> None:
    label = rel(path)
    require_keys(
        data,
        [
            "schema_version",
            "project_id",
            "project_name",
            "project_type",
            "source_context",
            "current_stage",
            "primary_blocker",
            "secondary_blockers",
            "dramatic_objective",
            "visible_change_required",
            "must_not_break",
            "project_specific_rules",
            "diagnostic_findings",
            "director_goal_mapping",
            "next_best_action",
            "required_skill_route",
            "deliverable_now",
            "handoff_needed",
        ],
        label,
    )
    require(data["schema_version"] == "ai-video-project-diagnosis-card-v1", f"{label}: wrong schema_version")
    require(data["project_id"] == expected["project_id"], f"{label}: wrong project_id")
    require(data["project_type"] == expected["project_type"], f"{label}: wrong project_type")
    require(data["current_stage"] == expected["stage"], f"{label}: wrong current_stage")
    require(data["primary_blocker"] == expected["blocker"], f"{label}: wrong primary_blocker")
    require(data["project_type"] in VALID_TYPES, f"{label}: unsupported project_type")
    require(data["current_stage"] in VALID_STAGES, f"{label}: unsupported current_stage")
    require(data["primary_blocker"] in VALID_BLOCKERS, f"{label}: unsupported primary_blocker")

    source = data["source_context"]
    require_keys(source, ["workspace", "input_type", "known_files", "active_sequence_or_scene"], f"{label}.source_context")
    for known_file in source["known_files"]:
        require((ROOT / known_file).exists(), f"{label}: known file does not exist: {known_file}")

    for list_key in ["must_not_break", "project_specific_rules", "diagnostic_findings", "director_goal_mapping"]:
        require(isinstance(data[list_key], list) and data[list_key], f"{label}: {list_key} must be a non-empty list")
    require(len(data["diagnostic_findings"]) >= 3, f"{label}: needs at least 3 diagnostic findings")
    require(len(data["director_goal_mapping"]) >= 3, f"{label}: needs at least 3 director goal mappings")

    finding_layers = {item["layer"] for item in data["diagnostic_findings"]}
    require(data["primary_blocker"] in finding_layers, f"{label}: primary_blocker must appear in diagnostic_findings")
    require("prompt" not in data["deliverable_now"].lower(), f"{label}: deliverable should not be prompt-first")
    require("直接生成" not in data["next_best_action"], f"{label}: next_best_action must avoid direct generation")

    route = data["required_skill_route"]
    require(route == expected["skills"], f"{label}: skill route mismatch")
    require(all(skill in VALID_SKILLS for skill in route), f"{label}: unsupported skill in route")
    if data["current_stage"] in {"intake", "story", "director_design", "asset_planning"}:
        require(route[0] != "yu-seedance-director", f"{label}: upstream stages cannot start with Seedance execution")
    if data["current_stage"] == "retake":
        require("yu-seedance-director" in route, f"{label}: retake stage must include yu-seedance-director")

    text = json.dumps(data, ensure_ascii=False)
    for marker in expected["markers"]:
        require(marker in text, f"{label}: missing marker {marker}")
    for forbidden in ["更漂亮的提示词", "电影感即可", "直接写 prompt"]:
        require(forbidden not in text, f"{label}: contains prompt-first forbidden phrase {forbidden}")

    for finding in data["diagnostic_findings"]:
        require_keys(
            finding,
            ["problem_id", "layer", "finding", "risk", "repair_direction", "required_gate"],
            f"{label}.diagnostic_findings",
        )
        require(finding["layer"] in VALID_BLOCKERS, f"{label}: invalid finding layer {finding['layer']}")
    for goal in data["director_goal_mapping"]:
        require_keys(
            goal,
            ["goal_id", "director_target", "why_it_matters", "skill_owner", "acceptance_signal"],
            f"{label}.director_goal_mapping",
        )
        require(goal["skill_owner"] in route, f"{label}: goal skill_owner not in required route")


def main() -> int:
    require(CARD_DIR.exists(), f"missing {rel(CARD_DIR)}")
    paths = sorted(CARD_DIR.glob("*.json"))
    observed_names = {path.name for path in paths}
    require(observed_names == set(EXPECTED), f"diagnosis card set mismatch: {sorted(observed_names)}")

    for path in paths:
        data = load(path)
        validate_card(path, data, EXPECTED[path.name])
        print(f"ok {rel(path)}")

    print(f"validated {len(paths)} project diagnosis cards")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
