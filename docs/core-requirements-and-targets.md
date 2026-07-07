# AI 导演创作系统总需求与目标

created_on: 2026-06-30  
status: core requirements v1  
source_basis: `multi-project-director-system-diagnosis.md` + `ai-video-creative-base-protocol-v1.md`

## 1. 一句话目标

建立一个跨项目的 AI 影视导演创作系统，能先判断项目当前卡在哪一层，再把作品从故事、分镜、资产、生成、QC、返修、续写一路推进，而不是把所有任务都误判成“写一个更漂亮的提示词”。

## 2. 真实需求

用户真正需要的不是四个更会写 prompt 的 skill，而是一套长期可用的导演生产机制。

这套机制必须做到：

1. 先诊断项目类型和当前阻塞层。
2. 再判断故事任务和镜头存在理由。
3. 再设计视听语言、场面调度、表演气息、光影和声音。
4. 再规划角色、场景、道具、UI、首尾帧等参考资产职责。
5. 再把上游设计编译成当前模型可执行的 clip contract。
6. 再经过平台/source gate，把 clip contract 转成可审计的运行包。
7. 再根据生成结果做 QC、返修和状态更新。

系统的核心价值不是一次性交付，而是让每次迭代都接在同一条生产链上。

## 3. 当前母样本

| 项目 | 系统训练价值 | 主要约束 |
| --- | --- | --- |
| 《格萨尔王》 | 史诗尺度、角色资产、参考图分责、真实光源、Seedance 执行 | 防止奇观堆叠、中心构图、无源神光、动作过载 |
| ALIVE / 分镜 | 现实证据链、UI 顺序、空间连续性、克制表演 | 防止 PPT / 录屏感、页面顺序错、咖啡厅变 romance filler |
| 《如果当初》 | 剧本因果、哲学结构、镜头时长、层级空间、道具机制 | 防止主题台词化、结构重写、时长漂移、动作逻辑断裂 |
| 雨夜路口短分镜 | 从片段到分镜再到 AI 视频路径 | 防止跳过分镜直接生成 |

这几个项目共同构成系统的最低训练面：史诗、现实证据链、长篇结构、短片段分镜。

## 4. 必须支持的项目类型

### 4.1 `mythic_epic`

代表项目：《格萨尔王》。

系统必须优先判断：

- 史诗感是否来自空间、动作、光源、人物代价，而不是形容词。
- 是否每个镜头只承担一个叙事任务。
- 是否有角色视觉锁和参考图职责分离。
- 是否需要拆成多个短 clip 才能生成。
- 光源是否有真实来源。

### 4.2 `evidence_chain_thriller`

代表项目：ALIVE / 分镜。

系统必须优先判断：

- 证据顺序是否准确。
- UI 是否只存在物理设备内部。
- 页面状态、手指动作、手机朝向是否连续。
- 异常是否藏在现实细节里，而不是变成奇观。
- 人物情绪是否通过呼吸、停顿、手指、眼眶、吞咽、眨眼表达。

### 4.3 `screenplay_storyboard_hybrid`

代表项目：《如果当初》。

系统必须优先判断：

- 当前问题是剧本因果、主题结构、镜头调度，还是生成执行。
- 每次修改是否保留当前结构，做手术式 patch。
- 总时长和镜头数是否重新核算。
- 哲学命题是否通过物件、空间、重复结构表达，而不是台词解释。
- 层级空间和触发机制是否清楚。

### 4.4 `short_fragment_storyboard`

代表项目：雨夜路口短分镜。

系统必须优先判断：

- 用户给定的镜头顺序是否要保留。
- 是否已具备分镜表字段。
- 是否需要先写 story diagnosis 和 visual bible。
- 是否能从 storyboard table 直接进入 clip generation plan。

## 5. 系统能力分层

| 层级 | 负责问题 | 典型输出 |
| --- | --- | --- |
| Intake / Diagnosis | 这是什么项目，现在卡在哪里 | `Project Diagnosis Card` |
| Story / Intent | 这个段落或镜头为什么存在 | 戏剧任务、可见变化、情绪曲线 |
| Director / Film Language | 应该怎么拍 | 景别、构图、运镜、光影、声音、表演气息 |
| Asset / Reference | 需要哪些生产资产 | 角色卡、场景图、道具图、UI 图、首尾帧、reference roles |
| Execution / Adapter | 怎么编译给模型 | `clip_contract`、Seedance / Sora / Veo / Runway / Kling 提示词 |
| Runtime / Source Gate | 是否能真的提交、用哪个平台、如何回传 | Seedance operator package、`submit_ready`、task/output capture |
| QC / Repair | 哪里失败，改什么 | failed layer、retake verdict、one variable repair |
| State / Memory | 下一次怎么继续 | accepted clip、observed end state、project canon |

