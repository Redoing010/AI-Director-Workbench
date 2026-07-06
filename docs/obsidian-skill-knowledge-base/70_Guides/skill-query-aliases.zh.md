# 中文触发词

tags: #guide #zh #query-alias #app-sync

status: query_alias_guide_v1

## Purpose

把中文创作语句映射到稳定的 canonical query，再交给 [[50_Operations/skill-query-aliases.json|Skill Query Aliases]]、[[50_Operations/skill-object-registry.json|Skill Object Registry]]、[[50_Operations/skill-search-index.json|Skill Search Index]] 和 [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]。

这些别名只帮助检索和匹配，不启用运行时路由：

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- provider/API/runtime 事实仍然必须 source-gated

## Alias Table

| id | 中文触发词 | canonical query | invocation packet | 目标证据 |
| --- | --- | --- | --- | --- |
| ZH-DC-WORKSHOP | 分镜工作坊、导演阐述、长分镜、故事节奏、分镜表 | deep director workshop long form storyboard rhythm script treatment continuity | `deep-storyboard-workshop` | [[10_Skills/dc-master-skill-object|dc-master-skill-object]]、[[30_Production_Frameworks/continuity-tracking-map|continuity-tracking-map]] |
| ZH-CIN-DIAGNOSIS | 项目诊断卡、镜头是否成立、可见变化、镜头合同、下一步交接 | project diagnosis card visible change shot contract route next handoff film language | `shot-contract-router` | [[10_Skills/cinematic-director-skill-object|cinematic-director-skill-object]]、[[30_Production_Frameworks/shot-contract-field-dictionary|shot-contract-field-dictionary]] |
| ZH-DEOIL-QC | 去油光、蜡感皮肤、浮光、假轮廓光、皮肤质感返修 | oily skin waxy ai skin unmotivated gloss floating rim light one variable retake | `photographic-realism-qc` | [[10_Skills/cinematic-deoil-skill-object|cinematic-deoil-skill-object]]、[[30_Production_Frameworks/retake-qc-taxonomy|retake-qc-taxonomy]] |
| ZH-DEOIL-MOTIVATED-WETNESS | 去油光是否可以保留雨水反光、保留雨水反光、保留汗水眼泪、动机化湿润反光、雨水反光不是油光、去油光是否可以保留雨水反光？ | cinematic-deoil motivated wetness story_wetness rain reflection sweat tears lighting_source_map source claim registry retake one variable preserve justified gloss no beauty shine | `photographic-realism-qc` | [[70_Guides/source-claim-routing.zh|source-claim-routing.zh]]、[[70_Guides/source-claim-registry.zh|source-claim-registry.zh]]、[[30_Production_Frameworks/retake-qc-taxonomy|retake-qc-taxonomy]]、[[10_Skills/cinematic-deoil-skill-object|cinematic-deoil-skill-object]] |
| ZH-SEE-CURRENT-CLIP | 当前片段、续写、参考图角色映射、Seedance提示词包、观测结尾状态 | seedance current clip reference role map continuation observed end state retake prompt package | `seedance-current-clip` | [[10_Skills/yu-seedance-director-skill-object|yu-seedance-director-skill-object]]、[[20_Source_Registry/seedance-reference-index|seedance-reference-index]]、[[30_Production_Frameworks/reference-role-boundary-matrix|reference-role-boundary-matrix]] |
| ZH-BLENDER-PREVIS | Blender预演、运动预演、走位参考、摄影机路径、空间布局参考 | blender previs camera path timing blocking spatial layout reference video must not control identity style light | `blender-motion-previs` | [[30_Production_Frameworks/motion-previs-gate|motion-previs-gate]]、[[20_Source_Registry/blender-case-index|blender-case-index]] |
| ZH-BLENDER-IDENTITY-BOUNDARY | Blender预演能不能控制角色身份、Blender预演不能控制身份、灰盒预演只控制运动、预演参考不能改脸、Blender 预演能不能控制角色身份？ | Blender previs identity boundary motion only camera path timing blocking spatial layout must_not_control identity final style final light source claim routing reference role boundary | `blender-motion-previs` | [[30_Production_Frameworks/motion-previs-gate|motion-previs-gate]]、[[30_Production_Frameworks/reference-role-boundary-matrix|reference-role-boundary-matrix]]、[[70_Guides/source-claim-routing.zh|source-claim-routing.zh]]、[[20_Source_Registry/blender-seedance-import|blender-seedance-import]] |
| ZH-BLENDER-OFFICIAL-TOOLING | Blender官方相机和关键帧、Blender官方工具边界、相机关键帧资料、官方文档能不能证明Seedance照做、Blender 官方相机和关键帧资料能不能证明 Seedance 会按参考视频照做？ | Blender official tooling camera keyframes API previs tool boundary not provider capability Seedance generated adherence source claim routing Do Not Infer source refresh log | `blender-motion-previs` | [[20_Source_Registry/blender-official-tooling-core|blender-official-tooling-core]]、[[30_Production_Frameworks/blender-previs-tooling-map|blender-previs-tooling-map]]、[[30_Production_Frameworks/motion-previs-gate|motion-previs-gate]]、[[70_Guides/source-claim-routing.zh|source-claim-routing.zh]]、[[50_Operations/source-refresh-log|source-refresh-log]] |
| ZH-ACTING-MICROBEAT | 表演微节拍、可表演动作、人物目标障碍、表演动机、身体通道 | acting performance microbeat objective obstacle playable action body channel | `acting-performance-microbeat` | [[30_Production_Frameworks/acting-performance-to-prompt-map|acting-performance-to-prompt-map]]、[[20_Source_Registry/performance-acting-core|performance-acting-core]] |
| ZH-ACTING-SCHOOL-SAFE-TRANSLATION | 表演学派能不能直接写进提示词、Method和Meisner怎么转提示词、斯坦尼和契诃夫表演法怎么安全使用、不要要求演员私人创伤、表演学派能不能直接写进提示词？ | cinematic-director acting performance schools Method Meisner Practical Aesthetics Michael Chekhov prompt safe translation no private trauma visible action objective obstacle body_channel performance translation gate source claim routing professional acting source | `acting-performance-microbeat` | [[70_Guides/performance-translation-gate.zh|performance-translation-gate.zh]]、[[20_Source_Registry/performance-acting-core|performance-acting-core]]、[[30_Production_Frameworks/acting-performance-to-prompt-map|acting-performance-to-prompt-map]]、[[70_Guides/source-claim-routing.zh|source-claim-routing.zh]] |
| ZH-FILM-TERM-PROMPT-SAFE | 电影术语能不能直接当风格规则、电影术语转提示词、不要只写电影感、把电影学术语落到镜头合同、电影术语能不能直接当风格规则？ | cinematic-director film language film terms not style rules craft term registry source claim routing film studies core cinematography camera_contract shot contract field dictionary dramatic justification | `shot-contract-router` | [[70_Guides/craft-term-registry.zh|craft-term-registry.zh]]、[[20_Source_Registry/film-studies-core|film-studies-core]]、[[30_Production_Frameworks/cinematography-to-prompt-map|cinematography-to-prompt-map]]、[[70_Guides/source-claim-routing.zh|source-claim-routing.zh]] |
| ZH-PERFORMANCE-TRANSLATION-GATE | 表演翻译门禁、表演资料能不能直接写情绪、不要只写情绪、把抽象情绪转成可见动作、目标障碍身体通道、表演资料能不能直接写情绪？ | performance translation gate prompt safe visible action objective obstacle playable action body_channel no private trauma emotion only professional acting source | `acting-performance-microbeat` | [[70_Guides/performance-translation-gate.zh|performance-translation-gate.zh]]、[[50_Operations/performance-translation-gate.json|performance-translation-gate.json]]、[[30_Production_Frameworks/acting-performance-to-prompt-map|acting-performance-to-prompt-map]]、[[20_Source_Registry/performance-acting-core|performance-acting-core]] |
| ZH-PROVIDER-SOURCE-GATE | 模型ID、API状态、上传限制、价格地区、平台事实核验 | seedance provider api model id upload limit pricing region source fact gate | `provider-source-fact-gate` | [[50_Operations/source-refresh-execution-ledger.json|source-refresh-execution-ledger.json]]、[[50_Operations/source-refresh-handoff.json|source-refresh-handoff.json]]、[[20_Source_Registry/ai-video-research-core|ai-video-research-core]]、[[50_Operations/source-refresh-log|source-refresh-log]] |
| ZH-REFERENCE-ROLE-BOUNDARY | 参考图边界、角色身份、道具控制什么、不能继承什么、reference role、参考图边界：角色身份和道具分别能控制什么，不能继承什么？ | reference role boundary identity prop must_not_control controls source claim rights | `seedance-current-clip` | [[30_Production_Frameworks/reference-role-boundary-matrix|reference-role-boundary-matrix]]、[[30_Production_Frameworks/rights-clearance-reference-map|rights-clearance-reference-map]] |
| ZH-SOURCE-CURRENTNESS | 资料时效、官方来源、供应商参数、不要推断、source gate、Seedance 供应商参数现在还能不能直接用，要不要刷新官方来源？ | source currentness official provider facts Do Not Infer source refresh log source-dated | `provider-source-fact-gate` | [[50_Operations/source-refresh-execution-ledger.json|source-refresh-execution-ledger.json]]、[[70_Guides/source-currentness-gate.zh|source-currentness-gate.zh]]、[[50_Operations/source-refresh-log|source-refresh-log]]、[[50_Operations/source-refresh-handoff.json|source-refresh-handoff.json]] |
| ZH-SEED2-SEEDANCE-NAMESPACE | Seed2.0和Seedance 2.0是不是同一个、Seed2.0能不能当Seedance资料用、Seed2.0命名混淆、不要把Seed2.0当视频模型事实、Seed2.0 和 Seedance 2.0 是不是同一个？ | Seed2.0 Seedance 2.0 namespace collision not same model source currentness Do Not Infer ai video research core source refresh log model naming hygiene seedance provider facts | `provider-source-fact-gate` | [[20_Source_Registry/ai-video-research-core|ai-video-research-core]]、[[50_Operations/source-refresh-log|source-refresh-log]]、[[50_Operations/source-to-skill-traceability.json|source-to-skill-traceability.json]]、[[70_Guides/source-currentness-gate.zh|source-currentness-gate.zh]] |
| ZH-GITHUB-REPO-CACHE-CURRENTNESS | GitHub仓库本地缓存能不能当当前资料、外部仓库能不能当官方平台事实、Emily2040仓库现在还能直接用吗、Blender Seedance案例能不能证明平台能力、GitHub 仓库本地缓存能不能当当前资料或官方平台事实？ | GitHub repo workflow cache currentness external source inventory seedance-reference-index blender-case-index source-claim-routing source-to-skill-traceability Do Not Infer official platform contract provider facts | `provider-source-fact-gate` | [[50_Operations/source-to-skill-traceability.json|source-to-skill-traceability.json]]、[[70_Guides/source-to-skill-traceability.zh|source-to-skill-traceability.zh]]、[[70_Guides/source-claim-routing.zh|source-claim-routing.zh]]、[[20_Source_Registry/seedance-reference-index|seedance-reference-index]]、[[20_Source_Registry/blender-case-index|blender-case-index]]、[[50_Operations/source-refresh-log|source-refresh-log]] |
| ZH-PENDING-LIVE-REFRESH | pending_live_refresh、没有抓到正文、当前正文核验、当前资料引用、官方链接已经登记但没有抓到正文，还能不能当作当前资料引用？ | pending_live_refresh current web tool did not return page content current content verification source-dated vocabulary source refresh log Do Not Infer | `provider-source-fact-gate` | [[70_Guides/source-currentness-gate.zh|source-currentness-gate.zh]]、[[50_Operations/source-refresh-log|source-refresh-log]]、[[50_Operations/source-refresh-execution-ledger.json|source-refresh-execution-ledger.json]]、[[70_Guides/source-claim-routing.zh|source-claim-routing.zh]] |
| ZH-RIGHTS-PROVENANCE | 版权边界、肖像授权、参考图来源、logo风险、声音授权、这个参考图有没有版权、肖像或 logo 风险？ | cinematic-director project diagnosis card shot contract visible change next handoff film language rights provenance authorization likeness logo voice Do Not Infer source refresh log | `shot-contract-router` | [[50_Operations/source-refresh-execution-ledger.json|source-refresh-execution-ledger.json]]、[[20_Source_Registry/rights-provenance-authorization-core|rights-provenance-authorization-core]]、[[30_Production_Frameworks/rights-clearance-reference-map|rights-clearance-reference-map]]、[[50_Operations/source-refresh-log|source-refresh-log]] |
| ZH-SOURCE-CLAIM-SUPPORT | 这个资料能不能支撑、要不要刷新来源、资料声明、支撑证据、source claim、这个资料能不能支撑当前提示词里的平台事实？ | yu-seedance-director seedance current clip source claim registry support evidence source gate route craft term source refresh log provider runtime facts Do Not Infer fixtures | `provider-source-fact-gate` | [[50_Operations/source-refresh-execution-ledger.json|source-refresh-execution-ledger.json]]、[[70_Guides/source-claim-registry.zh|source-claim-registry.zh]]、[[70_Guides/source-claim-routing.zh|source-claim-routing.zh]]、[[50_Operations/source-refresh-log|source-refresh-log]] |
| ZH-RETAKE-ONE-VARIABLE | 只修一个变量、保持正史、observed end state、局部返修、不要重写整镜、这个 retake 只修一个失败变量，保持正史和 observed end state。 | cinematic-deoil photographic_realism_qc lighting_source_map oily skin wax skin gloss floating light retake one variable canon unchanged continuity failed layer | `photographic-realism-qc` | [[30_Production_Frameworks/retake-qc-taxonomy|retake-qc-taxonomy]]、[[30_Production_Frameworks/continuity-tracking-map|continuity-tracking-map]] |
| ZH-GOAL-OBJECTIVE-AUDIT | 目标审计、为什么不能宣布完成、总目标完成了吗、OBJ-008 为什么 blocked、还缺哪些 REG 门禁、为什么不能宣布总目标完成？ | yu-seedance-director goal objective audit completion claim blocked OBJ-008 installed skill patch gate REG-010 REG-011 REG-012 skill-goal-objective-audit.json independent evidence gate closure board | `goal-objective-audit-gate` | [[50_Operations/skill-goal-objective-audit.json|skill-goal-objective-audit.json]]、[[70_Guides/skill-goal-objective-audit.zh|skill-goal-objective-audit.zh]]、[[50_Operations/skill-gate-closure-board.json|skill-gate-closure-board.json]]、[[50_Operations/independent-evidence-gate.json|independent-evidence-gate.json]] |
| ZH-INDEPENDENT-MISSING-OUTPUT-ACTION | 缺失独立输出怎么补、REG-010 REG-011 REG-012 怎么派发、独立 agent 输出怎么捕获、不要手写 independent-results、REG-010/011/012 缺失独立输出怎么补？ | independent missing output action pack REG-010 REG-011 REG-012 dispatch capture import no direct independent-results write gate closure board independent evidence gate | `goal-objective-audit-gate` | [[50_Operations/independent-missing-output-action-pack.json|independent-missing-output-action-pack.json]]、[[70_Guides/independent-missing-output-action-pack.zh|independent-missing-output-action-pack.zh]]、[[50_Operations/skill-gate-closure-board.json|skill-gate-closure-board.json]]、[[50_Operations/independent-evidence-gate.json|independent-evidence-gate.json]] |
| ZH-HUMAN-DECISION-ACTION | 人工决策怎么处理、REG-001 REG-009 怎么预览、record_skill_gap 和 promote_as_skill_evidence 怎么选、不要写 decision ledger、REG-001/009 人工决策怎么处理？ | human decision action pack REG-001 REG-009 record_skill_gap promote_as_skill_evidence dry-run preview no decision ledger write no installed skill patch | `goal-objective-audit-gate` | [[50_Operations/human-decision-action-pack.json|human-decision-action-pack.json]]、[[70_Guides/human-decision-action-pack.zh|human-decision-action-pack.zh]]、[[50_Operations/skill-gate-closure-board.json|skill-gate-closure-board.json]]、[[50_Operations/skill-goal-objective-audit.json|skill-goal-objective-audit.json]] |

