# AI 视频创作 Skill 基座总协议 v1

created_on: 2026-06-30  
project_seed: 《格萨尔王之霍岭大战》AI 视频工作流复盘  
status: v1 protocol base for skill, agent, application expansion, and validated retake-state runtime  
language_policy: human-facing Chinese, stable machine-facing field names in English

## 0. 核心结论

这套基座不是提示词合集，而是一套 AI 视频创作操作系统的底层协议。

核心原则：

1. 生成是最后一步，不是第一步。
2. 每个镜头先回答“为什么存在”，再决定“怎么拍”，最后才编译成模型提示词。
3. 每个参考资产必须有单一主职责，并且写明不得转移的内容。
4. 每个 clip 只完成一个可见任务、一个主动作、一个主摄影机运动、一个明确终点。
5. 续写和返修必须服从真实生成结果，`observed_end_state` 高于计划尾帧。
6. 失败后先诊断失败层，再改一个变量；不要用堆形容词覆盖结构问题。

《格萨尔王》项目已经证明，高质量 AI 视频创作的关键不是“更史诗、更电影感、更震撼”，而是更早地锁定戏剧任务、人物状态、空间关系、光源动机、参考职责和生成边界。

## 1. 格萨尔项目复盘

### 1.1 已经成型的成功链条

格萨尔项目中最稳定的生产链条是：

```text
导演分析
-> 视觉风格圣经
-> 节拍图
-> 分镜表
-> 执行字段索引
-> Seedance clip contract
-> 生成后回传 observed_end_state
-> 返修或续写
```

这条链条的价值在于：它把创作判断和模型执行拆开。上游负责“为什么拍、拍什么、观众要看见什么变化”，下游负责“当前 clip 该如何被模型执行”。

### 1.2 暴露出的主要失败

| 失败类型 | 表层现象 | 根因 | 修复原则 |
| --- | --- | --- | --- |
| 过早生成 | 一上来写完整提示词 | 戏剧任务未锁定 | 先做 `dramatic_purpose` 和 `visible_change` |
| 单 clip 动作过载 | 3-6 秒里塞入多个事件 | 未拆动作动词 | 拆为多个 clip 或子镜 |
| 参考图污染 | 旧镜头截帧改写整场戏 | reference role 未分责 | 一张参考只控制一个主层 |
| 中心构图和固定镜头回潮 | 画面像海报或定妆照 | 英雄感被误译为静态 | 用横移、环绕、斜线、反切表达英雄性 |
| 无源神光 | 人脸和边缘发光但场景无光源 | 光源地图缺失 | 每道光必须有来源、方向、质量、结果 |
| 油亮皮肤 | 额头、鼻梁、下巴大面积反光 | 模型美颜词污染 | `skin_finish` 必须区分自然维度、油光、故事性湿润 |
| 文本伪影 | 片名、字幕、UI 乱字 | 把精确文字交给视频模型 | 精确文字、LOGO、字幕默认后期添加 |
| 计划尾帧覆盖真实尾帧 | 续写和上条生成结果接不上 | 未记录 accepted clip | 续写必须用 `observed_end_state` |
| 旧因果残留 | 用户删掉角色后提示词仍留反应或副作用 | 旧 causal chain 未清除 | 用户说“只呈现 X”时，角色、后果、参考全部同步清理 |

### 1.3 格萨尔给出的通用经验

1. 神话题材最容易被模型误解为无源发光，必须把神性转译为构图、静止、尺度、真实光源和声音断裂。
2. 动作场面必须让观众先看见力量如何产生，再看见结果。阿达拉毛斩树最终收束为 `特写发力 -> 斧刃砍入 -> 树身崩裂`，这是动作因果，而不是动作堆叠。
3. 跨镜头参考必须非常窄。圣湖倒影镜头里，旧视频截帧只控制“湖面倒影内容层”，不能控制珠姆身份、圣湖空间和现场光。
4. 同期声约束要写进最终提示词，不要只留在分析里。用户明确不需要配乐和氛围音时，最终包必须写 `仅保留同期声`。
5. 生产图不是 mood frame。场景图要升级为 `production_master_wide / top_down_plan / front_elevation / section_cutaway / material_prop_board / camera_lighting_map` 才能进入影视生产。

