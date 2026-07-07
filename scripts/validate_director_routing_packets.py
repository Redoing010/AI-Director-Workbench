#!/usr/bin/env python3
"""Validate generated director routing packets."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MATRIX_PATH = ROOT / "director-matrices" / "film-language-decision-matrix.v1.json"
MAP_PATH = ROOT / "director-matrices" / "project-film-language-map.v1.json"
PACKET_DIR = ROOT / "project-corpus" / "director-routing-packets"

FORBIDDEN = [
    "direct prompt",
    "prompt-first",
    "直接生成提示词",
    "直接写提示词",
]


def load(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def matrix_cards() -> dict[str, dict]:
    matrix = load(MATRIX_PATH)
    return {card["decision_id"]: card for card in matrix["decision_cards"]}


def route_by_project() -> dict[str, dict]:
    route_map = load(MAP_PATH)
    return {route["project_id"]: route for route in route_map["routes"]}


def validate_packet(path: Path, packet: dict, route: dict, decisions: dict[str, dict]) -> None:
    project_id = route["project_id"]
    require(packet["schema_version"] == "ai-video-director-routing-packet-v1", f"{rel(path)}: wrong schema")
    require(packet["packet_id"] == f"DRP-{project_id}", f"{rel(path)}: wrong packet_id")
    for ref_path in packet["source_refs"].values():
        require((ROOT / ref_path).exists(), f"{rel(path)}: missing source ref {ref_path}")

    snapshot = packet["project_snapshot"]
    diagnosis = load(ROOT / route["project_diagnosis_card"])
    for key in ["project_id", "project_name", "project_type", "current_stage", "primary_blocker"]:
        require(snapshot[key] == diagnosis[key], f"{rel(path)}: snapshot {key} mismatch")
    require(snapshot["required_skill_route"] == diagnosis["required_skill_route"], f"{rel(path)}: skill route mismatch")

    require(packet["route_type"] == route["route_type"], f"{rel(path)}: route_type mismatch")
    require(packet["route_intent"] == route["route_intent"], f"{rel(path)}: route_intent mismatch")
    expected_active = len(route["primary_decisions"]) + len(route["secondary_decisions"])
    require(len(packet["active_decisions"]) == expected_active, f"{rel(path)}: active decision count mismatch")

    priority_counts = {"primary": 0, "secondary": 0}
    route_refs = {
        ref["decision_id"]: ("primary", ref)
        for ref in route["primary_decisions"]
    }
    route_refs.update({
        ref["decision_id"]: ("secondary", ref)
        for ref in route["secondary_decisions"]
    })
    for active in packet["active_decisions"]:
        decision_id = active["decision_id"]
        require(decision_id in route_refs, f"{rel(path)}: unexpected active decision {decision_id}")
        priority, route_ref = route_refs[decision_id]
        require(active["priority"] == priority, f"{rel(path)}: wrong priority for {decision_id}")
        priority_counts[priority] += 1
        decision = decisions[decision_id]
        require(active["dramatic_task"] == decision["dramatic_task"], f"{rel(path)}: dramatic_task mismatch")
        require(active["use_for"] == route_ref["use_for"], f"{rel(path)}: use_for mismatch")
        require(active["why_now"] == route_ref["why_now"], f"{rel(path)}: why_now mismatch")
        require(active["handoff_guard"] == route_ref["handoff_guard"], f"{rel(path)}: handoff_guard mismatch")
        for policy_key in [
            "shot_size_policy",
            "composition_policy",
            "camera_policy",
            "light_policy",
            "sound_policy",
            "performance_policy",
            "execution_policy",
            "avoid",
        ]:
            require(active[policy_key] == decision[policy_key], f"{rel(path)}: {policy_key} mismatch for {decision_id}")

    require(priority_counts["primary"] >= 1, f"{rel(path)}: missing primary decisions")
    require(packet["do_not_use"], f"{rel(path)}: do_not_use must be non-empty")
    active_ids = {item["decision_id"] for item in packet["active_decisions"]}
    for item in packet["do_not_use"]:
        require(item["decision_id"] not in active_ids, f"{rel(path)}: do_not_use overlaps active decisions")
        require(item["decision_id"] in decisions, f"{rel(path)}: unknown do_not_use decision")

    guards = packet["machine_guards"]
    for key in ["prompt_first_forbidden", "requires_project_diagnosis_card", "requires_handoff_guard", "continuation_uses_observed_end_state"]:
        require(guards[key] is True, f"{rel(path)}: guard {key} must be true")
    if route["route_type"] == "asset_support":
        require(guards["asset_support_does_not_compile_clip"] is True, f"{rel(path)}: asset support must not compile clip")

    text = json.dumps(packet, ensure_ascii=False).lower()
    for forbidden in FORBIDDEN:
        require(forbidden not in text, f"{rel(path)}: contains forbidden phrase {forbidden}")


def main() -> int:
    require(PACKET_DIR.exists(), f"missing {rel(PACKET_DIR)}")
    decisions = matrix_cards()
    routes = route_by_project()
    paths = sorted(PACKET_DIR.glob("*.director-routing-packet.json"))
    require(len(paths) == len(routes), "packet count must equal route count")
    observed = set()
    for path in paths:
        packet = load(path)
        project_id = packet["project_snapshot"]["project_id"]
        require(project_id in routes, f"{rel(path)}: unknown project_id {project_id}")
        validate_packet(path, packet, routes[project_id], decisions)
        observed.add(project_id)
        print(f"ok {rel(path)}")
    missing = set(routes) - observed
    require(not missing, f"missing packets for {sorted(missing)}")
    print(f"validated {len(paths)} director routing packets")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