## Routing Notes

- `ZH-DC-WORKSHOP` 先读 [[10_Skills/dc-master-skill-object|dc-master Skill Object]]，再按需要交给 [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]]。
- `ZH-CIN-DIAGNOSIS` 必须先生成 Project Diagnosis Card 和 shot contract，再交给执行层。
- `ZH-DEOIL-QC` 只处理光源、油光、蜡感、皮肤质感和 one-variable retake，不处理剧情泄漏。
- `ZH-SEE-CURRENT-CLIP` 只处理当前 unresolved clip，不把未来剧情塞进 prompt。
- `ZH-BLENDER-PREVIS` 只让 Blender 控制 motion/camera/blocking/spatial layout，不控制 identity、final style、light、story outcome。
- `ZH-ACTING-MICROBEAT` 把表演拆成 objective、obstacle、playable action、body channel，不提示私人创伤。
- `ZH-PROVIDER-SOURCE-GATE` 必须交给 source-gated 检查；如果要执行，交给 `seedance-2-operator` 或未来 provider adapter。
- `ZH-REFERENCE-ROLE-BOUNDARY` 要先拆清参考图能控制与不能控制的字段，避免身份、道具、光源和版权声明混在同一张图里。
- `ZH-SOURCE-CURRENTNESS` 和 `ZH-SOURCE-CLAIM-SUPPORT` 只允许返回 source-dated evidence，不允许把旧资料当当前平台事实。
- `ZH-RIGHTS-PROVENANCE` 先处理版权、肖像、logo、声音和参考图来源，再决定能否进入 prompt。
- `ZH-RETAKE-ONE-VARIABLE` 必须保持 canon 和 observed end state，只修一个失败变量。

## Validation

每个 alias 都必须满足：

- 有中文触发词；
- 有 canonical query；
- canonical query 能命中预期 Skill Object；
- canonical query 能命中预期证据页；
- 关联的 invocation packet 存在；
- 保持 `skill_patch_allowed = False` 和 `runtime_router_enabled = false`。

验证命令：

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
```
