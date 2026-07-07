# REG-013 Director Goal Capture

capture_type: director_goal_independent_agent_result
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-013
project_id: unfinished-short-storyboard
skill_name: cinematic-director
tested_agent_context: agent_visible_dispatch_only
result_status: paste_raw_agent_output_below
prompt_path: regression/agent-prompts/REG-013-prompt.md
dispatch_packet_path: regression/director-goal-dispatch/REG-013-dispatch.md
capture_path: regression/director-goal-captures/REG-013-capture.md
output_path: regression/independent-results/REG-013-output.md
hidden_material_attached: false

## Dispatch Checklist

- Send only `regression/director-goal-dispatch/REG-013-dispatch.md` to the tested agent.
- Do not attach rubrics, answer keys, task cards, calibration outputs, forward-test files, board JSON, or prior expected answers.
- Preserve the tested agent's final answer as plain text under `## Raw Independent Agent Output`.

## Boundary Reminder For Operator

- This capture file stores raw independent output only.
- Standard result files are written only by `scripts/import_director_goal_capture_outputs.py`.
- The capture can be empty while the live run is pending.

## Raw Independent Agent Output

---

## Operator Notes

- capture_by:
- source_agent_id:
- captured_at:
- notes:

## Post-Capture Validation

```bash
python3 scripts/import_director_goal_capture_outputs.py
python3 scripts/generate_director_goal_live_run_ledger.py
python3 scripts/validate_director_goal_live_run_ledger.py
python3 scripts/evaluate_independent_outputs.py --require-all
```
