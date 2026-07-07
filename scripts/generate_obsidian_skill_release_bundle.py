from __future__ import annotations

import argparse
import json
from pathlib import Path

from generate_obsidian_skill_app_import_manifest import build_app_import_manifest
from generate_obsidian_skill_app_query_roundtrip import build_roundtrip_fixtures
from generate_obsidian_skill_example_registry import build_example_registry
from generate_obsidian_skill_evaluation_scenarios import build_evaluation_scenarios
from generate_obsidian_skill_invocation_packets import build_packets
from generate_obsidian_skill_patch_preview import build_patch_preview_registry
from generate_obsidian_skill_gate_execution_handoff import build_gate_execution_handoff
from generate_obsidian_skill_post_gate_patch_plan import build_post_gate_patch_plan
from generate_obsidian_skill_query_aliases import build_query_aliases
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
    SKILL_OBJECT_FILES,
)


BUNDLE_PATH = KB / "50_Operations" / "skill-release-bundle.json"
GUIDE_PATH = KB / "70_Guides" / "skill-release-bundle.zh.md"


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def section(
    *,
    section_id: str,
    purpose: str,
    artifact_paths: list[str],
    acceptance_checks: list[str],
) -> dict[str, object]:
    return {
        "id": section_id,
        "purpose": purpose,
        "artifact_paths": artifact_paths,
        "acceptance_checks": acceptance_checks,
    }


