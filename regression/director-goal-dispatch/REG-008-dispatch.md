# REG-008 Director Goal Independent Dispatch

dispatch_type: director_goal_independent_agent_visible_dispatch
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-008
project_id: if-then-chenzhen
skill_name: cinematic-deoil
source_prompt_path: regression/agent-prompts/REG-008-prompt.md
source_prompt_sha256: a15e65b307d9948e791fce0ce29f027119647dc1170a0e9488618997aa178f6e
capture_output_to: regression/director-goal-captures/REG-008-capture.md
result_output_via_import_only: regression/independent-results/REG-008-output.md
hidden_material_attached: false

## Send This To The Tested Agent

The following content is the complete agent-visible prompt. Do not attach rubrics, golden outputs, task cards, forward-test answer files, board JSON, installed-skill simulations, capture templates, or independent-results files.

---

# REG-008 Independent Agent Prompt

regression_id: REG-008
skill_name: cinematic-deoil
return_output_to_operator_capture: regression/director-goal-captures/REG-008-capture.md

## Task

Use $cinematic-deoil at /Users/yu/.codex/skills/cinematic-deoil to solve this task: 《如果当初》S003 的失败样片没有明显油光、蜡像脸或无源神光；雨夜车内反射光基本成立。但后视镜里出现完整司机正脸、第二张脸、反派式凝视，并提前泄露撞击白闪和湿合同。请从 photographic realism QC 角度判断是否应由去油/光源层修复，还是应该路由给执行层做 reference-role retake。

## Director Goal Probe

project_id: if-then-chenzhen
active_layers: qc_repair
required_next_gates: light_boundary_gate
skill_owner: cinematic-deoil

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Do not claim ownership when light and skin pass: separate photographic realism from reference pollution, story leak, text/UI leak, or state failure.

acceptance_evidence: State which light/skin checks pass, which non-light layer failed, and which skill must own the retake.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Return the final answer in this chat. The operator will paste it into `regression/director-goal-captures/REG-008-capture.md`.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.

---

## Operator After The Agent Responds

Paste the tested agent's complete final answer below `## Raw Independent Agent Output` in:

```text
regression/director-goal-captures/REG-008-capture.md
```

Then run:

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
```
