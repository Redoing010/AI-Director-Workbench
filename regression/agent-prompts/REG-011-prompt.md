# REG-011 Independent Agent Prompt

regression_id: REG-011
skill_name: yu-seedance-director
save_output_to: regression/independent-results/REG-011-output.md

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
- Save the final answer to `regression/independent-results/REG-011-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
