# 视听语言决策矩阵 v1

created_on: 2026-07-01  
status: director decision matrix v1  
machine_source: `director-matrices/film-language-decision-matrix.v1.json`  
validator: `python3 scripts/validate_film_language_decision_matrix.py`

## 1. 这份矩阵解决什么

AI 视频工作流最容易犯的错误，是把“电影感”当成风格词，而不是导演判断。

真正的导演判断不是说“更高级、更震撼、更史诗”，而是回答：

```text
这个戏剧任务应该用什么景别？
为什么是这个构图，而不是中心海报？
镜头该静止、横移、俯拍、环绕、推近，还是反切？
人物情绪应该落在眼神、呼吸、手、肩颈、重心，还是空间距离？
光源从哪里来？声音保留什么？这一镜是否过载？
```

因此这份矩阵把 `dramatic_task` 映射到：

- `shot_size_policy`
- `composition_policy`
- `camera_policy`
- `light_policy`
- `sound_policy`
- `performance_policy`
- `execution_policy`
- `avoid`

它服务 `cinematic-director`，并在进入 `yu-seedance-director` 前帮助判断 shot contract 是否真的稳定。

## 2. 使用原则

1. 先判断戏剧任务，再选择景别和镜头运动。
2. 镜头运动必须改变观众理解，不作为装饰。
3. 神圣感、悬疑感、哲学感都必须转译成空间、行为、光源、声音和表演微动作。
4. 一个 clip 只保留一个主动作和一个主摄影机运动。
5. 若矩阵选择与项目状态冲突，以 `Project Diagnosis Card` 和 accepted `observed_end_state` 为准。

## 3. 决策卡总览

| decision_id | dramatic_task | 常用场景 | 关键表达 |
| --- | --- | --- | --- |
| `FL-001` | `first_realization` | 第一次意识到现实/命运变化 | 中近景、克制推近、眼神/呼吸/手部停顿 |
| `FL-002` | `spatial_orientation` | 观众必须理解空间关系 | 大景别、横移、略高角度、前中后景 |
| `FL-003` | `force_generation` | 需要证明力量如何产生 | 发力特写、低位短推、肩颈/重心/手部 |
| `FL-004` | `action_result` | 需要展示动作端点 | 插入结果、轻微 tilt、清楚 end state |
| `FL-005` | `relationship_shift` | 人物关系或权力变化 | 过肩/反切/眼线、负空间、静态凝视 |
| `FL-006` | `mythic_fate_presence` | 神圣、命运、王者归来 | 极远景/广景、尺度构图、有动机环绕 |
| `FL-007` | `contamination_or_seduction` | 污染、诱惑、腐蚀 | 反射/低位实景光/横移，拒绝色情化 |
| `FL-008` | `evidence_denial_physical_ui` | 手机/UI/证据否认现实 | 物理手机 POV、屏幕弱补光、手指停顿 |
| `FL-009` | `responsibility_decision_object` | 哲学主题落到物件行为 | 静止、物件特写、手部动作替代台词 |
| `FL-010` | `threshold_crossing` | 门、玻璃、车门、系统边界 | 跟随跨越阈值，声音在边界处变化 |

## 4. 项目映射

| 项目 | 优先使用 |
| --- | --- |
| 《格萨尔王》 | `FL-002`, `FL-003`, `FL-004`, `FL-006`, `FL-007` |
| ALIVE / 分镜 | `FL-001`, `FL-005`, `FL-008`, `FL-010` |
| 《如果当初》 | `FL-001`, `FL-005`, `FL-009`, `FL-010` |
| 未完成短分镜 | `FL-001`, `FL-002`, `FL-003`, `FL-004`, `FL-010` |

## 5. 验证规则

`scripts/validate_film_language_decision_matrix.py` 会检查：

- 矩阵至少覆盖 10 个 `decision_cards`。
- 覆盖 `mythic_epic / evidence_chain_thriller / screenplay_storyboard_hybrid / short_fragment_storyboard`。
- 每张卡必须包含景别、构图、摄影机、光源、声音、表演、执行和避免项。
- `shot_size`、`primary_movement`、`camera_height`、`camera_angle` 必须兼容 `schemas/shot-contract.schema.json`。
- 必须覆盖 `locked_static / lateral_track / slow_push_in / orbit / pov_handheld / tilt / dolly` 等核心选择。
- 不允许用“电影感即可”“高级感”“震撼”替代具体导演选择。

## 6. 下一步

这份矩阵应被用于三处：

1. `cinematic-director` 的 `film_language_choice`。
2. `shot-contract` 生成前的导演判断。
3. 独立回归任务中检查是否真的能按戏剧任务选视听语言。

项目级路由已补充为：

```text
docs/project-film-language-routing-v1.md
director-matrices/project-film-language-map.v1.json
```

项目路由负责先判断某个项目当前应该优先使用哪些 `FL-xxx` 决策，以及哪些决策会误导项目。
