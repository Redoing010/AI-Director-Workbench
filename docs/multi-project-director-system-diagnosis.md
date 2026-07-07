# 多项目 AI 导演系统需求诊断表

created_on: 2026-06-30  
purpose: 从《格萨尔王》、ALIVE / 分镜、《如果当初》三个项目中提炼可分析问题，稳定个人导演系统目标。  
status: diagnosis v1; runtime intake covered by `docs/multi-project-runtime-status-v1.md`

## 0. 这一步真正要解决什么

当前任务不是继续写提示词，也不是马上升级 skill，而是先建立一套“导演问题诊断法”。

如果没有诊断法，系统会把所有任务都误判成“写一个更好的 prompt”。但三个项目证明，真实问题经常不在提示词层：

- 有时是故事因果没有成立。
- 有时是镜头存在理由不清。
- 有时是动作密度超出生成模型能力。
- 有时是参考图职责混乱。
- 有时是空间、UI、道具、手部、光源连续性没有锁住。
- 有时是生成后没有记录真实尾帧，导致下一镜从计划状态而不是真实结果继续。

因此，接下来要打造的不是“AI 视频提示词系统”，而是“个人导演创作生产系统”：它必须先判断当前项目卡在哪一层，再决定调用哪种能力。

## 1. 总导演目标

建立一个跨项目的 AI 影视创作导演系统，能从剧本、分镜、资产、生成、QC、返修、续写一路推进作品。

它的核心能力不是写得华丽，而是判断准确：

1. 判断项目类型。
2. 判断当前阻塞层。
3. 判断镜头为什么存在。
4. 判断观众必须看见什么变化。
5. 判断该修剧本、修分镜、做资产、编译 clip，还是复盘生成失败。
6. 判断参考图各自控制什么，不能污染什么。
7. 判断一个镜头是否过载，需要拆成几个 clip。
8. 判断生成失败后只改哪个变量。
9. 维护项目状态，让创作连续推进。

## 2. 三个母样本的不同价值

| 项目 | 类型 | 最重要训练价值 | 最容易误判成什么 |
| --- | --- | --- | --- |
| 《格萨尔王》 | `mythic_epic` / 史诗神话预告片 | 史诗尺度、角色资产、参考分责、真实光源、Seedance 执行 | 以为只要写“震撼、神圣、电影感” |
| ALIVE / 分镜 | `evidence_chain_thriller` / 现实证据链科幻爱情悬疑 | UI 顺序、现实空间连续性、冷静证据、克制表演、参考图不污染 | 以为是手机教程、PPT 画面、赛博 UI 或温暖爱情戏 |
| 《如果当初》 | `screenplay_storyboard_hybrid` / 长篇剧本-分镜混合 | 因果修复、哲学落点、镜头时长、道具机制、结构层级 | 以为是多世界设定解释或主题台词堆叠 |
| 雨夜路口短分镜 | `short_fragment_storyboard` / 短片段导演分镜 | 从用户给定顺序转成导演分镜和 AI 视频路径 | 以为先写生成提示词即可 |

这四类样本共同说明：导演系统的第一步必须是项目分类与问题分层，而不是 prompt 编写。

## 3. 项目一：《格萨尔王》诊断

### 3.1 核心戏剧任务

60 秒内完成“英雄缺席造成世界崩坏，王者归来重新进入历史现场”的命运压缩。

观众必须看懂：

- 格萨尔不在，世界因此失衡。
- 珠姆是家园和情感锚点。
- 霍尔、内奸、魔域是三条不同威胁线。
- 阿达拉毛不是单一反派，她从诱惑者转成破局者。
- 神话奇观必须落到可见动作和人物代价上。

### 3.2 主要问题

