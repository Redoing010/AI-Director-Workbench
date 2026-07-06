# 资料声明注册表

tags: #source-claims #source-dated #prompt_safe_translation #obsidian #skills #zh

status: source_claim_registry_v1

## 用途

这份说明对应 [[50_Operations/source-claim-registry.json|Source Claim Registry]]，把来源资料拆成可被 app 引用的有边界声明。它连接 [[50_Operations/source-bibliography.json|Source Bibliography]]、[[50_Operations/source-currentness-registry.json|Source Currentness Registry]]、[[50_Operations/craft-term-registry.json|Craft Term Registry]] 和输出 guardrail。

核心规则：每条 claim 都是 source-dated，不是无限授权。输出只能使用 `usable_for` 范围，必须保留 Do Not Infer、currentness gate 和 prompt_safe_translation 边界。

## 当前门禁

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- provider/runtime/API 当前事实走 `seedance-2-operator`。
- installed skill patch 仍被 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009` 阻塞。

## 使用方式

| 场景 | 先查 claim | 输出边界 |
| --- | --- | --- |
| Seedance 当前模型、payload、价格、上传限制 | `CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE` | 不执行；先走 `seedance-2-operator` 刷新 |
| Blender 预演 / 参考视频 | `CLAIM-BLENDER-PREVIS-MOTION-ONLY` | 只能控制 motion/timing/blocking/camera path |
| 表演术语 | `CLAIM-ACTING-TO-VISIBLE-BEHAVIOR` | 输出 objective / obstacle / playable action / body channel |
| 灯光油光 QC | `CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE` | 先写 lighting_source_map，再判断 gloss/retake |
| 权利/来源/肖像 | `CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES` | 先写 rights_clearance_contract，再分配 reference_roles |
| installed skill patch | `CLAIM-SOURCE-REFRESH-BEFORE-PATCH` | 只读 patch preview，不能写 installed skills |

## Claim Index

| claim | 类型 | target skills | source gate |
| --- | --- | --- | --- |
| `CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE` | provider_surface | yu-seedance-director | seedance-2-operator |
| `CLAIM-SEEDANCE-PAPER-NOT-API-CONTRACT` | provider_surface | cinematic-director, yu-seedance-director | source-refresh-log |
| `CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT` | repo_workflow | cinematic-director, yu-seedance-director | external-source-inventory |
| `CLAIM-BLENDER-PREVIS-MOTION-ONLY` | repo_workflow | cinematic-director, yu-seedance-director | external-source-inventory |
| `CLAIM-BLENDER-OFFICIAL-TOOLING-NOT-PROVIDER-CAPABILITY` | blender_official_tooling | cinematic-director, dc-master, yu-seedance-director | source-refresh-log |
| `CLAIM-FILM-TERMS-NOT-STYLE-RULES` | film_craft | dc-master, cinematic-director | source-refresh-log |
| `CLAIM-ACTING-TO-VISIBLE-BEHAVIOR` | acting_performance | dc-master, cinematic-director, yu-seedance-director | source-refresh-log |
| `CLAIM-NO-PRIVATE-TRAUMA-PROMPTING` | acting_performance | cinematic-director, cinematic-deoil | source-refresh-log |
| `CLAIM-ACTION-SAFETY-IS-NOT-PROMPT-PERMISSION` | stunt_action_safety | dc-master, cinematic-director, yu-seedance-director | source-refresh-log |
| `CLAIM-PERFORMANCE-CONSENT-NOT-PROMPT-PERMISSION` | performance_consent_safety | dc-master, cinematic-director, cinematic-deoil, yu-seedance-director | source-refresh-log |
| `CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE` | lighting_qc | cinematic-director, cinematic-deoil | source-refresh-log |
| `CLAIM-CONTINUITY-REQUIRES-NAMED-LOCKS` | continuity | dc-master, cinematic-director, yu-seedance-director | source-refresh-log |
| `CLAIM-SYNC-ONLY-BLOCKS-MUSIC-AMBIENCE` | sound_delivery | cinematic-director, yu-seedance-director | source-refresh-log |
| `CLAIM-LOUDNESS-IS-DELIVERY-QC` | sound_delivery | cinematic-director | source-refresh-log |
| `CLAIM-PRODUCTION-DESIGN-REQUIRES-STATE` | production_design | dc-master, cinematic-director, yu-seedance-director | source-refresh-log |
| `CLAIM-COLOR-PIPELINE-NOT-PROMPT-MAGIC` | color_delivery | dc-master, cinematic-director, cinematic-deoil | source-refresh-log |
| `CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES` | rights_provenance | cinematic-director, yu-seedance-director | rights-provenance-review |
| `CLAIM-PROVENANCE-UNKNOWN-BLOCKS-RISKY-USE` | rights_provenance | cinematic-director, yu-seedance-director | rights-provenance-review |
| `CLAIM-OPEN-LICENSE-NEEDS-TERMS` | rights_provenance | dc-master, cinematic-director, yu-seedance-director | rights-provenance-review |
| `CLAIM-DIGITAL-REPLICA-NEEDS-AUTHORIZATION` | rights_provenance | cinematic-director, yu-seedance-director | rights-provenance-review |
| `CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON` | retake_governance | cinematic-deoil, yu-seedance-director | external-source-inventory |
| `CLAIM-OBSERVED-END-STATE-BEATS-PLAN` | retake_governance | cinematic-director, yu-seedance-director | external-source-inventory |
| `CLAIM-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT` | source_currentness | dc-master, cinematic-director, cinematic-deoil, yu-seedance-director | source-refresh-log |
| `CLAIM-SOURCE-REFRESH-LEDGER-NOT-COMPLETION` | source_currentness | dc-master, cinematic-director, cinematic-deoil, yu-seedance-director | source-refresh-log |
| `CLAIM-SOURCE-REFRESH-BEFORE-PATCH` | patch_gate | dc-master, cinematic-director, cinematic-deoil, yu-seedance-director | source-currentness-registry |

## 输出原则

- 不把 claim 当成法律意见、平台合约、当前 provider/API 真相或 installed skill 变更。
- 不把 source-dated 资料升级成 current fact。
- 不从 GitHub 示例、本地笔记、论文或术语表推断 provider runtime 能力。
- 不在 `skill_patch_allowed = False` 时把 claim 应用为 installed skill diff。
- 每条 claim 必须能回到 source id、evidence path、craft term 和 output guardrail。

## 关联

- [[50_Operations/source-bibliography.json|Source Bibliography]]
- [[50_Operations/source-currentness-registry.json|Source Currentness Registry]]
- [[50_Operations/craft-term-registry.json|Craft Term Registry]]
- [[50_Operations/source-to-skill-traceability.json|Source To Skill Traceability]]
- [[30_Production_Frameworks/skill-routing-playbook|Skill Routing Playbook]]
