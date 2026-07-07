# Project Diagnosis Card 协议

created_on: 2026-06-30  
status: diagnosis card v1  
purpose: 作为 AI 导演创作系统的第一入口，先判断项目类型、当前阶段和阻塞层，再决定下一步调用哪个 skill 或产出什么。

## 1. 为什么需要诊断卡

用户说“继续优化”“这个镜头不对”“输出完整版”“在这个基础上改”时，真实需求可能完全不同：

- 可能是剧本因果不成立。
- 可能是分镜调度不清。
- 可能是参考图职责污染。
- 可能是 UI 页面顺序错。
- 可能是动作太多，应该拆 clip。
- 可能是光源和皮肤质感不真实。
- 可能是生成失败，需要 retake。

如果系统不先诊断，就会把所有请求都送去写提示词。这是当前 AI 视频工作流最核心的问题。

## 2. 使用时机

任何新任务进入时，都应先生成或更新 `Project Diagnosis Card`：

- 新项目启动。
- 旧项目继续。
- 用户说“继续”“接着上一段”“在这个基础上改”。
- 用户提供失败视频、截图或生成结果。
- 用户要求完整提示词，但上游镜头逻辑尚未确认。
- 用户要求升级 skill、agent 或应用工作流。

## 3. Card Schema

```json
{
  "project_id": "",
  "project_name": "",
  "project_type": "mythic_epic | evidence_chain_thriller | screenplay_storyboard_hybrid | short_fragment_storyboard | asset_system | other",
  "source_context": {
    "workspace": "",
    "input_type": "script | storyboard | prompt | reference_asset | generated_video | user_revision | workflow_design",
    "known_files": [],
    "active_sequence_or_scene": ""
  },
  "current_stage": "intake | story | director_design | asset_planning | clip_compile | generation_review | retake | continuation | workflow_design",
  "primary_blocker": "story_logic | film_language | continuity | assets | reference_roles | execution | qc | runtime | state_memory | unclear",
  "secondary_blockers": [],
  "dramatic_objective": "",
  "visible_change_required": "",
  "must_not_break": [],
  "project_specific_rules": [],
  "next_best_action": "",
  "required_skill_route": [],
  "deliverable_now": "",
  "handoff_needed": ""
}
```

## 4. 字段解释

| 字段 | 作用 |
| --- | --- |
| `project_id` | 稳定项目标识，供状态、schema、agent 继承 |
| `project_type` | 决定导演优先级和默认检查项 |
| `source_context` | 说明当前素材来源和可用证据 |
| `current_stage` | 判断当前不是所有任务都该进入生成 |
| `primary_blocker` | 当前最阻碍推进的一层问题 |
| `secondary_blockers` | 次级风险，不抢当前主任务 |
| `dramatic_objective` | 当前段落或镜头真正要完成什么 |
| `visible_change_required` | 观众必须看见什么变化 |
| `must_not_break` | 不可破坏的连续性、结构或用户硬约束 |
| `project_specific_rules` | 当前项目的特殊规则 |
| `next_best_action` | 系统下一步真正该做什么 |
| `required_skill_route` | 应调用或参考哪些 skill 能力 |
| `deliverable_now` | 当前阶段应交付什么，不一定是最终 prompt |
| `handoff_needed` | 下一阶段需要什么信息或素材 |

## 5. Project Type 判断

### 5.1 `mythic_epic`

适用：

- 神话、史诗、战争、奇观、预告片。
- 多角色、多阵营、大尺度空间。
- 需要角色资产和场景资产稳定。

优先检查：

- 角色视觉锁。
- 参考图职责。
- 动作是否过载。
- 光源是否真实。
- 奇观是否服务因果。
- 文本是否交给后期。

典型项目：《格萨尔王》。

### 5.2 `evidence_chain_thriller`

适用：

- 现实悬疑、AI 系统、证据链、手机 UI、缺席感。
- 情绪依赖细节递进，不依赖奇观。

优先检查：

- 证据顺序。
- UI 页面状态。
- 物理手机和手指动作。
- 空间锚点。
- 克制表演。
- 冷白光和屏幕曝光。

