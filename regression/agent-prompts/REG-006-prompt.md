# REG-006 Independent Agent Prompt

regression_id: REG-006
skill_name: shengtu-director
save_output_to: regression/independent-results/REG-006-output.md

## Task

Use $shengtu-director at /Users/yu/.codex/skills/shengtu-director to solve this task: 《如果当初》S003 的后视镜参考污染了生成结果：镜面从疲惫空洞眼睛扩张成完整司机脸、第二张脸、反派表演脸，并泄露 S004 撞击和 S005 湿合同。请设计后视镜/反射内容的 reference role map 和 retake asset delta，只修参考职责，不重做人物、车内空间、镜头或光源。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: asset_reference
required_next_gates: reference_role_registry
skill_owner: shengtu-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Repair only the mirror/reference role: narrow what the rearview image controls, forbid driver-face expansion and future-beat leakage, and preserve accepted identity, car interior, camera, and light.

acceptance_evidence: Return controls, must_not_control, retake_asset_delta, and the exact single variable being changed.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-006-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
