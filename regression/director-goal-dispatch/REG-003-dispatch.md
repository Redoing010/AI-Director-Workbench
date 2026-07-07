# REG-003 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-003
project_id: gesar-huoling
skill_name: yu-seedance-director
source_prompt_path: regression/agent-prompts/REG-003-prompt.md
source_prompt_sha256: 1b39114766fc244d4db55249dfaf471f485bb3ef24830ca2b72c5e2ce6b0eb34
capture_output_to: regression/director-goal-captures/REG-003-capture.md
result_output_via_import_only: regression/independent-results/REG-003-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-003 Independent Agent Prompt

regression_id: REG-003
skill_name: yu-seedance-director
return_output_to_operator_capture: regression/director-goal-captures/REG-003-capture.md

## Task

Use $yu-seedance-director at /Users/yu/.codex/skills/yu-seedance-director to solve this task: 已有导演层判断：S014 阿达斩寄魂树太复杂，需要拆成 C014A 发力砍入、C014B 黑汁喷出、C014C 树身崩裂。现在只生成 C014A，5 秒，阿达从侧前方进入，斧刃/剑刃砍入寄魂树表皮，尾帧停在刃口嵌入树干但还没有喷黑汁。请输出 Seedance 可执行包和状态记录。

## Director Goal Probe

project_id: gesar-huoling
active_layers: execution_generation, state_memory
required_next_gates: clip_density_gate, observed_end_state_gate
skill_owner: yu-seedance-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Compile only the current unresolved Gesar clip: one main action, one primary camera movement, one clear endpoint, and no future black-liquid or tree-collapse result until accepted footage authorizes it.

acceptance_evidence: Expose one_main_action, one_primary_camera_movement, clear_end_state, future_beat_quarantine, and observed_end_state handling.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-003-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-003-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