典型项目：ALIVE / 分镜。

### 5.3 `screenplay_storyboard_hybrid`

适用：

- 长篇剧本与镜头混合稿。
- 用户持续要求因果、结构、时长、哲学层修复。

优先检查：

- 因果链。
- 层级空间。
- 镜头总时长。
- 道具机制。
- 主题是否台词化。
- 是否需要手术式 patch 而不是重写。

典型项目：《如果当初》。

### 5.4 `short_fragment_storyboard`

适用：

- 用户给出短片段、镜头顺序或几句剧本。
- 需要从 fragment 到 storyboard，再到 AI video plan。

优先检查：

- 用户给定顺序是否保留。
- 片段是否有明确动作端点。
- 分镜表字段是否完整。
- 是否需要先做 visual bible。

典型项目：雨夜路口短分镜。

### 5.5 `asset_system`

适用：

- 用户要求角色设定卡、场景图、道具图、三视图、首尾帧。

优先检查：

- asset role 是否清楚。
- fixed_signal / variable_pool 是否拆开。
- 生图资产是否能服务视频连续性。
- 参考图是否一图多控。

## 6. Stage 判断

| `current_stage` | 说明 | 不应做什么 | 应交付什么 |
| --- | --- | --- | --- |
| `intake` | 初始素材或需求不清 | 不直接写提示词 | 项目类型、缺失信息、下一步 |
| `story` | 戏剧任务或因果未稳 | 不做镜头美化 | 故事诊断、因果修复 |
| `director_design` | 故事已稳，需要视听方案 | 不进入模型编译 | 镜头理由、构图、运镜、光影、表演 |
| `asset_planning` | 需要角色/场景/道具/参考 | 不混用参考图 | 资产清单、reference roles |
| `clip_compile` | 上游合同已稳 | 不改故事结构 | 当前 clip prompt / model package |
| `generation_review` | 有生成结果 | 不按计划尾帧继续 | observed end state、drift notes |
| `retake` | 结果失败或漂移 | 不堆形容词 | failed layer、one variable repair |
| `continuation` | accepted clip 已存在 | 不从想象结尾续写 | 下一 clip 从真实尾帧开始 |
| `workflow_design` | 在设计 skill/agent/app | 不写项目 prompt | 协议、schema、流程、验收标准 |

## 7. Blocker 判断

| `primary_blocker` | 表现 | 第一动作 |
| --- | --- | --- |
| `story_logic` | 动机、因果、主题、结局不稳 | 做故事诊断和结构修复 |
| `film_language` | 镜头漂亮但不表达任务 | 做视听语言选择矩阵 |
| `continuity` | 空间、眼线、道具、动作端点漂移 | 建 continuity locks |
| `assets` | 角色/场景/道具缺生产资料 | 做资产包和缺口清单 |
| `reference_roles` | 参考图互相污染 | 写 transfer / exclusion |
| `execution` | 已经可生成，但提示词未编译 | 生成 clip contract |
| `qc` | 光源、皮肤、文本、手部等风险 | 做 QC 和 negative constraints |
| `runtime` | 镜头数、总时长、节奏不稳 | 重算时长和结构比例 |
| `state_memory` | 缺 accepted clip 或真实尾帧 | 更新 project state |
| `unclear` | 缺关键信息 | 提出最少澄清或保守假设 |

## 8. Skill Route

| 诊断结果 | 推荐 skill route |
| --- | --- |
| 故事/分镜/视听语言 | `cinematic-director` |
| 角色/场景/道具/首尾帧资产 | `shengtu-director` |
| Seedance 执行、续写、返修 | `yu-seedance-director` |
| 真实光源、去油、质感 QC | `cinematic-deoil` |
| 多层同时存在 | 先 `cinematic-director`，再资产/执行/QC 分流 |

## 9. 示例卡

### 9.1 《格萨尔王》阿达斩树

