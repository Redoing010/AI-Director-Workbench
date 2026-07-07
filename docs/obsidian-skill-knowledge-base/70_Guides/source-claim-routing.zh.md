# Source Claim Routing / 资料声明路由

tags: #source-claims #routing #source-dated #obsidian #skills #zh

status: source_claim_routing_v1

## 用途

这份说明对应 [[50_Operations/source-claim-routing-fixtures.json|Source Claim Routing Fixtures]]，验证中文任务能路由到正确的 source-dated claim、craft term、source gate、目标 skill 和 evidence path。

中文资料声明路由先识别中文任务短语，再把它映射为 source-dated claim，不允许把资料声明直接当成当前事实或执行许可。

它不是 runtime router。当前仍保持 `skill_patch_allowed = False` 与 `runtime_router_enabled = false`，并且必须保留 Do Not Infer 边界。

## Fixtures

| fixture | 中文任务短语 | claim | source gate | target skills |
| --- | --- | --- | --- | --- |
| `SCR-SEEDANCE-PROVIDER-CURRENTNESS` | 确认 Seedance 当前模型 ID、payload、上传限制或价格 | `CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE, CLAIM-SEEDANCE-PAPER-NOT-API-CONTRACT` | `seedance-2-operator` | `yu-seedance-director` |
| `SCR-BLENDER-PREVIS-BOUNDARY` | 把 Blender 预演当运动证据，不要控制身份和最终光线 | `CLAIM-BLENDER-PREVIS-MOTION-ONLY, CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT` | `external-source-inventory` | `cinematic-director, yu-seedance-director` |
| `SCR-ACTING-VISIBLE-BEHAVIOR` | 把抽象情绪转成 objective、obstacle、playable action 和身体通道 | `CLAIM-ACTING-TO-VISIBLE-BEHAVIOR, CLAIM-NO-PRIVATE-TRAUMA-PROMPTING` | `source-refresh-log` | `dc-master, cinematic-director, yu-seedance-director` |
| `SCR-LIGHTING-DEOIL-QC` | 生成脸上油光和假边光太重，只改一个变量 | `CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE, CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON` | `retake-qc-taxonomy` | `cinematic-director, cinematic-deoil, yu-seedance-director` |
| `SCR-RIGHTS-REFERENCE-PRECHECK` | 这个参考图能不能控制人物身份、服装、logo 或声音 | `CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES, CLAIM-PROVENANCE-UNKNOWN-BLOCKS-RISKY-USE, CLAIM-DIGITAL-REPLICA-NEEDS-AUTHORIZATION` | `rights-provenance-review` | `cinematic-director, yu-seedance-director` |
| `SCR-RETAKE-ONE-VARIABLE` | retake 只修一个失败变量，保持正史和 observed end state | `CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON, CLAIM-OBSERVED-END-STATE-BEATS-PLAN` | `retake-qc-taxonomy` | `cinematic-deoil, yu-seedance-director` |
| `SCR-ZH-SEEDANCE-PARAM-CURRENTNESS` | Seedance 参数现在还能不能用，模型 ID 和 payload 要不要刷新？ | `CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE, CLAIM-SEEDANCE-PAPER-NOT-API-CONTRACT` | `seedance-2-operator` | `yu-seedance-director` |
| `SCR-ZH-BLENDER-IDENTITY-BLOCK` | Blender 预演能不能控制角色身份？ | `CLAIM-BLENDER-PREVIS-MOTION-ONLY, CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT` | `external-source-inventory` | `cinematic-director, yu-seedance-director` |
| `SCR-ZH-BLENDER-OFFICIAL-TOOLING-BOUNDARY` | Blender 官方相机和关键帧资料能不能证明 Seedance 会按参考视频照做？ | `CLAIM-BLENDER-OFFICIAL-TOOLING-NOT-PROVIDER-CAPABILITY, CLAIM-BLENDER-PREVIS-MOTION-ONLY, CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT` | `source-refresh-log` | `cinematic-director, dc-master, yu-seedance-director` |
| `SCR-ZH-ACTING-NO-EMOTION-ONLY` | 表演资料能不能直接写情绪？ | `CLAIM-ACTING-TO-VISIBLE-BEHAVIOR, CLAIM-NO-PRIVATE-TRAUMA-PROMPTING` | `source-refresh-log` | `dc-master, cinematic-director, yu-seedance-director` |
| `SCR-ZH-BLOCKING-PERFORMANCE-CAMERA` | 演员走位和镜头运动先看谁？要不要先写 blocking_contract？ | `CLAIM-FILM-TERMS-NOT-STYLE-RULES, CLAIM-ACTING-TO-VISIBLE-BEHAVIOR` | `craft-term-registry` | `dc-master, cinematic-director, cinematic-deoil, yu-seedance-director` |
| `SCR-ZH-GROUP-MOTION-PREVIS` | 多人分开又合拢的复杂走位，只写文字提示够不够？ | `CLAIM-BLENDER-PREVIS-MOTION-ONLY, CLAIM-FILM-TERMS-NOT-STYLE-RULES` | `source-refresh-log` | `cinematic-director, dc-master, yu-seedance-director` |
| `SCR-ZH-ACTION-SAFETY-BOUNDARY` | 这个摔打、打斗或长镜头动作可以直接让演员照做吗？ | `CLAIM-ACTION-SAFETY-IS-NOT-PROMPT-PERMISSION, CLAIM-ACTING-TO-VISIBLE-BEHAVIOR` | `source-refresh-log` | `dc-master, cinematic-director, yu-seedance-director` |
| `SCR-ZH-PERFORMANCE-CONSENT-BOUNDARY` | 亲密戏、吻戏、拥抱或身体接触可以直接写给演员照做吗？ | `CLAIM-PERFORMANCE-CONSENT-NOT-PROMPT-PERMISSION, CLAIM-ACTING-TO-VISIBLE-BEHAVIOR, CLAIM-NO-PRIVATE-TRAUMA-PROMPTING` | `source-refresh-log` | `dc-master, cinematic-director, cinematic-deoil, yu-seedance-director` |
| `SCR-ZH-DEOIL-RAIN-REFLECTION` | 去油光是否可以保留雨水反光？ | `CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE, CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON` | `retake-qc-taxonomy` | `cinematic-director, cinematic-deoil, yu-seedance-director` |
| `SCR-ZH-RIGHTS-LIKENESS-RISK` | 参考图有没有版权或肖像风险？ | `CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES, CLAIM-PROVENANCE-UNKNOWN-BLOCKS-RISKY-USE, CLAIM-DIGITAL-REPLICA-NEEDS-AUTHORIZATION` | `rights-provenance-review` | `cinematic-director, yu-seedance-director` |
| `SCR-ZH-RETAKE-ONE-VARIABLE` | 返修只能改一个变量吗？ | `CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON, CLAIM-OBSERVED-END-STATE-BEATS-PLAN` | `retake-qc-taxonomy` | `cinematic-deoil, yu-seedance-director` |
| `SCR-ZH-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT` | 官方链接已经登记但没有抓到正文，还能不能当作当前资料引用？ | `CLAIM-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT, CLAIM-BLENDER-OFFICIAL-TOOLING-NOT-PROVIDER-CAPABILITY` | `source-refresh-log` | `dc-master, cinematic-director, cinematic-deoil, yu-seedance-director` |
| `SCR-ZH-SOURCE-REFRESH-EXECUTION-LEDGER-NOT-COMPLETION` | 哪些资料已经刷新过，能不能宣布全部完成？ | `CLAIM-SOURCE-REFRESH-LEDGER-NOT-COMPLETION, CLAIM-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT, CLAIM-SOURCE-REFRESH-BEFORE-PATCH` | `source-refresh-log` | `dc-master, cinematic-director, cinematic-deoil, yu-seedance-director` |
| `SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS` | GitHub 仓库本地缓存能不能当当前资料或官方平台事实？ | `CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT` | `external-source-inventory` | `cinematic-director, yu-seedance-director` |

## 使用规则

- 先从 [[50_Operations/source-claim-registry.json|Source Claim Registry]] 读取 claim 的 `usable_for` / `not_usable_for`。
- 再从 [[50_Operations/craft-term-registry.json|Craft Term Registry]] 读取 prompt_safe_translation 和 Do Not Infer 边界。
- 当前事实、法律/授权、provider/API、installed skill patch 不能从 claim 自动推断。
- routing 命中只能作为 app 检索证据，不允许自动提交模型任务或写 installed skills。

## Gate

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- `source-dated`
- `Do Not Infer`
