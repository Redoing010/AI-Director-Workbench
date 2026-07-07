#!/usr/bin/env python3
"""Validate project-to-film-language routing map."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MAP_PATH = ROOT / "director-matrices" / "project-film-language-map.v1.json"
MATRIX_PATH = ROOT / "director-matrices" / "film-language-decision-matrix.v1.json"
DIAGNOSIS_DIR = ROOT / "project-corpus" / "diagnosis-cards"
DOC_PATH = ROOT / "docs" / "project-film-language-routing-v1.md"

FORBIDDEN_PROMPT_FIRST = [
    "direct prompt",
    "直接生成提示词",
    "直接写提示词",
    "prompt-first",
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


def load_matrix_cards() -> dict[str, dict]:
    matrix = load_json(MATRIX_PATH)
    return {card["decision_id"]: card for card in matrix["decision_cards"]}


def validate_decision_ref(ref: dict, route: dict, cards: dict[str, dict], allow_asset_support: bool) -> None:
    label = f"{route['project_id']}:{ref.get('decision_id', '<missing>')}"
    require_keys(ref, ["decision_id", "use_for", "why_now", "handoff_guard"], label)
    decision_id = ref["decision_id"]
    require(decision_id in cards, f"{label}: unknown decision_id")
    if not allow_asset_support:
        project_type = route["project_type"]
        supported = cards[decision_id]["project_types"]
        require(project_type in supported, f"{label}: {project_type} not supported by {decision_id}: {supported}")
    require(ref["handoff_guard"], f"{label}: missing handoff_guard")
    guard = ref["handoff_guard"].lower()
    for forbidden in FORBIDDEN_PROMPT_FIRST:
        require(forbidden not in guard, f"{label}: prompt-first handoff guard")


def validate_route(route: dict, cards: dict[str, dict], diagnosis_paths: dict[str, Path]) -> None:
    require_keys(
        route,
        [
            "project_id",
            "project_diagnosis_card",
            "project_type",
            "current_stage",
            "primary_blocker",
            "route_type",
            "route_intent",
            "primary_decisions",
            "secondary_decisions",
            "do_not_use",
            "next_director_action",
            "validation_notes",
        ],
        route.get("project_id", "<missing>"),
    )
    project_id = route["project_id"]
    diagnosis_path = ROOT / route["project_diagnosis_card"]
    require(diagnosis_path.exists(), f"{project_id}: missing diagnosis card {route['project_diagnosis_card']}")
    diagnosis = load_json(diagnosis_path)
    require(diagnosis["project_id"] == project_id, f"{project_id}: diagnosis project_id mismatch")
    require(diagnosis["project_type"] == route["project_type"], f"{project_id}: diagnosis project_type mismatch")
    require(diagnosis["current_stage"] == route["current_stage"], f"{project_id}: diagnosis current_stage mismatch")
    require(diagnosis["primary_blocker"] == route["primary_blocker"], f"{project_id}: diagnosis primary_blocker mismatch")
    require(diagnosis_paths.get(project_id) == diagnosis_path, f"{project_id}: route path differs from diagnosis corpus")

    allow_asset_support = route["route_type"] == "asset_support"
    require(route["primary_decisions"], f"{project_id}: primary_decisions must be non-empty")
    for ref in route["primary_decisions"]:
        validate_decision_ref(ref, route, cards, allow_asset_support)
    for ref in route["secondary_decisions"]:
        validate_decision_ref(ref, route, cards, allow_asset_support)

    used_ids = {ref["decision_id"] for ref in route["primary_decisions"] + route["secondary_decisions"]}
    require(len(used_ids) >= 2, f"{project_id}: route needs at least two unique decisions")
    for item in route["do_not_use"]:
        require_keys(item, ["decision_id", "reason"], f"{project_id}.do_not_use")
        require(item["decision_id"] in cards, f"{project_id}: unknown do_not_use decision {item['decision_id']}")
        require(item["decision_id"] not in used_ids, f"{project_id}: decision cannot be both used and do_not_use")

    text = json.dumps(route, ensure_ascii=False).lower()
    require("handoff" in text or "交给" in text, f"{project_id}: route must describe handoff guard")
    for forbidden in FORBIDDEN_PROMPT_FIRST:
        require(forbidden not in text, f"{project_id}: route contains prompt-first phrase {forbidden}")
    if route["route_type"] == "retake_boundary":
        require("observed_end_state" in text or "S004 remains blocked".lower() in text or "s004" in text, (
            f"{project_id}: retake route must preserve state/continuation boundary"
        ))
    if route["route_type"] == "asset_support":
        require(route["project_type"] == "asset_system", f"{project_id}: only asset_system may use asset_support route")


def validate_doc() -> None:
    require(DOC_PATH.exists(), f"missing {rel(DOC_PATH)}")
    text = DOC_PATH.read_text(encoding="utf-8")
    for marker in [
        "项目到视听语言决策路由",
        "gesar-huoling",
        "alive",
        "if-then-chenzhen",
        "unfinished-short-storyboard",
        "production-asset-system",
        "FL-008",
        "mirror_reflection_lock",
    ]:
        require(marker in text, f"{rel(DOC_PATH)}: missing marker {marker}")


def main() -> int:
    require(MAP_PATH.exists(), f"missing {rel(MAP_PATH)}")
    require(MATRIX_PATH.exists(), f"missing {rel(MATRIX_PATH)}")
    cards = load_matrix_cards()
    data = load_json(MAP_PATH)
    require(data["schema_version"] == "ai-video-project-film-language-map-v1", "wrong schema_version")
    require((ROOT / data["source_matrix"]).exists(), f"missing source_matrix {data['source_matrix']}")

    diagnosis_paths = {
        load_json(path)["project_id"]: path
        for path in sorted(DIAGNOSIS_DIR.glob("*.json"))
    }
    routes = data["routes"]
    require(len(routes) == len(diagnosis_paths), "route count must equal diagnosis card count")
    observed_ids: set[str] = set()
    observed_primary_decisions: set[str] = set()
    observed_decisions: set[str] = set()
    for route in routes:
        project_id = route["project_id"]
        require(project_id not in observed_ids, f"duplicate project route {project_id}")
        observed_ids.add(project_id)
        validate_route(route, cards, diagnosis_paths)
        observed_primary_decisions.update(ref["decision_id"] for ref in route["primary_decisions"])
        observed_decisions.update(ref["decision_id"] for ref in route["primary_decisions"])
        observed_decisions.update(ref["decision_id"] for ref in route["secondary_decisions"])

    missing_projects = set(diagnosis_paths) - observed_ids
    require(not missing_projects, f"missing routes for projects {sorted(missing_projects)}")
    for required_primary in ["FL-001", "FL-002", "FL-003", "FL-004", "FL-008", "FL-009"]:
        require(required_primary in observed_primary_decisions, f"missing primary routing for {required_primary}")
    for required_decision in ["FL-005", "FL-006", "FL-007", "FL-010"]:
        require(required_decision in observed_decisions, f"missing routing coverage for {required_decision}")

    validate_doc()
    print(f"validated {len(routes)} project film-language routes")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