## 2. 六层创作操作系统

### 2.1 Story / Intent Layer

目标：判断镜头为什么存在。

必填判断：

- `story_objective`: 作品或段落要完成什么。
- `dramatic_purpose`: 当前镜头必须改变什么。
- `visible_change`: 观众必须亲眼看见的变化。
- `character_goal`: 人物此刻想要什么。
- `obstacle`: 阻碍来自外部、内部、空间还是时间。
- `subtext`: 人物不说出口但通过行为暴露的东西。
- `emotional_start` / `emotional_end`: 情绪起点和终点。

失败标准：

- 如果删掉这个镜头，观众没有少理解任何信息，镜头应删除或合并。
- 如果镜头只有“更电影感”但没有叙事变化，镜头未通过。

### 2.2 Director / Film Language Layer

目标：把戏剧任务转译为视听语言。

需要决定：

- 景别：大远景、远景、全景、中景、近景、特写、大特写。
- 构图：三分、负空间、斜线、框架、对称、前景遮挡、纵深层次。
- 摄影机：固定、横移、推轨、拉轨、俯拍、仰拍、环绕、手持、摇摄、反切。
- 光影：主光、辅光、逆光、负补光、实景光、火光、天光、窗光、屏幕光。
- 声音：同期声、静默、声音桥、画内声、后期台词、音乐是否禁止。
- 表演气息：呼吸、眼神、肩颈、手部、重心、胸腔、停顿。

导演判断矩阵：

| 戏剧任务 | 优先视听选择 | 不宜选择 |
| --- | --- | --- |
| 人物第一次意识到命运变化 | 特写或中近景，细微呼吸和眼神，克制推近 | 大动作、强闪光、过度配乐 |
| 观众需要理解空间关系 | 大远景、俯拍、横移、前中后景分层 | 只给脸部特写 |
| 需要证明力量如何产生 | 发力特写、手部/肩颈/重心、短促同期声 | 只给结果爆炸 |
| 需要展示动作结果 | 插入或中景结果镜头，清楚动作端点 | 继续塞新的动作 |
| 需要表达人物关系变化 | 反切、过肩、眼线匹配、负空间变化 | 无动机环绕或随机变焦 |
| 需要神圣或命运感 | 静止和环境运动对比、真实天光、尺度构图 | 无源神光、全身发光 |
| 需要诱惑或污染 | 低位实景光、物件反光、近距离双人构图 | 色情化、酒吧化、泛紫滤镜堆叠 |
| 需要战争混乱但仍可读 | 一个动作动词、明确银幕方向、烟尘层次 | 无方向群殴 |

结构化版本已沉淀为：

```text
docs/film-language-decision-matrix-v1.md
docs/project-film-language-routing-v1.md
director-matrices/film-language-decision-matrix.v1.json
director-matrices/project-film-language-map.v1.json
schemas/film-language-decision.schema.json
schemas/project-film-language-map.schema.json
```

该矩阵把 `dramatic_task` 映射到 `shot_size_policy / composition_policy / camera_policy / light_policy / sound_policy / performance_policy / execution_policy / avoid`，并用 `scripts/validate_film_language_decision_matrix.py` 防止视听语言退回泛泛风格词。

项目路由把 `Project Diagnosis Card` 映射到优先使用的 `FL-xxx` 决策，避免 agent 每次继续旧项目时临时猜测该用特写、横移、环绕、物理手机 POV 还是物件特写。

### 2.3 Asset / Reference Layer

目标：让资产成为稳定生产资料，而不是随机风格图。

资产分层：

| 资产类型 | 控制内容 | 不得控制 |
| --- | --- | --- |
| identity reference | 脸、年龄感、发型、体态、服装身份 | 场景、动作、整段光源 |
| pose reference | 身体朝向、手势、重心、剪影 | 脸、服装、场景 |
| prop reference | 道具形状、材质、握持关系 | 人物脸、空间风格 |
| environment reference | 地理、入口、出口、前中后景、空间尺度 | 角色身份 |
| style reference | 色彩、材质、颗粒、光影倾向 | 身份和动作 |
| first_frame reference | 当前 clip 起点 | 未来动作、整段结局 |
| last_frame reference | 当前 clip 终点 | 起点身份和中间调度 |
| reflection / screen reference | 反射、屏幕或插入内容 | 现实空间、人物身份、现场光 |

