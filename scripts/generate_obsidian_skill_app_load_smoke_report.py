from __future__ import annotations

import argparse
import json
from pathlib import Path

from generate_obsidian_skill_app_import_manifest import build_app_import_manifest
from generate_obsidian_skill_app_query_roundtrip import build_roundtrip_fixtures
from generate_obsidian_craft_term_registry import build_craft_term_registry
from generate_obsidian_source_claim_registry import build_source_claim_registry
from generate_obsidian_source_claim_routing_fixtures import build_source_claim_routing_fixtures
from generate_obsidian_skill_example_registry import build_example_registry
from generate_obsidian_skill_evaluation_scenarios import build_evaluation_scenarios
from generate_obsidian_skill_goal_objective_audit import build_goal_objective_audit
from generate_obsidian_skill_invocation_packets import build_packets
from generate_obsidian_skill_patch_preview import build_patch_preview_registry
from generate_obsidian_skill_gate_execution_handoff import build_gate_execution_handoff
from generate_obsidian_skill_post_gate_patch_plan import build_post_gate_patch_plan
from generate_obsidian_skill_query_aliases import build_query_aliases
from generate_obsidian_skill_release_bundle import build_release_bundle
from generate_obsidian_skill_template_registry import build_template_registry
from generate_obsidian_independent_evidence_gate import build_independent_evidence_gate
from generate_obsidian_independent_missing_output_action_pack import (
    build_independent_missing_output_action_pack,
)
from generate_obsidian_human_decision_action_pack import build_human_decision_action_pack
from generate_obsidian_skill_gate_closure_board import build_gate_closure_board
from generate_obsidian_source_coverage_audit import build_source_coverage_audit
from generate_obsidian_source_currentness_registry import build_currentness_registry
from obsidian_skill_knowledge_base_config import (
    KB,
    REQUIRED_FILES,
    generate_manifest,
    generate_search_index,
    generate_skill_object_registry,
)


REPORT_PATH = KB / "50_Operations" / "skill-app-load-smoke-report.json"


def read_json(relative_path: str) -> dict[str, object]:
    return json.loads((KB / relative_path).read_text(encoding="utf-8"))


def has_cjk(text: str) -> bool:
    return any("\u4e00" <= char <= "\u9fff" for char in text)


def count_chinese_aliases(alias_registry: dict[str, object]) -> int:
    return sum(
        1
        for entry in alias_registry.get("aliases", [])
        if isinstance(entry, dict)
        and any(isinstance(alias, str) and has_cjk(alias) for alias in entry.get("aliases_zh", []))
    )


def count_chinese_roundtrips(roundtrip_registry: dict[str, object]) -> int:
    return sum(
        1
        for entry in roundtrip_registry.get("fixtures", [])
        if isinstance(entry, dict)
        and entry.get("language") == "zh"
        and isinstance(entry.get("sample_query_zh"), str)
        and has_cjk(str(entry.get("sample_query_zh")))
    )


def count_chinese_source_claim_routes(routing_registry: dict[str, object]) -> int:
    return sum(
        1
        for entry in routing_registry.get("fixtures", [])
        if isinstance(entry, dict)
        and entry.get("language") == "zh"
        and isinstance(entry.get("sample_query_zh"), str)
        and has_cjk(str(entry.get("sample_query_zh")))
    )


def count_chinese_search_fixtures(search_fixtures: dict[str, object]) -> int:
    return sum(
        1
        for entry in search_fixtures.get("fixtures", [])
        if isinstance(entry, dict)
        and isinstance(entry.get("query"), str)
        and has_cjk(str(entry.get("query")))
    )


def count_zh_guides() -> int:
    return len(list((KB / "70_Guides").glob("*.zh.md")))


def build_stage_results(import_manifest: dict[str, object]) -> list[dict[str, object]]:
    stage_results: list[dict[str, object]] = []
    for stage in import_manifest.get("ordered_load_plan", []):
        if not isinstance(stage, dict):
            continue
        required_paths = [
            path for path in stage.get("required_paths", []) if isinstance(path, str)
        ]
        missing_paths = [
            path for path in required_paths if not (KB / path).is_file()
        ]
        unregistered_paths = [
            path for path in required_paths if path not in REQUIRED_FILES
        ]
        stage_results.append(
            {
                "id": stage.get("id"),
                "required_path_count": len(required_paths),
                "missing_paths": missing_paths,
                "unregistered_paths": unregistered_paths,
                "on_failure": stage.get("on_failure"),
            }
        )
    return stage_results


