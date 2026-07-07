# 项目到视听语言决策路由 v1

created_on: 2026-07-01  
status: project film-language routing v1  
machine_source: `director-matrices/project-film-language-map.v1.json`  
validator: `python3 scripts/validate_project_film_language_map.py` + `python3 scripts/validate_director_routing_packets.py`

## 1. 这份路由解决什么

`film-language-decision-matrix` 已经回答了“某类戏剧任务应该怎么拍”。但 agent 继续某个具体项目时，还需要先知道：

```text
当前项目最可能使用哪些 FL 决策？
哪些 FL 决策会误导项目？
当前阶段是否能直接生成，还是只能做导演判断、资产支持或 retake 边界？
```

因此这份路由把 `Project Diagnosis Card` 连接到 `Film-Language Decision Matrix`。

## 2. 路由总览

| project_id | project_type | current_stage | primary route | secondary route | 当前用途 |
| --- | --- | --- | --- | --- | --- |
| `gesar-huoling` | `mythic_epic` | `generation_review` | `FL-003`, `FL-004` | `FL-006`, `FL-007` | 动作因果、动作端点、史诗命运、污染/魔域 |
| `alive` | `evidence_chain_thriller` | `clip_compile` | `FL-008`, `FL-001` | `FL-010`, `FL-005` | 物理手机证据、第一次意识到现实否认 |
| `if-then-chenzhen` | `screenplay_storyboard_hybrid` | `retake` | `FL-009`, `FL-001` | `FL-005`, `FL-010` | 物件责任、后视镜意识压力、关系/阈值 |
| `unfinished-short-storyboard` | `short_fragment_storyboard` | `intake` | `FL-002`, `FL-001` | `FL-003`, `FL-010` | 最小地理、情绪转折、短动作/阈值 |
| `production-asset-system` | `asset_system` | `asset_planning` | `FL-002`, `FL-003` | `FL-006`, `FL-008` | 资产支持空间、动作、史诗场景、物理 UI |

## 3. 使用规则

1. 先读项目诊断卡，再读本路由。
2. `route_type = director_decision` 时，可以进入 shot / storyboard 设计。
3. `route_type = retake_boundary` 时，先判断 shot contract 是否有效；有效则交给执行层 retake，不重写镜头。
4. `route_type = asset_support` 时，不生成镜头，只生产能支持未来视听决策的资产。
5. `do_not_use` 比 `secondary_decisions` 优先：如果某个决策会误导项目，宁可保守回到诊断卡。

## 4. 例子

ALIVE B02：

```text
Project Diagnosis Card -> alive
route -> FL-008 evidence_denial_physical_ui
director decision -> 物理手机、UI screen-content-only、右侧窗光、手指停顿
handoff -> yu-seedance-director 只编译当前 B02-POV-A
```

《如果当初》S003：

```text
Project Diagnosis Card -> if-then-chenzhen
route -> retake_boundary
primary decision -> FL-001 first_realization
but failure layer -> reference_roles / story_leak
handoff -> yu-seedance-director mirror_reflection_lock
S004 remains blocked
```

格萨尔阿达斩树：

```text
Project Diagnosis Card -> gesar-huoling
route -> FL-003 force_generation + FL-004 action_result
director decision -> 发力和结果分开
handoff -> yu-seedance-director 当前 clip 只做一个动作端点
```

## 5. 验证规则

`scripts/validate_project_film_language_map.py` 会检查：

- 每张项目诊断卡都有路由。
- 每个 `decision_id` 都存在于 `film-language-decision-matrix`。
- 非 `asset_support` 路由的项目类型必须被对应 FL 决策支持。
- 每条路由必须有 `do_not_use`，防止误用导演方法。
- 路由必须包含 handoff guard，避免从视听判断直接跳到生成。

## 6. 生成导演路由包

路由表不是最终给 agent 直接读的唯一形态。当前已新增生成器：

```bash
python3 scripts/generate_director_routing_packets.py
```

它会输出：

```text
project-corpus/director-routing-packets/<project_id>.director-routing-packet.json
```

每个 packet 包含：

- 项目诊断快照。
- route type 和 route intent。
- primary / secondary `FL-xxx` 决策。
- 每个决策的景别、构图、运镜、光源、声音、表演和执行边界。
- `do_not_use`，防止误用导演方法。
- machine guards，防止过早生成、跳过诊断卡或从计划尾帧续写。

这些 packet 是未来 agent 的导演入口：先读 packet，再决定是否进入 shot contract、asset support、retake boundary 或执行层交接。
