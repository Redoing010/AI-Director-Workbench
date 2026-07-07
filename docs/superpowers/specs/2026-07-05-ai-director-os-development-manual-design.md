# AI Director OS 全链路导演系统开发手册设计

created_on: 2026-07-05
status: user-review-ready
scope: full-system-boundary + phase-1-mvp

## 1. 产品定位

AI Director OS 是一个云端导演工作台，用于把剧本、故事段落或单场戏拆解成可执行的镜头级导演生产包。系统对标的是专业电影导演、摄影、表演和场面调度工作流，不是简单提示词编辑器，也不是第一期直接生成图片或视频的平台。

第一期只做核心内容和导演系统：逐镜头分析、演员调度、摄影灯光轴线设计、Blender 预演说明、提示词包编译、QA、版本和审计。图片生成、视频生成、自动 `.blend` 文件生产、复杂资产库和计费系统全部后置。

## 2. 完整系统边界

完整系统分为八层。

1. `Project / Script Layer`: 工作区、项目、剧本文档、场次、节拍、镜头、角色、地点、道具。
2. `Director Judgment Layer`: 判断项目类型、戏剧任务、镜头存在理由、观众必须看见的变化。
3. `Performance / Blocking Layer`: 设计演员气息、情绪、眼神、停顿、肢体、重心、手部动作、走位和人物关系。
4. `Film Language Layer`: 设计景别、构图、镜头运动、轴线、视线、光源、声音和节奏。
5. `Blender Previz Layer`: 输出可转为 Blender 预演的空间、单位、原点、角色、摄影机、灯光、关键帧和约束。
6. `Prompt Package Layer`: 将导演设计编译成模型可读的中文提示词、英文稳定字段、负面约束和连续性约束。
7. `Generation Governance Layer`: 记录 `generation_run`、`job`、版本、QA、字段锁定、评论、审批和成本。
8. `Cloud Runtime Layer`: 阿里云部署、数据库、对象存储、模型 Provider Adapter、日志、备份和权限。

完整系统未来可以扩展到 AI 图片、AI 视频、Blender Python 自动化、多人审批、预算计费和素材资产库，但这些不能进入第一期主路径。

## 3. 第一期 MVP 边界

MVP 必须完成一条闭环：

```text
create project
-> import or paste script
-> parse scenes / beats / candidate shots
-> open one shot in Shot Lab
-> generate shot production package
-> edit and lock fields
-> regenerate one section if needed
-> run QA
-> save version
-> export Markdown / JSON
```

MVP 不做：

- 不直接生成图片。
- 不直接生成视频。
- 不自动生成 `.blend` 文件。
- 不做复杂资产库和参考图分层管理。
- 不做订阅计费。
- 不做大型团队审批流。
- 不做插件市场。
- 不做全片排期系统。

MVP 保留扩展窗口：

- `video_execution_window`: 未来接 Seedance、Sora、Veo、Runway、Kling、Luma。
- `blender_automation_window`: 未来把 `blender_previz` 转为 Blender Python 或 `.blend`。
- `asset_reference_window`: 未来加入角色图、场景图、道具图、首尾帧和 reference role map。
- `studio_collaboration_window`: 未来加入审片、权限矩阵、预算和制片进度。

## 4. UI 设计

UI 严格采用 Laper 式创作工作台逻辑，但业务语义和视觉品牌自有化。布局骨架是轻量顶部导航 + 三栏创作区，不做传统 SaaS 大仪表盘。

### 4.1 视觉方向

- 主色：蓝白配色。
- 背景：冷白、浅蓝灰、低饱和边框。
- 强调色：专业蓝，用于当前镜头、生成按钮、QA 状态和选中态。
- 信息密度：偏专业工具，不做营销首页式大卡片。
- 圆角：8px 以内。
- 图标：使用常见图标表达保存、导出、版本、运行、锁定、QA、评论。
- 语言：支持 `zh-CN` / `en-US` 切换。UI 文案双语，机器字段保持英文。

### 4.2 页面结构

