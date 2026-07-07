from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES, generate_search_index, rank_search_entries


FIXTURES_PATH = KB / "50_Operations" / "source-claim-routing-fixtures.json"
GUIDE_PATH = KB / "70_Guides/source-claim-routing.zh.md"

REQUIRED_FIXTURE_IDS = {
    "SCR-SEEDANCE-PROVIDER-CURRENTNESS",
    "SCR-BLENDER-PREVIS-BOUNDARY",
    "SCR-ACTING-VISIBLE-BEHAVIOR",
    "SCR-LIGHTING-DEOIL-QC",
    "SCR-RIGHTS-REFERENCE-PRECHECK",
    "SCR-RETAKE-ONE-VARIABLE",
    "SCR-ZH-SEEDANCE-PARAM-CURRENTNESS",
    "SCR-ZH-BLENDER-IDENTITY-BLOCK",
    "SCR-ZH-BLENDER-OFFICIAL-TOOLING-BOUNDARY",
    "SCR-ZH-ACTING-NO-EMOTION-ONLY",
    "SCR-ZH-BLOCKING-PERFORMANCE-CAMERA",
    "SCR-ZH-GROUP-MOTION-PREVIS",
    "SCR-ZH-DEOIL-RAIN-REFLECTION",
    "SCR-ZH-RIGHTS-LIKENESS-RISK",
    "SCR-ZH-RETAKE-ONE-VARIABLE",
    "SCR-ZH-ACTION-SAFETY-BOUNDARY",
    "SCR-ZH-PERFORMANCE-CONSENT-BOUNDARY",
    "SCR-ZH-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT",
    "SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
    "SCR-ZH-SOURCE-REFRESH-EXECUTION-LEDGER-NOT-COMPLETION",
}

TARGET_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}

