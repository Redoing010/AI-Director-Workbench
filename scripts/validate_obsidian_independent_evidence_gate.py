from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "independent-evidence-gate.json"
GUIDE_PATH = KB / "70_Guides" / "independent-evidence-gate.zh.md"

REQUIRED_MISSING_OUTPUTS = {"REG-010", "REG-011", "REG-012"}
REQUIRED_GUIDE_MARKERS = {
    "独立证据门禁",
    "缺失独立输出动作包",
    "REG-010",
    "REG-011",
    "REG-012",
    "只发送 dispatch text",
    "不要写 independent-results",
    "scripts/import_independent_capture_outputs.py",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "no hidden rubrics",
    "no golden outputs",
    "no sample fixture promotion",
}


def main() -> int:
    failures: list[str] = []

    if not REGISTRY_PATH.is_file():
        failures.append("missing independent evidence gate registry: 50_Operations/independent-evidence-gate.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing independent evidence gate guide: 70_Guides/independent-evidence-gate.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    from generate_obsidian_independent_evidence_gate import build_independent_evidence_gate

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    generated = build_independent_evidence_gate()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")

    if registry != generated:
        failures.append("independent evidence gate registry is out of date")

    if registry.get("id") != "ai-director-independent-evidence-gate":
        failures.append("independent evidence gate id mismatch")

    if registry.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    if registry.get("can_apply_installed_skill_patch_now") is not False:
        failures.append("can_apply_installed_skill_patch_now must remain false")

    gate_state = registry.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    if gate_state.get("runtime_router_enabled") is not False:
        failures.append("gate_state.runtime_router_enabled must remain false")

    required_missing = set(registry.get("required_missing_output_ids", []))
    for regression_id in sorted(REQUIRED_MISSING_OUTPUTS - required_missing):
        failures.append(f"missing required output id: {regression_id}")

    if registry.get("required_missing_output_count") != 3:
        failures.append("required_missing_output_count must equal 3")

    pending_required = set(registry.get("pending_required_output_ids", []))
    if not pending_required.issubset(REQUIRED_MISSING_OUTPUTS):
        failures.append(f"unexpected pending required output ids: {sorted(pending_required)}")
    if registry.get("pending_required_output_count") != len(pending_required):
        failures.append("pending_required_output_count must equal pending_required_output_ids length")

    write_policy = registry.get("write_policy")
    if not isinstance(write_policy, dict):
        failures.append("write_policy must be an object")
        write_policy = {}
    if write_policy.get("independent_results_direct_write_allowed") is not False:
        failures.append("independent_results_direct_write_allowed must remain false")
    if write_policy.get("output_write_method") != "python3 scripts/import_independent_capture_outputs.py":
        failures.append("write_policy output_write_method mismatch")

    tasks = registry.get("tasks")
    if not isinstance(tasks, list):
        failures.append("tasks must be a list")
        tasks = []

    task_by_id = {
        str(task.get("regression_id")): task
        for task in tasks
        if isinstance(task, dict)
    }
    for regression_id in sorted(REQUIRED_MISSING_OUTPUTS):
        task = task_by_id.get(regression_id)
        if not task:
            failures.append(f"missing task card: {regression_id}")
            continue

        for field in [
            "skill_name",
            "dispatch_packet_path",
            "capture_path",
            "output_path",
            "expected_focus",
            "operator_stage",
            "validation_status",
            "output_status",
            "required_validation_commands",
        ]:
            if not task.get(field):
                failures.append(f"{regression_id}: missing field {field}")

        if task.get("required_for_skill_patch_gate") is not True:
            failures.append(f"{regression_id}: required_for_skill_patch_gate must be true")
        if task.get("capture_first") is not True:
            failures.append(f"{regression_id}: capture_first must be true")
        if task.get("hidden_material_attached") is not False:
            failures.append(f"{regression_id}: hidden_material_attached must be false")
        if task.get("capture_path") == task.get("output_path"):
            failures.append(f"{regression_id}: capture_path and output_path must differ")

        if regression_id not in pending_required:
            if task.get("output_status") != "imported":
                failures.append(f"{regression_id}: closed output must be imported")
            if task.get("validation_status") != "pass":
                failures.append(f"{regression_id}: closed output must pass validation")
            if task.get("capture_raw_output_status") != "ready":
                failures.append(f"{regression_id}: closed capture must be ready")

        commands = set(task.get("required_validation_commands", []))
        for command in [
            "python3 scripts/import_independent_capture_outputs.py",
            "python3 scripts/validate_ifthen_s005_independent_results.py",
            "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
        ]:
            if command not in commands:
                failures.append(f"{regression_id}: missing validation command {command}")

    for marker in sorted(REQUIRED_GUIDE_MARKERS):
        if marker not in guide_text:
            failures.append(f"independent evidence gate guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "independent evidence gate registry is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_independent_evidence_gate.py --write")
        return 1

    print(
        "obsidian independent evidence gate ok: "
        f"{registry.get('pending_required_output_count')} pending required outputs"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
