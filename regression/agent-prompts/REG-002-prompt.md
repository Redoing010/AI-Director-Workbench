# REG-002 Independent Agent Prompt

regression_id: REG-002
skill_name: shengtu-director
save_output_to: regression/independent-results/REG-002-output.md

## Task

Use $shengtu-director at /Users/yu/.codex/skills/shengtu-director to solve this task: 我有一张《格萨尔王》魔域寄魂树 mood frame，现在要继续做视频。请不要只写一张漂亮图提示词，而是把它升级成能支持阿达斩寄魂树、鲁赞苏醒和终局对撞的场景生产资产包。

## Director Goal Probe

project_id: gesar-huoling
active_layers: asset_reference
required_next_gates: reference_transfer_exclusion
skill_owner: shengtu-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Treat the mood frame as a production-control problem: split identity, space, material, lighting map, hand-object action, style texture, and future clip handoff instead of writing one beautiful image prompt.

acceptance_evidence: Return reference roles with controls and must_not_control, plus the downstream shot/clip fields each asset can safely support.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-002-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
