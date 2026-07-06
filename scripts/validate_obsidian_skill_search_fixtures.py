from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, generate_search_index, rank_search_entries


FIXTURE_PATH = KB / "50_Operations" / "skill-search-fixtures.json"

REQUIRED_FIXTURE_IDS = {
    "seedance-retake-one-variable",
    "blender-motion-previs-camera-path",
    "sync-only-sound",
    "acting-performance-microbeat",
    "camera-contract-cinematography",
    "provider-source-facts",
    "patch-gate-blocked",
    "craft-term-prompt-safe-translation",
    "craft-term-rights-reference-boundary",
    "source-claim-provider-boundary",
}

REQUIRED_CHINESE_FIXTURE_IDS = {
    "zh-deoil-real-light",
    "zh-seedance-current-clip",
    "zh-reference-role-boundary",
    "zh-acting-visible-endpoint",
    "zh-performance-consent-boundary",
    "zh-blender-official-tool-boundary",
    "zh-source-currentness-do-not-infer",
}

REQUIRED_REG_FIXTURE_IDS = {
    "zh-independent-evidence-gate-reg011",
    "zh-independent-missing-output-action-pack",
    "zh-human-decision-action-pack-reg001-reg009",
    "zh-skill-gate-closure-board-reg010-reg009",
    "zh-gate-execution-handoff-reg010-reg009",
    "zh-post-gate-patch-plan-pq001-pq005",
}

REQUIRED_SOURCE_COVERAGE_FIXTURE_IDS = {
    "zh-source-coverage-professional-acting",
}

REQUIRED_SOURCE_TRACEABILITY_FIXTURE_IDS = {
    "zh-source-to-skill-traceability",
}

REQUIRED_SOURCE_REFRESH_HANDOFF_FIXTURE_IDS = {
    "zh-source-refresh-handoff",
}

REQUIRED_SOURCE_REFRESH_EXECUTION_LEDGER_FIXTURE_IDS = {
    "zh-source-refresh-execution-ledger",
}

REQUIRED_GOAL_AUDIT_FIXTURE_IDS = {
    "zh-goal-objective-audit-completion-blocked",
}

REQUIRED_PERFORMANCE_TRANSLATION_FIXTURE_IDS = {
    "zh-performance-translation-gate",
}

REQUIRED_ACTING_SCHOOL_FIXTURE_IDS = {
    "zh-acting-school-safe-translation",
}

REQUIRED_MOTIVATED_WETNESS_FIXTURE_IDS = {
    "zh-deoil-motivated-wetness",
}

REQUIRED_BLENDER_IDENTITY_FIXTURE_IDS = {
    "zh-blender-identity-boundary",
}

REQUIRED_FILM_TERM_FIXTURE_IDS = {
    "zh-film-term-prompt-safe",
}

REQUIRED_SEED2_NAMESPACE_FIXTURE_IDS = {
    "zh-seed2-seedance-namespace",
}

REQUIRED_GITHUB_REPO_CACHE_FIXTURE_IDS = {
    "zh-github-repo-cache-currentness",
}

REQUIRED_INSTALLED_SKILL_READINESS_FIXTURE_IDS = {
    "zh-installed-skill-patch-readiness",
}

REQUIRED_INDEPENDENT_CAPTURE_IMPORT_READINESS_FIXTURE_IDS = {
    "zh-independent-capture-import-readiness",
}

REQUIRED_CHINESE_ENVIRONMENT_STATUS_FIXTURE_IDS = {
    "zh-chinese-environment-support-status",
}

REQUIRED_SKILL_INVOKE_USAGE_FIXTURE_IDS = {
    "zh-skill-invoke-usage",
}

REQUIRED_OBSIDIAN_IMPORT_SYNC_FIXTURE_IDS = {
    "zh-obsidian-import-sync",
}

REQUIRED_SOURCE_BIBLIOGRAPHY_MAP_FIXTURE_IDS = {
    "zh-source-bibliography-map",
}


def main() -> int:
    fixtures = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
    search_index = generate_search_index()

    failures: list[str] = []
    fixture_ids = {
        str(fixture.get("id"))
        for fixture in fixtures.get("fixtures", [])
        if isinstance(fixture, dict)
    }
    for fixture_id in sorted(REQUIRED_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_CHINESE_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing mixed Chinese search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_REG_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing REG evidence gate search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_SOURCE_COVERAGE_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing source coverage search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_SOURCE_TRACEABILITY_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing source traceability search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_SOURCE_REFRESH_HANDOFF_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing source refresh handoff search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_SOURCE_REFRESH_EXECUTION_LEDGER_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing source refresh execution ledger search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_GOAL_AUDIT_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing goal objective audit search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_PERFORMANCE_TRANSLATION_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing performance translation search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_ACTING_SCHOOL_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing acting-school safe-translation search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_MOTIVATED_WETNESS_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing motivated wetness search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_BLENDER_IDENTITY_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing Blender identity-boundary search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_FILM_TERM_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing film-term prompt-safe search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_SEED2_NAMESPACE_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing Seed2/Seedance namespace search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_GITHUB_REPO_CACHE_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing GitHub repo cache currentness search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_INSTALLED_SKILL_READINESS_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing installed skill readiness search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_INDEPENDENT_CAPTURE_IMPORT_READINESS_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing independent capture/import readiness search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_CHINESE_ENVIRONMENT_STATUS_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing Chinese environment support-status search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_SKILL_INVOKE_USAGE_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing skill invocation usage search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_OBSIDIAN_IMPORT_SYNC_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing Obsidian import sync search fixture: {fixture_id}")
    for fixture_id in sorted(REQUIRED_SOURCE_BIBLIOGRAPHY_MAP_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing source bibliography map search fixture: {fixture_id}")

    for fixture in fixtures.get("fixtures", []):
        query = fixture["query"]
        top_n = int(fixture.get("top_n", 8))
        expected_paths = fixture["expected_paths"]
        ranked_paths = [
            str(entry.get("path"))
            for entry in rank_search_entries(query, search_index)[:top_n]
        ]
        for expected_path in expected_paths:
            if expected_path not in ranked_paths:
                failures.append(
                    f"{fixture['id']}: expected {expected_path} in top {top_n}; got {ranked_paths}"
                )

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print(f"skill search fixtures ok: {len(fixtures.get('fixtures', []))} fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
