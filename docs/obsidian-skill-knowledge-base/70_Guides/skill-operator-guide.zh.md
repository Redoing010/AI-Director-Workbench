# 中文操作指南

tags: #guide #zh #operator #skill-kb

status: operator_guide_v1

## 目的

这份指南给人和 app 侧操作者使用：当用户带着剧本、分镜、AI 视频片段、Seedance 续写、去油光返修、表演提示或 Blender 预演参考进入系统时，先判断应该读取哪个 Obsidian Skill Object、用哪个模板、看哪个好例/反例，再决定是否进入后续执行。

这不是已安装 skill 补丁，不修改已安装 skill，不写入 canon，不提交 Seedance 任务。

当前边界：

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 缺少独立输出：`REG-010`, `REG-011`, `REG-012`
- 待人审决策：`REG-001`, `REG-009`

## 快速入口

- 总索引：[[00_Index|00 Index]]
- 四个 Skill Object：
  - [[10_Skills/dc-master-skill-object|dc-master Skill Object]]
  - [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]]
  - [[10_Skills/cinematic-deoil-skill-object|cinematic-deoil Skill Object]]
  - [[10_Skills/yu-seedance-director-skill-object|yu-seedance-director Skill Object]]
- 调用包：[[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]
- 中文触发词：[[70_Guides/skill-query-aliases.zh|中文触发词]]
- 机器别名表：[[50_Operations/skill-query-aliases.json|Skill Query Aliases]]
- 好例/反例：[[60_Examples/skill-example-library|Skill Example Library]]
- 输出模板：[[60_Examples/skill-template-library|Skill Template Library]]
- app 导入顺序：[[50_Operations/skill-app-import-manifest.json|Skill App Import Manifest]]
- 资料覆盖审计：[[70_Guides/source-coverage-audit.zh|资料覆盖审计]]
- source 刷新记录：[[50_Operations/source-refresh-log|Source Refresh Log]]
- 独立证据门禁：[[70_Guides/independent-evidence-gate.zh|独立证据门禁]]
- 缺失独立输出动作包：[[70_Guides/independent-missing-output-action-pack.zh|缺失独立输出动作包]]
- 人工决策动作包：[[70_Guides/human-decision-action-pack.zh|人工决策动作包]]
- 剩余门禁闭环板：[[70_Guides/skill-gate-closure-board.zh|剩余门禁闭环板]]
- 门禁执行交接包：[[70_Guides/skill-gate-execution-handoff.zh|门禁执行交接包]]
- 门禁后最小 patch 计划：[[70_Guides/skill-post-gate-patch-plan.zh|门禁后最小 patch 计划]]

## 选择哪个 Skill

| 用户输入状态 | 先读哪个 Skill Object | 使用条件 | 不要做什么 |
| --- | --- | --- | --- |
| 剧本片段、故事大纲、长分镜、导演阐述 | [[10_Skills/dc-master-skill-object|dc-master Skill Object]] | 需要导演工作坊、场面节奏、分镜表、连续性整理 | 不要直接生成 Seedance prompt |
| 原始想法、分镜问题、shot 是否成立、镜头语言、下一步交接 | [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]] | 需要 Project Diagnosis Card、visible change、shot contract | 不要跳过诊断直接写模型提示词 |
| 生成画面油光、蜡感、浮光、假轮廓光、皮肤质感问题 | [[10_Skills/cinematic-deoil-skill-object|cinematic-deoil Skill Object]] | 需要 lighting_source_map、photographic realism QC、one-variable retake | 不要把雨水、汗、泪、屏幕光等合理高光一刀切删除 |
| 已有稳定 shot contract，要编 Seedance 当前片段、续写、参考图角色映射、返修包 | [[10_Skills/yu-seedance-director-skill-object|yu-seedance-director Skill Object]] | 当前 clip 范围稳定，reference_role_map 清楚 | 不要把未来剧情塞进当前 clip，不要把 GitHub 示例当官方 provider 事实 |

## 调用流程

1. 先判断任务层级：故事/分镜工作坊、导演诊断、执行包装、生成结果 QC、provider/runtime 事实。
2. 如果用户输入是中文短语，先用 [[70_Guides/skill-query-aliases.zh|中文触发词]] 展开成 canonical query。
3. 用 [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]] 找到最接近的 task signal。
4. 读取对应 Skill Object 的 `applicable_input`、`input_requirements`、`analysis_method`、`output_format`、`quality_criteria`。
5. 从 [[60_Examples/skill-template-library|Skill Template Library]] 取对应 `prompt_template`。
6. 从 [[60_Examples/skill-example-library|Skill Example Library]] 对照好例和反例。
7. 输出只进入知识库/分析/包装层；当 `runtime_router_enabled = false` 时，不把这个过程当成自动执行路由。
8. 如果涉及模型 ID、API 状态、价格、地区、上传限制、政策、参考图限制，停止推断，转入 source-gated 检查。

