from __future__ import annotations

import json

from generate_obsidian_skill_invocation_packets import build_packets
from generate_obsidian_skill_query_aliases import build_query_aliases
from obsidian_skill_knowledge_base_config import (
    KB,
    generate_search_index,
    generate_skill_object_registry,
    rank_search_entries,
    rank_skill_object_entries,
)


ALIASES_PATH = KB / "50_Operations" / "skill-query-aliases.json"
GUIDE_PATH = KB / "70_Guides" / "skill-query-aliases.zh.md"

REQUIRED_ALIAS_IDS = {
    "ZH-DC-WORKSHOP",
    "ZH-CIN-DIAGNOSIS",
    "ZH-DEOIL-QC",
    "ZH-SEE-CURRENT-CLIP",
    "ZH-BLENDER-PREVIS",
    "ZH-BLENDER-OFFICIAL-TOOLING",
    "ZH-BLENDER-IDENTITY-BOUNDARY",
    "ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS",
    "ZH-ACTING-MICROBEAT",
    "ZH-ACTING-SCHOOL-SAFE-TRANSLATION",
    "ZH-FILM-TERM-PROMPT-SAFE",
    "ZH-GITHUB-REPO-CACHE-CURRENTNESS",
    "ZH-HUMAN-DECISION-ACTION",
    "ZH-INSTALLED-SKILL-PATCH-READINESS",
    "ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS",
    "ZH-INDEPENDENT-MISSING-OUTPUT-ACTION",
    "ZH-OBSIDIAN-IMPORT-SYNC",
    "ZH-SKILL-INVOKE-USAGE",
    "ZH-PROVIDER-SOURCE-GATE",
    "ZH-REFERENCE-ROLE-BOUNDARY",
    "ZH-SOURCE-CURRENTNESS",
    "ZH-SEED2-SEEDANCE-NAMESPACE",
    "ZH-PENDING-LIVE-REFRESH",
    "ZH-RIGHTS-PROVENANCE",
    "ZH-SOURCE-CLAIM-SUPPORT",
    "ZH-RETAKE-ONE-VARIABLE",
    "ZH-GOAL-OBJECTIVE-AUDIT",
    "ZH-PERFORMANCE-TRANSLATION-GATE",
    "ZH-DEOIL-MOTIVATED-WETNESS",
    "ZH-SOURCE-COVERAGE-AUDIT",
    "ZH-SOURCE-BIBLIOGRAPHY-MAP",
    "ZH-GATE-EXECUTION-HANDOFF",
    "ZH-POST-GATE-PATCH-PLAN",
    "ZH-SOURCE-REFRESH-HANDOFF",
    "ZH-SOURCE-REFRESH-EXECUTION-LEDGER",
}


def contains_cjk(text: str) -> bool:
    return any("\u4e00" <= char <= "\u9fff" for char in text)


def main() -> int:
    failures: list[str] = []

    if not ALIASES_PATH.is_file():
        failures.append("missing skill query aliases: 50_Operations/skill-query-aliases.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing skill query alias guide: 70_Guides/skill-query-aliases.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    aliases = json.loads(ALIASES_PATH.read_text(encoding="utf-8"))
    generated = build_query_aliases()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    search_index = generate_search_index()
    skill_object_registry = generate_skill_object_registry()
    packet_ids = {packet["id"] for packet in build_packets().get("packets", [])}

    if aliases != generated:
        failures.append("skill query aliases are out of date")

    if aliases.get("id") != "ai-director-skill-query-aliases":
        failures.append("skill query aliases id mismatch")

    if aliases.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    gate_state = aliases.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    entries = aliases.get("aliases")
    if not isinstance(entries, list):
        failures.append("aliases must be a list")
        entries = []

    observed_ids = {str(entry.get("id")) for entry in entries if isinstance(entry, dict)}
    missing_ids = REQUIRED_ALIAS_IDS - observed_ids
    if missing_ids:
        failures.append(f"missing required alias ids: {', '.join(sorted(missing_ids))}")

    if aliases.get("alias_count") != len(entries):
        failures.append("alias_count does not match aliases length")

    if len(entries) < 35:
        failures.append(f"expected at least 35 Chinese aliases; got {len(entries)}")

    for entry in entries:
        if not isinstance(entry, dict):
            failures.append("alias entry must be an object")
            continue

        alias_id = str(entry.get("id"))
        canonical_query = str(entry.get("canonical_query", ""))
        aliases_zh = entry.get("aliases_zh")
        if not isinstance(aliases_zh, list) or not aliases_zh:
            failures.append(f"{alias_id}: aliases_zh must be a non-empty list")
            aliases_zh = []
        if not any(isinstance(alias, str) and contains_cjk(alias) for alias in aliases_zh):
            failures.append(f"{alias_id}: aliases_zh must include Chinese text")

        for alias in aliases_zh:
            if isinstance(alias, str) and alias not in guide_text:
                failures.append(f"{alias_id}: Chinese alias missing from guide: {alias}")

        if alias_id not in guide_text:
            failures.append(f"{alias_id}: missing from Chinese alias guide")

        packet_id = str(entry.get("invocation_packet_id", ""))
        if packet_id not in packet_ids:
            failures.append(f"{alias_id}: invocation packet does not exist: {packet_id}")

        ranked_skill_ids = [
            str(ranked.get("id"))
            for ranked in rank_skill_object_entries(canonical_query, skill_object_registry)[
                : int(entry.get("skill_object_top_n", 1))
            ]
        ]
        for expected_id in entry.get("expected_skill_object_ids", []):
            if expected_id not in ranked_skill_ids:
                failures.append(
                    f"{alias_id}: expected Skill object {expected_id} in top results; got {ranked_skill_ids}"
                )

        ranked_paths = [
            str(ranked.get("path"))
            for ranked in rank_search_entries(canonical_query, search_index)[
                : int(entry.get("search_top_n", 10))
            ]
        ]
        for expected_path in entry.get("expected_search_paths", []):
            if expected_path not in ranked_paths:
                failures.append(
                    f"{alias_id}: expected evidence {expected_path} in top results; got {ranked_paths}"
                )

    for marker in ["skill_patch_allowed = False", "runtime_router_enabled = false", "source-gated"]:
        if marker not in guide_text:
            failures.append(f"Chinese alias guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill query aliases are out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_query_aliases.py --write")
        return 1

    print(f"obsidian skill query aliases ok: {len(entries)} aliases")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
