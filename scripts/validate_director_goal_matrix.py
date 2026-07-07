#!/usr/bin/env python3
"""Validate the cross-project director-goal matrix."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MATRIX_PATH = ROOT / "director-matrices" / "director-goal-matrix.v1.json"
DOC_PATH = ROOT / "docs" / "director-goal-matrix-v1.md"
DIAGNOSIS_DIR = ROOT / "project-corpus" / "diagnosis-cards"

REQUIRED_LAYERS = {
    "story_intent",
    "film_language",
    "asset_reference",
    "execution_generation",
    "qc_repair",
    "state_memory",
}

VALID_SKILL_OWNERS = {
    "cinematic-director",
    "shengtu-director",
    "yu-seedance-director",
    "cinematic-deoil",
    "manual",
}

EXPECTED_PROJECTS = {
    "gesar-huoling": {
        "type": "mythic_epic",
        "markers": ["圣湖", "阿达", "寄魂树", "one_main_action", "observed_end_state"],
    },
    "alive": {
        "type": "evidence_chain_thriller",
        "markers": ["UI", "physical", "evidence_escalation", "screen-content-only", "window"],
    },
    "if-then-chenzhen": {
        "type": "screenplay_storyboard_hybrid",
        "markers": ["46-shot", "600-second", "surgical", "mirror_reflection_lock", "observed_end_state"],
    },
    "unfinished-short-storyboard": {
        "type": "short_fragment_storyboard",
        "markers": ["mini", "storyboard", "minimum", "fragment", "current_unresolved_clip"],
    },
    "production-asset-system": {
        "type": "asset_system",
        "markers": ["mood frame", "reference-role", "production_asset_checklist", "controls", "observed_end_frame"],
    },
}

REQUIRED_PATTERNS = {
    "premature_generation",
    "reference_pollution",
    "clip_overload",
    "observed_end_state_authority",
    "one_variable_repair",
    "performance_microbeats",
    "motivated_light",
    "surgical_patch_vs_rewrite",
}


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


def load_diagnosis_cards() -> dict[str, dict]:
    return {
        load_json(path)["project_id"]: {
            "path": path,
            "data": load_json(path),
        }
        for path in sorted(DIAGNOSIS_DIR.glob("*.json"))
    }


def validate_analysis_point(point: dict, project: dict, diagnosis: dict, label: str) -> None:
    require_keys(
        point,
        [
            "layer",
            "analysis_question",
            "failure_pattern",
            "decision_rule",
            "next_gate",
            "skill_owner",
            "acceptance_evidence",
        ],
        label,
    )
    require(point["layer"] in REQUIRED_LAYERS, f"{label}: invalid layer {point['layer']}")
    require(point["skill_owner"] in VALID_SKILL_OWNERS, f"{label}: invalid skill_owner {point['skill_owner']}")
    if point["skill_owner"] != "manual":
        require(point["skill_owner"] in diagnosis["required_skill_route"], f"{label}: skill_owner not in diagnosis route")
    for key in ["analysis_question", "failure_pattern", "decision_rule", "next_gate", "acceptance_evidence"]:
        require(isinstance(point[key], str) and point[key].strip(), f"{label}: {key} is required")

    if point["layer"] == "story_intent":
        require(point["skill_owner"] == "cinematic-director", f"{label}: story_intent belongs to cinematic-director")
    if point["layer"] == "asset_reference":
        require(point["skill_owner"] == "shengtu-director", f"{label}: asset_reference belongs to shengtu-director")
    if point["layer"] == "execution_generation":
        require(point["skill_owner"] == "yu-seedance-director", f"{label}: execution_generation belongs to yu-seedance-director")
    if point["layer"] == "qc_repair":
        require(point["skill_owner"] == "cinematic-deoil", f"{label}: qc_repair belongs to cinematic-deoil")
    if point["layer"] == "state_memory":
        require(point["skill_owner"] == "yu-seedance-director", f"{label}: state_memory belongs to yu-seedance-director")


def validate_project(project: dict, diagnosis_cards: dict[str, dict]) -> None:
    require_keys(
        project,
        [
            "project_id",
            "project_diagnosis_card",
            "project_type",
            "director_training_role",
            "current_problem_focus",
            "misdiagnosis_risk",
            "analysis_points",
            "next_best_director_gate",
        ],
        project.get("project_id", "<missing>"),
    )
    project_id = project["project_id"]
    require(project_id in EXPECTED_PROJECTS, f"unexpected project_id {project_id}")
    expected = EXPECTED_PROJECTS[project_id]
    require(project["project_type"] == expected["type"], f"{project_id}: project_type mismatch")
    diagnosis_path = ROOT / project["project_diagnosis_card"]
    require(diagnosis_path.exists(), f"{project_id}: missing diagnosis card {project['project_diagnosis_card']}")
    require(project_id in diagnosis_cards, f"{project_id}: missing diagnosis corpus card")
    diagnosis = diagnosis_cards[project_id]["data"]
    require(diagnosis_cards[project_id]["path"] == diagnosis_path, f"{project_id}: diagnosis path mismatch")
    require(diagnosis["project_type"] == project["project_type"], f"{project_id}: diagnosis project_type mismatch")

    points = project["analysis_points"]
    require(isinstance(points, list) and len(points) == len(REQUIRED_LAYERS), f"{project_id}: must have exactly six analysis points")
    observed_layers = {point.get("layer") for point in points}
    require(observed_layers == REQUIRED_LAYERS, f"{project_id}: layer coverage mismatch {sorted(observed_layers)}")
    for point in points:
        validate_analysis_point(point, project, diagnosis, f"{project_id}.{point.get('layer', '<missing>')}")

    text = json.dumps(project, ensure_ascii=False)
    for marker in expected["markers"]:
        require(marker in text, f"{project_id}: missing marker {marker}")
    for forbidden in ["更漂亮的提示词", "电影感即可", "直接写 prompt"]:
        require(forbidden not in text, f"{project_id}: contains forbidden prompt-first phrase {forbidden}")
    require("prompt" not in project["next_best_director_gate"].lower(), f"{project_id}: next gate must not be prompt-first")


def validate_patterns(patterns: list[dict], project_ids: set[str]) -> None:
    observed = {pattern["name"] for pattern in patterns}
    require(observed == REQUIRED_PATTERNS, f"cross-project pattern set mismatch: {sorted(observed)}")
    for pattern in patterns:
        require_keys(pattern, ["pattern_id", "name", "projects", "system_response"], f"pattern.{pattern.get('name', '<missing>')}")
        require(pattern["pattern_id"].startswith("DG-P"), f"{pattern['name']}: pattern_id must start with DG-P")
        require(set(pattern["projects"]).issubset(project_ids), f"{pattern['name']}: unknown project id")
        require(len(pattern["projects"]) >= 3, f"{pattern['name']}: pattern must cover at least three projects")
        require(pattern["system_response"], f"{pattern['name']}: system_response required")


def validate_doc() -> None:
    require(DOC_PATH.exists(), f"missing {rel(DOC_PATH)}")
    text = DOC_PATH.read_text(encoding="utf-8")
    for marker in [
        "导演目标诊断矩阵",
        "story_intent",
        "film_language",
        "asset_reference",
        "execution_generation",
        "qc_repair",
        "state_memory",
        "gesar-huoling",
        "alive",
        "if-then-chenzhen",
        "premature_generation",
        "observed_end_state_authority",
    ]:
        require(marker in text, f"{rel(DOC_PATH)}: missing marker {marker}")


def main() -> int:
    require(MATRIX_PATH.exists(), f"missing {rel(MATRIX_PATH)}")
    diagnosis_cards = load_diagnosis_cards()
    data = load_json(MATRIX_PATH)
    require(data["schema_version"] == "ai-video-director-goal-matrix-v1", "wrong schema_version")
    require(set(data["required_layers"]) == REQUIRED_LAYERS, "required_layers mismatch")
    for source in data["source_artifacts"]:
        require((ROOT / source).exists(), f"missing source artifact {source}")
    require(set(data["skill_role_targets"]) == (VALID_SKILL_OWNERS - {"manual"}), "skill_role_targets mismatch")

    projects = data["project_goals"]
    observed_ids = {project["project_id"] for project in projects}
    require(observed_ids == set(EXPECTED_PROJECTS), f"project set mismatch: {sorted(observed_ids)}")
    require(observed_ids == set(diagnosis_cards), "project goals must match diagnosis cards")
    for project in projects:
        validate_project(project, diagnosis_cards)

    validate_patterns(data["cross_project_patterns"], observed_ids)
    require(len(data["next_system_moves"]) >= 3, "next_system_moves must have at least three moves")
    for move in data["next_system_moves"]:
        require_keys(move, ["priority", "move", "owner", "evidence"], "next_system_moves")
        require(move["owner"] in VALID_SKILL_OWNERS, f"unsupported next move owner {move['owner']}")

    validate_doc()
    print(f"validated director goal matrix: {len(projects)} projects, {len(data['cross_project_patterns'])} patterns")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
