# AI Director Skill Knowledge Base

created_on: 2026-07-05
status: obsidian_seed_v1
scope: skill knowledge base, source registry, production frameworks, source-cache policy, patch queue

This directory is an Obsidian-ready knowledge base for the AI Director OS skill stack.

It does not patch installed skills. The current project gate says `skill_patch_allowed = False`, so this vault records analysis, evidence, and patch proposals only.

## Entry Points

- [[00_Index|00 Index]]
- [[10_Skills/skill-system-gap-map|Skill System Gap Map]]
- [[10_Skills/dc-master-skill-object|dc-master Skill Object]]
- [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]]
- [[10_Skills/cinematic-deoil-skill-object|cinematic-deoil Skill Object]]
- [[10_Skills/yu-seedance-director-skill-object|yu-seedance-director Skill Object]]
- [[20_Source_Registry/source-registry|Source Registry]]
- [[20_Source_Registry/seedance-reference-index|Seedance Reference Index]]
- [[20_Source_Registry/blender-case-index|Blender Case Index]]
- [[20_Source_Registry/blender-official-tooling-core|Blender Official Tooling Core]]
- [[20_Source_Registry/cinematography-core|Cinematography Core]]
- [[20_Source_Registry/editing-continuity-core|Editing Continuity Core]]
- [[20_Source_Registry/color-management-delivery-core|Color Management Delivery Core]]
- [[20_Source_Registry/sound-design-core|Sound Design Core]]
- [[20_Source_Registry/acting-schools-core|Acting Schools Core]]
- [[20_Source_Registry/performance-consent-safety-core|Performance Consent Safety Core]]
- [[20_Source_Registry/rights-provenance-authorization-core|Rights Provenance Authorization Core]]
- [[20_Source_Registry/stunt-action-safety-core|Stunt Action Safety Core]]
- [[20_Source_Registry/ai-video-research-core|AI Video Research Core]]
- [[30_Production_Frameworks/ai-video-os-protocol-map|AI Video OS Protocol Map]]
- [[30_Production_Frameworks/shot-contract-field-dictionary|Shot Contract Field Dictionary]]
- [[30_Production_Frameworks/blender-previs-tooling-map|Blender Previs Tooling Map]]
- [[30_Production_Frameworks/cinematography-to-prompt-map|Cinematography To Prompt Map]]
- [[30_Production_Frameworks/action-safety-to-prompt-map|Action Safety To Prompt Map]]
- [[30_Production_Frameworks/performance-consent-to-prompt-map|Performance Consent To Prompt Map]]
- [[30_Production_Frameworks/color-pipeline-delivery-map|Color Pipeline Delivery Map]]
- [[30_Production_Frameworks/editing-sound-continuity-map|Editing Sound Continuity Map]]
- [[30_Production_Frameworks/film-craft-qc-checklist|Film Craft QC Checklist]]
- [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]]
- [[30_Production_Frameworks/rights-clearance-reference-map|Rights Clearance Reference Map]]
- [[30_Production_Frameworks/retake-qc-taxonomy|Retake QC Taxonomy]]
- [[30_Production_Frameworks/skill-routing-playbook|Skill Routing Playbook]]
- [[40_Patch_Queue/skill-patch-queue|Skill Patch Queue]]
- [[60_Examples/skill-example-library|Skill Example Library]]
- [[60_Examples/skill-template-library|Skill Template Library]]
- [[70_Guides/skill-operator-guide.zh|中文操作指南]]
- [[70_Guides/skill-query-aliases.zh|中文触发词]]
- [[70_Guides/chinese-environment-strengthening.zh|中文环境强化]]
- [[70_Guides/independent-evidence-gate.zh|独立证据门禁]]
- [[70_Guides/independent-missing-output-action-pack.zh|缺失独立输出动作包]]
- [[70_Guides/human-decision-action-pack.zh|人工决策动作包]]
- [[70_Guides/skill-gate-closure-board.zh|剩余门禁闭环板]]
- [[70_Guides/skill-gate-execution-handoff.zh|门禁执行交接包]]
- [[70_Guides/skill-post-gate-patch-plan.zh|门禁后最小 patch 计划]]
- [[70_Guides/skill-goal-objective-audit.zh|目标审计]]
- [[70_Guides/skill-app-query-roundtrip.zh|中文 App Roundtrip]]
- [[70_Guides/skill-patch-preview.zh|只读 Patch Preview]]
- [[70_Guides/skill-release-bundle.zh|发布交接包]]
- [[70_Guides/skill-evaluation-scenarios.zh|评估场景]]
- [[70_Guides/source-currentness-gate.zh|资料时效性门禁]]
- [[70_Guides/source-to-skill-traceability.zh|资料到 Skill 证据链]]
- [[70_Guides/source-refresh-handoff.zh|资料刷新交接包]]
- [[70_Guides/source-refresh-execution-ledger.zh|资料刷新执行台账]]
- [[70_Guides/source-coverage-audit.zh|资料覆盖审计]]
- [[70_Guides/craft-term-registry.zh|电影/表演术语注册表]]
- [[70_Guides/performance-translation-gate.zh|表演翻译门禁]]
- [[70_Guides/source-claim-registry.zh|资料声明注册表]]
- [[70_Guides/source-claim-routing.zh|资料声明路由]]
- [[50_Operations/source-cache-policy|Source Cache Policy]]
- [[50_Operations/external-source-manifest|External Source Manifest]]
- [[50_Operations/external-source-inventory.json|External Source Inventory]]
- [[50_Operations/source-bibliography.json|Source Bibliography]]
- [[50_Operations/source-coverage-audit.json|Source Coverage Audit]]
- [[50_Operations/source-currentness-registry.json|Source Currentness Registry]]
- [[50_Operations/source-refresh-handoff.json|Source Refresh Handoff]]
- [[50_Operations/source-refresh-execution-ledger.json|Source Refresh Execution Ledger]]
- [[50_Operations/craft-term-registry.json|Craft Term Registry]]
- [[50_Operations/performance-translation-gate.json|Performance Translation Gate]]
- [[50_Operations/source-claim-registry.json|Source Claim Registry]]
- [[50_Operations/source-claim-routing-fixtures.json|Source Claim Routing Fixtures]]
- [[50_Operations/independent-evidence-gate.json|Independent Evidence Gate]]
- [[50_Operations/independent-missing-output-action-pack.json|Independent Missing Output Action Pack]]
- [[50_Operations/human-decision-action-pack.json|Human Decision Action Pack]]
- [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]]
- [[50_Operations/skill-gate-execution-handoff.json|Gate Execution Handoff]]
- [[50_Operations/skill-post-gate-patch-plan.json|Post-Gate Patch Plan]]
- [[50_Operations/source-to-skill-traceability.json|Source To Skill Traceability]]
- [[50_Operations/source-cache-rebuild|Source Cache Rebuild]]
- [[50_Operations/source-refresh-log|Source Refresh Log]]
- [[50_Operations/obsidian-frontmatter-schema|Obsidian Frontmatter Schema]]
- [[50_Operations/skill-frontmatter-schema.json|Skill Frontmatter Schema]]
- [[50_Operations/skill-object-note-template|Skill Object Note Template]]
- [[50_Operations/skill-object-registry.json|Skill Object Registry]]
- [[50_Operations/skill-object-routing-fixtures.json|Skill Object Routing Fixtures]]
- [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]
- [[50_Operations/skill-query-aliases.json|Skill Query Aliases]]
- [[50_Operations/skill-app-query-roundtrip-fixtures.json|Skill App Query Roundtrip Fixtures]]
- [[50_Operations/skill-evaluation-scenarios.json|Skill Evaluation Scenarios]]
- [[50_Operations/skill-example-registry.json|Skill Example Registry]]
- [[50_Operations/skill-template-registry.json|Skill Template Registry]]
- [[50_Operations/skill-knowledge-coverage-matrix|Skill Knowledge Coverage Matrix]]
- [[50_Operations/skill-goal-objective-audit.json|Skill Goal Objective Audit]]
- [[50_Operations/skill-readiness-audit.json|Skill Readiness Audit]]
- [[50_Operations/skill-optimization-registry.json|Skill Optimization Registry]]
- [[50_Operations/skill-patch-preview-registry.json|Skill Patch Preview Registry]]
- [[50_Operations/skill-release-bundle.json|Skill Release Bundle]]
- [[50_Operations/skill-knowledge-manifest.json|Skill Knowledge Manifest]]
- [[50_Operations/skill-search-index.json|Skill Search Index]]
- [[50_Operations/skill-search-fixtures.json|Skill Search Fixtures]]
- [[50_Operations/skill-link-report.json|Skill Link Report]]
- [[50_Operations/skill-sync-snapshot.json|Skill Sync Snapshot]]
- [[50_Operations/skill-app-import-manifest.json|Skill App Import Manifest]]
- [[50_Operations/skill-app-load-smoke-report.json|Skill App Load Smoke Report]]