REQUIRED_GATE_MARKERS = {
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "Do Not Infer",
    "source-dated",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not FIXTURES_PATH.is_file():
        print(f"missing source claim routing fixtures: {FIXTURES_PATH.relative_to(KB)}")
        return 1

    if not GUIDE_PATH.is_file():
        print(f"missing source claim routing guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_source_claim_routing_fixtures import build_source_claim_routing_fixtures

    fixtures = json.loads(FIXTURES_PATH.read_text(encoding="utf-8"))
    generated = build_source_claim_routing_fixtures()

    if fixtures != generated:
        failures.append("source claim routing fixtures are out of date")

    if fixtures.get("id") != "ai-director-source-claim-routing-fixtures":
        failures.append("source claim routing fixture id mismatch")

    if fixtures.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    gate_state = fixtures.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}
    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    claim_registry = json.loads(
        (KB / "50_Operations/source-claim-registry.json").read_text(encoding="utf-8")
    )
    claim_ids = {
        str(claim.get("id"))
        for claim in claim_registry.get("claims", [])
        if isinstance(claim, dict)
    }

    craft_registry = json.loads(
        (KB / "50_Operations/craft-term-registry.json").read_text(encoding="utf-8")
    )
    craft_term_ids = {
        str(term.get("id"))
        for term in craft_registry.get("terms", [])
        if isinstance(term, dict)
    }

    currentness = json.loads(
        (KB / "50_Operations/source-currentness-registry.json").read_text(encoding="utf-8")
    )
    source_gate_routes = {
        str(policy.get("usage_gate", {}).get("source_gate_route"))
        for policy in currentness.get("source_policies", [])
        if isinstance(policy, dict)
    }

    entries = fixtures.get("fixtures")
    if not isinstance(entries, list):
        failures.append("fixtures must be a list")
        entries = []

    if fixtures.get("fixture_count") != len(entries):
        failures.append("fixture_count must equal fixtures length")

    if len(entries) < 20:
        failures.append(f"expected at least 20 source claim routing fixtures; got {len(entries)}")

    observed_ids = {str(entry.get("id")) for entry in entries if isinstance(entry, dict)}
    for fixture_id in sorted(REQUIRED_FIXTURE_IDS - observed_ids):
        failures.append(f"missing source claim routing fixture: {fixture_id}")

    search_index = generate_search_index()
    covered_skills: set[str] = set()

    for entry in entries:
        if not isinstance(entry, dict):
            failures.append("source claim routing fixture entry must be an object")
            continue

        fixture_id = str(entry.get("id", "<unknown>"))
        for field in [
            "id",
            "sample_query_zh",
            "canonical_query",
            "expected_claim_ids",
            "expected_craft_term_ids",
            "expected_source_gate_route",
            "expected_skill_targets",
            "expected_evidence_paths",
            "search_top_n",
            "acceptance_criteria",
            "rejection_criteria",
            "result_policy",
        ]:
            if field not in entry:
                failures.append(f"{fixture_id}: missing field {field}")

        for claim_id in _string_list(entry.get("expected_claim_ids")):
            if claim_id not in claim_ids:
                failures.append(f"{fixture_id}: unknown expected claim id {claim_id}")

        for term_id in _string_list(entry.get("expected_craft_term_ids")):
            if term_id not in craft_term_ids:
                failures.append(f"{fixture_id}: unknown expected craft term id {term_id}")

        source_gate_route = str(entry.get("expected_source_gate_route", ""))
        if source_gate_route not in source_gate_routes and source_gate_route not in {
            "craft-term-registry",
            "retake-qc-taxonomy",
            "rights-clearance-reference-map",
        }:
            failures.append(f"{fixture_id}: unknown source gate route {source_gate_route}")

        skill_targets = set(_string_list(entry.get("expected_skill_targets")))
        if not skill_targets:
            failures.append(f"{fixture_id}: expected_skill_targets must be non-empty")
        for skill in sorted(skill_targets - TARGET_SKILLS):
            failures.append(f"{fixture_id}: unsupported skill target {skill}")
        covered_skills.update(skill_targets & TARGET_SKILLS)

        ranked_paths = [
            str(ranked.get("path"))
            for ranked in rank_search_entries(
                str(entry.get("canonical_query", "")),
                search_index,
            )[: int(entry.get("search_top_n", 12))]
        ]
        for path in _string_list(entry.get("expected_evidence_paths")):
            if not (KB / path).is_file():
                failures.append(f"{fixture_id}: evidence path missing on disk: {path}")
            if path.endswith(".md") and path not in ranked_paths:
                failures.append(
                    f"{fixture_id}: expected evidence {path} in top results; got {ranked_paths}"
                )

        result_policy = entry.get("result_policy")
        if not isinstance(result_policy, dict):
            failures.append(f"{fixture_id}: result_policy must be an object")
            result_policy = {}
        if result_policy.get("runtime_router_enabled") is not False:
            failures.append(f"{fixture_id}: runtime_router_enabled must remain false")
        if result_policy.get("skill_patch_allowed") is not False:
            failures.append(f"{fixture_id}: skill_patch_allowed must remain false")

        if not _string_list(entry.get("acceptance_criteria")):
            failures.append(f"{fixture_id}: acceptance_criteria must be non-empty")
        if not _string_list(entry.get("rejection_criteria")):
            failures.append(f"{fixture_id}: rejection_criteria must be non-empty")

    for skill in sorted(TARGET_SKILLS - covered_skills):
        failures.append(f"missing source claim routing coverage for skill: {skill}")

    serialized = json.dumps(fixtures, ensure_ascii=False)
    for marker in REQUIRED_GATE_MARKERS:
        if marker not in serialized:
            failures.append(f"source claim routing fixtures missing marker: {marker}")

    for path in [
        "50_Operations/source-claim-routing-fixtures.json",
        "70_Guides/source-claim-routing.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    for marker in [
        "Source Claim Routing",
        "资料声明路由",
        "source-dated",
        "Do Not Infer",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ]:
        if marker not in guide_text:
            failures.append(f"source claim routing guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "source claim routing fixtures are out of date" in failures:
            print("run: python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --write")
        return 1

    print(f"obsidian source claim routing fixtures ok: {len(entries)} fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
