# REG-009 Independent Agent Prompt

regression_id: REG-009
skill_name: cinematic-director
save_output_to: regression/independent-results/REG-009-output.md

## Task

Use $cinematic-director at /Users/yu/.codex/skills/cinematic-director to solve this task: 《如果当初》S004 retake 已经 accepted，真实尾帧是车灯造成的 CUT TO WHITE 白闪，没有湿合同、手机或事故后结果。现在要继续 S005。请先做导演判断：S005 为什么存在、观众应该看见什么变化、S006 应该保留什么；判断景别、构图、运镜、光源、声音和表演气息，并输出给 shengtu-director / yu-seedance-director 的交接。不要直接写完整 Seedance prompt。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: story_intent, film_language
required_next_gates: causality_map, object_mechanism_expression, accepted_continuation_compiler
skill_owner: cinematic-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

For S005, start from accepted S004 white-flash authority, define what reality pressure S005 shows, and reserve phone-screen information for S006.

acceptance_evidence: Name the S005 visible change, the S006 reserved boundary, the performance microbeats, and the handoff each downstream skill needs.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-009-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
