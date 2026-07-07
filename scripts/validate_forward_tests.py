#!/usr/bin/env python3
"""Lightweight protocol checks for AI video forward-test artifacts.

This is not a full JSON Schema validator. It checks the invariants that matter
for the current director-system forward tests without requiring third-party
packages.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(obj: dict, keys: list[str], path: Path) -> None:
    missing = [key for key in keys if key not in obj]
    if missing:
        raise AssertionError(f"{path}: missing keys {missing}")


def check_shot_contract(path: Path) -> None:
    data = load(path)
    require(
        data,
        [
            "schema_version",
            "project_id",
            "project_type",
            "shot_id",
            "dramatic_purpose",
            "visible_change_required",
            "action_contract",
            "camera_contract",
            "light_contract",
            "reference_roles",
            "continuity_locks",
            "execution_readiness",
        ],
        path,
    )
    action = data["action_contract"]
    require(action, ["one_main_action", "action_start_state", "action_end_state", "split_recommendation"], path)
    readiness = data["execution_readiness"]
    require(readiness, ["status", "handoff_target"], path)
    if data["project_type"] == "mythic_epic" and data["shot_id"] == "S014":
        assert readiness["status"] == "needs_clip_split", f"{path}: S014 should recommend clip split"
    if data["project_type"] == "evidence_chain_thriller":
        text = json.dumps(data, ensure_ascii=False)
        assert "UI" in text and "手机" in text, f"{path}: B02 contract should preserve physical phone/UI logic"


def check_clip_state(path: Path) -> None:
    data = load(path)
    require(
        data,
        [
            "schema_version",
            "project_id",
            "shot_id",
            "clip_id",
            "source_shot_contract",
            "compiled_contract",
            "status",
            "planned_state",
            "observed_state",
            "acceptance",
            "next_clip_inheritance",
        ],
        path,
    )
    require(data["compiled_contract"], ["one_main_action", "one_primary_camera_movement", "clear_start_state", "clear_end_state"], path)
    source_path = data["source_shot_contract"].get("shot_contract_path", "")
    if source_path:
        assert (ROOT / source_path).exists(), f"{path}: missing source shot contract {source_path}"
    inheritance = data["next_clip_inheritance"]
    assert inheritance.get("inheritance_source") in {"observed_end_state", "none"}, (
        f"{path}: continuation must use observed_end_state or reject inheritance"
    )
    if data["status"] == "retake_needed":
        assert not data["acceptance"].get("accepted_as_canon"), f"{path}: failed take cannot be canon"


def check_retake(path: Path) -> None:
    data = load(path)
    require(
        data,
        [
            "schema_version",
            "project_id",
            "shot_id",
            "clip_id",
            "source_clip_state",
            "overall_verdict",
            "failed_layers",
            "diagnosis",
            "one_variable_repair",
            "prompt_delta",
            "photographic_realism_qc",
            "next_action",
        ],
        path,
    )
    source_path = data["source_clip_state"].get("clip_state_path", "")
    if source_path:
        assert (ROOT / source_path).exists(), f"{path}: missing source clip state {source_path}"
    repair = data["one_variable_repair"]
    require(repair, ["target_layer", "variable_name", "old_value", "new_value", "reason"], path)
    assert repair["target_layer"] in data["failed_layers"], (
        f"{path}: one_variable_repair.target_layer must be one of failed_layers"
    )
    assert data["overall_verdict"] in {
        "accept",
        "accept_with_post_fix",
        "retake_same_contract",
        "retake_one_variable",
        "change_asset_then_retake",
        "split_clip",
        "rewrite_shot_contract",
        "reject_result",
    }, f"{path}: unsupported verdict"


def check_asset_map(path: Path) -> None:
    data = load(path)
    require(data, ["project_id", "asset_intent", "fixed_signal", "variable_pool", "reference_roles"], path)
    for role in data["reference_roles"]:
        require(role, ["ref_id", "asset_type", "controls", "must_not_control"], path)
    text = json.dumps(data, ensure_ascii=False)
    assert "screen-content-only" in text or "屏幕内部" in text, f"{path}: UI role boundary not explicit"


def check_production_asset_package(path: Path) -> None:
    data = load(path)
    require(
        data,
        [
            "schema_version",
            "project_id",
            "project_name",
            "asset_intent",
            "asset_type",
            "scene_id",
            "current_stage",
            "production_gap",
            "fixed_signal",
            "variable_pool",
            "production_asset_checklist",
            "reference_roles",
            "continuity_locks",
            "handoff_to",
            "missing_assets",
        ],
        path,
    )
    checklist = data["production_asset_checklist"]
    assert isinstance(checklist, list) and checklist, f"{path}: production_asset_checklist must be non-empty"
    required_asset_types = {
        "master_wide",
        "top_down_plan",
        "elevation_or_section",
        "material_prop_board",
        "camera_lighting_map",
    }
    observed_asset_types = {item.get("asset_type") for item in checklist}
    missing_asset_types = sorted(required_asset_types - observed_asset_types)
    assert not missing_asset_types, f"{path}: missing production asset layers {missing_asset_types}"
    for item in checklist:
        require(item, ["asset_id", "asset_type", "purpose", "controls", "must_not_control", "acceptance_criteria"], path)
        assert item["controls"], f"{path}: {item['asset_id']} controls must be non-empty"
        assert item["must_not_control"], f"{path}: {item['asset_id']} must_not_control must be non-empty"

    for role in data["reference_roles"]:
        require(role, ["ref_id", "asset_type", "controls", "must_not_control"], path)
        assert role["controls"], f"{path}: reference {role['ref_id']} controls must be non-empty"
        assert role["must_not_control"], f"{path}: reference {role['ref_id']} must_not_control must be non-empty"

    text = json.dumps(data, ensure_ascii=False)
    assert "mood frame" in text or "气氛图" in text, f"{path}: mood-frame boundary not explicit"
    assert "camera_lighting_map" in text, f"{path}: camera_lighting_map handoff missing"
    assert "无源神光" in text or "floating" in text, f"{path}: motivated-light risk not explicit"
    assert "yu-seedance-director" in text, f"{path}: execution handoff missing"


def check_project_diagnosis(path: Path) -> None:
    data = load(path)
    require(
        data,
        [
            "project_id",
            "project_name",
            "project_type",
            "current_stage",
            "primary_blocker",
            "dramatic_objective",
            "visible_change_required",
            "next_best_action",
            "required_skill_route",
            "deliverable_now",
        ],
        path,
    )
    if data["project_type"] == "screenplay_storyboard_hybrid":
        require(data, ["runtime_check", "surgical_patch_policy", "object_mechanism_map"], path)
        runtime = data["runtime_check"]
        require(runtime, ["shot_count", "total_seconds", "target_seconds", "status"], path)
        assert runtime["shot_count"] == 46, f"{path}: if_then should preserve 46 shots"
        assert runtime["total_seconds"] == runtime["target_seconds"] == 600, (
            f"{path}: if_then runtime should remain 600 seconds"
        )
        policy = data["surgical_patch_policy"]
        assert policy.get("do_not_rewrite_from_scratch") is True, f"{path}: must preserve surgical patch mode"
        assert "cinematic-director" in data["required_skill_route"], f"{path}: should route to cinematic-director"
        assert "yu-seedance-director" not in data["required_skill_route"], (
            f"{path}: should not route directly to execution"
        )


def main() -> int:
    paths = sorted((ROOT / "forward-tests").glob("**/*.json"))
    if not paths:
        raise AssertionError("no forward-test JSON files found")
    for path in paths:
        name = path.name
        if "shot-contract" in name:
            check_shot_contract(path)
        elif "clip-state" in name or "source-clip-state" in name:
            check_clip_state(path)
        elif "retake-verdict" in name:
            check_retake(path)
        elif "production-asset-package" in name:
            check_production_asset_package(path)
        elif "reference-role-map" in name:
            check_asset_map(path)
        elif "project-diagnosis" in name:
            check_project_diagnosis(path)
        else:
            raise AssertionError(f"{path}: unknown forward-test artifact type")
        print(f"ok {path.relative_to(ROOT)}")
    print(f"validated {len(paths)} forward-test JSON files")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