## 模板和例子

| Skill | 输出模板 | 好例 | 反例 |
| --- | --- | --- | --- |
| `dc-master` | [[60_Examples/skill-template-library#TPL-DC-STORYBOARD-WORKSHOP|TPL-DC-STORYBOARD-WORKSHOP]] | [[60_Examples/skill-example-library#EX-DC-001|EX-DC-001]] | [[60_Examples/skill-example-library#EX-DC-BAD-001|EX-DC-BAD-001]] |
| `cinematic-director` | [[60_Examples/skill-template-library#TPL-CIN-SHOT-CONTRACT|TPL-CIN-SHOT-CONTRACT]] | [[60_Examples/skill-example-library#EX-CIN-001|EX-CIN-001]] | [[60_Examples/skill-example-library#EX-CIN-BAD-001|EX-CIN-BAD-001]] |
| `cinematic-deoil` | [[60_Examples/skill-template-library#TPL-DEOIL-RETAKE-QC|TPL-DEOIL-RETAKE-QC]] | [[60_Examples/skill-example-library#EX-DEOIL-001|EX-DEOIL-001]] | [[60_Examples/skill-example-library#EX-DEOIL-BAD-001|EX-DEOIL-BAD-001]] |
| `yu-seedance-director` | [[60_Examples/skill-template-library#TPL-SEE-CURRENT-CLIP|TPL-SEE-CURRENT-CLIP]] | [[60_Examples/skill-example-library#EX-SEE-001|EX-SEE-001]] | [[60_Examples/skill-example-library#EX-SEE-BAD-001|EX-SEE-BAD-001]] |

模板用于稳定输出骨架，例子用于判断调用质量。不要把例子内容复制成已安装 skill 行为。

## Source-Gated 事实边界

以下内容必须走 source-gated 检查，不能从本地笔记、GitHub 示例或旧记忆里推断：

- Seedance / Runway / 其他 provider 的模型 ID、API payload、上传限制、价格、区域可用性、政策；
- 参考图、人物肖像、数字替身、版权画面、商标、音乐、声音、角色形象的授权状态；
- 外部仓库示例是否仍代表当前官方能力。

操作规则：

- 先查 [[50_Operations/source-refresh-log|Source Refresh Log]] 和 [[50_Operations/source-bibliography.json|Source Bibliography]]。
- 如果是当前执行事实，交给 `seedance-2-operator` 或未来 provider adapter 做实时来源核验。
- [[20_Source_Registry/seedance-reference-index|Seedance Reference Index]] 与 [[20_Source_Registry/blender-case-index|Blender Case Index]] 只能作为知识库证据，不是 live provider truth。

## 当前门禁

本知识库当前只能支持检索、分析、模板化输出和 patch queue，不能代表已安装 skill 已被优化。

禁止事项：

- 不修改已安装 skill：`/Users/yu/.codex/skills/*`
- 不写入 `skill-upgrades/*/SKILL.md`
- 不写入 canon 或 observed end state
- 不写入独立回归输出
- 不执行 live Seedance API
- 不把 `runtime_router_enabled = false` 的对象当自动路由

仍需解锁：

- `REG-010`
- `REG-011`
- `REG-012`
- `REG-001`
- `REG-009`

## 验证命令

每次修改 Obsidian Skill KB 后，至少运行：

```bash
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

如果只改了本指南，也应确认：

```bash
python3 scripts/validate_obsidian_skill_operator_guide.py
python3 scripts/generate_obsidian_independent_evidence_gate.py --check
python3 scripts/validate_obsidian_independent_evidence_gate.py
python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --check
python3 scripts/validate_obsidian_independent_missing_output_action_pack.py
python3 scripts/generate_obsidian_human_decision_action_pack.py --check
python3 scripts/validate_obsidian_human_decision_action_pack.py
python3 scripts/generate_obsidian_skill_gate_closure_board.py --check
python3 scripts/validate_obsidian_skill_gate_closure_board.py
python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check
python3 scripts/validate_obsidian_skill_gate_execution_handoff.py
python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check
python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py
python3 scripts/generate_obsidian_skill_manifest.py --check
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/generate_obsidian_skill_link_report.py --check
python3 scripts/generate_obsidian_skill_sync_snapshot.py --check
```

通过验证只证明 Obsidian KB 层一致，不证明 installed skill patch 已完成。
