from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


AUDIT_PATH = KB / "50_Operations" / "skill-readiness-audit.json"
INDEPENDENT_ACTION_PACK_PATH = KB / "50_Operations" / "independent-missing-output-action-pack.json"
HUMAN_ACTION_PACK_PATH = KB / "50_Operations" / "human-decision-action-pack.json"


def evidence(path: str, role: str) -> dict[str, str]:
    return {"path": path, "role": role}


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def build_gate_preflight_state() -> dict[str, object]:
    independent_pack = read_json(INDEPENDENT_ACTION_PACK_PATH)
    human_pack = read_json(HUMAN_ACTION_PACK_PATH)

    independent_tasks = independent_pack.get("tasks", [])
    if not isinstance(independent_tasks, list):
        independent_tasks = []
    independent_dispatch_ready = (
        len(independent_tasks) == 3
        and all(
            isinstance(task, dict)
            and task.get("dispatch_packet_ready") is True
            and task.get("source_prompt_sha256_matches") is True
            and task.get("capture_template_ready") is True
            for task in independent_tasks
        )
    )

    human_tasks = human_pack.get("tasks", [])
    if not isinstance(human_tasks, list):
        human_tasks = []
    review_packet_count = sum(
        1
        for task in human_tasks
        if isinstance(task, dict) and isinstance(task.get("decision_review_packet"), dict)
    )
    source_artifact_integrity = human_pack.get("source_artifact_integrity", [])
    if not isinstance(source_artifact_integrity, list):
        source_artifact_integrity = []
    declared_sources = [
        entry
        for entry in source_artifact_integrity
        if isinstance(entry, dict) and entry.get("declared_sha256")
    ]
    authorization_gate = human_pack.get("authorization_gate", {})
    if not isinstance(authorization_gate, dict):
        authorization_gate = {}
    human_decision_ready = (
        review_packet_count == 2
        and len(source_artifact_integrity) >= 8
        and all(
            isinstance(entry, dict) and entry.get("sha256_matches") is True
            for entry in declared_sources
        )
        and bool(authorization_gate)
        and authorization_gate.get("ready_for_live_decision_request_preview") is False
    )

    independent_ids = _string_list(independent_pack.get("pending_required_output_ids"))
    human_ids = _string_list(human_pack.get("pending_human_decision_ids"))

    return {
        "independent_dispatch_preflight_ready": independent_dispatch_ready,
        "human_decision_preflight_ready": human_decision_ready,
        "obsidian_action_packs_ready_for_external_inputs": (
            independent_dispatch_ready and human_decision_ready
        ),
        "installed_skill_patch_still_blocked": True,
        "completion_claim_allowed": False,
        "remaining_external_input_count": len(independent_ids) + len(human_ids),
        "remaining_external_inputs": {
            "independent_agent_outputs": independent_ids,
            "human_director_decisions": human_ids,
        },
        "preflight_evidence": [
            "independent dispatch_packet_ready = True for REG-010 REG-011 REG-012",
            "independent source_prompt_sha256_matches = True for REG-010 REG-011 REG-012",
            "independent capture_template_ready = True for REG-010 REG-011 REG-012",
            "human source_artifact_integrity has matching declared source hashes",
            "human authorization_gate exists and ready_for_live_decision_request_preview = False",
        ],
    }


def requirement(
    *,
    requirement_id: str,
    title: str,
    status: str,
    evidence_items: list[dict[str, str]],
    remaining_gate: str | None = None,
) -> dict[str, object]:
    entry: dict[str, object] = {
        "id": requirement_id,
        "title": title,
        "status": status,
        "evidence": evidence_items,
    }
    if remaining_gate is not None:
        entry["remaining_gate"] = remaining_gate
    return entry


def _remaining_gate_text(preflight_state: dict[str, object]) -> str:
    remaining = preflight_state.get("remaining_external_inputs")
    if not isinstance(remaining, dict):
        remaining = {}
    independent_ids = _string_list(remaining.get("independent_agent_outputs"))
    human_ids = _string_list(remaining.get("human_director_decisions"))
    parts = [*independent_ids, *human_ids, "skill_patch_allowed = True"]
    return "Installed skill patches require " + ", ".join(parts) + "."


