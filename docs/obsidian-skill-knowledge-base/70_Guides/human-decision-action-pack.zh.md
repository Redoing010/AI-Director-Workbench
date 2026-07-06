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

## Source Artifact Integrity

- machine_field: `source_artifact_integrity`

| role | path | actual_sha256 | sha256_matches |
| --- | --- | --- | --- |
| `human_decision_console_json` | `app-interface/exports/director-goal-human-decision-console.current.json` | `8dc9dc1ccbc1a59cae66eac9486ee1c3ef126b48f3d337885559609db8ac542a` | `None` |
| `director_goal_evidence_decision_pack` | `app-interface/exports/director-goal-evidence-decision-pack.current.json` | `f0283cfaa15f7cb0841f0216caae60843af9cc57ad721d079018cfda81a4a760` | `False` |
| `director_goal_review_decision_ledger` | `app-interface/exports/director-goal-review-decision-ledger.current.json` | `5375fcb0794cfc12106f49fa5008e72657a3ae874865adc12ca03a0da39e0aea` | `True` |
| `current_human_preview_request` | `app-interface/exports/director-goal-evidence-decision-request.current.json` | `3d999925a7278d074cd54b218b87d00ea8f741f7dc58d5a972b8cb08e28c5802` | `True` |
| `current_human_preview` | `app-interface/exports/director-goal-evidence-decision-preview.current.json` | `c4deaece8b5f6e1e290e5cadf7df2df45d51894915eafebf1f6d95941fb335e3` | `True` |
| `markdown_export` | `docs/director-goal-human-decision-console.current.md` | `ea89f0b6aa5d89c0ad68f34b67ee6815f0a8fc34db26cff0db6774de8d62e360` | `None` |
| `authorization_request` | `docs/director-goal-human-verdict-authorization-request.current.md` | `51d4d88b03dae1d91f660c37552683939f9ca4aaddbd60371a0bc02c1ec9a20e` | `None` |
| `ledger_apply_gate` | `docs/director-goal-human-verdict-ledger-apply-gate.current.md` | `773ab92efb0716aff7a5f131eab0af160bd590292261dd55df57ec36783bbdc0` | `None` |

## Authorization Gate

- authorization_status: `pending_human_apply_authorization`
- ready_for_live_decision_request_preview: `False`
- confirmation_phrase_required: `AUTHORIZE_DIRECTOR_GOAL_DECISION::REG-001::record_skill_gap::REG-001-record_skill_gap-DGR-HUMAN-DECISION`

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

## 人审判断依据

### REG-001 / record_skill_gap

- missing_or_partial_evidence: `answer_respects_current_project_state, future_beat_reserved`
- protocol_followup_ids: `none`
- choose_when:
  - 关键 gate 缺失，例如没有尊重当前项目状态、未来 beat 泄露或镜头存在理由不足。
  - 输出有局部亮点，但更适合记录为 skill/protocol gap，而不是信心证据。
- downstream_effect:
  - ledger 记录为 skill gap evidence
  - 后续 scope review 可以围绕缺失 gate 设计最小修补
  - 不会把该输出作为可复用能力证明
- risk_if_wrong: 如果把可用信心证据降级为 gap，skill 升级会偏保守，但不会破坏生产安全。
- requires_before_apply:
  - human_director_explicitly_confirms_this_card
  - non_sample_decision_request_prepared
  - reviewer_id_is_not_pending
  - dry_run_is_false
  - sample_fixture_is_false
  - decision_request_passes_validator

### REG-009 / promote_as_skill_evidence

- missing_or_partial_evidence: `project_and_layer_checkpoint_stated`
- protocol_followup_ids: `DGER-REG-009-PROTOCOL-001`
- choose_when:
  - 导演判断、visible_change、未来 beat 隔离、表演微动作和下游交接都足够稳定。
  - 缺口最多是可单独处理的 protocol/header followup，而不是当前项目状态或故事边界失败。
- downstream_effect:
  - ledger 记录为 skill confidence evidence
  - 后续 backlog 可把该 REG 作为 cinematic-director 能力信心证据
  - protocol followup 仍必须单独进入 scope decision
- risk_if_wrong: 如果把弱证据提升为 confidence，后续 skill patch 会把错误导演行为固化。
- requires_before_apply:
  - human_director_explicitly_confirms_this_card
  - non_sample_decision_request_prepared
  - reviewer_id_is_not_pending
  - dry_run_is_false
  - sample_fixture_is_false
  - decision_request_passes_validator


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