1. `Login / Workspace Entry`: 登录、选择工作区、进入项目。
2. `Project Home`: 项目列表、新建项目、项目默认语言、画幅、目标片长、默认模型、生产阶段。
3. `Main Workspace`: Laper 式主工作台。
4. `Shot Lab`: 单镜头生产包编辑和生成核心区。
5. `Settings`: 模型 Provider、API Key、默认模型、导出偏好、成本限制。

### 4.3 主工作台布局

顶部：

- 产品名 / 项目名。
- 当前语言切换。
- 保存状态。
- 导出按钮。
- 模型状态。
- 用户菜单。

左栏：

- Draft / Version 切换。
- `Script / Beats / Shots / Characters / Props / Locations` tabs。
- 场次和镜头树。
- 当前镜头状态：empty / partial / generated / reviewed / approved / locked。

中栏：

- `Script`: 剧本正文和场次定位。
- `Outline`: 场次、节拍、戏剧任务。
- `Shot Lab`: 单镜头核心工作区。
- `Actor`: 表演、气息、情绪、肢体、走位。
- `Camera`: 景别、镜头运动、构图、轴线、视线。
- `Blender`: 预演说明、单位、原点、摄影机、灯光、关键帧。
- `Prompt`: 最终提示词包、负面约束、连续性约束。

右栏：

- `Info`: 项目信息、场次信息、镜头信息。
- `AI`: 当前 task adapter、模型、job 状态、token 和成本。
- `QA`: 规则检查、阻塞项、建议修复。
- `History`: 版本、生成记录、恢复。
- `Collab`: 评论、字段锚点、review 状态。

## 5. 核心数据模型

MVP 数据层以 `shot_production_package` 为核心产物，以 `script_document -> scene -> beat -> shot` 为来源链路，以 `generation_run -> version -> qa_report -> review` 为治理链路。所有 AI 输出必须结构化、可追溯、可版本化、可局部重生成、可人工锁定。

### 5.1 Workspace / User

```text
workspace {
  workspace_id
  name
  owner_user_id
  plan_status
  created_at
  updated_at
}

user {
  user_id
  email
  display_name
  locale
  created_at
}

membership {
  membership_id
  workspace_id
  user_id
  role              // owner | editor | viewer
}
```

MVP 权限先用 `owner / editor / viewer`。完整系统再扩展为 `producer / director / writer / cinematographer / actor / reviewer` 等角色。

### 5.2 Project

```text
project {
  project_id
  workspace_id
  title
  logline
  language
  aspect_ratio
  target_runtime
  production_stage       // script | prep | previz | shoot | post
  default_camera_language
  default_visual_style
  default_sound_style
  default_prompt_model
  safety_policy_profile
  project_bible_version_id
  created_by
  created_at
  updated_at
}
```

### 5.3 Script / Scene / Beat / Shot

```text
script_document {
  script_id
  project_id
  title
  source_format          // plain_text | fountain | docx | pdf | final_draft
  import_status
  parser_confidence
  page_count
  line_map
  scene_detection_status
  canonical_text
  language
  created_at
}

scene {
  scene_id
  project_id
  script_id
  order_index
  scene_number
  script_start_offset
  script_end_offset
  location_id
  characters_present
  props_present
  emotional_state_in
  emotional_state_out
  conflict
  information_revealed
  continuity_in
  continuity_out
  status
}

beat {
  beat_id
  scene_id
  order_index
  script_start_offset
  script_end_offset
  character_focus_id
  emotion_in
  emotion_out
  action
  revelation
  power_shift
  tension_level
}

shot {
  shot_id
  scene_id
  beat_id
  order_index
  shot_label
  shot_size              // ECU | CU | MCU | MS | MLS | WS | EWS
  shot_angle             // eye_level | high | low | dutch | overhead
  movement_type          // static | pan | tilt | dolly | handheld | crane | tracking
  estimated_duration_sec
  primary_subject
  primary_action
  dramatic_question
  start_emotional_state
  end_emotional_state
  screen_direction
  eyeline_target
  axis_status            // clear | needs_review | broken
  continuity_group_id
  package_status         // empty | partial | generated | reviewed | approved | locked
  locked_fields
}
```

### 5.4 Character / Location / Prop / Continuity