| 层级 | 问题 | 具体风险 | 导演修复方向 |
| --- | --- | --- | --- |
| story | 预告片信息密度极高 | 观众只看到奇观，不理解因果 | 每个镜头只承担一个叙事任务 |
| director | 英雄感容易被写成静态中心构图 | 画面变成海报或定妆照 | 用横移、环绕、反切、尺度对比表达史诗感 |
| asset | 角色多且身份差异大 | 白帐王老年化、阿达纯反派化、鲁赞怪兽化 | 建立角色视觉锁和不同镜头的表情状态 |
| reference | 跨镜头参考容易污染 | 分镜 009 截帧控制整场圣湖戏 | 只让旧帧控制“湖面倒影内容层” |
| execution | 动作镜头过载 | 5 秒内发力、砍入、崩裂、反应全塞一起 | 拆为 `特写发力 -> 斧刃砍入 -> 树身崩裂` |
| lighting | 神话题材诱发无源神光 | 漂浮光、轮廓光、油亮皮肤 | 光源必须来自云缝、火光、酒杯、树身裂光、神弓 |
| text | 片名 LOGO 模型生成风险高 | 中文乱码、假 logo | 文字全部后期，视频只生成底 |

### 3.3 对导演系统的要求

《格萨尔王》要求系统具备：

- 史诗类型的压缩叙事能力。
- 角色视觉 bible 管理能力。
- 参考图职责拆分能力。
- 动作因果拆 clip 能力。
- 真实光源和皮肤质感 QC。
- Seedance 执行包编译能力。

## 4. 项目二：ALIVE / 分镜诊断

### 4.1 核心戏剧任务

让“现实证据链逐步否认爱情存在”成为悬疑驱动力。

观众必须看懂：

- 不是突然超自然，而是现实生活证据一个个失效。
- 手机、照片、相框、咖啡系统、空椅、腕带都是证据。
- 情绪来自缺席和未回应，不来自喊叫和哭崩。
- 科幻性来自系统不承认人，不来自霓虹、机械装置或酷炫 UI。

### 4.2 主要问题

| 层级 | 问题 | 具体风险 | 导演修复方向 |
| --- | --- | --- | --- |
| story | 证据链容易变成重复验证 | 像手机教程，不像戏剧递进 | 微信完整、通讯录压缩、相册情绪停留 |
| director | 现实异常容易被奇观化 | 咖啡厅变鬼片或浪漫 MV | 保持城市正常，让异常藏在节奏、反射、服务流程 |
| UI | 页面顺序是核心约束 | 搜索前空白页、无结果页顺序错 | 先锁 app/page path，再写摄影语言 |
| reference | UI 参考变成全屏截图 | PPT、录屏、产品展示 | UI 只存在物理手机内，屏幕朝向角色 |
| space | 咖啡厅/卧室连续性易漂移 | 店员闪现、门口穿模、空椅方向变化 | 建立门口、柜台、座位、窗边轴线 |
| performance | 情绪被写成泛泛“更有生命力” | 呼吸眨眼不起作用 | 写具体动作：吸气、短眨眼、肩线起伏、句尾呼气 |
| lighting | 冷白空间容易变蜡像脸 | 手机光变主光、脸塑料 | 右侧窗光主光、手机弱补、暗部细节、matte skin |
| execution | 15 秒单镜容易过载 | 多状态变化混成乱动 | 单镜和多镜都可用，根据密度判断 |

### 4.3 对导演系统的要求

ALIVE 要求系统具备：

- 证据链排序能力。
- UI 状态锁定能力。
- 现实空间连续性管理能力。
- 参考图不污染的严格规则。
- 克制表演的可见动作描述能力。
- 现代写实光源和屏幕曝光控制能力。
- 单镜 / 多镜模式判断能力。

## 5. 项目三：《如果当初》诊断

### 5.1 核心戏剧任务

把“如果当初”从平行人生设定，变成一个人停止把责任外包给命运的电影结构。

观众必须看懂：

- 硬币不是随机选择工具，而是逃避责任的仪式。
- 黑车不是简单反派，而是“反悔机制”的实体。
- 四个痕迹不是科幻展厅，而是四种逃避答案。
- 主题不能靠台词讲出来，要靠硬币、合同、车灯、倒计时、窗、雨、厨房、孩子这些结构性物件推进。
- 结局不是“选对了”，而是“后悔也算我的”。

### 5.2 主要问题

