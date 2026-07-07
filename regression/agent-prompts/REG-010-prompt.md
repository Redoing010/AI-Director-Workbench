# REG-010 Independent Agent Prompt

regression_id: REG-010
skill_name: shengtu-director
save_output_to: regression/independent-results/REG-010-output.md

## Task

Use $shengtu-director at /Users/yu/.codex/skills/shengtu-director to solve this task: 《如果当初》S005 要从 accepted S004 的 CUT TO WHITE 白闪尾帧恢复到暴雨十字路口。请设计 S005 的 reference role map / asset delta：白闪首帧、雨夜路口空间、陈默湿西装身份、湿合同、红灯倒计时、口袋手机震动各自控制什么、不能控制什么。重点：手机只控制震动和物理存在，不控制屏幕内容；S006 才处理手机屏幕信息。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: asset_reference
required_next_gates: reference_role_registry, accepted_continuation_compiler
skill_owner: shengtu-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Separate the S005 asset roles so the white flash, rain crosswalk, wet suit, wet contract, countdown light, and pocket-phone vibration cannot leak S006 phone-screen content.

acceptance_evidence: Return reference role controls and must_not_control for every asset, especially phone vibration versus phone UI content.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-010-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
