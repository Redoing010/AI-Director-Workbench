# Skill 发布交接包

tags: #release-bundle #obsidian #skills #zh #read-only

status: skill_release_bundle_v1

## 用途

这份中文说明对应 [[50_Operations/skill-release-bundle.json|Skill Release Bundle]]，用于把 Obsidian Skill 知识库交给 app 或人工导入。

它只描述只读导入顺序、证据路径、验证命令和门禁状态；不能把 patch preview 当作 installed skill 已修改。

## 当前门禁

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- `installed_skill_patch_authorized = false`
- 缺少独立输出：`REG-010`, `REG-011`, `REG-012`
- 等待人工决定：`REG-001`, `REG-009`

## 导入顺序

| 顺序 | 分段 | 用途 |
| --- | --- | --- |
| 1 | `bootstrap` | Start every human or app import from the release contract, Chinese guide, and top-level maps. |
| 2 | `schemas_and_skill_objects` | Load schemas and four gated Skill objects before routing, examples, or invocation packets. |
| 3 | `retrieval_and_roundtrip` | Load deterministic search, routing, aliases, invocation packets, and Chinese app roundtrip fixtures. |
| 4 | `examples_and_templates` | Load reviewed good/bad examples and output templates as reusable authoring support. |
| 5 | `source_evidence` | Load pinned repository imports and dated film, acting, craft, rights, and AI-video source support. |
| 6 | `governance_and_patch_gate` | Load objective status, readiness, optimization queue, and read-only patch preview without authorizing installed skill edits. |
| 7 | `app_import_and_sync` | Load app import order, app-load smoke, manifest, link integrity, and sync snapshot as the app handoff layer. |
| 8 | `validation_commands` | Preserve the exact commands that prove the release bundle and whole Obsidian layer are current. |

## 必跑验证

- `python3 scripts/generate_obsidian_skill_release_bundle.py --write`
- `python3 scripts/generate_obsidian_skill_release_bundle.py --check`
- `python3 scripts/validate_obsidian_skill_release_bundle.py`
- `python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --check`
- `python3 scripts/validate_obsidian_independent_missing_output_action_pack.py`
- `python3 scripts/generate_obsidian_human_decision_action_pack.py --check`
- `python3 scripts/validate_obsidian_human_decision_action_pack.py`
- `python3 scripts/generate_obsidian_skill_gate_closure_board.py --check`
- `python3 scripts/validate_obsidian_skill_gate_closure_board.py`
- `python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check`
- `python3 scripts/validate_obsidian_skill_gate_execution_handoff.py`
- `python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check`
- `python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py`
- `python3 scripts/generate_obsidian_skill_app_import_manifest.py --check`
- `python3 scripts/validate_obsidian_skill_app_import_manifest.py`
- `python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --check`
- `python3 scripts/validate_obsidian_skill_app_load_smoke_report.py`
- `python3 scripts/generate_obsidian_skill_manifest.py --check`
- `python3 scripts/generate_obsidian_skill_search_index.py --check`
- `python3 scripts/generate_obsidian_skill_link_report.py --check`
- `python3 scripts/validate_obsidian_skill_sync_snapshot.py`
- `python3 scripts/validate_obsidian_skill_knowledge_base.py`

## 使用规则

- 先读 [[50_Operations/skill-release-bundle.json|Skill Release Bundle]]，再按分段读取 artifact paths。
- app 可以读取 [[50_Operations/skill-app-import-manifest.json|Skill App Import Manifest]] 和 [[50_Operations/skill-app-load-smoke-report.json|Skill App Load Smoke Report]]，但仍保持只读。
- 剩余门禁的单一入口是 [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]] 和 [[70_Guides/skill-gate-closure-board.zh|剩余门禁闭环板]]。
- 门禁执行交接包入口是 [[50_Operations/skill-gate-execution-handoff.json|Gate Execution Handoff]] 和 [[70_Guides/skill-gate-execution-handoff.zh|门禁执行交接包]]；当前只能指导外部 capture / preview / recheck 顺序，不能写 ledger、results、canon、router 或 installed skills。
- 门禁后最小 patch 计划入口是 [[50_Operations/skill-post-gate-patch-plan.json|Post-Gate Patch Plan]] 和 [[70_Guides/skill-post-gate-patch-plan.zh|门禁后最小 patch 计划]]；当前只能作为顺序参考，不能写 installed skills。
- 所有来源事实继续回到 [[50_Operations/source-refresh-log|Source Refresh Log]] 和 [[50_Operations/source-bibliography.json|Source Bibliography]] 做日期检查。
- 只有当 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009` 补齐并且 `skill_patch_allowed = True`，才允许把 patch preview 变成 installed skill diff。