## Imported External Repos

- `external-sources/seedance-2.0`
  - repo: https://github.com/Emily2040/seedance-2.0.git
  - commit: `e5d1a4972eba7d82ccf482970d6ef14083f77a17`
- `external-sources/awesome-blender-seedance-workflow-usecases`
  - repo: https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases.git
  - commit: `11afd4e945fef3a0b368d9c5b5d3756f8f7217c7`

## Operating Rule

Use this vault as a working memory and evidence layer:

```text
source registry -> skill analysis -> production framework -> patch queue -> project gate review -> skill patch
```

Do not copy external skill text into installed skills without a human-approved minimal patch scope and current validation evidence.

## Validation

Current structural check:

```bash
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected output:

```text
obsidian skill knowledge base ok: 124 files
```

Refresh/check the machine-readable manifest:

```bash
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_manifest.py --check
python3 scripts/generate_obsidian_skill_search_index.py --write
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/generate_obsidian_skill_link_report.py --write
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/generate_obsidian_skill_release_bundle.py --write
python3 scripts/generate_obsidian_skill_release_bundle.py --check
python3 scripts/validate_obsidian_skill_release_bundle.py
python3 scripts/generate_obsidian_skill_app_import_manifest.py --write
python3 scripts/validate_obsidian_skill_app_import_manifest.py
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
python3 scripts/validate_obsidian_skill_sync_snapshot.py
python3 scripts/generate_obsidian_skill_object_registry.py --write
python3 scripts/generate_obsidian_skill_object_registry.py --check
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/generate_obsidian_skill_invocation_packets.py --write
python3 scripts/validate_obsidian_skill_invocation_packets.py
python3 scripts/generate_obsidian_skill_example_registry.py --write
python3 scripts/generate_obsidian_skill_example_registry.py --check
python3 scripts/validate_obsidian_skill_examples.py
python3 scripts/generate_obsidian_skill_template_registry.py --write
python3 scripts/generate_obsidian_skill_template_registry.py --check
python3 scripts/validate_obsidian_skill_templates.py
python3 scripts/validate_obsidian_skill_operator_guide.py
python3 scripts/generate_obsidian_skill_query_aliases.py --write
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/generate_obsidian_skill_evaluation_scenarios.py --write
python3 scripts/generate_obsidian_skill_evaluation_scenarios.py --check
python3 scripts/validate_obsidian_skill_evaluation_scenarios.py
python3 scripts/validate_obsidian_skill_goal_coverage.py
python3 scripts/generate_obsidian_skill_goal_objective_audit.py --write
python3 scripts/generate_obsidian_skill_goal_objective_audit.py --check
python3 scripts/validate_obsidian_skill_goal_objective_audit.py
python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write
python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --check
python3 scripts/validate_obsidian_independent_missing_output_action_pack.py
python3 scripts/generate_obsidian_human_decision_action_pack.py --write
python3 scripts/generate_obsidian_human_decision_action_pack.py --check
python3 scripts/validate_obsidian_human_decision_action_pack.py
python3 scripts/generate_obsidian_skill_gate_closure_board.py --write
python3 scripts/generate_obsidian_skill_gate_closure_board.py --check
python3 scripts/validate_obsidian_skill_gate_closure_board.py
python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --write
python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check
python3 scripts/validate_obsidian_skill_gate_execution_handoff.py
python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --write
python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check
python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py
python3 scripts/validate_obsidian_skill_source_refresh.py
python3 scripts/generate_obsidian_source_bibliography.py --write
python3 scripts/validate_obsidian_source_bibliography.py
python3 scripts/generate_obsidian_source_coverage_audit.py --write
python3 scripts/generate_obsidian_source_coverage_audit.py --check
python3 scripts/validate_obsidian_source_coverage_audit.py
python3 scripts/generate_obsidian_source_currentness_registry.py --write
python3 scripts/generate_obsidian_source_currentness_registry.py --check
python3 scripts/validate_obsidian_source_currentness_registry.py
python3 scripts/generate_obsidian_source_refresh_handoff.py --write
python3 scripts/generate_obsidian_source_refresh_handoff.py --check
python3 scripts/validate_obsidian_source_refresh_handoff.py
python3 scripts/generate_obsidian_source_refresh_execution_ledger.py --write
python3 scripts/generate_obsidian_source_refresh_execution_ledger.py --check
python3 scripts/validate_obsidian_source_refresh_execution_ledger.py
python3 scripts/generate_obsidian_craft_term_registry.py --write
python3 scripts/generate_obsidian_craft_term_registry.py --check
python3 scripts/validate_obsidian_craft_term_registry.py
python3 scripts/generate_obsidian_performance_translation_gate.py --write
python3 scripts/generate_obsidian_performance_translation_gate.py --check
python3 scripts/validate_obsidian_performance_translation_gate.py
python3 scripts/generate_obsidian_source_claim_registry.py --write
python3 scripts/generate_obsidian_source_claim_registry.py --check
python3 scripts/validate_obsidian_source_claim_registry.py
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --write
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --check
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/generate_obsidian_source_to_skill_traceability.py --write
python3 scripts/generate_obsidian_source_to_skill_traceability.py --check
python3 scripts/validate_obsidian_source_to_skill_traceability.py
python3 scripts/generate_obsidian_skill_optimization_registry.py --write
python3 scripts/validate_obsidian_skill_optimization_registry.py
python3 scripts/generate_obsidian_skill_patch_preview.py --write
python3 scripts/generate_obsidian_skill_patch_preview.py --check
python3 scripts/validate_obsidian_skill_patch_preview.py
python3 scripts/generate_obsidian_independent_evidence_gate.py --write
python3 scripts/generate_obsidian_independent_evidence_gate.py --check
python3 scripts/validate_obsidian_independent_evidence_gate.py
python3 scripts/generate_obsidian_skill_readiness_audit.py --write
python3 scripts/validate_obsidian_skill_readiness_audit.py
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --check
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
python3 scripts/generate_obsidian_external_source_inventory.py --write
python3 scripts/validate_obsidian_external_source_inventory.py
python3 scripts/validate_obsidian_skill_app_sync_schema.py
python3 scripts/generate_obsidian_skill_frontmatter_schema.py --write
python3 scripts/generate_obsidian_skill_frontmatter_schema.py --check
python3 scripts/validate_obsidian_skill_frontmatter_schema.py
python3 scripts/validate_obsidian_skill_object_registry.py
python3 scripts/validate_obsidian_skill_object_routing_fixtures.py
```