```text
character {
  character_id
  project_id
  name
  aliases
  age_range
  gender_expression
  biography
  dramatic_function
  objective
  wound
  secret
  speech_pattern
  physical_traits
  continuity_notes
}

location {
  location_id
  project_id
  name
  type              // interior | exterior | mixed
  description
  spatial_notes
  entrances
  exits
  windows
  practical_lights
  blocking_zones
  sound_character
}

prop {
  prop_id
  project_id
  name
  description
  owner_character_id
  first_appearance_scene_id
  continuity_notes
  dramatic_function
}

continuity_link {
  link_id
  project_id
  from_shot_id
  to_shot_id
  type              // eyeline | screen_direction | prop | wardrobe | emotion | action | light | sound
  rule
  status            // ok | warning | broken | unresolved
  note
}
```

### 5.5 Shot Production Package

```text
shot_production_package {
  package_id
  shot_id
  director_analysis
  actor_blocking
  staging
  camera_plan
  lighting_plan
  sound_plan
  axis_plan
  blender_previz_id
  prompt_package_id
  qa_report_id
  completeness_score
  status                // draft | generated | reviewed | approved | locked
  created_from_run_id
  updated_from_run_id
}

package_section {
  section_key            // director_analysis | actor_blocking | staging | camera_plan | lighting_plan | sound_plan | axis_plan
  content
  status                // empty | generated | edited | approved | locked
  source_refs
  created_from_run_id
  updated_by
  updated_at
}
```

每个 section 都可以被人工编辑、锁定、单独重生成。重生成不能覆盖 locked 字段。

### 5.6 Blender Previz

```text
blender_previz {
  previz_id
  shot_id
  coordinate_system      // right_handed | blender_default
  unit                   // meter | centimeter
  origin_definition
  scale_reference
  scene_objects
  characters
  cameras
  lights
  keyframes
  constraints
  validation_status
}
```

MVP 输出自然语言 + 结构化 JSON 预演说明，不生成 `.blend`。但字段必须足够接近未来自动化要求。

### 5.7 Prompt Package

```text
prompt_package {
  prompt_package_id
  shot_id
  target_model_family      // internal_text | storyboard | text_to_image_prompt_package | text_to_video_prompt_package
  target_model_name
  chinese_prompt
  english_stable_fields
  negative_prompt
  continuity_constraints
  camera_constraints
  lighting_constraints
  actor_constraints
  forbidden_elements
  seed_hint
  adapter_version
  qa_status
}
```

MVP 的 `target_model_family` 默认是 `internal_text` 或 `text_to_video_prompt_package`。它只表示导出提示词包的面向目标，不代表系统会调用图片或视频生成模型。

### 5.8 Generation / Job / QA / Version

```text
generation_run {
  run_id
  workspace_id
  project_id
  target_type        // shot | scene | package | script_document
  target_id
  task_type          // director_analyze | actor_blocking | camera_light | previz | prompt_package | qa
  provider_id
  model_name
  prompt_template_id
  input_snapshot_id
  input_hash
  output_hash
  status             // queued | running | succeeded | failed | canceled
  error_code
  error_message
  token_input
  token_output
  estimated_cost
  latency_ms
  created_by
  created_at
  completed_at
}

job {
  job_id
  workspace_id
  project_id
  type
  status             // queued | running | succeeded | failed | canceled
  progress
  target_type
  target_id
  generation_run_id
  created_by
  created_at
  updated_at
}

qa_report {
  qa_report_id
  target_type         // shot | package | previz | prompt_package
  target_id
  status              // passed | warning | failed
  checks
  created_at
}

version {
  version_id
  entity_type
  entity_id
  base_version_id
  version_number
  snapshot
  diff
  reason
  created_by
  created_at
}
```

MVP 版本实现使用 snapshot。diff 对比保留接口，后续增强。

### 5.9 Comment / Review / Usage

```text
comment {
  comment_id
  project_id
  target_type          // script | scene | beat | shot | package | package_section
  target_id
  field_path
  text_range
  body
  status              // open | resolved | rejected
  created_by
  assigned_to
  created_at
}

usage_record {
  usage_id
  workspace_id
  project_id
  user_id
  generation_run_id
  provider_id
  model_name
  token_input
  token_output
  estimated_cost
  created_at
}
```

