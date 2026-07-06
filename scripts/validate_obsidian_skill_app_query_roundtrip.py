from __future__ import annotations

import json

from generate_obsidian_skill_example_registry import build_example_registry
from generate_obsidian_skill_invocation_packets import build_packets
from generate_obsidian_skill_query_aliases import build_query_aliases
from generate_obsidian_skill_template_registry import build_template_registry
from obsidian_skill_knowledge_base_config import (
    KB,
    generate_search_index,
    generate_skill_object_registry,
    rank_search_entries,
    rank_skill_object_entries,
)


FIXTURES_PATH = KB / "50_Operations" / "skill-app-query-roundtrip-fixtures.json"
GUIDE_PATH = KB / "70_Guides" / "skill-app-query-roundtrip.zh.md"

REQUIRED_ROUNDTRIP_IDS = {
    "RT-ZH-DC-WORKSHOP",
    "RT-ZH-CIN-DIAGNOSIS",
    "RT-ZH-DEOIL-QC",
    "RT-ZH-SEE-CURRENT-CLIP",
    "RT-ZH-BLENDER-PREVIS",
    "RT-ZH-BLENDER-OFFICIAL-TOOLING",
    "RT-ZH-BLENDER-IDENTITY-BOUNDARY",
    "RT-ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS",
    "RT-ZH-ACTING-MICROBEAT",
    "RT-ZH-ACTING-SCHOOL-SAFE-TRANSLATION",
    "RT-ZH-FILM-TERM-PROMPT-SAFE",
    "RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
    "RT-ZH-HUMAN-DECISION-ACTION",
    "RT-ZH-INSTALLED-SKILL-PATCH-READINESS",
    "RT-ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS",
    "RT-ZH-INDEPENDENT-MISSING-OUTPUT-ACTION",
    "RT-ZH-OBSIDIAN-IMPORT-SYNC",
    "RT-ZH-SKILL-INVOKE-USAGE",
    "RT-ZH-PROVIDER-SOURCE-GATE",
    "RT-ZH-REFERENCE-ROLE-BOUNDARY",
    "RT-ZH-SOURCE-CURRENTNESS",
    "RT-ZH-SEED2-SEEDANCE-NAMESPACE",
    "RT-ZH-PENDING-LIVE-REFRESH",
    "RT-ZH-RIGHTS-PROVENANCE",
    "RT-ZH-SOURCE-CLAIM-SUPPORT",
    "RT-ZH-RETAKE-ONE-VARIABLE",
    "RT-ZH-GOAL-OBJECTIVE-AUDIT",
    "RT-ZH-PERFORMANCE-TRANSLATION-GATE",
    "RT-ZH-DEOIL-MOTIVATED-WETNESS",
    "RT-ZH-SOURCE-COVERAGE-AUDIT",
    "RT-ZH-SOURCE-BIBLIOGRAPHY-MAP",
    "RT-ZH-GATE-EXECUTION-HANDOFF",
    "RT-ZH-POST-GATE-PATCH-PLAN",
    "RT-ZH-SOURCE-REFRESH-HANDOFF",
    "RT-ZH-SOURCE-REFRESH-EXECUTION-LEDGER",
}

EXPECTED_GATE_MARKERS = {
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
}