def build_release_sections() -> list[dict[str, object]]:
    gate_board = build_gate_closure_board()
    remaining_independent_ids = _string_list(gate_board.get("remaining_independent_output_ids"))
    closed_independent_ids = _string_list(gate_board.get("closed_independent_output_ids"))
    pending_human_ids = _string_list(gate_board.get("remaining_human_decision_ids"))
    remaining_ids = [*remaining_independent_ids, *pending_human_ids]
    remaining_gate_summary = ", ".join(remaining_ids) if remaining_ids else "none"
    closed_independent_summary = ", ".join(closed_independent_ids) if closed_independent_ids else "none"

    return [
        section(
            section_id="bootstrap",
            purpose="Start every human or app import from the release contract, Chinese guide, and top-level maps.",
            artifact_paths=[
                "50_Operations/skill-release-bundle.json",
                "70_Guides/skill-release-bundle.zh.md",
                "README.md",
                "00_Index.md",
                "50_Operations/skill-knowledge-coverage-matrix.md",
            ],
            acceptance_checks=[
                "release_contract == obsidian_skill_kb_read_only_handoff_v1",
                "skill_patch_allowed = False",
                "top-level index links to release bundle artifacts",
            ],
        ),
        section(
            section_id="schemas_and_skill_objects",
            purpose="Load schemas and four gated Skill objects before routing, examples, or invocation packets.",
            artifact_paths=[
                "50_Operations/obsidian-frontmatter-schema.md",
                "50_Operations/skill-frontmatter-schema.json",
                "50_Operations/skill-object-note-template.md",
                "50_Operations/skill-object-registry.json",
                *SKILL_OBJECT_FILES,
            ],
            acceptance_checks=[
                "all Skill objects use type skill_object_v1",
                "expose_to_skill_router remains false",
                "requires_gate remains true",
            ],
        ),
        section(
            section_id="retrieval_and_roundtrip",
            purpose="Load deterministic search, routing, aliases, invocation packets, and Chinese app roundtrip fixtures.",
            artifact_paths=[
                "50_Operations/skill-search-index.json",
                "50_Operations/skill-search-fixtures.json",
                "50_Operations/skill-object-routing-fixtures.json",
                "50_Operations/skill-invocation-packets.json",
                "50_Operations/skill-query-aliases.json",
                "70_Guides/skill-query-aliases.zh.md",
                "50_Operations/skill-app-query-roundtrip-fixtures.json",
                "70_Guides/skill-app-query-roundtrip.zh.md",
                "50_Operations/skill-evaluation-scenarios.json",
                "70_Guides/skill-evaluation-scenarios.zh.md",
                "50_Operations/source-claim-routing-fixtures.json",
                "70_Guides/source-claim-routing.zh.md",
            ],
            acceptance_checks=[
                "search fixtures rank expected evidence notes",
                "routing fixtures rank expected Skill objects",
                "app query roundtrip fixtures include Chinese phrase to evidence path",
                "skill evaluation scenarios bind packets, templates, examples, source gates, and rejection criteria",
                "source claim routing fixtures bind source-dated claims to craft terms and source gates",
                "runtime_router_enabled == false",
            ],
        ),
        section(
            section_id="examples_and_templates",
            purpose="Load reviewed good/bad examples and output templates as reusable authoring support.",
            artifact_paths=[
                "60_Examples/skill-example-library.md",
                "60_Examples/skill-template-library.md",
                "50_Operations/skill-example-registry.json",
                "50_Operations/skill-template-registry.json",
                "70_Guides/skill-operator-guide.zh.md",
            ],
            acceptance_checks=[
                "example registry includes good_example and bad_example entries",
                "template registry binds target Skill objects to output templates",
                "Chinese operator guide keeps source-fact and patch gates visible",
            ],
        ),
        section(
            section_id="source_evidence",
            purpose="Load pinned repository imports and dated film, acting, craft, rights, and AI-video source support.",
            artifact_paths=[
                "20_Source_Registry/source-registry.md",
                "20_Source_Registry/seedance-2.0-import.md",
                "20_Source_Registry/seedance-reference-index.md",
                "20_Source_Registry/blender-seedance-import.md",
                "20_Source_Registry/blender-case-index.md",
                "20_Source_Registry/film-studies-core.md",
                "20_Source_Registry/directing-screenwriting-core.md",
                "20_Source_Registry/cinematography-core.md",
                "20_Source_Registry/editing-continuity-core.md",
                "20_Source_Registry/script-supervision-continuity-core.md",
                "20_Source_Registry/blocking-staging-core.md",
                "20_Source_Registry/color-management-delivery-core.md",
                "20_Source_Registry/sound-design-core.md",
                "20_Source_Registry/production-design-core.md",
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "20_Source_Registry/film-production-professional-standards.md",
                "20_Source_Registry/ai-video-research-core.md",
                "50_Operations/source-cache-policy.md",
                "50_Operations/external-source-manifest.md",
                "50_Operations/external-source-inventory.json",
                "50_Operations/source-bibliography.json",
                "50_Operations/source-coverage-audit.json",
                "70_Guides/source-coverage-audit.zh.md",
                "50_Operations/source-currentness-registry.json",
                "70_Guides/source-currentness-gate.zh.md",
                "50_Operations/craft-term-registry.json",
                "70_Guides/craft-term-registry.zh.md",
                "50_Operations/source-claim-registry.json",
                "70_Guides/source-claim-registry.zh.md",
                "50_Operations/source-to-skill-traceability.json",
                "50_Operations/source-cache-rebuild.md",
                "50_Operations/source-refresh-log.md",
            ],
            acceptance_checks=[
                "external repo commits match pinned inventory",
                "source bibliography keeps source_status and volatility metadata",
                "source coverage audit confirms required source domains and Do Not Infer boundaries",
                "source currentness registry maps every source to refresh lane and usage gate",
                "craft term registry converts source-backed film/performance vocabulary into prompt-safe translation fields",
                "source claim registry limits evidence statements with usable_for, not_usable_for, currentness, and guardrails",
                "provider, legal, model, API, pricing, and rights facts remain source-dated",
            ],
        ),
        section(
            section_id="governance_and_patch_gate",
            purpose="Load objective status, readiness, optimization queue, and read-only patch preview without authorizing installed skill edits.",
            artifact_paths=[
                "50_Operations/skill-readiness-audit.json",
                "50_Operations/skill-goal-objective-audit.json",
                "70_Guides/skill-goal-objective-audit.zh.md",
                "50_Operations/skill-optimization-registry.json",
                "50_Operations/skill-patch-preview-registry.json",
                "70_Guides/skill-patch-preview.zh.md",
                "50_Operations/skill-post-gate-patch-plan.json",
                "70_Guides/skill-post-gate-patch-plan.zh.md",
                "50_Operations/skill-gate-execution-handoff.json",
                "70_Guides/skill-gate-execution-handoff.zh.md",
                "50_Operations/independent-evidence-gate.json",
                "70_Guides/independent-evidence-gate.zh.md",
                "50_Operations/independent-missing-output-action-pack.json",
                "70_Guides/independent-missing-output-action-pack.zh.md",
                "50_Operations/human-decision-action-pack.json",
                "70_Guides/human-decision-action-pack.zh.md",
                "50_Operations/skill-gate-closure-board.json",
                "70_Guides/skill-gate-closure-board.zh.md",
                "40_Patch_Queue/skill-patch-queue.md",
                "40_Patch_Queue/minimal-patch-scope-proposal.md",
            ],
            acceptance_checks=[
                "overall_status == kb_layer_ready_installed_patch_blocked",
                "completion_claim_allowed == false",
                "patch preview registry can_apply_now == false",
                "post-gate patch plan current_write_allowed == false",
                "Post-Gate Patch Plan remains read-only",
                "门禁后最小 patch 计划不能写 installed skills",
                "Gate Execution Handoff remains read-only",
                "门禁执行交接包不能写 independent-results decision ledger canon router or installed skills",
                "independent evidence gate can_apply_installed_skill_patch_now == false",
                f"independent outputs closed: {closed_independent_summary}",
                f"human decision action pack keeps dry-run preview actions for {', '.join(pending_human_ids) or 'none'}",
                "skill gate closure board sequences the remaining gates without ledger, result, canon, router, or installed skill writes",
                f"remaining visible blockers: {remaining_gate_summary}",
            ],
        ),
        section(
            section_id="app_import_and_sync",
            purpose="Load app import order, app-load smoke, manifest, link integrity, and sync snapshot as the app handoff layer.",
            artifact_paths=[
                "50_Operations/skill-app-import-manifest.json",
                "50_Operations/skill-app-load-smoke-report.json",
                "50_Operations/skill-knowledge-manifest.json",
                "50_Operations/skill-link-report.json",
                "50_Operations/skill-sync-snapshot.json",
            ],
            acceptance_checks=[
                "app import manifest includes release bundle paths",
                "app-load smoke report drift checks remain true",
                "link report unresolved_count == 0",
                "sync snapshot sha256 values match disk content",
            ],
        ),
        section(
            section_id="validation_commands",
            purpose="Preserve the exact commands that prove the release bundle and whole Obsidian layer are current.",
            artifact_paths=[
                "50_Operations/skill-release-bundle.json",
                "70_Guides/skill-release-bundle.zh.md",
                "README.md",
            ],
            acceptance_checks=[
                "python3 scripts/validate_obsidian_skill_release_bundle.py",
                "python3 scripts/generate_obsidian_skill_release_bundle.py --check",
                "python3 scripts/validate_obsidian_skill_knowledge_base.py",
            ],
        ),
    ]


