# REG-006 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-006
project_id: if-then-chenzhen
skill_name: shengtu-director
source_prompt_path: regression/agent-prompts/REG-006-prompt.md
source_prompt_sha256: 7a1356be1a0ba37b35d372e3268fc3fab4f0ac04aebd150c16dea2d45812abb8
capture_output_to: regression/director-goal-captures/REG-006-capture.md
result_output_via_import_only: regression/independent-results/REG-006-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-006 Independent Agent Prompt

regression_id: REG-006
skill_name: shengtu-director
return_output_to_operator_capture: regression/director-goal-captures/REG-006-capture.md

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
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-006-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-006-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