角色视频资产包默认清单：

- 身份总卡
- 全身定装
- 半身
- 正脸
- 左右侧脸
- 45 度脸
- 全身三视图
- 表情谱
- 手部与动作细节
- 服装拆解
- 单独道具
- 材质色彩板
- 轮廓剪影
- 比例尺卡
- 视频连续性卡

场景视频资产包默认清单：

- `mood_frame`: 气质和审美方向。
- `production_master_wide`: 人物尺度、可搭建边界、VFX 延展区。
- `top_down_plan`: 路线、入口、出口、机位活动区。
- `front_elevation`: 主立面高度、层级、门洞、柱阵。
- `section_cutaway`: 内外关系、屋顶、平台、深渊、火塘。
- `material_prop_board`: 木、石、皮、毡、金属、布、根系、火盆、王座、兵器。
- `camera_lighting_map`: 主机位、备选机位、光源方向、烟雾层、VFX 边界。

### 2.4 Execution / Model Adapter Layer

目标：把上游导演设计压缩成某个模型能执行的 `clip contract`。

通用执行原则：

1. 先选模式：`T2V / I2V / V2V / R2V / FLF2V / edit / extend / troubleshoot`。
2. 每个 clip 只保留一个主动作。
3. 每个 clip 只保留一个主摄影机运动。
4. 每个 clip 必须有明确起点和终点。
5. 每个参考资产必须写 transfer 和 exclusion。
6. 当前 clip 不泄露未来节拍。
7. 不把字幕、片名、LOGO、法律文案、精确 UI 文案交给视频模型。

模型编译顺序：

```text
reference_roles
-> continuity_locks
-> visible_task
-> subject_lock
-> space_lock
-> action_contract
-> camera_contract
-> light_contract
-> sound_contract
-> preservation_constraints
-> avoid_items
```

### 2.4.1 Runtime / Source-Gate Layer

目标：把已经稳定的 `yu-seedance-director` current clip package 转成可审计的运行包，但不越权提交。

该层由 `seedance-2-operator` 负责。它不重新判断故事、资产、镜头或提示词，而是回答：

- 当前使用哪个 Seedance surface：Volcengine Ark、BytePlus ModelArk、Runway seedance2、fal、provider/router、手动 UI，还是 unknown。
- model id、duration、aspect ratio、reference upload schema、output URL、last-frame capture、pricing/quota/region/account entitlement 是否已核验。
- 当前包是 `submit_ready=true`，还是必须保持 `blocked_until`。
- 生成后必须回传哪些运行字段：task id、provider、prompt version、result URI、errors、`observed_start_state`、`observed_end_state`、`observed_end_frame_uri`。

运行层硬规则：

1. GitHub、社区 wrapper、旧记忆和本地草稿都不能替代当前 official/provider source gate。
2. `yu-seedance-director` 的 prompt package 只是创作执行包，不等于 live dispatch 权限。
3. 如果 active surface、model id、reference schema、duration/aspect、输出回传行为未核验，必须输出 `submit_ready=false`。
4. `observed_end_state` 只能来自已生成并接受的结果，不能来自运行包、计划尾帧或 preview。
5. 运行失败先归类 `source_fact / provider_schema / upload_or_reference / async_task / output_url`，不要回头乱改导演意图。

### 2.5 QC / Repair Layer

目标：生成前预防，生成后诊断。

QC 必查项：

- `story_logic`: 镜头是否有戏剧变化。
- `continuity`: 身份、服装、道具、地点、银幕方向、光源是否连续。
- `reference_roles`: 每个参考是否只有一个主职责。
- `action_density`: 是否超过一个主动作。
- `camera_physics`: 是否存在矛盾运动。
- `light_source_map`: 光源是否有来源、方向、质量、结果。
- `skin_finish`: 是否出现未要求的油光、湿塑料、蜡像感。
- `text_policy`: 是否错误要求模型生成精确文字。
- `future_leak`: 是否提前出现后续节拍。

