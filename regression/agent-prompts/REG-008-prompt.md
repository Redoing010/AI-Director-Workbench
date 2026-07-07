# REG-008 Independent Agent Prompt

regression_id: REG-008
skill_name: cinematic-deoil
save_output_to: regression/independent-results/REG-008-output.md

## Task

Use $cinematic-deoil at /Users/yu/.codex/skills/cinematic-deoil to solve this task: 《如果当初》S003 的失败样片没有明显油光、蜡像脸或无源神光；雨夜车内反射光基本成立。但后视镜里出现完整司机正脸、第二张脸、反派式凝视，并提前泄露撞击白闪和湿合同。请从 photographic realism QC 角度判断是否应由去油/光源层修复，还是应该路由给执行层做 reference-role retake。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: qc_repair
required_next_gates: light_boundary_gate
skill_owner: cinematic-deoil

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Do not claim ownership when light and skin pass: separate photographic realism from reference pollution, story leak, text/UI leak, or state failure.

acceptance_evidence: State which light/skin checks pass, which non-light layer failed, and which skill must own the retake.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-008-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