def main() -> int:
    failures: list[str] = []

    if not FIXTURES_PATH.is_file():
        print(f"missing skill app query roundtrip fixtures: {FIXTURES_PATH.relative_to(KB)}")
        return 1
    if not GUIDE_PATH.is_file():
        print(f"missing skill app query roundtrip guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_app_query_roundtrip import build_roundtrip_fixtures

    fixtures = json.loads(FIXTURES_PATH.read_text(encoding="utf-8"))
    generated = build_roundtrip_fixtures()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")

    if fixtures != generated:
        failures.append("skill app query roundtrip fixtures are out of date")

    if fixtures.get("id") != "ai-director-skill-app-query-roundtrip-fixtures":
        failures.append("roundtrip fixture id mismatch")

    if fixtures.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    gate_state = fixtures.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    gate_markers = {str(marker) for marker in gate_state.get("gate_markers", [])}
    for marker in sorted(EXPECTED_GATE_MARKERS - gate_markers):
        failures.append(f"roundtrip fixtures missing gate marker: {marker}")

    aliases = {
        str(alias.get("id")): alias
        for alias in build_query_aliases().get("aliases", [])
        if isinstance(alias, dict)
    }
    packets = {
        str(packet.get("id")): packet
        for packet in build_packets().get("packets", [])
        if isinstance(packet, dict)
    }
    templates = {
        str(template.get("id")): template
        for template in build_template_registry().get("templates", [])
        if isinstance(template, dict)
    }
    examples = {
        str(example.get("id")): example
        for example in build_example_registry().get("examples", [])
        if isinstance(example, dict)
    }

    search_index = generate_search_index()
    skill_object_registry = generate_skill_object_registry()

    entries = fixtures.get("fixtures")
    if not isinstance(entries, list):
        failures.append("fixtures must be a list")
        entries = []

    observed_ids = {str(entry.get("id")) for entry in entries if isinstance(entry, dict)}
    for fixture_id in sorted(REQUIRED_ROUNDTRIP_IDS - observed_ids):
        failures.append(f"missing Chinese roundtrip fixture: {fixture_id}")

    if len(entries) < 35:
        failures.append(f"expected at least 35 Chinese roundtrip fixtures; got {len(entries)}")

    if fixtures.get("fixture_count") != len(entries):
        failures.append("fixture_count must equal fixtures length")

    for entry in entries:
        if not isinstance(entry, dict):
            failures.append("roundtrip fixture entry must be an object")
            continue

        fixture_id = str(entry.get("id", "<unknown>"))
        alias_id = str(entry.get("alias_id", ""))
        alias = aliases.get(alias_id)
        if not alias:
            failures.append(f"{fixture_id}: alias does not exist: {alias_id}")
            continue

        sample_query_zh = str(entry.get("sample_query_zh", ""))
        if sample_query_zh not in alias.get("aliases_zh", []):
            failures.append(f"{fixture_id}: sample_query_zh is not registered on alias {alias_id}")
        if sample_query_zh and sample_query_zh not in guide_text:
            failures.append(f"{fixture_id}: sample query missing from roundtrip guide: {sample_query_zh}")

        canonical_query = str(entry.get("canonical_query", ""))
        if canonical_query != alias.get("canonical_query"):
            failures.append(f"{fixture_id}: canonical_query does not match alias {alias_id}")

        packet_id = str(entry.get("invocation_packet_id", ""))
        if packet_id != alias.get("invocation_packet_id"):
            failures.append(f"{fixture_id}: invocation_packet_id does not match alias {alias_id}")
        packet = packets.get(packet_id)
        if not packet:
            failures.append(f"{fixture_id}: invocation packet does not exist: {packet_id}")
            packet = {}

        ranked_skill_ids = [
            str(ranked.get("id"))
            for ranked in rank_skill_object_entries(canonical_query, skill_object_registry)[
                : int(entry.get("skill_object_top_n", 1))
            ]
        ]
        for expected_id in entry.get("expected_skill_object_ids", []):
            if expected_id not in ranked_skill_ids:
                failures.append(
                    f"{fixture_id}: expected Skill object {expected_id} in top results; got {ranked_skill_ids}"
                )

        ranked_paths = [
            str(ranked.get("path"))
            for ranked in rank_search_entries(canonical_query, search_index)[
                : int(entry.get("search_top_n", 12))
            ]
        ]
        for expected_path in entry.get("expected_search_paths", []):
            if expected_path not in ranked_paths:
                failures.append(
                    f"{fixture_id}: expected evidence {expected_path} in top results; got {ranked_paths}"
                )
            if not (KB / expected_path).is_file():
                failures.append(f"{fixture_id}: expected evidence path missing on disk: {expected_path}")

        for template_id in entry.get("expected_template_ids", []):
            template = templates.get(str(template_id))
            if not template:
                failures.append(f"{fixture_id}: template does not exist: {template_id}")
                continue
            if packet and template.get("owner_skill") != packet.get("primary_skill"):
                failures.append(
                    f"{fixture_id}: template {template_id} owner does not match packet primary_skill"
                )

        for example_id in entry.get("expected_example_ids", []):
            example = examples.get(str(example_id))
            if not example:
                failures.append(f"{fixture_id}: example does not exist: {example_id}")
                continue
            expected_skill_objects = set(entry.get("expected_skill_object_ids", []))
            if example.get("expected_route") not in expected_skill_objects:
                failures.append(
                    f"{fixture_id}: example {example_id} route does not match expected Skill object"
                )

        if entry.get("requires_source_refresh") is True:
            if "50_Operations/source-refresh-log.md" not in entry.get("expected_search_paths", []):
                failures.append(f"{fixture_id}: source refresh fixture must include source-refresh-log.md")

    for marker in [
        "中文任务到 app 调用链路",
        "Skill App Query Roundtrip Fixtures",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ]:
        if marker not in guide_text:
            failures.append(f"roundtrip guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill app query roundtrip fixtures are out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write")
        return 1

    print(f"obsidian skill app query roundtrip ok: {len(entries)} fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
