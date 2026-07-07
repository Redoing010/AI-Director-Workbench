from __future__ import annotations

import json
import subprocess
import sys

from obsidian_skill_knowledge_base_config import (
    KB,
    REQUIRED_FILES,
    REQUIRED_STRINGS,
    generate_manifest,
    generate_search_index,
)


def main() -> int:
    missing = [path for path in REQUIRED_FILES if not (KB / path).is_file()]
    if missing:
        for path in missing:
            print(f"missing required file: {path}")
        return 1

    failed_strings: list[str] = []
    for relative, needles in REQUIRED_STRINGS.items():
        text = (KB / relative).read_text(encoding="utf-8")
        for needle in needles:
            if needle not in text:
                failed_strings.append(f"{relative}: missing {needle!r}")

    if failed_strings:
        for failure in failed_strings:
            print(failure)
        return 1

    manifest_path = KB / "50_Operations" / "skill-knowledge-manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    entries = manifest.get("entries", [])
    manifest_paths = {entry.get("path") for entry in entries}
    missing_from_manifest = [
        path for path in REQUIRED_FILES if path not in manifest_paths
    ]
    if missing_from_manifest:
        for path in missing_from_manifest:
            print(f"manifest missing required file: {path}")
        return 1

    if manifest.get("source_cache_policy") != "external-sources ignored local cache":
        print("manifest source_cache_policy mismatch")
        return 1

    if manifest != generate_manifest():
        print("skill knowledge manifest is out of date")
        print("run: python3 scripts/generate_obsidian_skill_manifest.py --write")
        return 1

    search_index_path = KB / "50_Operations" / "skill-search-index.json"
    search_index = json.loads(search_index_path.read_text(encoding="utf-8"))
    if search_index != generate_search_index():
        print("skill search index is out of date")
        print("run: python3 scripts/generate_obsidian_skill_search_index.py --write")
        return 1

    readme_text = (KB / "README.md").read_text(encoding="utf-8")
    expected_readme_output = (
        f"obsidian skill knowledge base ok: {len(REQUIRED_FILES)} files"
    )
    for needle in [
        expected_readme_output,
        "python3 scripts/generate_obsidian_source_coverage_audit.py --write",
        "python3 scripts/generate_obsidian_source_coverage_audit.py --check",
        "python3 scripts/validate_obsidian_source_coverage_audit.py",
        "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write",
        "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --check",
        "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
        "python3 scripts/generate_obsidian_human_decision_action_pack.py --write",
        "python3 scripts/generate_obsidian_human_decision_action_pack.py --check",
        "python3 scripts/validate_obsidian_human_decision_action_pack.py",
        "python3 scripts/generate_obsidian_skill_gate_closure_board.py --write",
        "python3 scripts/generate_obsidian_skill_gate_closure_board.py --check",
        "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
        "python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --write",
        "python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check",
        "python3 scripts/validate_obsidian_skill_gate_execution_handoff.py",
        "python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --write",
        "python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check",
        "python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py",
        "python3 scripts/generate_obsidian_performance_translation_gate.py --write",
        "python3 scripts/generate_obsidian_performance_translation_gate.py --check",
        "python3 scripts/validate_obsidian_performance_translation_gate.py",
        "python3 scripts/generate_obsidian_independent_evidence_gate.py --write",
        "python3 scripts/generate_obsidian_independent_evidence_gate.py --check",
        "python3 scripts/validate_obsidian_independent_evidence_gate.py",
    ]:
        if needle not in readme_text:
            print(f"README.md: missing {needle!r}")
            return 1

    link_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_links.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if link_result.returncode != 0:
        print(link_result.stdout, end="")
        print(link_result.stderr, end="")
        return link_result.returncode

    fixture_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_search_fixtures.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if fixture_result.returncode != 0:
        print(fixture_result.stdout, end="")
        print(fixture_result.stderr, end="")
        return fixture_result.returncode

    coverage_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_goal_coverage.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if coverage_result.returncode != 0:
        print(coverage_result.stdout, end="")
        print(coverage_result.stderr, end="")
        return coverage_result.returncode

    readiness_audit_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_readiness_audit.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if readiness_audit_result.returncode != 0:
        print(readiness_audit_result.stdout, end="")
        print(readiness_audit_result.stderr, end="")
        return readiness_audit_result.returncode

    goal_objective_audit_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_goal_objective_audit.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if goal_objective_audit_result.returncode != 0:
        print(goal_objective_audit_result.stdout, end="")
        print(goal_objective_audit_result.stderr, end="")
        return goal_objective_audit_result.returncode

    source_refresh_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_source_refresh.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if source_refresh_result.returncode != 0:
        print(source_refresh_result.stdout, end="")
        print(source_refresh_result.stderr, end="")
        return source_refresh_result.returncode

    source_bibliography_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_source_bibliography.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if source_bibliography_result.returncode != 0:
        print(source_bibliography_result.stdout, end="")
        print(source_bibliography_result.stderr, end="")
        return source_bibliography_result.returncode

    source_coverage_audit_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_source_coverage_audit.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if source_coverage_audit_result.returncode != 0:
        print(source_coverage_audit_result.stdout, end="")
        print(source_coverage_audit_result.stderr, end="")
        return source_coverage_audit_result.returncode

    source_currentness_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_source_currentness_registry.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if source_currentness_result.returncode != 0:
        print(source_currentness_result.stdout, end="")
        print(source_currentness_result.stderr, end="")
        return source_currentness_result.returncode

    craft_term_registry_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_craft_term_registry.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if craft_term_registry_result.returncode != 0:
        print(craft_term_registry_result.stdout, end="")
        print(craft_term_registry_result.stderr, end="")
        return craft_term_registry_result.returncode

    performance_translation_gate_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_performance_translation_gate.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if performance_translation_gate_result.returncode != 0:
        print(performance_translation_gate_result.stdout, end="")
        print(performance_translation_gate_result.stderr, end="")
        return performance_translation_gate_result.returncode

    source_claim_registry_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_source_claim_registry.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if source_claim_registry_result.returncode != 0:
        print(source_claim_registry_result.stdout, end="")
        print(source_claim_registry_result.stderr, end="")
        return source_claim_registry_result.returncode

    source_claim_routing_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_source_claim_routing_fixtures.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if source_claim_routing_result.returncode != 0:
        print(source_claim_routing_result.stdout, end="")
        print(source_claim_routing_result.stderr, end="")
        return source_claim_routing_result.returncode

    source_to_skill_traceability_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_source_to_skill_traceability.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if source_to_skill_traceability_result.returncode != 0:
        print(source_to_skill_traceability_result.stdout, end="")
        print(source_to_skill_traceability_result.stderr, end="")
        return source_to_skill_traceability_result.returncode

    skill_optimization_registry_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_optimization_registry.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_optimization_registry_result.returncode != 0:
        print(skill_optimization_registry_result.stdout, end="")
        print(skill_optimization_registry_result.stderr, end="")
        return skill_optimization_registry_result.returncode

    skill_patch_preview_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_patch_preview.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_patch_preview_result.returncode != 0:
        print(skill_patch_preview_result.stdout, end="")
        print(skill_patch_preview_result.stderr, end="")
        return skill_patch_preview_result.returncode

    independent_evidence_gate_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_independent_evidence_gate.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if independent_evidence_gate_result.returncode != 0:
        print(independent_evidence_gate_result.stdout, end="")
        print(independent_evidence_gate_result.stderr, end="")
        return independent_evidence_gate_result.returncode

    independent_action_pack_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_independent_missing_output_action_pack.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if independent_action_pack_result.returncode != 0:
        print(independent_action_pack_result.stdout, end="")
        print(independent_action_pack_result.stderr, end="")
        return independent_action_pack_result.returncode

    human_decision_action_pack_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_human_decision_action_pack.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if human_decision_action_pack_result.returncode != 0:
        print(human_decision_action_pack_result.stdout, end="")
        print(human_decision_action_pack_result.stderr, end="")
        return human_decision_action_pack_result.returncode

    gate_closure_board_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_gate_closure_board.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if gate_closure_board_result.returncode != 0:
        print(gate_closure_board_result.stdout, end="")
        print(gate_closure_board_result.stderr, end="")
        return gate_closure_board_result.returncode

    gate_execution_handoff_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_gate_execution_handoff.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if gate_execution_handoff_result.returncode != 0:
        print(gate_execution_handoff_result.stdout, end="")
        print(gate_execution_handoff_result.stderr, end="")
        return gate_execution_handoff_result.returncode

    post_gate_patch_plan_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_post_gate_patch_plan.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if post_gate_patch_plan_result.returncode != 0:
        print(post_gate_patch_plan_result.stdout, end="")
        print(post_gate_patch_plan_result.stderr, end="")
        return post_gate_patch_plan_result.returncode

    external_source_inventory_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_external_source_inventory.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if external_source_inventory_result.returncode != 0:
        print(external_source_inventory_result.stdout, end="")
        print(external_source_inventory_result.stderr, end="")
        return external_source_inventory_result.returncode

    app_sync_schema_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_app_sync_schema.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if app_sync_schema_result.returncode != 0:
        print(app_sync_schema_result.stdout, end="")
        print(app_sync_schema_result.stderr, end="")
        return app_sync_schema_result.returncode

    frontmatter_schema_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_frontmatter_schema.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if frontmatter_schema_result.returncode != 0:
        print(frontmatter_schema_result.stdout, end="")
        print(frontmatter_schema_result.stderr, end="")
        return frontmatter_schema_result.returncode

    skill_object_registry_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_object_registry.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_object_registry_result.returncode != 0:
        print(skill_object_registry_result.stdout, end="")
        print(skill_object_registry_result.stderr, end="")
        return skill_object_registry_result.returncode

    skill_object_routing_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_object_routing_fixtures.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_object_routing_result.returncode != 0:
        print(skill_object_routing_result.stdout, end="")
        print(skill_object_routing_result.stderr, end="")
        return skill_object_routing_result.returncode

    skill_invocation_packets_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_invocation_packets.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_invocation_packets_result.returncode != 0:
        print(skill_invocation_packets_result.stdout, end="")
        print(skill_invocation_packets_result.stderr, end="")
        return skill_invocation_packets_result.returncode

    skill_operator_guide_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_operator_guide.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_operator_guide_result.returncode != 0:
        print(skill_operator_guide_result.stdout, end="")
        print(skill_operator_guide_result.stderr, end="")
        return skill_operator_guide_result.returncode

    skill_query_alias_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_query_aliases.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_query_alias_result.returncode != 0:
        print(skill_query_alias_result.stdout, end="")
        print(skill_query_alias_result.stderr, end="")
        return skill_query_alias_result.returncode

    skill_app_query_roundtrip_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_app_query_roundtrip.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_app_query_roundtrip_result.returncode != 0:
        print(skill_app_query_roundtrip_result.stdout, end="")
        print(skill_app_query_roundtrip_result.stderr, end="")
        return skill_app_query_roundtrip_result.returncode

    skill_examples_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_examples.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_examples_result.returncode != 0:
        print(skill_examples_result.stdout, end="")
        print(skill_examples_result.stderr, end="")
        return skill_examples_result.returncode

    skill_templates_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_templates.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_templates_result.returncode != 0:
        print(skill_templates_result.stdout, end="")
        print(skill_templates_result.stderr, end="")
        return skill_templates_result.returncode

    skill_evaluation_scenarios_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_evaluation_scenarios.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_evaluation_scenarios_result.returncode != 0:
        print(skill_evaluation_scenarios_result.stdout, end="")
        print(skill_evaluation_scenarios_result.stderr, end="")
        return skill_evaluation_scenarios_result.returncode

    skill_app_import_manifest_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_app_import_manifest.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_app_import_manifest_result.returncode != 0:
        print(skill_app_import_manifest_result.stdout, end="")
        print(skill_app_import_manifest_result.stderr, end="")
        return skill_app_import_manifest_result.returncode

    skill_app_load_smoke_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_app_load_smoke_report.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_app_load_smoke_result.returncode != 0:
        print(skill_app_load_smoke_result.stdout, end="")
        print(skill_app_load_smoke_result.stderr, end="")
        return skill_app_load_smoke_result.returncode

    skill_release_bundle_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_release_bundle.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_release_bundle_result.returncode != 0:
        print(skill_release_bundle_result.stdout, end="")
        print(skill_release_bundle_result.stderr, end="")
        return skill_release_bundle_result.returncode

    skill_sync_snapshot_result = subprocess.run(
        [sys.executable, "scripts/validate_obsidian_skill_sync_snapshot.py"],
        cwd=KB.parents[1],
        check=False,
        text=True,
        capture_output=True,
    )
    if skill_sync_snapshot_result.returncode != 0:
        print(skill_sync_snapshot_result.stdout, end="")
        print(skill_sync_snapshot_result.stderr, end="")
        return skill_sync_snapshot_result.returncode

    print(f"obsidian skill knowledge base ok: {len(REQUIRED_FILES)} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
