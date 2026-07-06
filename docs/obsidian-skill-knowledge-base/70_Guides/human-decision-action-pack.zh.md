# 人工决策动作包

tags: #human-decision #action-pack #obsidian #skills #zh

status: human_decision_action_pack_v1

## 当前状态

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 状态：`awaiting_human_director_decisions`
- 待人工决策：`REG-001, REG-009`
- 这是 dry-run preview 动作包，不是人工决策 ledger。
- 只生成 dry-run preview。
- 不要写 decision ledger。
- 不要 patch installed skills。

## 推荐决策

| REG | skill | recommended outcome | action | confidence |
| --- | --- | --- | --- | --- |
| `REG-001` | `cinematic-director` | `record_skill_gap` | `prepare_human_decision_preview` | `medium_gap_confirmed` |
| `REG-009` | `cinematic-director` | `promote_as_skill_evidence` | `prepare_human_decision_preview` | `high_with_protocol_followup` |

## 操作边界

- REG-001 推荐 `record_skill_gap`，用于记录 skill/protocol gap。
- REG-009 推荐 `promote_as_skill_evidence`，用于记录 cinematic-director 信心证据，但仍保留 protocol followup。
- 任何 live ledger apply 都必须由独立的显式 apply 动作触发。
- 本动作包不能写 canon、不能写 independent-results、不能生成 prompt、不能改 installed skills。

## Dry-Run Preview 摘要

| REG | dry_run | applied | target ledger | next action |
| --- | --- | --- | --- | --- |
| `REG-001` | `True` | `False` | `app-interface/exports/director-goal-review-decision-ledger.current.json` | Dry run only; review the decision preview before recording a human director judgement. |
| `REG-009` | `True` | `False` | `app-interface/exports/director-goal-review-decision-ledger.current.json` | Dry run only; review the decision preview before recording a human director judgement. |

## 预览命令

```bash
python3 scripts/generate_director_goal_human_decision_request.py --regression-id REG-001 --review-outcome record_skill_gap
python3 scripts/validate_director_goal_human_decision_request.py
python3 scripts/generate_director_goal_human_decision_request.py --regression-id REG-009 --review-outcome promote_as_skill_evidence
python3 scripts/validate_director_goal_human_decision_request.py
python3 scripts/validate_director_goal_human_decision_console.py
python3 scripts/generate_obsidian_human_decision_action_pack.py --check
python3 scripts/validate_obsidian_human_decision_action_pack.py
```

## 验证

```bash
python3 scripts/generate_obsidian_human_decision_action_pack.py --check
python3 scripts/validate_obsidian_human_decision_action_pack.py
```