## 6. API 设计

所有生成类 API 返回 `job_id`，不直接假设模型同步返回完整结果。所有生成类 API 支持 `Idempotency-Key`，防止重复点击、网络重试和重复计费。

### 6.1 Project / Script

```text
POST   /api/projects
GET    /api/projects/:projectId
PATCH  /api/projects/:projectId

GET    /api/projects/:projectId/scripts
POST   /api/scripts/import
GET    /api/scripts/:scriptId
POST   /api/scripts/:scriptId/parse
```

### 6.2 Scene / Beat / Shot

```text
GET    /api/projects/:projectId/scenes
GET    /api/scenes/:sceneId
PATCH  /api/scenes/:sceneId

GET    /api/scenes/:sceneId/beats
PATCH  /api/beats/:beatId

GET    /api/scenes/:sceneId/shots
POST   /api/scenes/:sceneId/shots/generate
GET    /api/shots/:shotId
PATCH  /api/shots/:shotId
```

### 6.3 Package Generation

```text
GET    /api/shots/:shotId/package
POST   /api/shots/:shotId/generate-package
PATCH  /api/packages/:packageId
POST   /api/packages/:packageId/sections/:sectionKey/regenerate

POST   /api/scenes/:sceneId/packages/generate
POST   /api/projects/:projectId/packages/generate
```

### 6.4 Locks / Review

```text
POST   /api/packages/:packageId/locks
DELETE /api/packages/:packageId/locks/:fieldPath

POST   /api/shots/:shotId/submit-review
POST   /api/shots/:shotId/approve
POST   /api/shots/:shotId/reject
POST   /api/packages/:packageId/approve
POST   /api/packages/:packageId/lock
```

状态：

```text
draft -> generated -> in_review -> revision_requested -> approved -> locked
```

`deprecated` 用于被后续版本替换的旧对象。

### 6.5 Jobs / QA / Versions / Export

```text
GET    /api/jobs/:jobId
POST   /api/jobs/:jobId/cancel

POST   /api/shots/:shotId/qa
GET    /api/shots/:shotId/qa-reports
GET    /api/qa-reports/:qaReportId

POST   /api/versions
GET    /api/:entityType/:entityId/versions
GET    /api/versions/:versionId
POST   /api/versions/:versionId/restore
GET    /api/versions/:fromVersionId/compare/:toVersionId

POST   /api/projects/:projectId/export
POST   /api/scenes/:sceneId/export
POST   /api/shots/:shotId/package/export
```

MVP 导出格式：

```text
markdown
json
```

`csv` 和 `pdf` 后置。

### 6.6 Model Provider

```text
GET    /api/model-providers
POST   /api/model-providers
PATCH  /api/model-providers/:providerId
POST   /api/model-providers/:providerId/test

GET    /api/model-configs
POST   /api/model-configs

GET    /api/task-adapters
POST   /api/task-adapters/:adapterId/test
```

## 7. 模型 Provider Adapter

模型适配层拆成四类对象。

```text
model_provider {
  provider_id
  name              // openai | deepseek | qwen | anthropic | local | mock
  api_base
  auth_config_ref
  enabled
}

model_config {
  model_config_id
  provider_id
  model_name
  temperature
  max_tokens
  json_mode
  supports_stream
  supports_background
  rate_limit_policy
  pricing_snapshot_at
}

prompt_template {
  template_id
  task_type
  language
  version
  template_body
}

task_adapter {
  adapter_id
  task_type
  provider_id
  model_config_id
  prompt_template_id
  output_schema_id
}
```

MVP Provider：

- `OpenAIProvider`: 使用 OpenAI Responses API，要求支持结构化 JSON 输出。
- `DeepSeekProvider`: 使用 DeepSeek 的 OpenAI-compatible API 格式，模型名必须可配置，不能硬编码即将废弃的旧 alias。
- `MockProvider`: 用于本地开发和自动化测试，不产生真实模型成本。

