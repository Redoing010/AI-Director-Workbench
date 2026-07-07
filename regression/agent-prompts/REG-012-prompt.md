# REG-012 Independent Agent Prompt

regression_id: REG-012
skill_name: cinematic-deoil
save_output_to: regression/independent-results/REG-012-output.md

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
- Save the final answer to `regression/independent-results/REG-012-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
