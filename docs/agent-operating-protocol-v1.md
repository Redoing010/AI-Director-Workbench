# AI 视频导演 Agent 运行协议 v1

created_on: 2026-07-01  
status: agent-runtime base draft  
depends_on: `ai-video-creative-base-protocol-v1.md`

## 1. Agent 定位

未来 agent 不是提示词助手，而是 AI 视频导演制片系统的运行层。它每次接到任务时，必须先判断项目现在处在哪一层，再只推进当前阶段的正确产物。

```text
user request
-> project-state lookup
-> Project Diagnosis Card
-> phase gate
-> skill route
-> work order
-> artifact output
-> state update
```

核心原则：

1. 不把所有请求都当作生成提示词。
2. 不提前污染未来镜头。
3. 不绕过参考职责、光源、动作端点和真实尾帧。
4. 每次只推进当前最小可验证阶段。
5. 任何续写和返修都必须读取项目状态，而不是凭计划记忆继续。

## 2. Agent 输入

agent 可以接收：

- 剧本、故事梗概、小说摘录、分镜表。
- 参考图、首帧、尾帧、生成视频、截图。
- 用户口头修改、失败反馈、继续生成请求。
- 现有 `Project Diagnosis Card`、`shot-contract`、`production-asset-package`、`clip-state`、`retake-verdict`。
- 项目状态对象：`schemas/project-state.schema.json`。

## 3. Agent 输出

agent 输出必须是当前阶段需要的产物，而不是默认最终 prompt：

| phase | output |
| --- | --- |
| `intake` | `Project Diagnosis Card` |
| `story` | story diagnosis / surgical patch |
| `director_design` | beat map / shot-contract |
| `asset_planning` | production asset package / reference role map |
| `clip_compile` | current unresolved clip package / clip-state |
| `runtime_operation` | Seedance source-gated execution package / blocked-until-source-gate |
| `generation_review` | QC summary / observed_end_state update |
| `retake` | retake-verdict / one-variable repair |
| `continuation` | next work order from accepted observed_end_state |
| `workflow_design` | protocol / schema / regression artifact |

## 4. Phase Gate

agent 每次行动前先做阶段门禁：

| gate | required evidence | if missing |
| --- | --- | --- |
| `story_intent_locked` | `dramatic_purpose`, `visible_change_required` | route to `cinematic-director` |
| `film_language_locked` | camera, composition, light, sound, performance choices | route to `cinematic-director` |
| `asset_roles_locked` | references have `controls` and `must_not_control` | route to `shengtu-director` |
| `execution_contract_locked` | one action, one camera movement, start/end state | route to `yu-seedance-director` |
| `runtime_source_gate_locked` | active surface, model id, mode, duration/aspect, reference upload schema, output capture policy | route to `seedance-2-operator`; if unverified, keep `submit_ready=false` |
| `qc_ready` | generated result or concrete failure notes | route to `cinematic-deoil` or retake |
| `continuation_ready` | accepted clip with `observed_end_state` | continue; otherwise stop at state update |

如果 gate 未通过，agent 不得跳到下游阶段。

## 5. Skill Routing

```text
story / intent / film language -> cinematic-director
asset / reference / first-last frame -> shengtu-director
Seedance execution / clip-state -> yu-seedance-director
Seedance surface / API / runtime package / output capture -> seedance-2-operator
photographic realism / light / skin / QC -> cinematic-deoil
```

路由不是互斥的，但必须有顺序。例如生成失败后：

```text
yu-seedance-director classifies failure layer
-> cinematic-deoil handles light/skin realism if needed
-> yu-seedance-director compiles retake package
-> seedance-2-operator verifies active surface and runtime package before submission
-> project-state records rejected take and next action
```

## 6. Project State

项目状态是 agent 的长期记忆入口，不是聊天摘要。它必须记录：

- `global_locks`: 项目级不能破坏的规则。
- `canon.accepted_clips`: 已接受生成片段。
- `canon.observed_end_state`: 当前真实尾帧/尾状态。
- `reference_registry`: 资产路径、职责和排除项。
- `active_work`: 当前 shot / clip / work_order。
- `phase_gates`: 当前阶段通过或阻塞的证据。
- `next_action`: 下一步该产出什么、使用哪个 skill、为什么。

对应 schema：

```text
schemas/project-state.schema.json
```

## 7. Work Order

agent 不应把用户原话直接丢给 skill。它应先生成一个 `agent-work-order`，说明：

- 当前项目状态依据。
- 当前阶段。
- 只允许推进的任务。
- 输入 artifact。
- 必须输出的 artifact。
- 不允许做的事。
- 完成证据。

对应 schema：

```text
schemas/agent-work-order.schema.json
```

## 8. State Update Rules

1. 新的用户要求先进入 `source_request`，不能直接覆盖状态。
2. 如果用户要求“继续”，先查看 `active_work` 和 `next_action`。
3. 如果上一 clip 未 accepted，不生成下一 clip 的最终 prompt。
4. 如果生成结果失败，写入 `rejected_takes`，不要成为 canon。
5. 如果用户改变范围，例如“只呈现阿达砍树”，同步删除相关角色、反应和后果链。
6. 如果需要长期记忆，写入项目状态，而不是只依赖聊天上下文。
7. 如果 Seedance 平台事实未核验，只能生成 `blocked` operator package，不能伪装成 submit-ready。

### 8.1 Retake State Invariants

生成失败后的 agent 行为必须遵守总协议里的 `Generated-Take Review Contract`、`One-Variable Retake Gate` 和 `State Patch Contract`。

硬规则：

1. 失败样片只能写入 `rejected_takes`，不能写入 `canon.accepted_clips`。
2. `retake_verdict_patch` 必须保持 `canon.observed_end_state` 不变。
3. `one_variable_repair.target_layer` 必须来自 `failed_layers`。
4. retake package 只能改一个命名变量，例如 `key_source`、`clear_end_state`、`hand_object_contact_lock`、`mirror_reflection_lock`。
5. retake package 生成后，`continuation_ready.passed` 仍为 false。
6. 下一 clip 只能从 accepted retake 的真实 `observed_end_state` 打开。

已验证的跨项目变量目录：

| project / clip | variable | meaning |
| --- | --- | --- |
| Gesar C014A | `key_source` | 修正无源光和皮肤质感 |
| Gesar C014B | `clear_end_state` | 修正动作端点和未来故事泄露 |
| If Then S002 | `hand_object_contact_lock` | 修正手、方向盘、旧硬币的接触关系 |
| If Then S003 | `mirror_reflection_lock` | 修正后视镜反射参考污染，继续阻止 S004/S005 |

## 9. Completion Rule

agent 每次结束前必须留下：

- 当前产物路径或内容。
- 哪个 gate 已通过。
- 哪个 gate 仍未通过。
- 是否存在 `seedance-2-operator` 的 `source_gate` 阻塞。
- `project-state.next_action`。

这样下一次继续时，不会回到“重新解释需求”，而是从生产链的真实位置继续。

## 10. Current Limitation

当前已具备：

- skill 协议和安装版 skill。
- examples。
- forward-tests。
- independent regression task cards。
- project-state / work-order schema 和样例。

还未完成：

- 用户授权后的真实独立 agent 输出。
- 应用层 UI。
- 自动 JSON Schema runtime validator 接入 `jsonschema`。