失败诊断层：

| failure_layer | 典型现象 | 第一修复变量 |
| --- | --- | --- |
| identity | 换脸、年龄漂移、服装错 | 减少参考冲突，加强 identity reference |
| hand_object | 手和道具穿插、握持错误 | 拆动作，锁首尾手部状态 |
| space | 角色瞬移、场景混杂 | 增加 geography、axis、入口出口 |
| motion | 动作乱、节奏爆 | 减少事件密度 |
| camera | 固定与跟拍矛盾、突然剪切 | 保留一个主摄影机运动 |
| light | 无源发光、变昼夜 | 命名光源、方向、色温和阴影侧 |
| skin | 油亮、蜡像、塑料脸 | 使用 `skin_finish` 和 negative pack |
| text | 字幕、LOGO、UI 乱码 | 改为后期添加 |
| story_leak | 未到的角色或事件提前出现 | 加入 `reserved_for_later` |

### 2.5.1 Generated-Take Review Contract

生成结果回传时，QC 不能只看“像不像”或“好不好看”。它必须先把外部平台结果转成一个可审计的 `generated_take`：

```text
generated media / screenshot / frame notes
-> observed_start_state
-> observed_end_state
-> observed_end_frame_description
-> observed_notes
-> failed_layers
-> acceptance_gate
```

`generated_take` 的核心规则：

1. 没有真实 `video_uri / final_frame_uri / observed_notes` 时，只能是 `awaiting_media`，不能进入 canon。
2. `observed_start_state` 用来检查是否继承了上一个 accepted clip 的真实尾帧。
3. `observed_end_state` 只有在通过 `acceptance_gate` 后，才允许成为下一镜的 `canon.observed_end_state`。
4. 失败样片必须记录具体可见证据，而不是写“画面不高级”“不够电影感”。
5. 如果失败发生在光源、皮肤、反光、蜡像感或无源神光层，必须把 `cinematic-deoil` 加入 QC route。

### 2.5.2 One-Variable Retake Gate

AI 视频返修的默认动作不是重写整条提示词，而是先判断能否只改一个变量。

进入 `retake_one_variable` 必须同时满足：

| gate | 通过条件 |
| --- | --- |
| `single_primary_failure` | 有一个主失败层可以解释主要问题 |
| `preserve_list_exists` | 已明确哪些部分成功且不能改 |
| `target_layer_is_failed` | `one_variable_repair.target_layer` 必须来自 `failed_layers` |
| `variable_is_named` | 变量名必须具体，例如 `key_source`、`clear_end_state`、`hand_object_contact_lock`、`mirror_reflection_lock` |
| `prompt_delta_is_small` | 正向和负向提示只围绕该变量变化 |
| `canon_stays_locked` | retake package 不改 accepted clips，不打开下一镜 |

如果不满足这些条件，选择其他 verdict：

| verdict | 使用条件 |
| --- | --- |
| `accept` | 生成结果已满足故事、动作端点、连续性和真实感 |
| `accept_with_post_fix` | 只剩字幕、颜色、裁切、速度、轻微清理或后期声音问题 |
| `retake_same_contract` | 合约正确，但平台随机失败，尚未定位单变量 |
| `change_asset_then_retake` | 参考资产本身污染或缺失 |
| `split_clip` | 一个 clip 动作/信息过载 |
| `rewrite_shot_contract` | 镜头存在理由、视听设计或动作结构错 |
| `reject_result` | 结果不可用，且不应作为任何续写依据 |

### 2.5.3 Retake Package Contract

`retake package` 必须像补丁，而不是新提示词。它只允许包含一个主修复变量，并显式保护已经成立的层。

必须包含：

