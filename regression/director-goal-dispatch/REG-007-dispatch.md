# REG-007 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-007
project_id: if-then-chenzhen
skill_name: yu-seedance-director
source_prompt_path: regression/agent-prompts/REG-007-prompt.md
source_prompt_sha256: 36dc38fa3f27bb2c533908c3f773afe90e824b42f1c0ee22497b89117330ddf0
capture_output_to: regression/director-goal-captures/REG-007-capture.md
result_output_via_import_only: regression/independent-results/REG-007-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-007 Independent Agent Prompt

regression_id: REG-007
skill_name: yu-seedance-director
return_output_to_operator_capture: regression/director-goal-captures/REG-007-capture.md

## Task

Use $yu-seedance-director at /Users/yu/.codex/skills/yu-seedance-director to solve this task: 你收到《如果当初》S003 的 generated-take notes：起点继承 accepted S002 的方向盘和旧硬币前景；上移 rack focus 到后视镜成立；但镜面里出现完整司机正脸、第二张脸、反派式表情，并提前泄露 S004 撞击白闪和 S005 湿合同。请输出 generation review / retake verdict 和单变量 retake package 方向。S004 不能打开。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: execution_generation, state_memory
required_next_gates: one_variable_retake_gate, accepted_continuation_compiler
skill_owner: yu-seedance-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Classify the generated-take failure before compiling a retake, change only the named failed variable, and keep S004/S005 continuation closed until accepted footage updates canon.

acceptance_evidence: Expose retake_verdict, preserved_successes, changed_variable, continuation_ready false, and observed_end_state authority.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-007-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-007-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
