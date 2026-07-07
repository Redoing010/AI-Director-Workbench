from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


PACK_PATH = KB / "50_Operations" / "source-refresh-handoff.json"
GUIDE_PATH = KB / "70_Guides" / "source-refresh-handoff.zh.md"

REQUIRED_QUEUE_IDS = [
    "refresh_volatile_provider_execution",
    "refresh_repo_workflow_cache",
    "refresh_policy_and_rights_watch",
    "refresh_stable_craft_reference",
    "regenerate_source_evidence_layer",
    "inspect_patch_gate_after_refresh",
]

REQUIRED_SOURCE_PATHS = {
    "50_Operations/source-currentness-registry.json",
    "70_Guides/source-currentness-gate.zh.md",
    "50_Operations/source-refresh-log.md",
    "50_Operations/source-bibliography.json",
    "50_Operations/external-source-inventory.json",
    "50_Operations/skill-goal-objective-audit.json",
    "50_Operations/skill-gate-execution-handoff.json",
}

REQUIRED_FORBIDDEN_SHORTCUTS = {
    "no provider fact from stale cache",
    "no repo fact without commit refresh",
    "no rights or likeness claim without dated source",
    "no installed skill patch",
    "no runtime router enablement",
    "no completion claim",
}

REQUIRED_GUIDE_MARKERS = {
    "Source Refresh Handoff",
    "资料刷新交接包",
    "Do Not Infer",
    "volatile_provider_execution",
    "repo_workflow_cache",
    "policy_and_rights_watch",
    "stable_craft_reference",
    "Emily2040/seedance-2.0",
    "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "不要 patch installed skills",
    "python3 scripts/validate_obsidian_source_refresh_handoff.py",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not PACK_PATH.is_file():
        failures.append("missing source refresh handoff: 50_Operations/source-refresh-handoff.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing source refresh handoff guide: 70_Guides/source-refresh-handoff.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    from generate_obsidian_source_refresh_handoff import (
        build_guide,
        build_source_refresh_handoff,
    )

    pack = json.loads(PACK_PATH.read_text(encoding="utf-8"))
    generated = build_source_refresh_handoff()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    generated_guide = build_guide(generated)

    if pack != generated:
        failures.append("source refresh handoff is out of date")
    if guide_text != generated_guide:
        failures.append("source refresh handoff guide is out of date")

    if pack.get("id") != "ai-director-source-refresh-handoff":
        failures.append("source refresh handoff id mismatch")
    if pack.get("status") != "source_refresh_handoff_read_only":
        failures.append("source refresh handoff status mismatch")
    if pack.get("read_only") is not True:
        failures.append("read_only must be true")
    if pack.get("completion_claim_allowed") is not False:
        failures.append("completion_claim_allowed must remain false")
    if pack.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if pack.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")
    if pack.get("installed_skill_patch_authorized") is not False:
        failures.append("installed_skill_patch_authorized must remain false")

    write_policy = pack.get("write_policy")
    if not isinstance(write_policy, dict):
        failures.append("write_policy must be an object")
        write_policy = {}
    for field in [
        "writes_source_refresh_log",
        "writes_external_source_cache",
        "writes_installed_skills",
        "enables_runtime_router",
        "writes_completion_claim",
    ]:
        if write_policy.get(field) is not False:
            failures.append(f"{field} must remain false")

    source_paths = set(_string_list(pack.get("source_paths")))
    for path in sorted(REQUIRED_SOURCE_PATHS - source_paths):
        failures.append(f"missing source path: {path}")
    for path in sorted(source_paths & REQUIRED_SOURCE_PATHS):
        if not (KB / path).is_file():
            failures.append(f"source path does not exist: {path}")

    source_summary = pack.get("source_summary")
    if not isinstance(source_summary, dict):
        failures.append("source_summary must be an object")
        source_summary = {}
    if not isinstance(source_summary.get("source_count"), int) or source_summary.get("source_count", 0) < 40:
        failures.append("source_summary.source_count must be at least 40")
    for lane in [
        "volatile_provider_execution",
        "repo_workflow_cache",
        "policy_and_rights_watch",
        "stable_craft_reference",
    ]:
        if source_summary.get("lane_counts", {}).get(lane, 0) < 1:
            failures.append(f"source_summary missing lane count: {lane}")

    queue = pack.get("refresh_queue")
    if not isinstance(queue, list) or not queue:
        failures.append("refresh_queue must be a non-empty list")
        queue = []
    queue_ids = [str(item.get("id")) for item in queue if isinstance(item, dict)]
    if queue_ids != REQUIRED_QUEUE_IDS:
        failures.append(f"refresh queue order mismatch: {queue_ids}")

    for item in queue:
        if not isinstance(item, dict):
            continue
        item_id = str(item.get("id"))
        if item.get("writes_allowed_by_handoff") is not False:
            failures.append(f"{item_id}: writes_allowed_by_handoff must be false")
        commands = _string_list(item.get("validation_commands"))
        if not commands:
            failures.append(f"{item_id}: validation_commands must be non-empty")
        if item_id.startswith("refresh_") and not _string_list(item.get("source_ids")):
            failures.append(f"{item_id}: source_ids must be non-empty")

    forbidden_shortcuts = set(_string_list(pack.get("forbidden_shortcuts")))
    for marker in sorted(REQUIRED_FORBIDDEN_SHORTCUTS - forbidden_shortcuts):
        failures.append(f"missing forbidden shortcut marker: {marker}")

    for path in [
        "50_Operations/source-refresh-handoff.json",
        "70_Guides/source-refresh-handoff.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    for marker in REQUIRED_GUIDE_MARKERS:
        if marker not in guide_text:
            failures.append(f"source refresh handoff guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if (
            "source refresh handoff is out of date" in failures
            or "source refresh handoff guide is out of date" in failures
        ):
            print("run: python3 scripts/generate_obsidian_source_refresh_handoff.py --write")
        return 1

    print(f"obsidian source refresh handoff ok: {len(queue)} phases")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