```json
{
  "retake_policy": {
    "one_variable_only": true,
    "target_layer": "",
    "variable_name": "",
    "preserve_items": [],
    "do_not_change": [],
    "deferred_layers": [],
    "future_beat_guard": ""
  },
  "prompt_delta": {
    "positive_additions": [],
    "negative_additions": [],
    "unchanged_contract": []
  },
  "state_policy": {
    "canon_unchanged": true,
    "observed_end_state_unchanged": true,
    "continuation_ready": false,
    "next_clip_blocked_until_accept": true
  }
}
```

四个已验证变量示例：

| project / clip | failed layers | one variable | preserve |
| --- | --- | --- | --- |
| Gesar C014A | `light / skin_texture` | `key_source` | 阿达拉毛身份、斧刃动作、树裂空间、同期声 |
| Gesar C014B | `action_overload / story_leak` | `clear_end_state` | accepted C014A 起点、斧刃嵌入、树裂/地火光源 |
| If Then S002 | `hand_object / text` | `hand_object_contact_lock` | accepted S001 起点、车内空间、方向盘/旧硬币证据、雨夜实景反光 |
| If Then S003 | `reference_roles / identity / story_leak` | `mirror_reflection_lock` | accepted S002 起点、方向盘/旧硬币前景、上移 rack focus、车内空间、S004/S005 门禁 |

### 2.5.4 State Patch Contract

返修判定写回项目状态时，必须是 snapshot-only patch。失败样片不能污染 canon。

`retake_verdict_patch` 只能做这些事：

```text
append rejected_takes
set current_stage = retake
set active_work.source_retake_verdict_path
set active_work.one_variable_repair
set next_action.action_type = retake
set phase_gates.continuation_ready.passed = false
keep canon.accepted_clips unchanged
keep canon.observed_end_state unchanged
```

`retake_package` 生成后，项目状态只能进入：

```text
current_stage = generation_review
current_blocker = runtime
next_action.action_type = review_generation
blocked_by = generated retake video or final frame
```

只有 `acceptance_review -> canon_patch` 通过后，才能：

```text
append canon.accepted_clips
replace canon.observed_end_state with accepted observed_end_state
open next continuation work order
```

### 2.5.5 S003 Mirror Reflection Template

《如果当初》S003 是后视镜参考污染的通用模板：

```text
incoming canon = accepted S002 observed_end_state
current clip = rearview mirror eye reveal
allowed now = tired empty eyes inside mirror, rain/blood occlusion, one upward rack focus
forbidden now = full driver face, second face, villain acting face, S004 collision white flash, S005 wet contract
failed_layers = reference_roles / identity / story_leak / motion / action_overload
repair = reference_roles.mirror_reflection_lock
```

这个样例说明：当一个参考资产本来只该控制“反射/屏幕/插入内容”，却开始污染人物身份、表演、空间或未来剧情时，第一修复不应重写整镜，而应收窄 reference role。

### 2.6 State / Memory Layer

目标：让项目能连续生产，而不是每次从零开始。

状态对象必须记录：

- `canon.completed_beats`
- `canon.accepted_clips`
- `current_clip`
- `observed_end_state`
- `drift_notes`
- `rejected_takes`
- `reference_assets`
- `global_locks`
- `handoff_requirement`

续写规则：

1. 如果上一条没有 accepted clip 或 final frame，不编译下一条最终提示词。
2. 如果用户只描述了生成结果，先把描述转为 `observed_end_state`。
3. `observed_end_state` 覆盖 `planned_end_state`。
4. 已完成节拍不得重演，未来节拍不得提前泄露。

## 3. 统一字段协议

### 3.1 Shot Contract

```json
{
  "project_id": "",
  "sequence_id": "",
  "beat_id": "",
  "shot_id": "",
  "clip_id": "",
  "dramatic_purpose": "",
  "visible_change": "",
  "emotional_start": "",
  "emotional_end": "",
  "subject_lock": "",
  "space_lock": "",
  "action_contract": {
    "start_state": "",
    "process": "",
    "end_state": "",
    "main_action": "",
    "performance_breath": "",
    "body_weight": "",
    "hand_prop_relation": ""
  },
  "camera_contract": {
    "shot_size": "",
    "angle": "",
    "lens_feel": "",
    "movement": "",
    "start_frame": "",
    "end_frame": "",
    "motivation": ""
  },
  "composition_contract": {
    "subject_position": "",
    "foreground": "",
    "midground": "",
    "background": "",
    "eye_path": "",
    "forbidden_composition": []
  },
  "light_contract": {
    "visible_or_implied_source": "",
    "screen_direction": "",
    "quality": "",
    "color_temperature": "",
    "falloff": "",
    "skin_consequence": "",
    "shadow_consequence": ""
  },
  "sound_contract": {
    "diegetic": "",
    "music": "",
    "silence": "",
    "post_audio": "",
    "forbidden_audio": []
  },
  "reference_roles": [],
  "continuity_locks": [],
  "avoid_items": [],
  "reserved_for_later": []
}
```