def build_requirements(preflight_state: dict[str, object]) -> list[dict[str, object]]:
    return [
        requirement(
            requirement_id="REQ-001",
            title="Analyze the four installed director and AI-video skills",
            status="kb_ready",
            evidence_items=[
                evidence("10_Skills/dc-master.md", "target skill analysis"),
                evidence("10_Skills/cinematic-director.md", "target skill analysis"),
                evidence("10_Skills/cinematic-deoil.md", "target skill analysis"),
                evidence("10_Skills/yu-seedance-director.md", "target skill analysis"),
                evidence("10_Skills/skill-system-gap-map.md", "cross-skill gap map"),
            ],
        ),
        requirement(
            requirement_id="REQ-002",
            title="Capture optimization proposals without patching installed skills",
            status="patch_queue_ready_blocked",
            evidence_items=[
                evidence("50_Operations/skill-optimization-registry.json", "machine-readable optimization queue"),
                evidence("50_Operations/skill-patch-preview-registry.json", "read-only installed skill patch preview"),
                evidence("50_Operations/skill-post-gate-patch-plan.json", "read-only post-gate patch execution plan"),
                evidence("70_Guides/skill-post-gate-patch-plan.zh.md", "Chinese post-gate patch execution guide"),
                evidence("50_Operations/independent-evidence-gate.json", "machine-readable independent evidence gate"),
                evidence("70_Guides/independent-evidence-gate.zh.md", "Chinese independent evidence gate guide"),
                evidence("50_Operations/independent-missing-output-action-pack.json", "capture-first missing independent output action pack"),
                evidence("70_Guides/independent-missing-output-action-pack.zh.md", "Chinese missing independent output action guide"),
                evidence("50_Operations/human-decision-action-pack.json", "dry-run human decision action pack"),
                evidence("70_Guides/human-decision-action-pack.zh.md", "Chinese human decision action guide"),
                evidence("50_Operations/skill-gate-closure-board.json", "remaining gate closure board"),
                evidence("70_Guides/skill-gate-closure-board.zh.md", "Chinese remaining gate closure guide"),
                evidence("50_Operations/skill-gate-execution-handoff.json", "read-only gate execution handoff"),
                evidence("70_Guides/skill-gate-execution-handoff.zh.md", "Chinese gate execution handoff guide"),
                evidence("40_Patch_Queue/skill-patch-queue.md", "blocked patch queue"),
                evidence("40_Patch_Queue/minimal-patch-scope-proposal.md", "minimal future patch scope"),
            ],
            remaining_gate=_remaining_gate_text(preflight_state),
        ),
        requirement(
            requirement_id="REQ-003",
            title="Build an Obsidian-backed Markdown/YAML skill knowledge layer",
            status="ready",
            evidence_items=[
                evidence("50_Operations/obsidian-frontmatter-schema.md", "frontmatter schema"),
                evidence("50_Operations/skill-frontmatter-schema.json", "machine-readable frontmatter schema"),
                evidence("50_Operations/skill-object-note-template.md", "skill object note template"),
                evidence("50_Operations/skill-object-registry.json", "app-readable skill object registry"),
                evidence("50_Operations/skill-object-routing-fixtures.json", "routing fixture set"),
                evidence("50_Operations/skill-invocation-packets.json", "gated invocation packets"),
                evidence("50_Operations/skill-query-aliases.json", "machine-readable bilingual query aliases"),
                evidence("50_Operations/skill-app-query-roundtrip-fixtures.json", "Chinese app query roundtrip fixtures"),
                evidence("50_Operations/skill-evaluation-scenarios.json", "Skill evaluation scenarios and pressure cases"),
                evidence("70_Guides/skill-evaluation-scenarios.zh.md", "Chinese skill evaluation scenarios guide"),
                evidence("50_Operations/skill-example-registry.json", "machine-readable good/bad example registry"),
                evidence("50_Operations/skill-template-registry.json", "machine-readable output template registry"),
                evidence("60_Examples/skill-example-library.md", "human-readable examples and anti-examples"),
                evidence("60_Examples/skill-template-library.md", "human-readable output templates"),
                evidence("70_Guides/skill-operator-guide.zh.md", "Chinese operator guide"),
                evidence("70_Guides/skill-query-aliases.zh.md", "Chinese query alias guide"),
                evidence("50_Operations/skill-knowledge-manifest.json", "vault manifest"),
                evidence("50_Operations/skill-search-index.json", "search index"),
                evidence("50_Operations/skill-search-fixtures.json", "search fixtures"),
                evidence("50_Operations/skill-link-report.json", "Obsidian link report"),
                evidence("50_Operations/skill-sync-snapshot.json", "content hash sync snapshot"),
                evidence("50_Operations/skill-release-bundle.json", "read-only release handoff bundle"),
                evidence("70_Guides/skill-release-bundle.zh.md", "Chinese release handoff guide"),
                evidence("50_Operations/skill-app-import-manifest.json", "ordered app import load plan"),
                evidence("50_Operations/skill-app-load-smoke-report.json", "app load smoke report"),
                evidence("50_Operations/independent-evidence-gate.json", "independent evidence gate"),
                evidence("70_Guides/independent-evidence-gate.zh.md", "Chinese independent evidence gate guide"),
                evidence("50_Operations/independent-missing-output-action-pack.json", "missing independent output action pack"),
                evidence("70_Guides/independent-missing-output-action-pack.zh.md", "Chinese missing independent output action guide"),
                evidence("50_Operations/human-decision-action-pack.json", "human decision action pack"),
                evidence("70_Guides/human-decision-action-pack.zh.md", "Chinese human decision action guide"),
                evidence("50_Operations/skill-gate-closure-board.json", "remaining gate closure board"),
                evidence("70_Guides/skill-gate-closure-board.zh.md", "Chinese remaining gate closure guide"),
                evidence("50_Operations/skill-gate-execution-handoff.json", "gate execution handoff"),
                evidence("70_Guides/skill-gate-execution-handoff.zh.md", "Chinese gate execution handoff guide"),
                evidence("50_Operations/skill-post-gate-patch-plan.json", "post-gate patch execution plan"),
                evidence("70_Guides/skill-post-gate-patch-plan.zh.md", "Chinese post-gate patch execution guide"),
                evidence("50_Operations/skill-goal-objective-audit.json", "objective-by-objective completion audit"),
                evidence("50_Operations/source-to-skill-traceability.json", "source-to-skill support graph"),
                evidence("50_Operations/source-coverage-audit.json", "machine-readable source domain coverage audit"),
                evidence("70_Guides/source-coverage-audit.zh.md", "Chinese source coverage audit guide"),
                evidence("50_Operations/source-currentness-registry.json", "source currentness and refresh-gate registry"),
                evidence("70_Guides/source-currentness-gate.zh.md", "Chinese source currentness gate guide"),
                evidence("50_Operations/craft-term-registry.json", "machine-readable craft term registry"),
                evidence("70_Guides/craft-term-registry.zh.md", "Chinese craft term registry guide"),
                evidence("50_Operations/source-claim-registry.json", "machine-readable source claim registry"),
                evidence("70_Guides/source-claim-registry.zh.md", "Chinese source claim registry guide"),
                evidence("50_Operations/source-claim-routing-fixtures.json", "machine-readable source claim routing fixtures"),
                evidence("70_Guides/source-claim-routing.zh.md", "Chinese source claim routing guide"),
            ],
        ),
        requirement(
            requirement_id="REQ-004",
            title="Import and summarize Seedance and Blender external repositories",
            status="ready",
            evidence_items=[
                evidence("20_Source_Registry/seedance-2.0-import.md", "Emily2040/seedance-2.0 import note"),
                evidence("20_Source_Registry/seedance-reference-index.md", "Seedance local reference index"),
                evidence("20_Source_Registry/blender-seedance-import.md", "Blender workflow import note"),
                evidence("20_Source_Registry/blender-case-index.md", "Blender case index"),
                evidence("20_Source_Registry/blender-official-tooling-core.md", "Blender official tooling boundary source"),
                evidence("30_Production_Frameworks/blender-previs-tooling-map.md", "Blender official tooling to previs map"),
                evidence("50_Operations/external-source-inventory.json", "external source inventory"),
                evidence("50_Operations/external-source-manifest.md", "external source manifest"),
                evidence("50_Operations/source-cache-policy.md", "source cache policy"),
                evidence("50_Operations/source-cache-rebuild.md", "source cache rebuild instructions"),
            ],
        ),
        requirement(
            requirement_id="REQ-005",
            title="Add film studies, cinematography, editing, sound, acting, and AI-video research support",
            status="ready",
            evidence_items=[
                evidence("20_Source_Registry/film-studies-core.md", "film studies source card"),
                evidence("20_Source_Registry/cinematography-core.md", "cinematography source card"),
                evidence("20_Source_Registry/editing-continuity-core.md", "editing continuity source card"),
                evidence("20_Source_Registry/sound-design-core.md", "sound design source card"),
                evidence("20_Source_Registry/performance-acting-core.md", "professional acting source card"),
                evidence("20_Source_Registry/acting-schools-core.md", "acting schools source card"),
                evidence("20_Source_Registry/film-production-professional-standards.md", "production standards source card"),
                evidence("20_Source_Registry/ai-video-research-core.md", "AI-video research source card"),
                evidence("50_Operations/source-bibliography.json", "machine-readable bibliography"),
                evidence("50_Operations/source-coverage-audit.json", "source domain coverage audit"),
                evidence("70_Guides/source-coverage-audit.zh.md", "Chinese source coverage audit guide"),
                evidence("50_Operations/source-currentness-registry.json", "source currentness and usage-gate registry"),
                evidence("50_Operations/craft-term-registry.json", "source-backed craft term registry"),
                evidence("50_Operations/source-claim-registry.json", "source-dated claim registry"),
                evidence("50_Operations/source-to-skill-traceability.json", "machine-readable source-to-skill traceability"),
                evidence("50_Operations/source-refresh-log.md", "dated source refresh log"),
            ],
        ),
        requirement(
            requirement_id="REQ-006",
            title="Apply improvements back to installed skills",
            status="blocked",
            evidence_items=[
                evidence("50_Operations/skill-optimization-registry.json", "blocked optimization registry"),
                evidence("50_Operations/skill-patch-preview-registry.json", "read-only patch preview registry"),
                evidence("50_Operations/skill-post-gate-patch-plan.json", "read-only post-gate patch execution plan"),
                evidence("50_Operations/independent-evidence-gate.json", "required independent outputs gate"),
                evidence("50_Operations/independent-missing-output-action-pack.json", "capture-first missing output action pack"),
                evidence("70_Guides/independent-missing-output-action-pack.zh.md", "Chinese missing output action guide"),
                evidence("50_Operations/human-decision-action-pack.json", "human decision action pack"),
                evidence("70_Guides/human-decision-action-pack.zh.md", "Chinese human decision action guide"),
                evidence("50_Operations/skill-gate-closure-board.json", "remaining gate closure board"),
                evidence("70_Guides/skill-gate-closure-board.zh.md", "Chinese remaining gate closure guide"),
                evidence("50_Operations/skill-gate-execution-handoff.json", "read-only gate execution handoff"),
                evidence("70_Guides/skill-gate-execution-handoff.zh.md", "Chinese gate execution handoff guide"),
                evidence("40_Patch_Queue/skill-patch-queue.md", "registry gate notes"),
            ],
            remaining_gate="Do not modify /Users/yu/.codex/skills/* or skill-upgrades/*/SKILL.md while skill_patch_allowed = False.",
        ),
    ]