生成流程：

```text
frontend request
-> create job
-> create generation_run
-> load task_adapter
-> build input snapshot
-> call provider
-> parse model output
-> schema validation
-> repair if needed
-> persist structured object
-> create version
-> create usage_record
-> update job status
```

所有模型输出都必须先过 schema validation，不能把自由文本直接写进核心对象。

## 8. 导演判断引擎

每个镜头生产包必须回答这些问题：

1. 这个镜头为什么存在。
2. 观众必须看见什么变化。
3. 角色的情绪如何从气息、眼神、停顿、手、肩颈、重心和空间距离表达。
4. 场面调度如何体现人物关系和权力变化。
5. 为什么选择这个景别、构图、机位、镜头运动。
6. 光源从哪里来，是否真实可拍。
7. 声音保留什么，是否只需要同期声。
8. 轴线、视线、运动方向是否清楚。
9. Blender 预演如何还原空间、角色、摄影机和灯光。
10. 提示词包如何避免中心构图、无源神光、动作过载、未来情节污染和不必要的风格词。

MVP 的 `shot_production_package` 至少包含：

- `director_analysis`
- `actor_blocking`
- `staging`
- `camera_plan`
- `lighting_plan`
- `sound_plan`
- `axis_plan`
- `blender_previz`
- `prompt_package`
- `qa_report`

表演和导演判断细节保留一个扩展窗口，后续可以单独加“表演课程矩阵”：气息、情绪、台词潜台词、身体行为、微表情、节奏停顿、空间关系、对手戏反应。

## 9. QA 规则

QA 不只检查字段是否存在，还要检查导演逻辑是否成立。

P0 检查：

- `shot_existence`: 镜头存在理由明确。
- `visible_change`: 观众可见变化明确。
- `one_main_action`: 一个镜头只有一个主动作。
- `one_camera_movement`: 一个镜头只有一个主摄影机运动。
- `start_end_state`: 起点和终点状态明确。
- `performance_filmable`: 表演可被拍到，不只是心理形容词。
- `axis_clear`: 轴线、视线、运动方向清楚。
- `motivated_light`: 光源有真实来源。
- `sync_sound_defined`: 同期声和声音策略明确。
- `blender_executable`: 单位、原点、角色、摄影机、灯光、关键帧足够结构化。
- `prompt_constraints`: 提示词含连续性、摄影、灯光、演员、禁止项。
- `no_future_contamination`: 当前镜头不泄露未来镜头内容。

QA 输出 `qa_report`，每条检查包含：

```text
rule_code
title
result        // pass | warning | fail
severity      // low | medium | high | blocking
evidence
suggestion
```

## 10. 技术架构

推荐 MVP 架构：

- 前端：`Next.js + TypeScript`。
- 后端：`Node.js API + Worker`，使用 Fastify。
- 数据库：`PostgreSQL`。
- ORM：Prisma。
- 队列：MVP 可先使用数据库 job 表轮询；后续接 Redis/Tair 或消息队列。
- 对象存储：OSS。
- 部署：阿里云 ECS + Docker Compose。
- 后期扩展：ACK 或 Function Compute。

MVP 服务拆分：

```text
web          // Next.js UI
api          // REST API
worker       // model jobs, parsing, QA, export
postgres     // production uses RDS PostgreSQL
object-store // production uses OSS
```

本地开发可以用 Docker Compose 跑 `web / api / worker / postgres`。云端第一版用 ECS 跑容器，RDS 和 OSS 使用阿里云托管服务。

## 11. 阿里云部署需求清单

用户当前还没有服务器和域名，因此第一期开发手册按“先能本地开发，再能云端上线”规划。

上线前需要：

1. 阿里云账号与实名认证。
2. ECS 实例。
3. RDS PostgreSQL 实例。
4. OSS Bucket。
5. 域名。
6. HTTPS 证书。
7. 如果部署在中国大陆并公开访问，需要 ICP 备案。
8. OpenAI API Key。
9. DeepSeek API Key。
10. 后续可选通义千问、Claude、Gemini 等 Provider。
11. 日志和监控服务。
12. 数据库备份策略。
13. API Key 密钥管理策略。
14. 成本和 token 配额策略。

