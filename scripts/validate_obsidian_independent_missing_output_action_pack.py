from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


PACK_PATH = KB / "50_Operations" / "independent-missing-output-action-pack.json"
GUIDE_PATH = KB / "70_Guides" / "independent-missing-output-action-pack.zh.md"

REQUIRED_PENDING_OUTPUTS = {"REG-010", "REG-011", "REG-012"}
REQUIRED_GUIDE_MARKERS = {
    "缺失独立输出动作包",
    "S004",
    "S005",
    "S006",
    "phone UI in S005",
    "S006 opened before accepted S005 observed_end_state",
    "REG-010",
    "REG-011",
    "REG-012",
    "只复制 dispatch packet",
    "capture-first",
    "不要手写 independent-results",
    "python3 scripts/import_independent_capture_outputs.py",
    "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not PACK_PATH.is_file():
        failures.append("missing independent missing-output action pack: 50_Operations/independent-missing-output-action-pack.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing independent missing-output guide: 70_Guides/independent-missing-output-action-pack.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    from generate_obsidian_independent_missing_output_action_pack import (
        build_independent_missing_output_action_pack,
    )

    pack = json.loads(PACK_PATH.read_text(encoding="utf-8"))
    generated = build_independent_missing_output_action_pack()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")

    if pack != generated:
        failures.append("independent missing-output action pack is out of date")

    if pack.get("id") != "ai-director-independent-missing-output-action-pack":
        failures.append("independent missing-output action pack id mismatch")
    if pack.get("status") != "waiting_for_missing_independent_outputs":
        failures.append("action pack status must remain waiting_for_missing_independent_outputs")
    if pack.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if pack.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")
    if pack.get("direct_result_write_allowed") is not False:
        failures.append("direct_result_write_allowed must remain false")
    if pack.get("output_write_method") != "python3 scripts/import_independent_capture_outputs.py":
        failures.append("output_write_method mismatch")

    clip_boundary = pack.get("clip_boundary")
    if not isinstance(clip_boundary, dict):
        failures.append("clip_boundary must be an object")
        clip_boundary = {}
    expected_boundary_markers = {
        "accepted_start": "S004",
        "current_clip": "S005",
        "reserved_for_later": "S006",
    }
    for key, marker in expected_boundary_markers.items():
        value = clip_boundary.get(key)
        if not isinstance(value, str) or marker not in value:
            failures.append(f"clip_boundary.{key} must contain {marker}")

    pending_ids = set(_string_list(pack.get("pending_required_output_ids")))
    for regression_id in sorted(REQUIRED_PENDING_OUTPUTS - pending_ids):
        failures.append(f"missing pending output id: {regression_id}")
    if pack.get("pending_required_output_count") != len(REQUIRED_PENDING_OUTPUTS):
        failures.append("pending_required_output_count must equal 3")

    tasks = pack.get("tasks")
    if not isinstance(tasks, list):
        failures.append("tasks must be a list")
        tasks = []

    tasks_by_id = {
        str(task.get("regression_id")): task
        for task in tasks
        if isinstance(task, dict)
    }
    for regression_id in sorted(REQUIRED_PENDING_OUTPUTS):
        task = tasks_by_id.get(regression_id)
        if not task:
            failures.append(f"missing action task: {regression_id}")
            continue
        if task.get("next_operator_action") != "send_dispatch_to_independent_agent":
            failures.append(f"{regression_id}: next_operator_action mismatch")
        if task.get("capture_first") is not True:
            failures.append(f"{regression_id}: capture_first must be true")
        if task.get("hidden_material_attached") is not False:
            failures.append(f"{regression_id}: hidden_material_attached must be false")
        if task.get("direct_result_write_allowed") is not False:
            failures.append(f"{regression_id}: direct_result_write_allowed must be false")
        if task.get("capture_path") == task.get("output_path"):
            failures.append(f"{regression_id}: capture_path and output_path must differ")

        for field in [
            "skill_name",
            "dispatch_packet_path",
            "capture_path",
            "output_path",
            "expected_focus",
            "clip_boundary_ref",
            "operator_stage",
            "copy_rule",
            "capture_rule",
            "import_rule",
            "validation_commands",
            "forbidden_shortcuts",
        ]:
            if not task.get(field):
                failures.append(f"{regression_id}: missing field {field}")

        commands = set(_string_list(task.get("validation_commands")))
        for command in [
            "python3 scripts/import_independent_capture_outputs.py",
            "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
        ]:
            if command not in commands:
                failures.append(f"{regression_id}: missing validation command {command}")

        forbidden_shortcuts = " ".join(_string_list(task.get("forbidden_shortcuts")))
        for marker in ["no hidden rubrics", "no golden outputs", "no direct writes into independent-results"]:
            if marker not in forbidden_shortcuts:
                failures.append(f"{regression_id}: missing forbidden shortcut marker {marker}")

    for marker in REQUIRED_GUIDE_MARKERS:
        if marker not in guide_text:
            failures.append(f"independent missing-output guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "independent missing-output action pack is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write")
        return 1

    print(
        "obsidian independent missing-output action pack ok: "
        f"{pack.get('pending_required_output_count')} pending outputs"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