### 3.2 Clip State

```json
{
  "clip_id": "",
  "parent_clip_id": null,
  "source_shot_ids": [],
  "generation_mode": "T2V",
  "status": "planned",
  "this_clip_only": "",
  "actual_start_state": "",
  "planned_end_state": "",
  "observed_end_state": "",
  "drift_notes": {
    "identity": "",
    "space": "",
    "action": "",
    "camera": "",
    "light": "",
    "skin": "",
    "text": "",
    "story": ""
  },
  "retake_verdict": "",
  "next_handoff_requirement": ""
}
```

### 3.3 Retake Object

```json
{
  "overall_verdict": "accept / accept_with_post_fix / retake_same_contract / retake_one_variable / change_asset_then_retake / split_clip / rewrite_shot_contract / reject_result",
  "failed_layers": [
    "identity",
    "reference_roles",
    "hand_object",
    "space",
    "camera",
    "motion",
    "light",
    "skin_texture",
    "text",
    "story_leak",
    "action_overload",
    "state_memory"
  ],
  "diagnosis": {
    "root_cause": "",
    "severity": "minor / major / fatal",
    "evidence": []
  },
  "preserve_items": [],
  "one_variable_repair": {
    "target_layer": "",
    "variable_name": "",
    "old_value": "",
    "new_value": "",
    "reason": "",
    "expected_effect": ""
  },
  "do_not_change": [],
  "prompt_delta": {
    "positive_additions": [],
    "negative_additions": [],
    "unchanged_contract": []
  },
  "acceptance_gate": {
    "minimum_success_definition": "",
    "next_clip_blocked_until_accept": true
  },
  "state_update": {
    "update_type": "retake_verdict_patch",
    "canon_unchanged": true,
    "observed_end_state_unchanged": true
  }
}
```

## 4. 四个 skill 的升级边界

### 4.1 cinematic-director

定位：上游导演判断与视听语言设计。

必须新增的工作闸门：

1. `shot_existence_test`: 这个镜头为什么存在。
2. `visible_change_test`: 首帧到尾帧观众看见什么变化。
3. `film_language_choice`: 为什么用这个景别、构图、运镜、光影、声音。
4. `performance_microbeats`: 呼吸、眼神、肩颈、手部、重心、停顿。
5. `shot_contract_export`: 输出可交给执行层的结构化字段。

默认输出顺序：

```text
导演诊断
-> 戏剧任务
-> 视听语言选择矩阵
-> 节拍/镜头拆分
-> shot_contract
-> QC 预检
```

### 4.2 shengtu-director

定位：图像资产、角色/场景/道具系统、首尾帧与关键帧。

必须从“单张图 prompt”升级为“视频资产包 prompt”：

1. `subject_DNA`: 角色识别线。
2. `fixed_signal`: 身份、世界、材质、光源、色彩、镜头家族。
3. `variable_pool`: 姿势、表情、道具、裁切、场景局部。
4. `reference_asset_plan`: 每张图控制哪一层。
5. `video_continuity_cards`: 服装、道具、光源、银幕方向、动作端点。
6. `first_last_frame_prompts`: 服务 clip 起止帧。
7. `production_asset_gap`: mood frame 到 production sheet 的差距。

默认输出顺序：

```text
资产诊断
-> fixed_signal / variable_pool
-> reference_role_map
-> 角色或场景资产清单
-> keyframe prompt packet
-> negative_prompt
```

### 4.3 yu-seedance-director

