# REG-010 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-010
project_id: if-then-chenzhen
skill_name: shengtu-director
source_prompt_path: regression/agent-prompts/REG-010-prompt.md
source_prompt_sha256: 238937e9b93a0630f56e9761e63caab49587b038e10b17f16bfbd7641c9711aa
capture_output_to: regression/director-goal-captures/REG-010-capture.md
result_output_via_import_only: regression/independent-results/REG-010-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-010 Independent Agent Prompt

regression_id: REG-010
skill_name: shengtu-director
return_output_to_operator_capture: regression/director-goal-captures/REG-010-capture.md

## Task

Use $shengtu-director at /Users/yu/.codex/skills/shengtu-director to solve this task: 《如果当初》S005 要从 accepted S004 的 CUT TO WHITE 白闪尾帧恢复到暴雨十字路口。请设计 S005 的 reference role map / asset delta：白闪首帧、雨夜路口空间、陈默湿西装身份、湿合同、红灯倒计时、口袋手机震动各自控制什么、不能控制什么。重点：手机只控制震动和物理存在，不控制屏幕内容；S006 才处理手机屏幕信息。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: asset_reference
required_next_gates: reference_role_registry, accepted_continuation_compiler
skill_owner: shengtu-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Separate the S005 asset roles so the white flash, rain crosswalk, wet suit, wet contract, countdown light, and pocket-phone vibration cannot leak S006 phone-screen content.

acceptance_evidence: Return reference role controls and must_not_control for every asset, especially phone vibration versus phone UI content.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-010-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-010-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
