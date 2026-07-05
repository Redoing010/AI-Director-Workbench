# 中文环境强化

tags: #zh #app-sync #skills #search

status: chinese_environment_strengthening_v1

## 用途

这份说明定义中文任务如何进入 Obsidian Skill 知识库：中文任务短语先进入 [[50_Operations/skill-query-aliases.json|Skill Query Aliases]]，再映射到 canonical query、Skill object、invocation packet、template、example 和 evidence path。

canonical query 是系统内部检索字段，不是用户需要书写的语言。用户可以继续使用中文描述导演判断、分镜、Seedance 续写、去油光、参考图边界、表演微动作和资料核验。

## 当前边界

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 这不是 runtime router。
- 这不是 installed skill patch。
- 中文匹配只允许作为 read-only retrieval 和人机协作提示。

## 高优先级中文任务族

- 项目诊断、导演判断、镜头为什么存在、观众应该看见什么变化。
- 分镜设计、分镜工作坊、长剧本拆镜、场次节奏。
- 当前片段、Seedance 续写、首尾帧、不要提前打开下一场。
- 去油光、假反光、蜡感皮肤、浮光、真实光源。
- 参考图边界、角色身份、道具控制什么、不能继承什么。
- 表演微动作、目标障碍、可行动作、可见终点。
- 资料时效、官方来源、供应商参数、Do Not Infer。
- 版权边界、肖像授权、参考图来源、logo 风险、声音授权。

## 失败处理

如果中文短语没有稳定命中，不要启用 runtime router，也不要让弱全文检索直接执行。先补充中文 alias、roundtrip fixture、source-claim routing fixture 或 mixed Chinese search fixture。
