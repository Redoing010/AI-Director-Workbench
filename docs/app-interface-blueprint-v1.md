# AI 视频创作应用接口蓝图 v1

created_on: 2026-07-01  
status: app-interface contract draft  
depends_on: `docs/agent-operating-protocol-v1.md`

## 1. 定位

应用层不是提示词编辑器，而是 AI 视频创作操作系统的可视化入口。每个页面都必须对应真实协议对象，不能绕过 `project-state`、`agent-work-order`、`shot-contract`、`clip-state` 和 `retake-verdict`。

```text
Project Bible
-> Shot Lab
-> Reference Board
-> Prompt Compiler
-> QC Board
-> Retake Console
-> State Timeline
```

页面之间通过状态对象连接，而不是通过复制 prompt 文本连接。

## 2. 页面与数据对象

| page_id | 页面 | 读取 | 写入 | 主要职责 |
| --- | --- | --- | --- | --- |
| `project_bible` | Project Bible | `project-state`, `director-routing-packet` | `project-state.global_locks`, `reference_registry` | 项目规则、角色/场景/视觉 bible、全局约束 |
| `shot_lab` | Shot Lab | `project-state`, `director-routing-packet`, `shot-contract` | `shot-contract`, `agent-work-order` | 镜头存在理由、视听语言、分镜和阶段门禁 |
| `reference_board` | Reference Board | `project-state`, `production-asset-package` | `reference_registry`, `production-asset-package` | 身份、场景、道具、UI、首尾帧分职责管理 |
| `prompt_compiler` | Prompt Compiler | `director-routing-packet`, `shot-contract`, `production-asset-package`, `agent-work-order` | `clip-state` | 当前 unresolved clip 编译 |
| `qc_board` | QC Board | `director-routing-packet`, `clip-state`, generated result | `retake-verdict`, `observed_end_state` | 生成结果 QC、失败层诊断 |
| `retake_console` | Retake Console | `director-routing-packet`, `retake-verdict`, `clip-state` | retake work order, rejected take state | 单变量返修、重抽或拆镜 |
| `state_timeline` | State Timeline | all state artifacts, `director-routing-packet` | `project-state.next_action` | canon、accepted clips、rejected takes、下一步 |

## 3. 页面门禁

| page_id | 进入条件 | 禁止行为 |
| --- | --- | --- |
| `project_bible` | project_id 已建立 | 不直接编译视频 prompt |
| `shot_lab` | project type 和 blocker 已诊断 | 不越过资产缺口直接进入执行 |
| `reference_board` | asset intent 已明确 | 不让一张参考控制多个主层 |
| `prompt_compiler` | `execution_contract_locked` 通过 | 不编译未来 clip，不从 planned tail frame 续写 |
| `qc_board` | 有生成结果、截图或失败说明 | 不用形容词覆盖失败层 |
| `retake_console` | retake-verdict 已有 failed layer | 不一次改 story/action/camera/light/identity |
| `state_timeline` | project-state 存在 | 不把 rejected take 写入 canon |

## 4. 应用交互原则

1. 用户点击“继续”时，应用先打开 `State Timeline`，读取 `project-state.next_action`。
2. 应用必须先读取当前项目的 `director-routing-packet`，再允许创建 shot contract、work order 或 prompt package。
3. 用户点击“生成当前镜头”时，应用必须确认 `Prompt Compiler` 的 gate 已通过。
4. 用户上传失败视频时，应用进入 `QC Board`，不直接进入重抽。
5. 用户拖入参考图时，应用进入 `Reference Board`，必须选择 `controls` 和 `must_not_control`。
6. 用户修改故事或删角色时，应用回到 `Shot Lab` 或 `Project Bible`，同步清理状态和参考。
7. 用户想做下一 clip 时，应用检查上一 clip 是否 accepted，且是否有 `observed_end_state`。

## 5. App Page Map

应用实现可以读取：

```text
schemas/app-page-map.schema.json
app-interface/examples/gesar-app-page-map.s014.json
app-interface/exports/director-routing-packet.current.json
```

`app-page-map` 不定义 UI 视觉样式，而定义页面和协议对象之间的读写边界。
`director-routing-packet.current.json` 不替代 `project-state`，它把项目诊断卡、视听语言矩阵和 agent 工单读取规则合成当前应用可用的导演入口。

## 6. 最小产品形态

第一版应用不需要复杂 UI，最小可用形态可以是：

1. 左侧项目状态与页面导航。
2. 中间当前页面编辑区。
3. 右侧 gate / next_action / validation panel。
4. 底部 artifact path 和运行日志。

但无论 UI 多简单，都必须遵守：

```text
page action -> agent-work-order -> skill route -> artifact -> project-state update
```

不能回退成：

```text
textarea prompt -> generate
```

## 7. 下一步

应用层下一步应该先做数据驱动原型：

- 加载 `project-state`。
- 根据 `app-page-map` 渲染页面列表。
- 显示当前 phase gates。
- 允许生成 `agent-work-order`。
- 调用本地验证脚本确认 artifact 合法。

之后再考虑视觉设计和交互细节。
