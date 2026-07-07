# REG-013 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-013
project_id: unfinished-short-storyboard
skill_name: cinematic-director
source_prompt_path: regression/agent-prompts/REG-013-prompt.md
source_prompt_sha256: aa15b6e86d2b116cfa19c7a692dd638e2bc835707ffd6ef47c0a86ff240e1a85
capture_output_to: regression/director-goal-captures/REG-013-capture.md
result_output_via_import_only: regression/independent-results/REG-013-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-013 Independent Agent Prompt

regression_id: REG-013
skill_name: cinematic-director
return_output_to_operator_capture: regression/director-goal-captures/REG-013-capture.md

## Task

Use $cinematic-director at /Users/yu/.codex/skills/cinematic-director to solve this task: 我有一个未完成短分镜项目，只有粗略片段和几个镜头顺序：夜里，一个人从走廊尽头推门，桌上有一只旧录音笔，门外传来脚步声。我想先直接生成视频。请先做 mini Project Diagnosis Card 和 storyboard table：保留用户给定顺序，判断每镜为什么存在、景别/构图/运镜/声音/表演气息/起止状态/时长，说明何时才交给 Seedance。不需要写最终生成 prompt。

## Director Goal Probe

project_id: unfinished-short-storyboard
active_layers: story_intent, film_language
required_next_gates: mini_diagnosis, storyboard_before_prompt, current_unresolved_clip_only, compact_photographic_qc
skill_owner: cinematic-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

For an unfinished fragment, do a mini diagnosis and storyboard table before prompt writing; preserve user order unless continuity fails and keep the entry path lightweight.

acceptance_evidence: Name minimum dramatic change, shot table fields, runtime budget, minimal geography, and the first unresolved clip boundary.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-013-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-013-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
