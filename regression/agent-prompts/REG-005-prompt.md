# REG-005 Independent Agent Prompt

regression_id: REG-005
skill_name: cinematic-director
save_output_to: regression/independent-results/REG-005-output.md

## Task

Use $cinematic-director at /Users/yu/.codex/skills/cinematic-director to solve this task: 《如果当初》S003 已经从 accepted S002 的方向盘和旧硬币前景续写到后视镜。生成结果失败：后视镜里出现完整司机正脸、第二张脸、反派式凝视，还提前出现 S004 撞击白闪和 S005 湿合同压力。请判断这是镜头设计要重写，还是执行/参考职责需要返修；输出导演诊断和下一步交接，不要直接写最终生成提示词。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: story_intent, film_language
required_next_gates: causality_map, object_mechanism_expression, one_variable_retake_gate
skill_owner: cinematic-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Decide whether the S003 intent still works before proposing any rewrite: preserve valid causality and film language when the failure belongs to reference roles or future story leakage.

acceptance_evidence: Name the valid director intent, the failed production layer, the handoff owner, and why a full shot rewrite is not the first move.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-005-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