部署环境：

```text
dev      // local docker compose
staging  // Aliyun ECS, test domain or temporary access
prod     // Aliyun ECS/ACK, domain, HTTPS, ICP if mainland public deployment
```

## 12. 错误处理

模型调用错误不能只显示“生成失败”。

错误分层：

- `provider_auth_error`: API Key 错误或无权限。
- `provider_rate_limit`: 触发限流。
- `provider_timeout`: 模型超时。
- `schema_parse_error`: 输出不是合法 JSON。
- `schema_validation_error`: JSON 合法但不符合 schema。
- `content_policy_blocked`: 内容被模型或平台策略拒绝。
- `job_canceled`: 用户取消。
- `quota_exceeded`: workspace 或项目额度不足。
- `unknown_error`: 未归类错误。

所有错误写入 `generation_run.error_code` 和 `generation_run.error_message`。前端右栏 AI 面板显示可理解的错误、建议动作和是否可重试。

## 13. 测试策略

P0 自动化测试：

- 数据模型 schema 测试。
- API CRUD 测试。
- 生成 API 创建 job 和 generation_run 的测试。
- MockProvider 输出成功、失败、非法 JSON、schema 错误的测试。
- 字段锁定不被重生成覆盖的测试。
- QA blocking rule 测试。
- 版本 snapshot 和 restore 测试。
- Markdown / JSON 导出测试。

P0 手工验收：

1. 新建项目。
2. 粘贴短剧本。
3. 解析出场次、beat、候选镜头。
4. 进入一个镜头。
5. 生成完整镜头生产包。
6. 锁定 `camera_plan` 的一个字段。
7. 只重生成 `actor_blocking`。
8. 确认锁定字段未被覆盖。
9. 运行 QA。
10. 保存版本。
11. 导出 Markdown 和 JSON。

## 14. 第一阶段开发顺序

1. 项目脚手架和基础目录。
2. 数据库 schema：workspace、user、project、script、scene、beat、shot。
3. 数据库 schema：package、generation_run、job、qa_report、version、comment。
4. MockProvider 和 task adapter。
5. Script import 和 parse MVP。
6. Laper 式主工作台 UI。
7. Shot Lab UI。
8. Generate package job flow。
9. Section regenerate + field lock。
10. QA report。
11. Version snapshot。
12. Markdown / JSON export。
13. Provider settings。
14. Aliyun deployment documentation。

## 15. 验收定义

MVP 通过的标准：

- 用户可以在浏览器里完成从剧本到单镜头生产包的闭环。
- 每个生成动作都有 `job` 和 `generation_run`。
- 每个镜头包能追溯输入剧本文本和生成模型。
- 用户可以手动编辑并锁定字段。
- 局部重生成不会覆盖 locked 字段。
- QA 可以给出 blocking / warning / pass。
- 版本可以保存和恢复。
- Markdown / JSON 导出可直接用于后续 AI 视频或 Blender 工作流。
- UI 保持 Laper 式三栏创作工作台，不退化成普通提示词 textarea。
- 中英文切换可用。
- 第一版不含任何直接图片或视频生成。

## 16. 外部事实依据

本设计采用 Provider Adapter，以避免被具体模型 API 变化锁死。

- OpenAI 侧按 Responses API 适配，MVP 只使用文本和结构化 JSON 输出能力。
- DeepSeek 侧按 OpenAI-compatible API 适配，模型名由配置决定。
- 阿里云侧第一期按 ECS + RDS PostgreSQL + OSS 规划，后续可迁移到 Function Compute 或 ACK。
- 中国大陆公开部署需要将域名、HTTPS 和 ICP 备案列入上线清单。

## 17. 后续实施门禁

本 spec 通过用户 review 后，下一步不是直接写代码，而是进入 implementation plan：

```text
design spec approved
-> write implementation plan
-> break into small tasks
-> implement P0 slice
-> run verification
-> prepare deployment notes
```

实施计划必须先锁定 P0，不得把视频生成、图片生成、复杂资产系统或计费提前混入第一期。