def build_audit() -> dict[str, object]:
    preflight_state = build_gate_preflight_state()
    remaining = preflight_state.get("remaining_external_inputs")
    if not isinstance(remaining, dict):
        remaining = {}
    independent_ids = _string_list(remaining.get("independent_agent_outputs"))
    human_ids = _string_list(remaining.get("human_director_decisions"))
    independent_pack = read_json(INDEPENDENT_ACTION_PACK_PATH)
    closed_independent_ids = _string_list(independent_pack.get("closed_required_output_ids"))
    requirements = build_requirements(preflight_state)
    return {
        "id": "ai-director-skill-readiness-audit",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "overall_status": "kb_layer_ready_installed_patch_blocked",
        "gate_state": {
            "skill_patch_allowed": False,
            "installed_skill_patch_authorized": False,
            "missing_independent_outputs": independent_ids,
            "closed_independent_outputs": closed_independent_ids,
            "pending_human_decisions": human_ids,
            "blocked_by": ["skill_patch_allowed = False", *independent_ids, *human_ids],
        },
        "gate_preflight_state": preflight_state,
        "requirement_count": len(requirements),
        "requirements": requirements,
        "operational_checks": [
            "scripts/validate_obsidian_skill_knowledge_base.py",
            "scripts/validate_obsidian_skill_readiness_audit.py",
            "scripts/generate_obsidian_skill_goal_objective_audit.py --check",
            "scripts/validate_obsidian_skill_goal_objective_audit.py",
            "scripts/generate_obsidian_skill_manifest.py --check",
            "scripts/generate_obsidian_skill_search_index.py --check",
            "scripts/generate_obsidian_skill_link_report.py --check",
            "scripts/generate_obsidian_skill_release_bundle.py --check",
            "scripts/validate_obsidian_skill_release_bundle.py",
            "scripts/generate_obsidian_source_coverage_audit.py --check",
            "scripts/validate_obsidian_source_coverage_audit.py",
            "scripts/generate_obsidian_source_currentness_registry.py --check",
            "scripts/validate_obsidian_source_currentness_registry.py",
            "scripts/generate_obsidian_craft_term_registry.py --check",
            "scripts/validate_obsidian_craft_term_registry.py",
            "scripts/generate_obsidian_source_claim_registry.py --check",
            "scripts/validate_obsidian_source_claim_registry.py",
            "scripts/generate_obsidian_source_claim_routing_fixtures.py --check",
            "scripts/validate_obsidian_source_claim_routing_fixtures.py",
            "scripts/generate_obsidian_skill_app_import_manifest.py --check",
            "scripts/validate_obsidian_skill_app_import_manifest.py",
            "scripts/generate_obsidian_skill_app_load_smoke_report.py --check",
            "scripts/validate_obsidian_skill_app_load_smoke_report.py",
            "scripts/generate_obsidian_independent_evidence_gate.py --check",
            "scripts/validate_obsidian_independent_evidence_gate.py",
            "scripts/generate_obsidian_independent_missing_output_action_pack.py --check",
            "scripts/validate_obsidian_independent_missing_output_action_pack.py",
            "scripts/generate_obsidian_human_decision_action_pack.py --check",
            "scripts/validate_obsidian_human_decision_action_pack.py",
            "scripts/generate_obsidian_skill_gate_closure_board.py --check",
            "scripts/validate_obsidian_skill_gate_closure_board.py",
            "scripts/generate_obsidian_skill_gate_execution_handoff.py --check",
            "scripts/validate_obsidian_skill_gate_execution_handoff.py",
            "scripts/generate_obsidian_skill_post_gate_patch_plan.py --check",
            "scripts/validate_obsidian_skill_post_gate_patch_plan.py",
            "scripts/generate_obsidian_skill_frontmatter_schema.py --check",
            "scripts/validate_obsidian_skill_frontmatter_schema.py",
            "scripts/generate_obsidian_skill_example_registry.py --check",
            "scripts/validate_obsidian_skill_examples.py",
            "scripts/generate_obsidian_skill_template_registry.py --check",
            "scripts/validate_obsidian_skill_templates.py",
            "scripts/validate_obsidian_skill_operator_guide.py",
            "scripts/generate_obsidian_skill_query_aliases.py --check",
            "scripts/validate_obsidian_skill_query_aliases.py",
            "scripts/generate_obsidian_skill_app_query_roundtrip.py --check",
            "scripts/validate_obsidian_skill_app_query_roundtrip.py",
            "scripts/generate_obsidian_skill_evaluation_scenarios.py --check",
            "scripts/validate_obsidian_skill_evaluation_scenarios.py",
            "scripts/generate_obsidian_skill_patch_preview.py --check",
            "scripts/validate_obsidian_skill_patch_preview.py",
        ],
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill readiness audit."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if the checked-in skill readiness audit differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite the skill readiness audit with generated content.",
    )
    args = parser.parse_args()

    generated = build_audit()

    if args.write:
        AUDIT_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {AUDIT_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(AUDIT_PATH)
        if existing != generated:
            print("skill readiness audit is out of date")
            print("run: python3 scripts/generate_obsidian_skill_readiness_audit.py --write")
            return 1
        print(f"skill readiness audit ok: {generated['requirement_count']} requirements")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
