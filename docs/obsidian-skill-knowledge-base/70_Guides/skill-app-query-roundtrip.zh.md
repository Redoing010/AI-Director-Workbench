# Skill App 中文 Roundtrip

tags: #app-sync #roundtrip #skills #zh

status: app_query_roundtrip_v1

## 用途

这份说明对应 [[50_Operations/skill-app-query-roundtrip-fixtures.json|Skill App Query Roundtrip Fixtures]]，验证中文任务到 app 调用链路：中文触发词 -> canonical query -> Skill object -> invocation packet -> template/example -> evidence path。

它不是 runtime router。当前仍保持 `skill_patch_allowed = False` 与 `runtime_router_enabled = false`。

## Roundtrip Fixtures

| fixture | 中文任务 | invocation packet | template | example | source refresh |
| --- | --- | --- | --- | --- | --- |
| `RT-ZH-DC-WORKSHOP` | 分镜工作坊 | `deep-storyboard-workshop` | `TPL-DC-STORYBOARD-WORKSHOP` | `EX-DC-001` | `False` |
| `RT-ZH-CIN-DIAGNOSIS` | 项目诊断卡 | `shot-contract-router` | `TPL-CIN-SHOT-CONTRACT` | `EX-CIN-001` | `False` |
| `RT-ZH-DEOIL-QC` | 去油光 | `photographic-realism-qc` | `TPL-DEOIL-RETAKE-QC` | `EX-DEOIL-001` | `False` |
| `RT-ZH-DEOIL-MOTIVATED-WETNESS` | 去油光是否可以保留雨水反光？ | `photographic-realism-qc` | `TPL-DEOIL-RETAKE-QC` | `EX-DEOIL-001` | `False` |
| `RT-ZH-SEE-CURRENT-CLIP` | 当前片段 | `seedance-current-clip` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-001` | `False` |
| `RT-ZH-BLENDER-PREVIS` | Blender预演 | `blender-motion-previs` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-001` | `False` |
| `RT-ZH-BLENDER-IDENTITY-BOUNDARY` | Blender 预演能不能控制角色身份？ | `blender-motion-previs` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-001` | `False` |
| `RT-ZH-BLENDER-OFFICIAL-TOOLING` | Blender 官方相机和关键帧资料能不能证明 Seedance 会按参考视频照做？ | `blender-motion-previs` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-ACTING-MICROBEAT` | 表演微节拍 | `acting-performance-microbeat` | `TPL-CIN-SHOT-CONTRACT` | `EX-CIN-001` | `False` |
| `RT-ZH-ACTING-SCHOOL-SAFE-TRANSLATION` | 表演学派能不能直接写进提示词？ | `acting-performance-microbeat` | `TPL-CIN-SHOT-CONTRACT` | `EX-CIN-001` | `False` |
| `RT-ZH-FILM-TERM-PROMPT-SAFE` | 电影术语能不能直接当风格规则？ | `shot-contract-router` | `TPL-CIN-SHOT-CONTRACT` | `EX-CIN-001` | `False` |
| `RT-ZH-PERFORMANCE-TRANSLATION-GATE` | 表演资料能不能直接写情绪？ | `acting-performance-microbeat` | `TPL-CIN-SHOT-CONTRACT` | `EX-CIN-001` | `False` |
| `RT-ZH-SOURCE-COVERAGE-AUDIT` | 电影学、专业表演、Seedance 和 Blender 资料覆盖够不够？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-SOURCE-BIBLIOGRAPHY-MAP` | 所有 source bibliography 和 traceability 怎么看？ | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-SOURCE-REFRESH-HANDOFF` | Seedance、Blender、版权和电影学资料刷新顺序怎么走？ | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-SOURCE-REFRESH-EXECUTION-LEDGER` | 哪些资料已经刷新过，能不能宣布全部完成？ | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-PROVIDER-SOURCE-GATE` | 模型ID | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-REFERENCE-ROLE-BOUNDARY` | 参考图边界：角色身份和道具分别能控制什么，不能继承什么？ | `seedance-current-clip` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-001` | `False` |
| `RT-ZH-SOURCE-CURRENTNESS` | Seedance 供应商参数现在还能不能直接用，要不要刷新官方来源？ | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-SEED2-SEEDANCE-NAMESPACE` | Seed2.0 和 Seedance 2.0 是不是同一个？ | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS` | GitHub 仓库本地缓存能不能当当前资料或官方平台事实？ | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-PENDING-LIVE-REFRESH` | 官方链接已经登记但没有抓到正文，还能不能当作当前资料引用？ | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-RIGHTS-PROVENANCE` | 这个参考图有没有版权、肖像或 logo 风险？ | `shot-contract-router` | `TPL-CIN-SHOT-CONTRACT` | `EX-CIN-001` | `True` |
| `RT-ZH-SOURCE-CLAIM-SUPPORT` | 这个资料能不能支撑当前提示词里的平台事实？ | `provider-source-fact-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `True` |
| `RT-ZH-RETAKE-ONE-VARIABLE` | 这个 retake 只修一个失败变量，保持正史和 observed end state。 | `photographic-realism-qc` | `TPL-DEOIL-RETAKE-QC` | `EX-DEOIL-001` | `False` |
| `RT-ZH-GOAL-OBJECTIVE-AUDIT` | 为什么不能宣布总目标完成？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-GATE-EXECUTION-HANDOFF` | 怎么按 Gate Execution Handoff 补齐剩余门禁？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-POST-GATE-PATCH-PLAN` | dc-master cinematic-director cinematic-deoil yu-seedance-director 门禁后怎么 patch？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-INSTALLED-SKILL-PATCH-READINESS` | 现在能不能 patch 安装态 skill，还差哪些外部输入？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS` | 现在是否能支撑中文环境，还不能做什么？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-SKILL-INVOKE-USAGE` | $dc-master $cinematic-director $cinematic-deoil $yu-seedance-director 分别什么时候用？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-OBSIDIAN-IMPORT-SYNC` | Obsidian vault 导入和 sync snapshot 怎么验证？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-INDEPENDENT-MISSING-OUTPUT-ACTION` | REG-010/011/012 缺失独立输出怎么补？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS` | REG-010/011/012 capture 和 import 是否都准备好了？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |
| `RT-ZH-HUMAN-DECISION-ACTION` | REG-001/009 人工决策怎么处理？ | `goal-objective-audit-gate` | `TPL-SEE-CURRENT-CLIP` | `EX-SEE-BAD-001` | `False` |

## 使用规则

- app 先加载 [[50_Operations/skill-query-aliases.json|Skill Query Aliases]]，把中文任务映射为 canonical query。
- 再用 [[50_Operations/skill-object-registry.json|Skill Object Registry]] 和 [[50_Operations/skill-search-index.json|Skill Search Index]] 做匹配。
- 然后读取 [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]、[[50_Operations/skill-template-registry.json|Skill Template Registry]]、[[50_Operations/skill-example-registry.json|Skill Example Registry]]。
- provider/API/model/price/region/upload-limit 类问题必须回到 [[50_Operations/source-refresh-log|Source Refresh Log]] 做日期检查。
- 即使 roundtrip 命中，也只能作为检索和人机协作提示，不允许自动 patch installed skills。

## Gate

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- missing independent outputs: `REG-010`, `REG-011`, `REG-012`
- pending human decisions: `REG-001`, `REG-009`
