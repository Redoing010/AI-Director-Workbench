# 电影/表演术语注册表

tags: #craft-terms #prompt-safe-translation #source-dated #obsidian #skills #zh

status: craft_term_registry_v1

## 用途

这份说明对应 [[50_Operations/craft-term-registry.json|Craft Term Registry]]，把电影学、专业表演、摄影、剪辑、声音、美术、色彩、权利和 AI 视频资料转成可检索、可校验的 prompt-safe translation。

核心规则：术语只作为 source-dated 证据；输出时必须落到 shot contract 字段、可见行为、参考角色边界或资料事实门禁，不能 Do Not Infer。

## 当前门禁

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- installed skill patch 仍被 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009` 阻塞。

## 检索短语

- 表演微动作 目标 障碍 visible endpoint objective obstacle playable action body_channel
- 参考图 角色身份 道具 reference role boundary rights provenance Do Not Infer prompt safe translation

## 使用方式

| 用户说法 | 先查术语 | 输出方式 |
| --- | --- | --- |
| 场面调度、纵深、镜头关系 | `mise_en_scene`, `deep_staging`, `camera_actor_coordination` | 写入 `production_design_contract`, `blocking_contract`, `camera_contract` |
| 情绪、表演、反应 | `given_circumstances`, `objective`, `obstacle`, `playable_action`, `body_channel` | 写入 `performance_contract` 和可见 endpoint |
| 连续性、视线、动作接点 | `screen_direction`, `eyeline_match`, `match_on_action` | 写入 `continuity_supervision_contract` |
| 同期声、声音、响度 | `diegetic_sound`, `sync_only_sound`, `loudness_boundary` | 写入 `sound_contract`，交付标准单独 QC |
| 光源、油光、反光 | `lighting_source_map` | 先确认真实光源，再交给 `cinematic-deoil` 做 QC/retake |
| 参考图、Blender 预演、Seedance 当前片段 | `reference_role_boundary`, `motion_previs_boundary`, `source_fact_gate` | 写入 `reference_roles`, `previs_reference_contract`, `source_fact_gate` |
| 权利、授权、来源 | `rights_clearance_contract`, `provenance_record` | 先写来源与授权状态，再决定 reference role |

## Term Index

| term | 中文 | category | target skills | field targets |
| --- | --- | --- | --- | --- |
| `mise_en_scene` | 场面调度/画面内叙事组织 | film_studies | dc-master, cinematic-director | production_design_contract, composition_contract, space_lock |
| `deep_staging` | 纵深调度 | film_studies | dc-master, cinematic-director, yu-seedance-director | blocking_contract, camera_actor_coordination, composition_contract |
| `screen_direction` | 银幕方向 | continuity_editing | dc-master, cinematic-director, yu-seedance-director | screen_direction_lock, continuity_supervision_contract |
| `eyeline_match` | 视线匹配 | continuity_editing | dc-master, cinematic-director, yu-seedance-director | eyeline_lock, continuity_supervision_contract |
| `match_on_action` | 动作匹配剪接 | continuity_editing | dc-master, cinematic-director | action_contract, continuity_supervision_contract |
| `diegetic_sound` | 剧情内声音 | sound | dc-master, cinematic-director, yu-seedance-director | sound_contract, continuity_supervision_contract |
| `sync_only_sound` | 仅同期声 | sound | cinematic-director, yu-seedance-director | sound_contract, avoid_items |
| `loudness_boundary` | 响度/交付边界 | sound | cinematic-director | sound_contract, delivery_audio_boundary |
| `given_circumstances` | 规定情境 | performance_acting | dc-master, cinematic-director | performance_contract, script_analysis_contract |
| `objective` | 即时目标 | performance_acting | dc-master, cinematic-director, yu-seedance-director | performance_contract, action_contract |
| `obstacle` | 阻碍 | performance_acting | cinematic-director, yu-seedance-director | performance_contract, blocking_contract |
| `playable_action` | 可表演动作 | performance_acting | cinematic-director, yu-seedance-director | performance_contract, action_contract |
| `body_channel` | 身体通道 | performance_acting | cinematic-director, cinematic-deoil, yu-seedance-director | performance_contract, blocking_contract |
| `lighting_source_map` | 光源来源图 | cinematography_lighting | cinematic-director, cinematic-deoil | light_contract, lighting_source_map |
| `camera_actor_coordination` | 摄影机与演员协同 | cinematography_lighting | cinematic-director, yu-seedance-director | camera_actor_coordination, blocking_contract, camera_contract |
| `action_safety_boundary` | 动作安全边界 | stunt_action_safety | dc-master, cinematic-director, yu-seedance-director | action_contract, blocking_contract, safety_boundary, avoid_items |
| `performance_consent_boundary` | 表演同意/亲密戏边界 | performance_consent_safety | dc-master, cinematic-director, cinematic-deoil, yu-seedance-director | performance_consent_boundary, performance_contract, blocking_contract, avoid_items |
| `prop_state_continuity` | 道具状态连续性 | production_design | dc-master, cinematic-director, yu-seedance-director | production_design_contract, prop_state_continuity |
| `costume_continuity` | 服装连续性 | production_design | dc-master, cinematic-director, yu-seedance-director | production_design_contract, wardrobe_makeup_continuity, subject_lock |
| `color_pipeline_contract` | 色彩流程合约 | color_delivery | dc-master, cinematic-director, cinematic-deoil | color_pipeline_contract, color_pipeline_boundary |
| `rights_clearance_contract` | 权利/授权合约 | rights_provenance | cinematic-director, yu-seedance-director | rights_clearance_contract, reference_roles |
| `provenance_record` | 来源记录 | rights_provenance | cinematic-director, yu-seedance-director | provenance_record, rights_clearance_contract |
| `reference_role_boundary` | 参考图/视频角色边界 | rights_provenance | cinematic-director, yu-seedance-director | reference_roles, rights_clearance_contract |
| `motion_previs_boundary` | 运动预演边界 | ai_video_source_gate | cinematic-director, yu-seedance-director | previs_reference_contract, camera_actor_coordination, reference_roles |
| `blender_previs_tool_boundary` | Blender 预演工具边界 | blender_official_tooling | cinematic-director, dc-master, yu-seedance-director | blender_previs_tool_boundary, previs_reference_contract, camera_contract, blocking_contract |
| `source_fact_gate` | 资料事实门禁 | ai_video_source_gate | yu-seedance-director | source_fact_gate, continuation_gate, provider_execution_gate |
| `retake_one_variable` | 单变量返修 | ai_video_source_gate | cinematic-deoil, yu-seedance-director | retake_verdict, retake_one_variable, continuity_locks |

## 输出原则

- 不把术语翻译成 `cinematic`, `beautiful`, `professional`, `emotional` 这类空泛风格词。
- 不把电影学术语当成固定构图、固定机位、固定导演风格。
- 不把表演体系翻译成私人创伤回忆、危险身体压力或不可见心理。
- 不把 ACES、OCIO、LUT、HDR、EBU R 128 等交付术语写成模型提示词魔法；必须保留 QC/证据边界。
- 不从 GitHub 示例、本地笔记或论文中推断当前 provider/API/model/price/upload/region/policy 事实。
- 不在 `skill_patch_allowed = False` 时把 registry 内容应用到 installed skills。

## 关联

- [[50_Operations/source-bibliography.json|Source Bibliography]]
- [[50_Operations/source-currentness-registry.json|Source Currentness Registry]]
- [[50_Operations/source-to-skill-traceability.json|Source To Skill Traceability]]
- [[30_Production_Frameworks/shot-contract-field-dictionary|Shot Contract Field Dictionary]]
- [[30_Production_Frameworks/film-craft-qc-checklist|Film Craft QC Checklist]]
