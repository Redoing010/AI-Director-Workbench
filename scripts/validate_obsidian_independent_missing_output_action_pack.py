from __future__ import annotations

import hashlib
import json

from obsidian_skill_knowledge_base_config import KB


ROOT = KB.parents[1]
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
    "source_prompt_sha256",
    "## Send This To The Tested Agent",
    "Raw Independent Agent Output",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def _sha256(path: str) -> str:
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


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
    if pack.get("status") not in {
        "waiting_for_missing_independent_outputs",
        "independent_required_outputs_closed",
    }:
        failures.append("action pack status mismatch")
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
    closed_ids = set(_string_list(pack.get("closed_required_output_ids")))
    if pending_ids | closed_ids != REQUIRED_PENDING_OUTPUTS:
        failures.append(
            "pending plus closed output ids must equal REG-010/011/012"
        )
    if pending_ids & closed_ids:
        failures.append("pending and closed output ids must not overlap")
    if pack.get("pending_required_output_count") != len(pending_ids):
        failures.append("pending_required_output_count mismatch")
    if pack.get("closed_required_output_count") != len(closed_ids):
        failures.append("closed_required_output_count mismatch")

    tasks = pack.get("tasks")
    if not isinstance(tasks, list):
        failures.append("tasks must be a list")
        tasks = []

    tasks_by_id = {
        str(task.get("regression_id")): task
        for task in tasks
        if isinstance(task, dict)
    }
    for regression_id in sorted(pending_ids):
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
            "source_prompt_path",
            "source_prompt_sha256",
            "dispatch_visible_prompt_marker",
            "dispatch_output_contract_marker",
            "capture_raw_output_marker",
        ]:
            if not task.get(field):
                failures.append(f"{regression_id}: missing field {field}")

        for field in [
            "source_prompt_sha256_matches",
            "dispatch_packet_ready",
            "capture_template_ready",
        ]:
            if task.get(field) is not True:
                failures.append(f"{regression_id}: {field} must be true")

        dispatch_packet_path = str(task.get("dispatch_packet_path", ""))
        source_prompt_path = str(task.get("source_prompt_path", ""))
        capture_path = str(task.get("capture_path", ""))
        for label, path in [
            ("dispatch_packet_path", dispatch_packet_path),
            ("source_prompt_path", source_prompt_path),
            ("capture_path", capture_path),
        ]:
            if not path or not (ROOT / path).is_file():
                failures.append(f"{regression_id}: {label} must point to an existing file")

        if dispatch_packet_path and (ROOT / dispatch_packet_path).is_file():
            dispatch_text = (ROOT / dispatch_packet_path).read_text(encoding="utf-8")
            for marker in [
                "hidden_material_attached: false",
                "## Send This To The Tested Agent",
                "## Output Contract",
            ]:
                if marker not in dispatch_text:
                    failures.append(f"{regression_id}: dispatch packet missing marker {marker}")

        if capture_path and (ROOT / capture_path).is_file():
            capture_text = (ROOT / capture_path).read_text(encoding="utf-8")
            if "## Raw Independent Agent Output" not in capture_text:
                failures.append(f"{regression_id}: capture template missing Raw Independent Agent Output marker")

        declared_prompt_hash = task.get("source_prompt_sha256")
        if source_prompt_path and (ROOT / source_prompt_path).is_file():
            actual_prompt_hash = _sha256(source_prompt_path)
            if declared_prompt_hash != actual_prompt_hash:
                failures.append(f"{regression_id}: source_prompt_sha256 mismatch")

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

    if not pending_ids:
        closed_tasks = pack.get("closed_tasks")
        if not isinstance(closed_tasks, list):
            failures.append("closed_tasks must be a list when no outputs are pending")
            closed_tasks = []
        closed_task_ids = {
            str(task.get("regression_id"))
            for task in closed_tasks
            if isinstance(task, dict)
        }
        if closed_task_ids != REQUIRED_PENDING_OUTPUTS:
            failures.append(f"closed_tasks ids mismatch: {sorted(closed_task_ids)}")
        for task in closed_tasks:
            if not isinstance(task, dict):
                continue
            regression_id = str(task.get("regression_id"))
            if task.get("validation_status") != "pass":
                failures.append(f"{regression_id}: closed task validation_status must be pass")
            if task.get("output_status") != "imported":
                failures.append(f"{regression_id}: closed task output_status must be imported")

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
