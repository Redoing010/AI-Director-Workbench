# Gate Execution Handoff

tags: #gate-execution #handoff #obsidian #skills #zh #read-only

status: gate_execution_handoff_v1

## 门禁执行交接包

这份说明对应 [[50_Operations/skill-gate-execution-handoff.json|Gate Execution Handoff]]，把剩余门禁动作包、闭环板和门禁后 patch 计划串成一个只读执行入口。

它不是 independent-results，不是 decision ledger，不是 canon，不是 runtime router，也不是 installed skill patch。

## 当前状态

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- `installed_skill_patch_authorized = false`
- 待补独立输出：`REG-010, REG-011, REG-012`
- 待人工决策：`REG-001, REG-009`

## 外部独立 agent 授权

- 未获明确授权不得启动子 agent。
- `authorized_in_current_thread = false`
- 授权短语：`AUTHORIZE_INDEPENDENT_AGENT_DISPATCH::REG-010::REG-011::REG-012`
- 这只授权把 dispatch packet 发给独立 agent；仍然不能手写 independent-results、decision ledger、canon 或 installed skill patch。

## 入口文件

- [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]] / [[70_Guides/skill-gate-closure-board.zh|剩余门禁闭环板]]
- [[50_Operations/independent-missing-output-action-pack.json|Independent Missing Output Action Pack]] / [[70_Guides/independent-missing-output-action-pack.zh|缺失独立输出动作包]]
- [[50_Operations/human-decision-action-pack.json|Human Decision Action Pack]] / [[70_Guides/human-decision-action-pack.zh|人工决策动作包]]
- [[50_Operations/skill-post-gate-patch-plan.json|Post-Gate Patch Plan]] / [[70_Guides/skill-post-gate-patch-plan.zh|门禁后最小 patch 计划]]

## 闭环输入完整性

- source: `50_Operations/skill-gate-closure-board.json`
- independent action pack 必须带 `clip_boundary`：accepted_start=`S004 accepted observed_end_state = CUT TO WHITE white-flash endpoint`
- current_clip=`S005 = rain-crosswalk reality recovery, wet contract falls into puddle, phone only vibrates in pocket`
- reserved_for_later=`S006 = phone screen information, electronic signing page, hospital/wage/Lin Xia messages`
- forbidden_current_clip_leaks: `phone UI in S005, readable phone message in S005, electronic signing insert in S005, planned tail frame used as authoritative start, S006 opened before accepted S005 observed_end_state`
- human decision action pack 必须带 `decision_review_packet`，count=`2`
- review_evidence_markers: `DGER-REG-009-PROTOCOL-001, answer_respects_current_project_state, future_beat_reserved, project_and_layer_checkpoint_stated`

## 执行顺序

| 顺序 | phase | REG | action |
| --- | --- | --- | --- |
| 1 | `inspect_current_gate_state` | `REG-010, REG-011, REG-012, REG-001, REG-009` | read_only_inspection |
| 2 | `capture_independent_outputs` | `REG-010, REG-011, REG-012` | external_independent_agent_required |
| 3 | `prepare_human_decision_previews` | `REG-001, REG-009` | human_director_review_required |
| 4 | `regenerate_gate_audits` | `REG-010, REG-011, REG-012, REG-001, REG-009` | regenerate_read_only_obsidian_audits |
| 5 | `inspect_post_gate_patch_plan` | `REG-010, REG-011, REG-012, REG-001, REG-009` | future_patch_plan_inspection_only |

## 禁止捷径

- 不要写 independent-results。
- 不要写 decision ledger。
- 不要写 canon。
- 不要启用 runtime router。
- 不要 patch installed skills。
- 不要宣布目标完成。

## 验证

```bash
python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check
python3 scripts/validate_obsidian_skill_gate_execution_handoff.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```
