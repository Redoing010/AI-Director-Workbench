from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


REGISTRY_PATH = KB / "50_Operations" / "source-currentness-registry.json"
GUIDE_PATH = KB / "70_Guides" / "source-currentness-gate.zh.md"

EXPECTED_REFRESH_LANES = {
    "volatile_provider_execution",
    "repo_workflow_cache",
    "policy_and_rights_watch",
    "stable_craft_reference",
}

EXECUTION_BLOCKING_SOURCE_IDS = {
    "bytedance-seedance-20-page",
    "runway-model-list",
}

BLENDER_PENDING_LIVE_REFRESH_SOURCE_IDS = {
    "blender-manual-cameras",
    "blender-manual-keyframes",
    "blender-python-api-camera",
}

BLENDER_PENDING_LIVE_REFRESH_FAILURE_MARKERS = {
    "402 Payment Required",
    "current Codex environment",
    "no page content",
}

EXPECTED_GATE_MARKERS = {
    "Do Not Infer",
    "source-dated",
    "pending_live_refresh",
    "cached official-doc metadata",
    "current web tool did not return page content",
    "seedance-2-operator",
    "skill_patch_allowed = False",
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
}


def main() -> int:
    failures: list[str] = []

    if not REGISTRY_PATH.is_file():
        print(f"missing source currentness registry: {REGISTRY_PATH.relative_to(KB)}")
        return 1

    if not GUIDE_PATH.is_file():
        print(f"missing source currentness guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_source_bibliography import build_bibliography
    from generate_obsidian_source_currentness_registry import build_currentness_registry

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    generated = build_currentness_registry()
    bibliography = build_bibliography()
    bibliography_sources = bibliography.get("sources", [])

    if registry != generated:
        failures.append("source currentness registry is out of date")

    if registry.get("id") != "ai-director-source-currentness-registry":
        failures.append("source currentness registry id mismatch")

    if registry.get("vault_root") != "docs/obsidian-skill-knowledge-base":
        failures.append("vault_root mismatch")

    if registry.get("source_count") != len(bibliography_sources):
        failures.append("source_count must match source bibliography")

    gate_state = registry.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    if gate_state.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    refresh_lanes = registry.get("refresh_lanes")
    if not isinstance(refresh_lanes, list) or not refresh_lanes:
        failures.append("refresh_lanes must be a non-empty list")
        refresh_lanes = []

    lane_ids = {
        str(lane.get("id"))
        for lane in refresh_lanes
        if isinstance(lane, dict)
    }
    for lane_id in sorted(EXPECTED_REFRESH_LANES - lane_ids):
        failures.append(f"missing refresh lane: {lane_id}")

    policies = registry.get("source_policies")
    if not isinstance(policies, list) or not policies:
        failures.append("source_policies must be a non-empty list")
        policies = []

    policy_by_source_id = {
        str(policy.get("source_id")): policy
        for policy in policies
        if isinstance(policy, dict)
    }
    bibliography_ids = {
        str(entry.get("id"))
        for entry in bibliography_sources
        if isinstance(entry, dict)
    }

    for source_id in sorted(bibliography_ids - set(policy_by_source_id)):
        failures.append(f"missing currentness policy for source: {source_id}")

    for source_id in sorted(set(policy_by_source_id) - bibliography_ids):
        failures.append(f"currentness policy has unknown source: {source_id}")

    for source_entry in bibliography_sources:
        if not isinstance(source_entry, dict):
            continue
        source_id = str(source_entry.get("id"))
        policy = policy_by_source_id.get(source_id)
        if not isinstance(policy, dict):
            continue

        for field in [
            "source_id",
            "title",
            "category",
            "url",
            "checked_on",
            "volatility",
            "refresh_lane",
            "usage_gate",
            "refresh_policy",
            "do_not_infer",
        ]:
            if field not in policy:
                failures.append(f"{source_id}: missing field {field}")

        if policy.get("url") != source_entry.get("url"):
            failures.append(f"{source_id}: url mismatch against bibliography")
        if policy.get("checked_on") != source_entry.get("checked_on"):
            failures.append(f"{source_id}: checked_on mismatch against bibliography")
        if policy.get("volatility") != source_entry.get("volatility"):
            failures.append(f"{source_id}: volatility mismatch against bibliography")

        refresh_policy = policy.get("refresh_policy")
        if not isinstance(refresh_policy, dict):
            failures.append(f"{source_id}: refresh_policy must be an object")
            refresh_policy = {}

        usage_gate = policy.get("usage_gate")
        if not isinstance(usage_gate, dict):
            failures.append(f"{source_id}: usage_gate must be an object")
            usage_gate = {}

        if source_id in EXECUTION_BLOCKING_SOURCE_IDS:
            if usage_gate.get("blocks_execution_without_refresh") is not True:
                failures.append(f"{source_id}: must block execution without refresh")
            if usage_gate.get("source_gate_route") != "seedance-2-operator":
                failures.append(f"{source_id}: must route volatile execution checks to seedance-2-operator")
            if refresh_policy.get("max_age_days_for_execution") != 1:
                failures.append(f"{source_id}: execution max age must be 1 day")

        if source_id in BLENDER_PENDING_LIVE_REFRESH_SOURCE_IDS:
            if policy.get("web_fetch_status") != "pending_live_refresh":
                failures.append(f"{source_id}: web_fetch_status must be pending_live_refresh")
            if policy.get("web_fetch_attempted_on") != "2026-07-06":
                failures.append(f"{source_id}: web_fetch_attempted_on must be 2026-07-06")
            failure_reason = str(policy.get("web_fetch_failure_reason", ""))
            for marker in sorted(BLENDER_PENDING_LIVE_REFRESH_FAILURE_MARKERS):
                if marker not in failure_reason:
                    failures.append(
                        f"{source_id}: web_fetch_failure_reason missing marker: {marker}"
                    )
            if usage_gate.get("source_gate_route") != "source-refresh-log":
                failures.append(f"{source_id}: must remain routed to source-refresh-log")

    serialized = json.dumps(registry, ensure_ascii=False)
    for marker in EXPECTED_GATE_MARKERS:
        if marker not in serialized:
            failures.append(f"source currentness registry missing marker: {marker}")

    for path in [
        "50_Operations/source-currentness-registry.json",
        "70_Guides/source-currentness-gate.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    for marker in [
        "资料时效性门禁",
        "Source Currentness Registry",
        "Do Not Infer",
        "pending_live_refresh",
        "cached official-doc metadata",
        "current web tool did not return page content",
        "402 Payment Required",
        "current Codex environment",
        "source-gated",
        "seedance-2-operator",
        "skill_patch_allowed = False",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ]:
        if marker not in guide_text:
            failures.append(f"source currentness guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "source currentness registry is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_source_currentness_registry.py --write")
        return 1

    print(f"obsidian source currentness registry ok: {registry.get('source_count')} sources")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