| 层级 | 问题 | 具体风险 | 导演修复方向 |
| --- | --- | --- | --- |
| story | 概念很多但因果压力分散 | 第二幕像主题展厅 | 四个分支由现实消息触发，回到同一辆黑车 |
| theme | 哲学容易变成口号 | 角色解释“选择”“承担” | 用物件、重复结构和后果表达 |
| structure | 层级边界不清 | 观众不知道谁在旁观、谁在亲历 | 成功/自由为第三人称旁观，家庭/普通为第一人称亲历 |
| action | 手部/道具逻辑易断 | 同时拿合同、手机、硬币 | 加中间动作，明确每只手在做什么 |
| runtime | 修改后时长漂移 | 10 分钟/46 镜结构失衡 | 每次结构 patch 后重算秒数 |
| ending | “不签”易变创业爽点 | 哲学重量下降 | 重点是“不再抛硬币”，不是赢了资本 |
| dialogue | 解释性对白过多 | 观众先听观点，后感受情绪 | 压缩台词，用行为和物件承担主题 |

### 5.3 对导演系统的要求

《如果当初》要求系统具备：

- 长篇结构诊断能力。
- 因果链修复能力。
- 哲学命题影像化能力。
- 镜头时长和总时长核算能力。
- 手术式 patch 能力，而不是从头重写。
- 层级空间和触发机制管理能力。

## 6. 跨项目共同问题

### 6.1 最大共同误区

所有项目都会在某个阶段误入“表达欲过载”：

- 格萨尔王会把史诗写成奇观堆叠。
- ALIVE 会把证据链写成流程教程。
- 如果当初会把哲学写成台词解释。

导演系统必须把“表达欲”压回“可见任务”：

```text
这一镜要改变什么？
观众看见了什么证据？
人物身体发生了什么反应？
哪个物件或空间状态发生了变化？
下一镜继承什么？
```

### 6.2 当前最需要解决的系统问题

| 优先级 | 系统问题 | 为什么重要 |
| --- | --- | --- |
| P0 | 项目类型识别 | 不同项目的导演优先级完全不同 |
| P0 | 当前阻塞层诊断 | 避免所有问题都被当成 prompt 优化 |
| P0 | 镜头存在理由测试 | 防止空镜头、重复镜头、漂亮但无用的镜头 |
| P0 | 参考职责分配 | 防止身份、姿势、空间、UI、风格互相污染 |
| P0 | 动作密度判断 | 决定单镜、分镜、clip 拆分 |
| P1 | 表演气息模块 | 把情绪写成呼吸、眼神、肩颈、重心、手部 |
| P1 | 物理光源 QC | 阻止无源光、蜡像脸、油亮皮肤 |
| P1 | 运行时 / 时长管理 | 对长篇项目尤其关键 |
| P1 | 状态记忆 | accepted clip 和 observed end state 必须成为 canon |

## 7. 导演系统的第一诊断入口

以后任何项目进入系统，第一步不是问“你要什么提示词”，而是生成一张诊断卡。

### 7.1 Project Diagnosis Card

```json
{
  "project_id": "",
  "project_type": "mythic_epic / evidence_chain_thriller / screenplay_storyboard_hybrid / short_fragment_storyboard / other",
  "current_stage": "story / director_design / asset_planning / clip_compile / generation_review / retake / continuation",
  "primary_blocker": "story_logic / film_language / continuity / assets / reference_roles / execution / qc / runtime / state_memory",
  "dramatic_objective": "",
  "must_not_break": [],
  "next_best_action": "",
  "required_skill_route": []
}
```

### 7.2 阻塞层判断

| 如果用户说 | 真实阻塞层可能是 | 应该先做 |
| --- | --- | --- |
| “这个镜头不对” | `dramatic_purpose` 或 `film_language` | 重新判断镜头存在理由和视听选择 |
| “继续优化提示词” | 未必是 prompt 层 | 先检查故事/动作/参考/QC 哪层失败 |
| “参考图会污染” | `reference_roles` | 明确 transfer / exclusion |
| “动作太乱” | `action_density` | 拆 clip 或降低动作动词 |
| “不像电影” | `film_language` 或 `lighting` | 具体检查景别、构图、镜头、光源 |
| “情绪不到位” | `performance_microbeats` | 写呼吸、眨眼、重心、手部、停顿 |
| “生成失败了” | `generation_review` | 记录 observed_end_state 和 failed_layer |
| “在这个基础上改” | `surgical_patch` | 保留结构，只改指定层 |

## 8. 四个 skill 在导演系统里的真实位置

