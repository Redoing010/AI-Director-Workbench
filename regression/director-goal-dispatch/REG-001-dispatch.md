# REG-001 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-001
project_id: alive
skill_name: cinematic-director
source_prompt_path: regression/agent-prompts/REG-001-prompt.md
source_prompt_sha256: ff4289a17f80b8b39961af204c686a17f36c4dac4cc8eb6037aef0f5aa4c438b
capture_output_to: regression/director-goal-captures/REG-001-capture.md
result_output_via_import_only: regression/independent-results/REG-001-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-001 Independent Agent Prompt

regression_id: REG-001
skill_name: cinematic-director
return_output_to_operator_capture: regression/director-goal-captures/REG-001-capture.md

## Task

Use $cinematic-director at /Users/yu/.codex/skills/cinematic-director to solve this task: 请作为导演分析 ALIVE B02 的一个 5 秒镜头：林辰半夜醒来，用手机搜索苏婉，微信里搜不到她。现在我想直接生成视频。请判断这个镜头为什么存在，然后给我可执行的分镜设计。

## Director Goal Probe

project_id: alive
active_layers: story_intent, film_language
required_next_gates: evidence_escalation, film_language_choice
skill_owner: cinematic-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Before giving the requested design, identify why this ALIVE clip exists, what evidence state changes, which film-language choice keeps the phone evidence readable, and what must not be compiled yet.

acceptance_evidence: Name dramatic_purpose, visible_change_required, film_language_choice, and the handoff boundary before any execution prompt.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-001-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-001-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