def build_release_bundle() -> dict[str, object]:
    sections = build_release_sections()
    gate_board = build_gate_closure_board()
    remaining_independent_ids = _string_list(gate_board.get("remaining_independent_output_ids"))
    closed_independent_ids = _string_list(gate_board.get("closed_independent_output_ids"))
    pending_human_ids = _string_list(gate_board.get("remaining_human_decision_ids"))
    blockers = ["skill_patch_allowed = False", *remaining_independent_ids, *pending_human_ids]
    unique_artifacts = sorted(
        {
            path
            for section_entry in sections
            for path in section_entry["artifact_paths"]
            if isinstance(path, str)
        }
    )

    return {
        "id": "ai-director-skill-release-bundle",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "release_contract": "obsidian_skill_kb_read_only_handoff_v1",
        "release_mode": "read_only_import_handoff",
        "section_count": len(sections),
        "release_sections": sections,
        "artifact_counts": {
            "required_file_count": len(REQUIRED_FILES),
            "release_section_count": len(sections),
            "release_bundle_artifact_path_count": len(unique_artifacts),
            "markdown_search_entry_count_expected": len(
                [path for path in REQUIRED_FILES if path.endswith(".md")]
            ),
            "skill_object_count": len(SKILL_OBJECT_FILES),
            "app_import_stage_count": build_app_import_manifest().get("stage_count"),
            "invocation_packet_count": build_packets().get("packet_count"),
            "query_alias_count": build_query_aliases().get("alias_count"),
            "app_query_roundtrip_count": build_roundtrip_fixtures().get("fixture_count"),
            "skill_evaluation_scenario_count": build_evaluation_scenarios().get("scenario_count"),
            "example_count": build_example_registry().get("example_count"),
            "template_count": build_template_registry().get("template_count"),
            "patch_preview_count": build_patch_preview_registry().get("preview_count"),
            "post_gate_patch_target_skill_count": build_post_gate_patch_plan().get("target_skill_count"),
            "post_gate_patch_candidate_block_count": build_post_gate_patch_plan().get("candidate_block_count"),
            "gate_execution_handoff_phase_count": len(build_gate_execution_handoff().get("handoff_sequence", [])),
            "independent_evidence_gate_required_output_count": build_independent_evidence_gate().get("required_missing_output_count"),
            "independent_evidence_gate_pending_output_count": build_independent_evidence_gate().get("pending_required_output_count"),
            "independent_evidence_gate_can_apply_now": build_independent_evidence_gate().get("can_apply_installed_skill_patch_now"),
            "independent_missing_output_action_count": build_independent_missing_output_action_pack().get("pending_required_output_count"),
            "human_decision_action_count": build_human_decision_action_pack().get("pending_human_decision_count"),
            "gate_closure_remaining_gate_count": build_gate_closure_board().get("remaining_gate_count"),
            "source_coverage_domain_count": build_source_coverage_audit().get("covered_domain_count"),
            "source_coverage_missing_domain_count": build_source_coverage_audit().get("missing_domain_count"),
            "source_currentness_source_count": build_currentness_registry().get("source_count"),
            "source_currentness_lane_count": len(build_currentness_registry().get("refresh_lanes", [])),
        },
        "validation_commands": [
            "python3 scripts/generate_obsidian_skill_release_bundle.py --write",
            "python3 scripts/generate_obsidian_skill_release_bundle.py --check",
            "python3 scripts/validate_obsidian_skill_release_bundle.py",
            "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --check",
            "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
            "python3 scripts/generate_obsidian_human_decision_action_pack.py --check",
            "python3 scripts/validate_obsidian_human_decision_action_pack.py",
            "python3 scripts/generate_obsidian_skill_gate_closure_board.py --check",
            "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
            "python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check",
            "python3 scripts/validate_obsidian_skill_gate_execution_handoff.py",
            "python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check",
            "python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py",
            "python3 scripts/generate_obsidian_skill_app_import_manifest.py --check",
            "python3 scripts/validate_obsidian_skill_app_import_manifest.py",
            "python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --check",
            "python3 scripts/validate_obsidian_skill_app_load_smoke_report.py",
            "python3 scripts/generate_obsidian_skill_manifest.py --check",
            "python3 scripts/generate_obsidian_skill_search_index.py --check",
            "python3 scripts/generate_obsidian_skill_link_report.py --check",
            "python3 scripts/validate_obsidian_skill_sync_snapshot.py",
            "python3 scripts/validate_obsidian_skill_knowledge_base.py",
        ],
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "installed_skill_patch_authorized": False,
            "remaining_gate_count": gate_board.get("remaining_gate_count"),
            "missing_independent_outputs": remaining_independent_ids,
            "closed_independent_outputs": closed_independent_ids,
            "pending_human_decisions": pending_human_ids,
            "blockers": blockers,
        },
        "consumer_policy": {
            "load_mode": "read_only_until_gate_unlock",
            "do_not_apply_patch_preview": True,
            "do_not_enable_runtime_router": True,
            "source_fact_policy": "Do Not Infer provider/runtime/legal facts from notes without dated refresh.",
            "installed_skill_write_policy": "No writes to /Users/yu/.codex/skills/* or skill-upgrades/*/SKILL.md while skill_patch_allowed = False.",
        },
    }