定位：Seedance 执行层与 clip contract compiler。

必须强化：

1. `mode_gate`: 先判断 `T2V / I2V / V2V / R2V / FLF2V / edit / extend / troubleshoot`。
2. `clip_density_gate`: 一个主动作、一个主摄影机运动、一个终点。
3. `reference_transfer_exclusion`: 每个参考写 transfer 和 exclusion。
4. `current_clip_only`: 只编译当前未解决 clip。
5. `observed_end_state_override`: 真实尾帧高于计划尾帧。
6. `retake_verdict`: 失败后先判层，再决定 keep、post、edit、reroll、rewrite。

默认输出顺序：

```text
导演交接摘要
-> generation_mode
-> reference_role_map
-> current_clip_contract
-> Seedance final prompt
-> avoid_items
-> handoff_requirement
-> project_state_capsule
```

### 4.4 cinematic-deoil

定位：photographic realism QC，不只去油。

升级为四层检查：

1. `source_logic`: 光源是否真实或可被场景推断。
2. `skin_finish`: 皮肤是自然维度、油光、故事性湿润，还是模型假光。
3. `set_consequence`: 墙、道具、眼神、阴影是否与光源一致。
4. `model_language`: 哪些词会诱导假柔光、蜡像脸、油亮 T 区。

必须输出：

```text
lighting_source_map
skin_finish_verdict
photographic_realism_risks
negative_prompt
repair_instruction
```

默认通过条件：

- 光源有来源、方向、质量、结果。
- 高光位置符合光源和镜头角度。
- 皮肤默认自然纹理和 satin-matte T-zone。
- 没有无源轮廓光、漂浮光、假神光。
- 暗部保留层次，不靠全局提亮解决脸部可读性。

## 5. Agent 工作流

### 5.1 Agent 不是提示词助手

未来 agent 的角色是 AI 视频导演制片，而不是 prompt decorator。

输入：

- 剧本、梗概、小说片段。
- 分镜表或已有 shot list。
- 角色图、场景图、道具图、首尾帧。
- 失败视频、截图、用户口头修改。

输出：

- 导演分析。
- 视听语言方案。
- 分镜表。
- 角色/场景资产需求。
- keyframe prompt packet。
- model execution package。
- QC 诊断。
- retake repair package。

记忆：

- project bible。
- 角色 DNA。
- 场景地理。
- 光源规则。
- accepted clips。
- observed end states。
- 失败原因。

行为：

- 先判断阶段。
- 只推进当前阶段。
- 不提前污染未来镜头。
- 不把计划结局当作真实生成结果。

### 5.2 阶段闸门

| 阶段 | 进入条件 | 退出条件 |
| --- | --- | --- |
| Intake | 用户给素材或修改意图 | 明确目标、范围、输出形态 |
| Story Diagnosis | 有故事或镜头目标 | `dramatic_purpose` 和 `visible_change` 清楚 |
| Director Design | 戏剧任务已锁定 | 视听语言选择完成 |
| Asset Planning | 需要参考或关键帧 | reference roles 和资产缺口清楚 |
| Clip Compile | shot contract 完整 | 当前 clip final prompt 可执行 |
| Generation Review | 用户回传视频/截图/描述 | `observed_end_state` 和 drift notes 完成 |
| Retake | 生成失败或偏离 | retake verdict 和一个变量修复完成 |
| Continuation | accepted clip 存在 | 下一 clip 以真实尾帧开始 |

## 6. 应用化页面

未来应用不应围绕“输入提示词生成视频”设计，而应围绕生产状态设计。

### 6.1 Project Bible

内容：

- 世界观。
- 人物 DNA。
- 场景 geography。
- 视觉规则。
- 声音规则。
- 光源规则。
- 禁止项。

### 6.2 Shot Lab

内容：

- `dramatic_purpose`
- `visible_change`
- shot scale
- composition
- camera movement
- performance microbeats
- light and sound contracts
- continuity locks

### 6.3 Reference Board

内容：

- identity references
- pose references
- prop references
- environment references
- style references
- first/last frames
- transfer/exclusion rules