def build_smoke_report() -> dict[str, object]:
    app_import_manifest = build_app_import_manifest()
    checked_in_import_manifest = read_json("50_Operations/skill-app-import-manifest.json")
    checked_in_manifest = read_json("50_Operations/skill-knowledge-manifest.json")
    checked_in_search = read_json("50_Operations/skill-search-index.json")
    checked_in_skill_objects = read_json("50_Operations/skill-object-registry.json")
    checked_in_invocation_packets = read_json("50_Operations/skill-invocation-packets.json")
    checked_in_query_aliases = read_json("50_Operations/skill-query-aliases.json")
    checked_in_roundtrip = read_json("50_Operations/skill-app-query-roundtrip-fixtures.json")
    checked_in_evaluation_scenarios = read_json("50_Operations/skill-evaluation-scenarios.json")
    checked_in_examples = read_json("50_Operations/skill-example-registry.json")
    checked_in_templates = read_json("50_Operations/skill-template-registry.json")
    checked_in_readiness = read_json("50_Operations/skill-readiness-audit.json")
    checked_in_goal_objective = read_json("50_Operations/skill-goal-objective-audit.json")
    checked_in_patch_preview = read_json("50_Operations/skill-patch-preview-registry.json")
    checked_in_gate_execution_handoff = read_json("50_Operations/skill-gate-execution-handoff.json")
    checked_in_post_gate_patch_plan = read_json("50_Operations/skill-post-gate-patch-plan.json")
    checked_in_release_bundle = read_json("50_Operations/skill-release-bundle.json")
    checked_in_source_coverage = read_json("50_Operations/source-coverage-audit.json")
    checked_in_source_currentness = read_json("50_Operations/source-currentness-registry.json")
    checked_in_craft_terms = read_json("50_Operations/craft-term-registry.json")
    checked_in_source_claims = read_json("50_Operations/source-claim-registry.json")
    checked_in_source_claim_routing = read_json("50_Operations/source-claim-routing-fixtures.json")
    checked_in_search_fixtures = read_json("50_Operations/skill-search-fixtures.json")
    checked_in_independent_gate = read_json("50_Operations/independent-evidence-gate.json")
    checked_in_independent_action_pack = read_json("50_Operations/independent-missing-output-action-pack.json")
    checked_in_human_decision_action_pack = read_json("50_Operations/human-decision-action-pack.json")
    checked_in_gate_closure_board = read_json("50_Operations/skill-gate-closure-board.json")

    imported_paths = sorted(
        {
            path
            for stage in app_import_manifest.get("ordered_load_plan", [])
            if isinstance(stage, dict)
            for path in stage.get("required_paths", [])
            if isinstance(path, str)
        }
    )

    return {
        "id": "ai-director-skill-app-load-smoke-report",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "app_import_contract": app_import_manifest.get("app_import_contract"),
        "stage_count": app_import_manifest.get("stage_count"),
        "imported_path_count": len(imported_paths),
        "required_file_count": len(REQUIRED_FILES),
        "stage_results": build_stage_results(app_import_manifest),
        "artifact_counts": {
            "manifest_entry_count": len(checked_in_manifest.get("entries", [])),
            "generated_manifest_entry_count": len(generate_manifest().get("entries", [])),
            "search_entry_count": checked_in_search.get("entry_count"),
            "generated_search_entry_count": generate_search_index().get("entry_count"),
            "skill_object_count": checked_in_skill_objects.get("entry_count"),
            "generated_skill_object_count": generate_skill_object_registry().get("entry_count"),
            "invocation_packet_count": checked_in_invocation_packets.get("packet_count"),
            "generated_invocation_packet_count": build_packets().get("packet_count"),
            "query_alias_count": checked_in_query_aliases.get("alias_count"),
            "generated_query_alias_count": build_query_aliases().get("alias_count"),
            "app_query_roundtrip_count": checked_in_roundtrip.get("fixture_count"),
            "generated_app_query_roundtrip_count": build_roundtrip_fixtures().get("fixture_count"),
            "skill_evaluation_scenario_count": checked_in_evaluation_scenarios.get("scenario_count"),
            "generated_skill_evaluation_scenario_count": build_evaluation_scenarios().get("scenario_count"),
            "example_count": checked_in_examples.get("example_count"),
            "generated_example_count": build_example_registry().get("example_count"),
            "template_count": checked_in_templates.get("template_count"),
            "generated_template_count": build_template_registry().get("template_count"),
            "goal_objective_clause_count": checked_in_goal_objective.get("clause_count"),
            "generated_goal_objective_clause_count": build_goal_objective_audit().get("clause_count"),
            "patch_preview_count": checked_in_patch_preview.get("preview_count"),
            "generated_patch_preview_count": build_patch_preview_registry().get("preview_count"),
            "gate_execution_handoff_phase_count": len(checked_in_gate_execution_handoff.get("handoff_sequence", [])),
            "generated_gate_execution_handoff_phase_count": len(build_gate_execution_handoff().get("handoff_sequence", [])),
            "post_gate_patch_target_skill_count": checked_in_post_gate_patch_plan.get("target_skill_count"),
            "generated_post_gate_patch_target_skill_count": build_post_gate_patch_plan().get("target_skill_count"),
            "post_gate_patch_candidate_block_count": checked_in_post_gate_patch_plan.get("candidate_block_count"),
            "generated_post_gate_patch_candidate_block_count": build_post_gate_patch_plan().get("candidate_block_count"),
            "release_section_count": checked_in_release_bundle.get("section_count"),
            "generated_release_section_count": build_release_bundle().get("section_count"),
            "release_bundle_artifact_path_count": checked_in_release_bundle.get("artifact_counts", {}).get("release_bundle_artifact_path_count"),
            "generated_release_bundle_artifact_path_count": build_release_bundle().get("artifact_counts", {}).get("release_bundle_artifact_path_count"),
            "source_currentness_source_count": checked_in_source_currentness.get("source_count"),
            "generated_source_currentness_source_count": build_currentness_registry().get("source_count"),
            "source_currentness_lane_count": len(checked_in_source_currentness.get("refresh_lanes", [])),
            "generated_source_currentness_lane_count": len(build_currentness_registry().get("refresh_lanes", [])),
            "craft_term_count": checked_in_craft_terms.get("term_count"),
            "generated_craft_term_count": build_craft_term_registry().get("term_count"),
            "source_claim_count": checked_in_source_claims.get("claim_count"),
            "generated_source_claim_count": build_source_claim_registry().get("claim_count"),
            "source_claim_routing_fixture_count": checked_in_source_claim_routing.get("fixture_count"),
            "generated_source_claim_routing_fixture_count": build_source_claim_routing_fixtures().get("fixture_count"),
            "independent_evidence_gate_required_output_count": checked_in_independent_gate.get("required_missing_output_count"),
            "generated_independent_evidence_gate_required_output_count": build_independent_evidence_gate().get("required_missing_output_count"),
            "independent_evidence_gate_pending_output_count": checked_in_independent_gate.get("pending_required_output_count"),
            "generated_independent_evidence_gate_pending_output_count": build_independent_evidence_gate().get("pending_required_output_count"),
            "independent_evidence_gate_can_apply_now": checked_in_independent_gate.get("can_apply_installed_skill_patch_now"),
            "generated_independent_evidence_gate_can_apply_now": build_independent_evidence_gate().get("can_apply_installed_skill_patch_now"),
            "independent_missing_output_action_count": checked_in_independent_action_pack.get("pending_required_output_count"),
            "generated_independent_missing_output_action_count": build_independent_missing_output_action_pack().get("pending_required_output_count"),
            "human_decision_action_count": checked_in_human_decision_action_pack.get("pending_human_decision_count"),
            "generated_human_decision_action_count": build_human_decision_action_pack().get("pending_human_decision_count"),
            "gate_closure_remaining_gate_count": checked_in_gate_closure_board.get("remaining_gate_count"),
            "generated_gate_closure_remaining_gate_count": build_gate_closure_board().get("remaining_gate_count"),
            "source_coverage_domain_count": checked_in_source_coverage.get("covered_domain_count"),
            "generated_source_coverage_domain_count": build_source_coverage_audit().get("covered_domain_count"),
            "source_coverage_missing_domain_count": checked_in_source_coverage.get("missing_domain_count"),
            "generated_source_coverage_missing_domain_count": build_source_coverage_audit().get("missing_domain_count"),
            "chinese_alias_count": count_chinese_aliases(checked_in_query_aliases),
            "chinese_roundtrip_fixture_count": count_chinese_roundtrips(checked_in_roundtrip),
            "chinese_source_claim_routing_fixture_count": count_chinese_source_claim_routes(checked_in_source_claim_routing),
            "chinese_search_fixture_count": count_chinese_search_fixtures(checked_in_search_fixtures),
            "zh_guide_count": count_zh_guides(),
        },
        "drift_checks": {
            "app_import_manifest_matches_generator": checked_in_import_manifest == app_import_manifest,
            "manifest_matches_generator": checked_in_manifest == generate_manifest(),
            "search_index_matches_generator": checked_in_search == generate_search_index(),
            "skill_object_registry_matches_generator": checked_in_skill_objects == generate_skill_object_registry(),
            "invocation_packets_match_generator": checked_in_invocation_packets == build_packets(),
            "query_aliases_match_generator": checked_in_query_aliases == build_query_aliases(),
            "app_query_roundtrip_matches_generator": checked_in_roundtrip == build_roundtrip_fixtures(),
            "skill_evaluation_scenarios_match_generator": checked_in_evaluation_scenarios == build_evaluation_scenarios(),
            "example_registry_matches_generator": checked_in_examples == build_example_registry(),
            "template_registry_matches_generator": checked_in_templates == build_template_registry(),
            "goal_objective_audit_matches_generator": checked_in_goal_objective == build_goal_objective_audit(),
            "patch_preview_registry_matches_generator": checked_in_patch_preview == build_patch_preview_registry(),
            "skill_gate_execution_handoff_matches_generator": checked_in_gate_execution_handoff == build_gate_execution_handoff(),
            "skill_post_gate_patch_plan_matches_generator": checked_in_post_gate_patch_plan == build_post_gate_patch_plan(),
            "release_bundle_matches_generator": checked_in_release_bundle == build_release_bundle(),
            "source_coverage_audit_matches_generator": checked_in_source_coverage == build_source_coverage_audit(),
            "source_currentness_registry_matches_generator": checked_in_source_currentness == build_currentness_registry(),
            "craft_term_registry_matches_generator": checked_in_craft_terms == build_craft_term_registry(),
            "source_claim_registry_matches_generator": checked_in_source_claims == build_source_claim_registry(),
            "source_claim_routing_fixtures_match_generator": checked_in_source_claim_routing == build_source_claim_routing_fixtures(),
            "independent_evidence_gate_matches_generator": checked_in_independent_gate == build_independent_evidence_gate(),
            "independent_missing_output_action_pack_matches_generator": checked_in_independent_action_pack == build_independent_missing_output_action_pack(),
            "human_decision_action_pack_matches_generator": checked_in_human_decision_action_pack == build_human_decision_action_pack(),
            "skill_gate_closure_board_matches_generator": checked_in_gate_closure_board == build_gate_closure_board(),
        },
        "gate_state": {
            "app_import_skill_patch_allowed": checked_in_import_manifest.get("gate_state", {}).get("skill_patch_allowed"),
            "app_import_runtime_router_enabled": checked_in_import_manifest.get("gate_state", {}).get("runtime_router_enabled"),
            "readiness_overall_status": checked_in_readiness.get("overall_status"),
            "readiness_skill_patch_allowed": checked_in_readiness.get("gate_state", {}).get("skill_patch_allowed"),
            "goal_overall_status": checked_in_goal_objective.get("overall_goal_status"),
            "goal_completion_claim_allowed": checked_in_goal_objective.get("completion_claim_allowed"),
            "patch_preview_can_apply_now": checked_in_patch_preview.get("can_apply_now"),
            "gate_execution_handoff_read_only": checked_in_gate_execution_handoff.get("read_only"),
            "post_gate_patch_current_write_allowed": checked_in_post_gate_patch_plan.get("current_write_allowed"),
            "blockers": checked_in_readiness.get("gate_state", {}).get("blocked_by", []),
            "marker": "skill_patch_allowed = False",
        },
        "consumer_policy": app_import_manifest.get("consumer_policy"),
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill app load smoke report."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_smoke_report()

    if args.write:
        REPORT_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {REPORT_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(REPORT_PATH)
        if existing != generated:
            print("skill app load smoke report is out of date")
            print("run: python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write")
            return 1
        print(f"skill app load smoke report ok: {generated['stage_count']} stages")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
