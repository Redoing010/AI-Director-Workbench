# REG-004 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-004
project_id: gesar-huoling
skill_name: cinematic-deoil
source_prompt_path: regression/agent-prompts/REG-004-prompt.md
source_prompt_sha256: f45011490b62b0bcddb98e2bc256ae397fc4e605701c444bb45940cb40dd593d
capture_output_to: regression/director-goal-captures/REG-004-capture.md
result_output_via_import_only: regression/independent-results/REG-004-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-004 Independent Agent Prompt

regression_id: REG-004
skill_name: cinematic-deoil
return_output_to_operator_capture: regression/director-goal-captures/REG-004-capture.md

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
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-004-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-004-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