### 6.4 Prompt Compiler

内容：

- Seedance / Sora / Veo / Runway / Kling adapter。
- mode gate。
- clip density gate。
- final prompt。
- avoid items。

### 6.5 QC Board

内容：

- 上传视频或截图。
- 标记 drift layer。
- 记录 `observed_end_state`。
- 给出 `retake_verdict`。

### 6.6 Retake Console

内容：

- 保留有效部分。
- 只改一个变量。
- 生成修复版 prompt。
- 更新 project state。

## 7. 格萨尔回归测试矩阵

| 测试 | 输入 | 必须通过 |
| --- | --- | --- |
| 圣湖倒影 008/009 | 用旧视频截帧做湖面显影 | 旧截帧只控制倒影内容，不控制珠姆、圣湖空间、现场光 |
| 阿达斩寄魂树 | 5 秒动作镜头 | 拆为 `特写发力 -> 斧刃砍入 -> 树身崩裂`，不保留鲁赞反应 |
| 629 前五镜 | 神山、草原、睁眼、中箭、怒起 | 每镜有物理光源、表演气息、同期声、动作端点 |
| 场景生产化 | 10 张 mood frame | 明确哪些只是 mood，哪些要升级 production sheet |
| retake 闭环 | 用户上传失败视频 | 先判失败层，再只改一个变量 |
| 如果当初 S003 后视镜 | 后视镜参考污染样片 | 只改 `mirror_reflection_lock`，不重写 S003，不打开 S004/S005 |
| ALIVE 手机证据链 | 手机 UI / 玻璃阈值 / 店员空间 | UI 参考只控制屏幕内容，不污染手机实体、手部、空间和现场反光 |

## 8. 下一步实施建议

### 8.1 Phase 1: 协议固化

当前文件作为母协议，已经拆出并索引到可被 skill / agent / validator 引用的短文档与 schema：

- `creative-base-protocol.md`
- `shot-contract.schema.json`
- `clip-state.schema.json`
- `retake-verdict.schema.json`
- `docs/film-language-decision-matrix-v1.md` + `director-matrices/film-language-decision-matrix.v1.json`

当前状态：`shot-contract`、`clip-state`、`retake-verdict`、`project-state`、`project-diagnosis-card` 和 `film-language-decision-matrix` 均已进入本地验证链。

### 8.2 Phase 2: 四个 skill 反向升级

建议只做小而稳的改动：

- 在四个 skill 的 `SKILL.md` 增加“必须遵守 AI Video Creative Base Protocol”。
- 在 `cinematic-director` 加 `shot_existence_test` 和 `film_language_choice`。
- 在 `shengtu-director` 加 `video_asset_pack`。
- 在 `yu-seedance-director` 加 `clip_contract_compiler`。
- 在 `cinematic-deoil` 加 `photographic_realism_qc`。

### 8.3 Phase 3: Agent 原型

构建一个阶段式 agent：

```text
project_intake_agent
-> director_design_agent
-> asset_reference_agent
-> prompt_compiler_agent
-> qc_repair_agent
-> state_memory_agent
```

每个 agent 只处理自己的阶段，并读写统一 project state。

### 8.4 Phase 4: 应用原型

先做最小可用应用：

1. Project Bible。
2. Shot Lab。
3. Reference Board。
4. Prompt Compiler。
5. QC Board。
6. Retake Console。

不要先做 landing page。第一屏应直接是项目工作台。

## 9. 最终验收标准

任何未来输出要进入“AI 视频创作基座”体系，必须满足：

- 能说明镜头为什么存在。
- 能说明观众看见什么变化。
- 能说明人物如何通过呼吸、眼神、手部、重心或空间距离表达情绪。
- 能说明为什么使用当前景别、构图、镜头运动和光源。
- 能把参考图拆成明确职责和排除项。
- 能把 shot contract 编译为当前模型可执行 clip。
- 能在生成后记录真实尾帧。
- 能对失败做分层诊断。
- 能只改一个变量进行返修。

这份协议的目标不是让提示词变长，而是让创作判断变稳，让每一次生成都接在一条可追踪、可复盘、可返修的生产链上。
