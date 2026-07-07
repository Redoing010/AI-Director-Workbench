from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


IMPORT_MANIFEST_PATH = KB / "50_Operations" / "skill-app-import-manifest.json"


def stage(
    *,
    stage_id: str,
    purpose: str,
    required_paths: list[str],
    acceptance_checks: list[str],
    on_failure: str = "abort_import",
) -> dict[str, object]:
    return {
        "id": stage_id,
        "purpose": purpose,
        "required_paths": required_paths,
        "acceptance_checks": acceptance_checks,
        "on_failure": on_failure,
    }


def build_app_import_manifest() -> dict[str, object]:
    stages = [
        stage(
            stage_id="bootstrap",
            purpose="Load the import contract before reading any other app-facing artifact.",
            required_paths=[
                "50_Operations/skill-app-import-manifest.json",
                "50_Operations/skill-release-bundle.json",
                "70_Guides/skill-release-bundle.zh.md",
                "README.md",
                "00_Index.md",
            ],
            acceptance_checks=[
                "id == ai-director-skill-app-import-manifest",
                "app_import_contract == ordered_load_plan_v1",
                "release_contract == obsidian_skill_kb_read_only_handoff_v1",
                "skill_patch_allowed = False",
            ],
        ),
        stage(
            stage_id="preflight_integrity",
            purpose="Reject stale or structurally broken vault states before exposing search or routing.",
            required_paths=[
                "50_Operations/skill-knowledge-manifest.json",
                "50_Operations/skill-link-report.json",
                "50_Operations/skill-sync-snapshot.json",
            ],
            acceptance_checks=[
                "manifest entries match REQUIRED_FILES",
                "skill-link-report unresolved_count == 0",
                "skill-sync-snapshot sha256 values match disk content",
            ],
        ),
        stage(
            stage_id="core_indexes",
            purpose="Load human navigation and app-side search indexes after integrity checks pass.",
            required_paths=[
                "50_Operations/skill-search-index.json",
                "50_Operations/skill-search-fixtures.json",
                "50_Operations/skill-knowledge-coverage-matrix.md",
                "70_Guides/skill-operator-guide.zh.md",
                "70_Guides/skill-query-aliases.zh.md",
            ],
            acceptance_checks=[
                "search index matches generated content",
                "search fixtures rank expected evidence notes",
                "coverage matrix maps original goal requirements to evidence",
                "Chinese operator guide keeps Skill choice, examples, templates, source facts, and gates visible",
                "Chinese query alias guide maps task phrases to canonical queries",
            ],
        ),
        stage(
            stage_id="source_provenance",
            purpose="Load dated source claims and traceability before any skill output uses external facts.",
            required_paths=[
                "50_Operations/external-source-inventory.json",
                "50_Operations/source-bibliography.json",
                "50_Operations/source-coverage-audit.json",
                "70_Guides/source-coverage-audit.zh.md",
                "50_Operations/source-currentness-registry.json",
                "70_Guides/source-currentness-gate.zh.md",
                "70_Guides/source-to-skill-traceability.zh.md",
                "50_Operations/craft-term-registry.json",
                "70_Guides/craft-term-registry.zh.md",
                "50_Operations/source-claim-registry.json",
                "70_Guides/source-claim-registry.zh.md",
                "50_Operations/source-to-skill-traceability.json",
                "50_Operations/source-refresh-log.md",
            ],
            acceptance_checks=[
                "external repo commits match pinned inventory",
                "bibliography keeps source_status and Do Not Infer boundaries",
                "source coverage audit covers Seedance, Blender, film studies, professional acting, rights, and AI-video research domains",
                "currentness registry maps every source to a refresh lane and usage gate",
                "craft term registry maps source-backed vocabulary to prompt-safe translations",
                "source claim registry maps source-dated claims to usable_for, not_usable_for, and output guardrails",
                "traceability maps every bibliography source to supported skills or frameworks",
            ],
        ),
        stage(
            stage_id="skill_objects",
            purpose="Load gated Skill objects as searchable knowledge entries, not runtime routes.",
            required_paths=[
                "50_Operations/obsidian-frontmatter-schema.md",
                "50_Operations/skill-frontmatter-schema.json",
                "50_Operations/skill-object-note-template.md",
                "50_Operations/skill-object-registry.json",
                "10_Skills/dc-master-skill-object.md",
                "10_Skills/cinematic-director-skill-object.md",
                "10_Skills/cinematic-deoil-skill-object.md",
                "10_Skills/yu-seedance-director-skill-object.md",
            ],
            acceptance_checks=[
                "machine-readable frontmatter schema matches generated content",
                "all Skill objects use type skill_object_v1",
                "expose_to_skill_router remains false",
                "requires_gate remains true",
            ],
        ),
        stage(
            stage_id="retrieval_and_invocation",
            purpose="Load deterministic retrieval probes and gated invocation packets without enabling runtime routing.",
            required_paths=[
                "50_Operations/skill-object-routing-fixtures.json",
                "50_Operations/skill-invocation-packets.json",
                "50_Operations/skill-query-aliases.json",
                "50_Operations/skill-app-query-roundtrip-fixtures.json",
                "50_Operations/skill-evaluation-scenarios.json",
                "70_Guides/skill-evaluation-scenarios.zh.md",
                "50_Operations/source-claim-routing-fixtures.json",
                "70_Guides/source-claim-routing.zh.md",
                "50_Operations/skill-example-registry.json",
                "50_Operations/skill-template-registry.json",
                "60_Examples/skill-example-library.md",
                "60_Examples/skill-template-library.md",
                "30_Production_Frameworks/skill-routing-playbook.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "30_Production_Frameworks/retake-qc-taxonomy.md",
            ],
            acceptance_checks=[
                "routing fixtures rank expected Skill objects",
                "invocation packets rank expected Skill objects and evidence pages",
                "query aliases map Chinese task phrases to validated canonical queries",
                "app query roundtrip fixtures map Chinese phrases to Skill object, packet, template, example, and evidence",
                "skill evaluation scenarios bind representative tasks to packets, templates, examples, source gates, and rejection criteria",
                "source claim routing fixtures bind Chinese task phrases to source-dated claims, craft terms, source gates, and evidence",
                "example registry matches generated content and includes good/bad examples",
                "template registry matches generated content and binds Skill objects to output templates",
                "runtime_router_enabled == false",
            ],
        ),
        stage(
            stage_id="governance",
            purpose="Load readiness, optimization, and patch-gate artifacts last so UI state cannot claim an applied skill patch.",
            required_paths=[
                "50_Operations/skill-optimization-registry.json",
                "50_Operations/skill-patch-preview-registry.json",
                "50_Operations/skill-post-gate-patch-plan.json",
                "50_Operations/independent-evidence-gate.json",
                "50_Operations/independent-missing-output-action-pack.json",
                "50_Operations/human-decision-action-pack.json",
                "50_Operations/skill-gate-closure-board.json",
                "50_Operations/skill-gate-execution-handoff.json",
                "50_Operations/skill-readiness-audit.json",
                "50_Operations/skill-goal-objective-audit.json",
                "50_Operations/skill-app-load-smoke-report.json",
                "70_Guides/independent-evidence-gate.zh.md",
                "70_Guides/independent-missing-output-action-pack.zh.md",
                "70_Guides/human-decision-action-pack.zh.md",
                "70_Guides/skill-gate-closure-board.zh.md",
                "70_Guides/skill-gate-execution-handoff.zh.md",
                "70_Guides/skill-post-gate-patch-plan.zh.md",
                "70_Guides/skill-goal-objective-audit.zh.md",
                "40_Patch_Queue/skill-patch-queue.md",
                "40_Patch_Queue/minimal-patch-scope-proposal.md",
            ],
            acceptance_checks=[
                "overall_status == kb_layer_ready_installed_patch_blocked",
                "goal objective audit completion_claim_allowed == false",
                "patch preview registry can_apply_now == false",
                "post-gate patch plan current_write_allowed == false",
                "independent evidence gate pending_required_output_count == 3",
                "independent missing-output action pack lists capture-first REG-010 REG-011 REG-012 actions",
                "human decision action pack lists dry-run REG-001 REG-009 preview actions",
                "skill gate closure board sequences REG-010 REG-011 REG-012 REG-001 REG-009 without write permissions",
                "skill gate execution handoff sequences remaining gate work without write permissions",
                "skill gate closure board remaining_gate_count == 5",
                "app load smoke report proves ordered imports and generated artifact counts",
                "can_apply_now == false for every optimization item",
                "REG-010 REG-011 REG-012 REG-001 REG-009 remain visible blockers",
            ],
            on_failure="load_as_read_only",
        ),
    ]

    return {
        "id": "ai-director-skill-app-import-manifest",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "app_import_contract": "ordered_load_plan_v1",
        "ordered_load_plan": stages,
        "stage_count": len(stages),
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "installed_skill_patch_authorized": False,
            "blockers": [
                "skill_patch_allowed = False",
                "REG-010",
                "REG-011",
                "REG-012",
                "REG-001",
                "REG-009",
            ],
        },
        "consumer_policy": {
            "load_mode": "read_only_until_gate_unlock",
            "source_fact_policy": "Do Not Infer provider/runtime facts from local notes without dated source refresh.",
            "external_cache_policy": "Use external-sources as ignored local evidence cache; do not require it for app import.",
        },
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill app import manifest."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if checked-in app import manifest differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite app import manifest with generated content.",
    )
    args = parser.parse_args()

    generated = build_app_import_manifest()

    if args.write:
        IMPORT_MANIFEST_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {IMPORT_MANIFEST_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(IMPORT_MANIFEST_PATH)
        if existing != generated:
            print("skill app import manifest is out of date")
            print("run: python3 scripts/generate_obsidian_skill_app_import_manifest.py --write")
            return 1
        print(f"skill app import manifest ok: {generated['stage_count']} stages")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