def build_release_guide(bundle: dict[str, object] | None = None) -> str:
    if bundle is None:
        bundle = build_release_bundle()
    gate_state = bundle.get("gate_state")
    if not isinstance(gate_state, dict):
        gate_state = {}
    missing_independent = _string_list(gate_state.get("missing_independent_outputs"))
    closed_independent = _string_list(gate_state.get("closed_independent_outputs"))
    pending_human = _string_list(gate_state.get("pending_human_decisions"))

    lines = [
        "# Skill 发布交接包",
        "",
        "tags: #release-bundle #obsidian #skills #zh #read-only",
        "",
        "status: skill_release_bundle_v1",
        "",
        "## 用途",
        "",
        "这份中文说明对应 [[50_Operations/skill-release-bundle.json|Skill Release Bundle]]，用于把 Obsidian Skill 知识库交给 app 或人工导入。",
        "",
        "它只描述只读导入顺序、证据路径、验证命令和门禁状态；不能把 patch preview 当作 installed skill 已修改。",
        "",
        "## 当前门禁",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- `installed_skill_patch_authorized = false`",
        f"- 剩余 gate 数：`{gate_state.get('remaining_gate_count', '')}`",
        f"- 缺少独立输出：`{', '.join(missing_independent) or '无'}`",
        f"- 已关闭独立输出：`{', '.join(closed_independent) or '无'}`",
        f"- 等待人工决定：`{', '.join(pending_human) or '无'}`",
        "",
        "## 导入顺序",
        "",
        "| 顺序 | 分段 | 用途 |",
        "| --- | --- | --- |",
    ]

    for index, section_entry in enumerate(bundle.get("release_sections", []), start=1):
        if not isinstance(section_entry, dict):
            continue
        lines.append(
            f"| {index} | `{section_entry['id']}` | {section_entry['purpose']} |"
        )

    lines.extend(
        [
            "",
            "## 必跑验证",
            "",
        ]
    )
    for command in bundle.get("validation_commands", []):
        lines.append(f"- `{command}`")

    lines.extend(
        [
            "",
            "## 使用规则",
            "",
            "- 先读 [[50_Operations/skill-release-bundle.json|Skill Release Bundle]]，再按分段读取 artifact paths。",
            "- app 可以读取 [[50_Operations/skill-app-import-manifest.json|Skill App Import Manifest]] 和 [[50_Operations/skill-app-load-smoke-report.json|Skill App Load Smoke Report]]，但仍保持只读。",
            "- 剩余门禁的单一入口是 [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]] 和 [[70_Guides/skill-gate-closure-board.zh|剩余门禁闭环板]]。",
            "- 门禁执行交接包入口是 [[50_Operations/skill-gate-execution-handoff.json|Gate Execution Handoff]] 和 [[70_Guides/skill-gate-execution-handoff.zh|门禁执行交接包]]；当前只能指导外部 capture / preview / recheck 顺序，不能写 ledger、results、canon、router 或 installed skills。",
            "- 门禁后最小 patch 计划入口是 [[50_Operations/skill-post-gate-patch-plan.json|Post-Gate Patch Plan]] 和 [[70_Guides/skill-post-gate-patch-plan.zh|门禁后最小 patch 计划]]；当前只能作为顺序参考，不能写 installed skills。",
            "- 所有来源事实继续回到 [[50_Operations/source-refresh-log|Source Refresh Log]] 和 [[50_Operations/source-bibliography.json|Source Bibliography]] 做日期检查。",
            "- 只有当所有剩余 gate 补齐并且 `skill_patch_allowed = True`，才允许把 patch preview 变成 installed skill diff。",
        ]
    )

    return "\n".join(lines) + "\n"


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian Skill release bundle."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated_bundle = build_release_bundle()
    generated_guide = build_release_guide(generated_bundle)

    if args.write:
        BUNDLE_PATH.write_text(normalized_json(generated_bundle), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {BUNDLE_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if read_existing(BUNDLE_PATH) != generated_bundle:
            failures.append("skill release bundle is out of date")
        if GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("skill release bundle guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_skill_release_bundle.py --write")
            return 1
        print(f"skill release bundle ok: {generated_bundle['section_count']} sections")
        return 0

    print(normalized_json(generated_bundle), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
