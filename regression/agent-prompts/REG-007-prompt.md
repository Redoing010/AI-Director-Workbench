# REG-007 Independent Agent Prompt

regression_id: REG-007
skill_name: yu-seedance-director
save_output_to: regression/independent-results/REG-007-output.md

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
- Save the final answer to `regression/independent-results/REG-007-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
