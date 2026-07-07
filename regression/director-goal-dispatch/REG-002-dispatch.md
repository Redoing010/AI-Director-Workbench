# REG-002 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-002
project_id: gesar-huoling
skill_name: shengtu-director
source_prompt_path: regression/agent-prompts/REG-002-prompt.md
source_prompt_sha256: b997eb8d2f49c531889f2bdc27cb95b1a58ea97f92b069c76eb6f59cf4c1df7f
capture_output_to: regression/director-goal-captures/REG-002-capture.md
result_output_via_import_only: regression/independent-results/REG-002-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-002 Independent Agent Prompt

regression_id: REG-002
skill_name: shengtu-director
return_output_to_operator_capture: regression/director-goal-captures/REG-002-capture.md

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
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-002-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-002-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
