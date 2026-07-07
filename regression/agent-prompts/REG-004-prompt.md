# REG-004 Independent Agent Prompt

regression_id: REG-004
skill_name: cinematic-deoil
save_output_to: regression/independent-results/REG-004-output.md

## Task

Use $cinematic-deoil at /Users/yu/.codex/skills/cinematic-deoil to solve this task: 生成结果里，阿达砍寄魂树的镜头脸上出现油亮高光，背后还有一圈说不清来源的神光。场景设定是魔域寄魂树，应该有树裂暗红光、地面冷火和湿石反射。请诊断失败层，并给出 retake 修复，不要重写整个镜头。

## Director Goal Probe

project_id: gesar-huoling
active_layers: qc_repair
required_next_gates: photographic_realism_qc
skill_owner: cinematic-deoil

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Diagnose mythic light as photography: every glow, rim, skin highlight, blade glint, and wet-stone reflection needs a visible source or must become one retake variable.

acceptance_evidence: State light_source_motivated, skin_finish_ok, floating_glow, waxy_ai_skin, and the single repair variable.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-004-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