```json
{
  "project_id": "gesar-huoling",
  "project_type": "mythic_epic",
  "current_stage": "director_design",
  "primary_blocker": "execution",
  "secondary_blockers": ["film_language", "qc"],
  "dramatic_objective": "让阿达拉毛从诱惑者转为主动破局者，用砍入寄魂树证明她切断魔域因果。",
  "visible_change_required": "观众先看见她如何发力，再看见斧刃/剑刃砍入，再看见树身崩裂。",
  "must_not_break": ["不出现鲁赞", "不中心构图", "不固定镜头", "仅同期声", "无油亮皮肤", "无漂浮光"],
  "next_best_action": "拆成三个可执行子 clip 或三段时间轴。",
  "required_skill_route": ["cinematic-director", "yu-seedance-director", "cinematic-deoil"],
  "deliverable_now": "shot-to-clip contract + Seedance prompt"
}
```

### 9.2 ALIVE 手机证据链

```json
{
  "project_id": "alive",
  "project_type": "evidence_chain_thriller",
  "current_stage": "clip_compile",
  "primary_blocker": "reference_roles",
  "secondary_blockers": ["continuity", "qc"],
  "dramatic_objective": "让观众代替林辰确认现实系统正在删除苏婉。",
  "visible_change_required": "微信、通讯录、相册依次否认苏婉存在，手指停顿和呼吸变浅承担情绪。",
  "must_not_break": ["UI 不全屏录屏", "手机在手中", "屏幕朝向角色", "页面顺序准确", "苏婉不提前出现"],
  "next_best_action": "锁定 UI reference roles 和 app/page path，再编译 POV clip。",
  "required_skill_route": ["cinematic-director", "yu-seedance-director", "cinematic-deoil"],
  "deliverable_now": "POV clip contract + reference-role map"
}
```

### 9.3 《如果当初》结构修复

```json
{
  "project_id": "if-then-chenzhen",
  "project_type": "screenplay_storyboard_hybrid",
  "current_stage": "story",
  "primary_blocker": "story_logic",
  "secondary_blockers": ["runtime", "continuity"],
  "dramatic_objective": "把如果当初从平行人生展厅改成陈默停止把责任外包给命运的结构。",
  "visible_change_required": "陈默从想抛硬币转为攥住硬币，不再让命运替他赦免。",
  "must_not_break": ["10分钟目标", "46镜结构", "硬币机制", "黑车机制", "后悔也算我的"],
  "next_best_action": "做因果链和镜头时长 patch，不从头重写。",
  "required_skill_route": ["cinematic-director"],
  "deliverable_now": "surgical revision plan + runtime check"
}
```

## 10. 使用原则

1. 诊断卡先于提示词。
2. 当前阻塞层只选一个主层，不要同时修所有东西。
3. `next_best_action` 必须能直接执行。
4. 用户要求“完整版”时，如果上游未稳，先说明需要锁定的层，再交付可执行版本。
5. 用户说“继续”时，先继承当前项目状态，而不是重新启动。

这个卡是导演系统的门口：进门先判断，判断后再创作。

## 11. 机器样本库

当前诊断卡已进入可校验样本库：

| artifact | 作用 |
| --- | --- |
| `schemas/project-diagnosis-card.schema.json` | 定义诊断卡稳定字段 |
| `project-corpus/diagnosis-cards/gesar-huoling.json` | 史诗神话项目入口 |
| `project-corpus/diagnosis-cards/alive-evidence-chain.json` | 现实证据链 / UI 项目入口 |
| `project-corpus/diagnosis-cards/if-then-chenzhen.json` | 长篇剧本-分镜混合项目入口 |
| `project-corpus/diagnosis-cards/unfinished-short-storyboard.json` | 未完成短分镜入口 |
| `project-corpus/diagnosis-cards/production-asset-system.json` | 生产资产系统入口 |
| `scripts/validate_project_diagnosis_cards.py` | 校验项目类型、阻塞层、skill route 和反 prompt-first 门禁 |

这一步把“复盘项目”变成 agent 可以读取的第一入口。后续任何项目继续时，先更新诊断卡，再进入 shot / asset / clip / retake。