## 6. 成功标准

一个输出只有满足这些条件，才算符合导演目标：

1. 说明项目类型。
2. 说明当前阻塞层。
3. 说明为什么不是立刻生成。
4. 说明段落或镜头的戏剧目的。
5. 说明观众必须看见的变化。
6. 说明人物情绪如何通过可见行为表达。
7. 说明景别、构图、镜头运动、光源、声音为什么这样选择。
8. 说明参考图分别控制什么，不能控制什么。
9. 判断单镜、分镜、clip 拆分是否合理。
10. 给出可执行的下一步。
11. 生成失败时能定位失败层，不乱加形容词。
12. 能记录并继承真实生成尾帧。

## 7. 非目标

当前阶段不做：

- 不直接做应用 UI。
- 不直接改四个 skill 的全部实现。
- 不把文档变成泛泛方法论。
- 不把所有项目统一成同一种提示词格式。
- 不用“电影感”“高级感”“震撼”替代可执行的导演判断。

当前阶段要做的是先把系统入口和判断标准稳定下来。

## 8. 四个 skill 的目标位置

| skill | 目标位置 |
| --- | --- |
| `cinematic-director` | 项目诊断、故事任务、视听语言、分镜与镜头合同 |
| `shengtu-director` | 角色/场景/道具/UI/首尾帧资产系统和参考职责 |
| `yu-seedance-director` | 模型执行编译、clip contract、生成状态与返修 |
| `seedance-2-operator` | Seedance 平台事实核验、运行包、异步任务、输出 URL、真实尾帧/状态回传 |
| `cinematic-deoil` | 真实光源、皮肤质感、摄影可信度和负面约束 QC |

四个 skill 的共同输入应是：

```text
Project Diagnosis Card
-> Shot / Asset / Clip Contract
-> Project State
```

而不是用户一句原始需求直接进入最终提示词。

## 9. 下一步交付顺序

1. `project-diagnosis-card.md`: 定义系统第一入口。状态：已完成 v1。
2. `schemas/shot-contract.schema.json`: 定义镜头合同。状态：已完成 v1。
3. `schemas/clip-state.schema.json`: 定义 clip 状态与 observed end state。状态：已完成 v1。
4. `schemas/retake-verdict.schema.json`: 定义失败诊断和返修对象。状态：已完成 v1。
5. 四个 skill 反向升级，让它们先读诊断卡。状态：已完成第一轮安装，下一步进行 forward-test。
6. `schemas/project-state.schema.json`: 定义项目状态、canon、参考注册表、phase gates 和 next action。状态：已完成 v1。
7. `schemas/agent-work-order.schema.json`: 定义 agent 每次推进的阶段工单。状态：已完成 v1。
8. `docs/agent-operating-protocol-v1.md`: 定义未来导演制片 agent 的运行协议。状态：已完成 v1。
9. `schemas/app-page-map.schema.json`: 定义应用页面到协议对象的读写边界。状态：已完成 v1。
10. `docs/app-interface-blueprint-v1.md`: 定义 Project Bible / Shot Lab / Reference Board / Prompt Compiler / QC Board / Retake Console / State Timeline。状态：已完成 v1。
11. `docs/multi-project-runtime-status-v1.md`: 定义 ALIVE / 如果当初如何进入同一套 project-state / work-order 运行时。状态：已完成 v1。
12. `schemas/project-diagnosis-card.schema.json` + `project-corpus/diagnosis-cards/*.json`: 定义并校验格萨尔、ALIVE、如果当初、未完成短分镜和资产系统的项目级诊断入口。状态：已完成 v1。
13. `docs/film-language-decision-matrix-v1.md` + `director-matrices/film-language-decision-matrix.v1.json`: 定义戏剧任务到景别、构图、运镜、光源、声音、表演和执行边界的导演决策矩阵。状态：已完成 v1。
14. `docs/project-film-language-routing-v1.md` + `director-matrices/project-film-language-map.v1.json`: 将项目诊断卡连接到具体 `FL-xxx` 视听语言决策，防止每次继续项目都重新临时判断。状态：已完成 v1。
15. `project-corpus/director-routing-packets/*.json`: 将诊断卡、项目路由和完整 `FL-xxx` 决策合成 agent 可直接读取的导演路由包。状态：已完成 v1。
16. `seedance-2-operator`: 增加 Seedance 2.0 运行层 skill，并接入 `yu-seedance compile package draft -> operator execution package` 验证链。状态：已完成 v1 初版，下一步做 source-gate 实战核验。

## 10. 最重要的判断原则

以后任何项目都先问：

```text
这个请求现在真正需要解决的是哪一层问题？
```

如果答案不是 `execution`，就不应直接进入生成提示词。

这就是整个导演系统的地基。
