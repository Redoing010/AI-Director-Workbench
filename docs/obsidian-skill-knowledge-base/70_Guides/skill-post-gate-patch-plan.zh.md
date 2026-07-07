# Post-Gate Patch Plan

tags: #post-gate-patch #skill-upgrade #blocked #zh

status: blocked_until_gate_closure

## 门禁后最小 patch 计划

这份说明对应 [[50_Operations/skill-post-gate-patch-plan.json|Skill Post-Gate Patch Plan]]，把 [[50_Operations/skill-patch-preview-registry.json|Skill Patch Preview Registry]] 和 [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]] 连接成未来门禁解除后的最小执行顺序。

当前 `skill_patch_allowed = False`，`current_write_allowed = false`。不要 patch installed skills，不要写 skill-upgrades/*/SKILL.md。

## 当前边界

- 这是 read-only execution plan，不是 installed skill patch。
- 它不能关闭 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009`。
- 它不能启用 runtime router。
- 它不能替代 explicit human patch authorization。

## Target Skills

| target skill | installed path | PQ ids | current write |
| --- | --- | --- | --- |
| `cinematic-director` | `/Users/yu/.codex/skills/cinematic-director/SKILL.md` | `PQ-001` | `false` |
| `yu-seedance-director` | `/Users/yu/.codex/skills/yu-seedance-director/SKILL.md` | `PQ-002, PQ-003` | `false` |
| `cinematic-deoil` | `/Users/yu/.codex/skills/cinematic-deoil/SKILL.md` | `PQ-004` | `false` |
| `dc-master` | `/Users/yu/.codex/skills/dc-master/SKILL.md` | `PQ-005` | `false` |

## Required Preconditions

- `REG-010`
- `REG-011`
- `REG-012`
- `REG-001`
- `REG-009`
- `skill_patch_allowed = True`
- `explicit human patch authorization`

## Post-Gate Phases

| phase | purpose |
| --- | --- |
| `verify_gate_closure` | Verify every upstream gate is actually closed before composing a diff. |
| `refresh_installed_skill_sources` | Read current installed SKILL.md files and verify anchors before diff composition. |
| `compose_minimal_patch_diff` | Compose a minimal anchored diff from preview blocks. |
| `run_patch_validation` | Run package and regression validators before any installed write. |
| `apply_after_explicit_authorization` | Apply to installed skills only after explicit authorization. |
| `post_apply_regression` | Regenerate audits and run no-regression checks after any authorized installed patch. |

## Forbidden Shortcuts

- `no installed skill write while blocked`
- `no skill-upgrades SKILL.md write while blocked`
- `no anchorless patch`
- `no provider fact patch without source refresh`
- `no completion claim`

## Validation

- `python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check`
- `python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py`
- `python3 scripts/validate_obsidian_skill_patch_preview.py`
- `python3 scripts/validate_obsidian_skill_gate_closure_board.py`