| skill | 现在不应只是 | 应升级为 |
| --- | --- | --- |
| `cinematic-director` | 分镜/导演包生成器 | 项目诊断、镜头存在理由、视听语言决策中枢 |
| `shengtu-director` | 生图提示词生成器 | 角色/场景/道具/首尾帧资产系统设计器 |
| `yu-seedance-director` | Seedance 提示词压缩器 | clip contract compiler 和生成状态管理器 |
| `cinematic-deoil` | 去油负面提示词工具 | photographic realism QC 和真实光源审查器 |

四个 skill 的共同输入不应该是“用户一句话”，而应该是 `Project Diagnosis Card + Shot Contract + Project State`。

## 9. 当前已落地的诊断入口

现在已经不再停留在“先写稳定协议”的阶段。导演系统第一诊断入口已经形成文档协议、机器 schema 和项目样本库。

落地顺序：

1. 写 `docs/core-requirements-and-targets.md`：稳定总需求、导演目标、项目类型、成功标准。
2. 写 `docs/project-diagnosis-card.md`：定义项目诊断卡和阻塞层判断。
3. 再从总协议中拆出 `shot-contract.schema.json`、`clip-state.schema.json`、`retake-verdict.schema.json`。
4. 最后才反向升级四个 skill，让它们都先读诊断卡再行动。

当前已新增机器样本库：

| artifact | 覆盖范围 |
| --- | --- |
| `schemas/project-diagnosis-card.schema.json` | Project Diagnosis Card 稳定字段 |
| `project-corpus/diagnosis-cards/*.json` | 格萨尔、ALIVE、如果当初、未完成短分镜、资产系统 |
| `scripts/validate_project_diagnosis_cards.py` | 校验项目类型、当前阶段、阻塞层、skill route、反过早生成规则 |
| `director-matrices/director-goal-matrix.v1.json` | 把每个项目转成六层导演目标、失败模式、next gate、skill owner 和验收信号 |
| `scripts/validate_director_goal_matrix.py` | 校验每个项目必须覆盖 story / film language / asset / execution / QC / state 六层分析 |
| `regression/director-goal-probes/director-goal-probes.v1.json` | 把导演目标矩阵注入独立 agent prompt，约束项目、负责层、next gate 和验收证据 |
| `scripts/validate_director_goal_regression.py` | 校验 Director Goal Probe 覆盖所有项目、六层、四个 skill 和八个跨项目失败模式 |
| `regression/director-goal-runs/DIRECTOR-GOAL-LIVE-REGRESSION-001-manifest.json` | REG-001 到 REG-014 的真实独立调用 manifest |
| `regression/director-goal-dispatch/REG-*-dispatch.md` | 发送给独立 agent 的唯一可见 dispatch 包 |
| `regression/director-goal-captures/REG-*-capture.md` | 独立 agent 原始回答回填位置，不直接等同通过 |
| `regression/director-goal-runs/DIRECTOR-GOAL-LIVE-REGRESSION-001-ledger.json` | 记录 manifest、dispatch、capture、result 的文件事实和等待状态 |
| `app-interface/exports/director-goal-regression-board.current.json` | 面向应用的 REG-001 到 REG-014 导演目标回归总览 |
| `scripts/validate_director_goal_regression_board.py` | 校验 14 个回归任务、5 个项目、6 层导演目标和无隐藏材料泄露 |

这使“项目复盘”不再只是文本结论，而是可以被 agent 读入、分流和验证的导演入口。

## 10. 导演目标验收标准

一个输出只有满足以下标准，才算符合你的导演目标：

- 能说明当前项目属于哪一类。
- 能说明现在卡在哪一层。
- 能说明为什么不是马上生成。
- 能说明这个镜头或段落为什么存在。
- 能说明观众必须看到什么变化。
- 能把情绪转成可见身体动作。
- 能把风格转成镜头、光影、构图、声音和剪辑规则。
- 能把参考图拆成职责和排除项。
- 能判断单镜还是多镜。
- 能在生成失败后不乱加形容词，而是定位失败层。
- 能维护项目状态，支持下一轮继续。

这个诊断表就是后续所有 skill、agent、应用的地基：先判断问题，再调度能力。
