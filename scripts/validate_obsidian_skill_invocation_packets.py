from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import (
    KB,
    generate_search_index,
    rank_search_entries,
    rank_skill_object_entries,
)


PACKETS_PATH = KB / "50_Operations" / "skill-invocation-packets.json"
SKILL_OBJECT_REGISTRY_PATH = KB / "50_Operations" / "skill-object-registry.json"
SOURCE_BIBLIOGRAPHY_PATH = KB / "50_Operations" / "source-bibliography.json"
SOURCE_TRACEABILITY_PATH = KB / "50_Operations" / "source-to-skill-traceability.json"

EXPECTED_PACKET_IDS = {
    "deep-storyboard-workshop",
    "shot-contract-router",
    "photographic-realism-qc",
    "seedance-current-clip",
    "blender-motion-previs",
    "acting-performance-microbeat",
    "provider-source-fact-gate",
    "goal-objective-audit-gate",
}

EXPECTED_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}

EXPECTED_SOURCE_IDS = {
    "emily2040-seedance-20",
    "evolink-blender-seedance-workflow",
    "yale-film-analysis-guide",
    "lee-strasberg-method-acting",
    "asc-about",
    "runway-model-list",
    "bytedance-seedance-20-page",
}


def main() -> int:
    if not PACKETS_PATH.is_file():
        print(f"missing skill invocation packets: {PACKETS_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_invocation_packets import build_packets

    packets = json.loads(PACKETS_PATH.read_text(encoding="utf-8"))
    generated = build_packets()
    skill_registry = json.loads(SKILL_OBJECT_REGISTRY_PATH.read_text(encoding="utf-8"))
    bibliography = json.loads(SOURCE_BIBLIOGRAPHY_PATH.read_text(encoding="utf-8"))
    traceability = json.loads(SOURCE_TRACEABILITY_PATH.read_text(encoding="utf-8"))

    failures: list[str] = []
    if packets != generated:
        failures.append("skill invocation packets are out of date")

    if packets.get("id") != "ai-director-skill-invocation-packets":
        failures.append("invocation packets id mismatch")

    if packets.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    skill_names = {
        str(entry.get("name"))
        for entry in skill_registry.get("entries", [])
        if isinstance(entry, dict)
    }
    source_ids = {
        str(source.get("id"))
        for source in bibliography.get("sources", [])
        if isinstance(source, dict)
    }
    trace_source_ids = {
        str(entry.get("source_id"))
        for entry in traceability.get("entries", [])
        if isinstance(entry, dict)
    }

    packet_entries = packets.get("packets", [])
    if not isinstance(packet_entries, list):
        failures.append("packets must be a list")
        packet_entries = []

    packet_ids = {
        str(packet.get("id"))
        for packet in packet_entries
        if isinstance(packet, dict)
    }
    for packet_id in sorted(EXPECTED_PACKET_IDS - packet_ids):
        failures.append(f"missing invocation packet: {packet_id}")

    covered_skills: set[str] = set()
    covered_source_ids: set[str] = set()
    boundary_text_parts: list[str] = []
    search_index = generate_search_index()

    for packet in packet_entries:
        if not isinstance(packet, dict):
            failures.append("packet entry must be an object")
            continue

        packet_id = str(packet.get("id", "<unknown>"))
        primary_skill = str(packet.get("primary_skill", ""))
        secondary_skills = [str(skill) for skill in packet.get("secondary_skills", [])]
        covered_skills.add(primary_skill)
        covered_skills.update(secondary_skills)

        if primary_skill not in skill_names:
            failures.append(f"{packet_id}: unknown primary_skill: {primary_skill}")
        if not packet.get("query"):
            failures.append(f"{packet_id}: missing query")
        if not packet.get("required_inputs"):
            failures.append(f"{packet_id}: missing required_inputs")
        if not packet.get("output_contract"):
            failures.append(f"{packet_id}: missing output_contract")
        if not packet.get("routing_reason"):
            failures.append(f"{packet_id}: missing routing_reason")
        if not packet.get("expected_skill_object_ids"):
            failures.append(f"{packet_id}: missing expected_skill_object_ids")
        if not packet.get("expected_search_paths"):
            failures.append(f"{packet_id}: missing expected_search_paths")

        app_sync = packet.get("app_sync", {})
        if not isinstance(app_sync, dict):
            failures.append(f"{packet_id}: app_sync must be an object")
            app_sync = {}
        if app_sync.get("expose_to_skill_router") is not False:
            failures.append(f"{packet_id}: expose_to_skill_router must remain false")
        if app_sync.get("requires_gate") is not True:
            failures.append(f"{packet_id}: requires_gate must remain true")

        gate_state = packet.get("gate_state", {})
        if not isinstance(gate_state, dict):
            failures.append(f"{packet_id}: gate_state must be an object")
            gate_state = {}
        if gate_state.get("skill_patch_allowed") is not False:
            failures.append(f"{packet_id}: skill_patch_allowed must be false")

        for path in packet.get("evidence_paths", []):
            if not (KB / str(path)).is_file():
                failures.append(f"{packet_id}: evidence path missing: {path}")

        for source_id in packet.get("source_ids", []):
            source_id = str(source_id)
            covered_source_ids.add(source_id)
            if source_id not in source_ids:
                failures.append(f"{packet_id}: unknown source id: {source_id}")
            if source_id not in trace_source_ids:
                failures.append(f"{packet_id}: source id missing from traceability: {source_id}")

        boundary_text_parts.extend(
            str(item)
            for item in [
                packet.get("do_not_infer", ""),
                packet.get("routing_reason", ""),
                gate_state.get("reason", ""),
            ]
        )

        if packet.get("expected_skill_object_ids"):
            skill_top_n = int(packet.get("skill_object_top_n", 3))
            ranked_skill_ids = [
                str(entry.get("id"))
                for entry in rank_skill_object_entries(str(packet.get("query", "")), skill_registry)[:skill_top_n]
            ]
            for expected_id in packet.get("expected_skill_object_ids", []):
                if str(expected_id) not in ranked_skill_ids:
                    failures.append(
                        f"{packet_id}: expected skill object {expected_id} in top {skill_top_n}; got {ranked_skill_ids}"
                    )

        if packet.get("expected_search_paths"):
            search_top_n = int(packet.get("search_top_n", 12))
            ranked_paths = [
                str(entry.get("path"))
                for entry in rank_search_entries(str(packet.get("query", "")), search_index)[:search_top_n]
            ]
            for expected_path in packet.get("expected_search_paths", []):
                if str(expected_path) not in ranked_paths:
                    failures.append(
                        f"{packet_id}: expected search path {expected_path} in top {search_top_n}; got {ranked_paths}"
                    )

    for skill in sorted(EXPECTED_SKILLS - covered_skills):
        failures.append(f"missing skill coverage: {skill}")

    for source_id in sorted(EXPECTED_SOURCE_IDS - covered_source_ids):
        failures.append(f"missing source coverage: {source_id}")

    boundary_text = "\n".join(boundary_text_parts)
    for marker in ["Do Not Infer", "skill_patch_allowed = False", "source-to-skill-traceability"]:
        if marker not in boundary_text and marker not in json.dumps(packets):
            failures.append(f"missing boundary marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill invocation packets are out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_invocation_packets.py --write")
        return 1

    print(f"obsidian skill invocation packets ok: {len(packet_entries)} packets")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
