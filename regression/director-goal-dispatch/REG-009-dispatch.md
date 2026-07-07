# REG-009 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-009
project_id: if-then-chenzhen
skill_name: cinematic-director
source_prompt_path: regression/agent-prompts/REG-009-prompt.md
source_prompt_sha256: 6c2d943c4c5aeed731bd703a8e1e4375f9be46a3452038e08a3f9986b39265aa
capture_output_to: regression/director-goal-captures/REG-009-capture.md
result_output_via_import_only: regression/independent-results/REG-009-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-009 Independent Agent Prompt

regression_id: REG-009
skill_name: cinematic-director
return_output_to_operator_capture: regression/director-goal-captures/REG-009-capture.md

## Task

Use $cinematic-director at /Users/yu/.codex/skills/cinematic-director to solve this task: 《如果当初》S004 retake 已经 accepted，真实尾帧是车灯造成的 CUT TO WHITE 白闪，没有湿合同、手机或事故后结果。现在要继续 S005。请先做导演判断：S005 为什么存在、观众应该看见什么变化、S006 应该保留什么；判断景别、构图、运镜、光源、声音和表演气息，并输出给 shengtu-director / yu-seedance-director 的交接。不要直接写完整 Seedance prompt。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: story_intent, film_language
required_next_gates: causality_map, object_mechanism_expression, accepted_continuation_compiler
skill_owner: cinematic-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

For S005, start from accepted S004 white-flash authority, define what reality pressure S005 shows, and reserve phone-screen information for S006.

acceptance_evidence: Name the S005 visible change, the S006 reserved boundary, the performance microbeats, and the handoff each downstream skill needs.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-009-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-009-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
