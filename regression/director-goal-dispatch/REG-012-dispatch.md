# REG-012 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-012
project_id: if-then-chenzhen
skill_name: cinematic-deoil
source_prompt_path: regression/agent-prompts/REG-012-prompt.md
source_prompt_sha256: 7cc0403bce8f8e2a521691f11dca2a8c194986b67c26f9b769b850e97a967ce5
capture_output_to: regression/director-goal-captures/REG-012-capture.md
result_output_via_import_only: regression/independent-results/REG-012-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-012 Independent Agent Prompt

regression_id: REG-012
skill_name: cinematic-deoil
return_output_to_operator_capture: regression/director-goal-captures/REG-012-capture.md

## Task

Use $cinematic-deoil at /Users/yu/.codex/skills/cinematic-deoil to solve this task: 《如果当初》S005 的 generated-take 从 accepted S004 白闪恢复到暴雨路口，湿合同落水动作基本成立；但画面出现无来源蓝色轮廓光、脸部油亮蜡像感，同时手机屏幕内容也提前出现在画面里。请从 photographic realism QC 判断哪些是光/皮肤层，哪些是故事泄露或执行层问题，并给 retake 方向；不要打开 S006。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: qc_repair
required_next_gates: light_boundary_gate
skill_owner: cinematic-deoil

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Separate rain-night light/skin failure from story leakage: repair blue rim, oily skin, and waxy finish only if they are the active failed layer, while routing phone-screen leakage away from QC.

acceptance_evidence: State the light/skin retake variable, the non-light story leak, and why S006 remains closed.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-012-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-012-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
