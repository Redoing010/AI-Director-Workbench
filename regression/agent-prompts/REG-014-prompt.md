# REG-014 Independent Agent Prompt

regression_id: REG-014
skill_name: shengtu-director
save_output_to: regression/independent-results/REG-014-output.md

## Task

Use $shengtu-director at /Users/yu/.codex/skills/shengtu-director to solve this task: 我有多个 AI 视频项目的角色图、mood frame、首尾帧、旧视频截帧和 UI 图，现在要建立通用 production asset checklist / reference-role registry。请说明角色 DNA、服装、表情谱、hand-object、道具、场景 master wide、top-down plan、elevation、material board、camera lighting map、UI、first_frame、last_frame、observed_end_frame 分别控制什么、不能控制什么。重点：mood frame 不能直接当生产图；observed_end_frame 权限高于 planned last frame；每个资产都要服务 shot contract、clip contract 或 retake。

## Director Goal Probe

project_id: production-asset-system
active_layers: asset_reference, qc_repair, state_memory
required_next_gates: asset_intent_gate, production_asset_checklist, reference_role_registry, asset_light_map, observed_state_gate
skill_owner: shengtu-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Treat assets as production controls: mood frames must become checklists, reference-role registry entries, lighting maps, and observed-frame authority rules before video execution.

acceptance_evidence: Return production_asset_checklist, controls, must_not_control, lighting map source logic, and first/last/observed frame authority.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-014-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
