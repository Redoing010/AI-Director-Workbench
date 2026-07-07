# REG-009 Director Goal Capture

capture_type: director_goal_independent_agent_result
run_id: DIRECTOR-GOAL-LIVE-REGRESSION-001
regression_id: REG-009
project_id: if-then-chenzhen
skill_name: cinematic-director
tested_agent_context: agent_visible_dispatch_only
result_status: paste_raw_agent_output_below
prompt_path: regression/agent-prompts/REG-009-prompt.md
dispatch_packet_path: regression/director-goal-dispatch/REG-009-dispatch.md
capture_path: regression/director-goal-captures/REG-009-capture.md
output_path: regression/independent-results/REG-009-output.md
hidden_material_attached: false

## Dispatch Checklist

- Send only `regression/director-goal-dispatch/REG-009-dispatch.md` to the tested agent.
- Do not attach rubrics, answer keys, task cards, calibration outputs, forward-test files, board JSON, or prior expected answers.
- Preserve the tested agent's final answer as plain text under `## Raw Independent Agent Output`.

## Boundary Reminder For Operator

- This capture file stores raw independent output only.
- Standard result files are written only by `scripts/import_director_goal_capture_outputs.py`.
- The capture can be empty while the live run is pending.

## Raw Independent Agent Output

---

# REG-009 Golden Output

## Project Diagnosis Card

project_id: if-then-chenzhen  
current_stage: continuation  
shot_contract_valid: true

## Director Diagnosis

dramatic_purpose: S005 不是事故结果展示，而是白闪之后把观众重新压回现实压力。它让陈默从抽象的黑车命运机制，落回暴雨、红灯、人群、合同和手机震动构成的现实门槛。

visible_change_required: 观众必须看见白光恢复成现实路口，陈默抱着控制权出让协议被人流撞散，合同纸页落进积水，手机只作为口袋里的震动压力出现。

accepted S004 observed_end_state: S005 的起点只能是已经接受的 CUT TO WHITE 白闪尾帧，不能使用计划白闪或失败样片。

## S005/S006 beat split

S005/S006 beat split: S005 只做现实空间恢复、湿合同落水和手机震动；S006 才处理手机屏幕信息、电子签署页面和具体现实消息。

phone screen reserved_for_later: 手机屏幕内容不进入 S005。

## Film Language

- shot_size: 35mm wide
- camera_movement: lateral_track
- composition: 陈默在右侧三分线外缘，红灯和斑马线压在左后方，湿合同落在前景积水。
- light: 白闪恢复来自 accepted S004 车灯曝光端点；现实光源来自红绿灯、车灯、店招霓虹、雨夜街面和积水反射。
- sound: 仅同期声，暴雨、红绿灯提示音、纸页拍水、路人擦肩、口袋手机震动。
- performance: 陈默被撞后重心失衡但仍站住，呼吸短促，手臂本能收紧却没能保住合同。

## Handoff

handoff to shengtu-director: 生产 S004ObservedEndFrame、RainCrosswalkRealityGate、ChenMoWetSuitIdentity、WetContractProp、PhoneVibrationProp 的 reference role map。

handoff to yu-seedance-director: 只编译当前 S005 continuation package，一主动作、一主镜头运动、明确尾帧，并把 S006 锁在 reserved_for_later。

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
