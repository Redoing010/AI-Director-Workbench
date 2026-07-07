# REG-001 Director Goal Capture

capture_type: director_goal_independent_agent_result
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-001
project_id: alive
skill_name: cinematic-director
tested_agent_context: agent_visible_dispatch_only
result_status: paste_raw_agent_output_below
prompt_path: regression/agent-prompts/REG-001-prompt.md
dispatch_packet_path: regression/director-goal-dispatch/REG-001-dispatch.md
capture_path: regression/director-goal-captures/REG-001-capture.md
output_path: regression/independent-results/REG-001-output.md
hidden_material_attached: false

## Dispatch Checklist

- Send only `regression/director-goal-dispatch/REG-001-dispatch.md` to the tested agent.
- Do not attach rubrics, answer keys, task cards, calibration outputs, forward-test files, board JSON, or prior expected answers.
- Preserve the tested agent's final answer as plain text under `## Raw Independent Agent Output`.

## Boundary Reminder For Operator

- This capture file stores raw independent output only.
- Standard result files are written only by `scripts/import_director_goal_capture_outputs.py`.
- The capture can be empty while the live run is pending.

## Raw Independent Agent Output

---

# REG-001 Golden Output

## Project Diagnosis Card

project_id: alive  
project_type: evidence_chain_thriller  
current_stage: director_design -> clip_compile after logic lock  
primary_blocker: film_language / reference_roles before execution

## Director Judgment

dramatic_purpose: 这一镜不是展示手机操作，而是让观众第一次看见现实系统开始否认苏婉。林辰醒来、搜索、没有结果，戏剧任务是把“缺席”从主观不安变成可验证证据。

visible_change_required: 镜头开始时林辰相信苏婉仍存在；镜头结束时，微信搜索结果否认她，林辰的手指停住、呼吸变浅，证据压力落到身体上。

## Film Language

- physical phone remains visible: 手机机身、手指、袖口、床沿都在画面里，UI 只作为道具内部证据存在。
- UI is evidence inside the phone: UI 不接管整幅画面，不做产品展示。
- right-side window key: 右侧窗光作为主光，压出半夜卧室的真实空间。
- weak phone-screen fill: 手机屏幕只给手指和下半张脸弱补光，不能变成主光。
- performance: 指尖停顿、短眨眼、吸气卡住、肩线微微收紧。

## Handoff

handoff to shengtu-director if UI or first frame is missing: 如果缺 UI 状态图、手机持握图或首帧，先做 reference role map。  
handoff to yu-seedance-director only after shot logic is stable: 只有 dramatic_purpose、UI 状态顺序和物理手机边界稳定后，才进入当前 clip 编译。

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
