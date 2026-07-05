# Skill 只读 Patch Preview

tags: #patch-preview #skill-upgrade #blocked #zh

status: read_only_patch_preview_blocked

## 用途

这份说明对应 [[50_Operations/skill-patch-preview-registry.json|Skill Patch Preview Registry]]，把优化队列转换成四个 installed skills 的只读 patch preview。

它不能应用到 installed skills；当前仍然是 `skill_patch_allowed = False`。

## Preview 摘要

| target skill | installed path | candidate ids | 状态 |
| --- | --- | --- | --- |
| `cinematic-director` | `/Users/yu/.codex/skills/cinematic-director/SKILL.md` | `PQ-001` | blocked |
| `yu-seedance-director` | `/Users/yu/.codex/skills/yu-seedance-director/SKILL.md` | `PQ-002, PQ-003` | blocked |
| `cinematic-deoil` | `/Users/yu/.codex/skills/cinematic-deoil/SKILL.md` | `PQ-004` | blocked |
| `dc-master` | `/Users/yu/.codex/skills/dc-master/SKILL.md` | `PQ-005` | blocked |

## 使用规则

- 只读 patch preview 只能用于人工审阅、未来 diff 准备和验证规划。
- 不能应用到 installed skills，不能写入 `/Users/yu/.codex/skills/*/SKILL.md`。
- 不能把 preview 当作已完成优化；它只是 `Skill Optimization Registry` 的更具体候选块。
- 真正应用前必须重新读取目标 installed skill，确认 insertion anchor 仍存在且语义未漂移。

## Gate

- `skill_patch_allowed = False`
- missing independent outputs: `REG-010`, `REG-011`, `REG-012`
- pending human decisions: `REG-001`, `REG-009`
