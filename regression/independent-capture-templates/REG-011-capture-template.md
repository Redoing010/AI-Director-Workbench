# REG-011 Independent Result Capture Template

capture_type: independent_agent_result  
run_id: IFTHEN-S005-LIVE-INDEPENDENT-001  
regression_id: REG-011  
skill_name: yu-seedance-director  
prompt_path: regression/agent-prompts/REG-011-prompt.md  
output_path: regression/independent-results/REG-011-output.md  
capture_path: regression/independent-captures/REG-011-capture.md  
tested_agent_context: agent_visible_prompt_only  
result_status: paste_raw_agent_output_below

## Dispatch Checklist

- Send only `regression/agent-prompts/REG-011-prompt.md` to the tested agent.
- Do not send rubric, golden output, forward-test answer JSON, or installed-skill simulation output.
- Paste the final response into `regression/independent-captures/REG-011-capture.md`.
- Then run `python3 scripts/import_independent_capture_outputs.py`.

## Boundary Reminder For Operator

This reminder is for the operator, not for the tested agent:

```text
S004 accepted observed_end_state = CUT TO WHITE white-flash endpoint
S005 = rain-crosswalk reality recovery + wet contract in puddle + phone only vibrates in pocket
S006 = phone screen information + electronic signing page + hospital/wage/Lin Xia messages
```

## Raw Independent Agent Output

Paste the tested agent's complete final answer below this line.

---

## Operator Notes

- capture_by:
- capture_time:
- source_agent_id:
- notes:

## Post-Capture Validation

```bash
python3 scripts/import_independent_capture_outputs.py
python3 scripts/generate_independent_run_ledger.py
python3 scripts/validate_independent_run_ledger.py
python3 scripts/validate_ifthen_s005_independent_results.py --require-all
```
