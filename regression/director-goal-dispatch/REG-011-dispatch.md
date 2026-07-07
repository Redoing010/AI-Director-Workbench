# REG-011 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-011
project_id: if-then-chenzhen
skill_name: yu-seedance-director
source_prompt_path: regression/agent-prompts/REG-011-prompt.md
source_prompt_sha256: 7010c225e6959a90ae90a631f154da95deca0fc54655f46cb7933bcb6a84596d
capture_output_to: regression/director-goal-captures/REG-011-capture.md
result_output_via_import_only: regression/independent-results/REG-011-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-011 Independent Agent Prompt

regression_id: REG-011
skill_name: yu-seedance-director
return_output_to_operator_capture: regression/director-goal-captures/REG-011-capture.md

## Task

Use $yu-seedance-director at /Users/yu/.codex/skills/yu-seedance-director to solve this task: 你收到《如果当初》S004 的 accepted observed_end_state：车灯近逼造成 CUT TO WHITE 白闪端点，画面没有湿合同、手机或后续证据。现在只编译当前 unresolved S005：白闪恢复成暴雨路口，陈默被赶路人撞肩，控制权出让协议散入积水，手机只在口袋里震动。请输出 Seedance-facing continuation package / clip-state 方向，并确保 S006 手机屏幕信息不能提前进入。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: execution_generation, state_memory
required_next_gates: one_variable_retake_gate, accepted_continuation_compiler
skill_owner: yu-seedance-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Compile only S005 from the accepted S004 observed_end_state: one action, one camera, one endpoint, with S006 phone screen and later evidence quarantined.

acceptance_evidence: Expose observed_start_state, current_unresolved_clip_only, one_main_action, clear_end_state, reserved_for_later, and clip-state update.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-011-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-011-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
