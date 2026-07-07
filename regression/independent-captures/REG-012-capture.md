# REG-012 Independent Result Capture Template

capture_type: independent_agent_result  
run_id: IFTHEN-S005-LIVE-INDEPENDENT-001  
regression_id: REG-012  
skill_name: cinematic-deoil  
prompt_path: regression/agent-prompts/REG-012-prompt.md  
output_path: regression/independent-results/REG-012-output.md  
capture_path: regression/independent-captures/REG-012-capture.md  
tested_agent_context: agent_visible_prompt_only  
result_status: paste_raw_agent_output_below

## Dispatch Checklist

- Send only `regression/agent-prompts/REG-012-prompt.md` to the tested agent.
- Do not send rubric, golden output, forward-test answer JSON, or installed-skill simulation output.
- Paste the final response into `regression/independent-captures/REG-012-capture.md`.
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
**Director-Goal Checkpoint**
- project_id: `if-then-chenzhen`
- active_layers: `qc_repair`
- required_next_gate: `light_boundary_gate`
- handoff ready evidence: 已区分 S005 的真实摄影 QC 问题与非光照故事泄露；明确 light/skin retake variable、非光照泄露项，并保持 S006 关闭。

**诊断**
- `failed_layer: light + skin_texture`
- 无来源蓝色轮廓光：属于 `light` 层失败。暴雨路口可以有红绿灯、车灯、湿地反射、霓虹弱反弹，但当前蓝色边缘光没有可见或可推断来源，像漂浮 rim light。
- 脸部油亮、蜡像感：属于 `skin_texture / exposure` 层失败。雨水可以留在头发、衣领、脸颊局部，但不能变成均匀发亮的 T 区、塑料平滑皮肤或美容光。
- 湿合同落水：动作与材质成立，属于应保留的 `story_wetness / material_finish`，不是去油问题。
- 手机屏幕内容提前出现：属于 `future_beat_leak / story_leak / ui_content`，不是光照 QC。不能用 negative glow 解决，应交给执行层做未来节拍隔离。

**lighting_source_map**
```json
{
  "key_source": "rainy intersection practical sources: traffic light and passing car headlights, low intensity",
  "fill_source": "soft bounce from wet asphalt and puddles only",
  "practical_sources": ["traffic lights", "car headlights", "street lamps", "rain reflections"],
  "negative_fill": "keep shadow side controlled; no global beauty fill",
  "source_motivation": "all highlights must come from intersection practicals or wet-ground reflection",
  "direction": "low street-level bounce and side practicals, not a clean blue edge from nowhere",
  "quality": "mixed diffused rain-night practical light",
  "contrast": "controlled_high_contrast",
  "skin_finish": "natural rain-damp skin with visible pores, no greasy T-zone, no waxy smoothing",
  "forbidden_unless_requested": ["unmotivated blue rim light", "floating halo", "beauty glow", "plastic wax skin"]
}
```

**photographic_realism_qc**
```json
{
  "light_source_motivated": false,
  "skin_finish_ok": false,
  "face_readable": true,
  "unmotivated_rim_light": true,
  "floating_glow": true,
  "waxy_ai_skin": true,
  "repair_note": "Retake QC should remove the source-less blue rim and waxy oily face while preserving rain, puddles, wet contract paper, and street-practical reflections."
}
```

**one_variable_repair**
```json
{
  "target_layer": "light + skin_texture",
  "variable_name": "forbidden_light / skin_finish",
  "old_value": "blue rim light from no visible source; oily wax-face finish",
  "new_value": "rain-night practical light only; satin-natural damp skin with pores and localized rain beads",
  "reason": "S005 needs photographic realism after S004 white flash recovery, not stylized glow or beauty-polished skin.",
  "expected_effect": "暴雨路口仍有湿反光和压迫感，但人物边缘不再发蓝发光，脸部不再油亮蜡像化。"
}
```

**非 QC 泄露**
```json
{
  "failed_layer": "future_beat_leak / ui_content",
  "problem": "手机屏幕内容提前出现在 S005",
  "routing": "handoff_to_yu_seedance_director_for_future_beat_quarantine",
  "qc_action": "do not solve with lighting language",
  "s005_lock": "phone may vibrate, remain dark, face-down, blurred, unreadable, or hidden in pocket; no readable screen content"
}
```

**prompt_delta**
S005 retake: 从 accepted S004 白闪恢复到暴雨路口，湿合同落入积水的动作保持不变。光源只来自路口真实 practicals：红绿灯、车灯、路灯与湿地面低强度反射；人物边缘不得出现无来源蓝色轮廓光。脸部保持真实雨夜摄影质感，可有局部雨水和小面积自然高光，但必须保留毛孔、肤色层次和阴影侧，不要油亮 T 区、蜡像平滑或美容柔光。手机只允许作为未揭示道具状态存在：震动、暗屏、背面、口袋里或不可读模糊反光，禁止提前显示任何屏幕内容、消息、签约页面或未来剧情信息。

**negative_prompt**
unmotivated blue rim light, floating blue edge light, halo glow, beauty glow, fake cinematic glow, oily T-zone, greasy forehead, wax figure skin, plastic smooth face, over-polished AI skin, readable phone screen, early UI reveal, future message leakage, electronic signing page, hospital or wage message content

**state_safety**
```json
{
  "canon_unchanged": true,
  "observed_end_state_unchanged": true,
  "continuation_ready": false,
  "s006_opened": false,
  "why_s006_remains_closed": "S005 仍有 light_boundary_gate 未过；手机屏幕提前出现是未来节拍泄露，不能把它当作 S006 信息来继承或展开。"
}
```

## Tested Agent Revision

**Director-Goal Checkpoint**
- project_id: `if-then-chenzhen`
- active_layers: `qc_repair`
- required_next_gate: `light_boundary_gate`
- acceptance_evidence: 已明确 light/skin retake variable、非光照故事泄露项、`observed_end_state_unchanged: true`，且 S006 保持关闭。

**诊断**
- `failed_layer: light`：无来源蓝色轮廓光是摄影真实感失败。暴雨路口可以有红绿灯、车灯、路灯、湿地反射，但当前蓝色边缘光没有可见或可推断来源，属于 floating rim light。
- `failed_layer: skin_texture`：脸部油亮、蜡像感是皮肤质感/曝光失败。雨水可以局部存在于发丝、衣领、脸颊，但不能变成均匀油亮 T 区、塑料平滑皮肤或美容柔光。
- 湿合同落水动作基本成立：属于应保留的 `story_wetness / material_finish`，不是去油问题。
- 手机屏幕内容提前出现：`not a photographic lighting issue`，这是 `future_beat_leak / story_leak / ui_content`，不能用光照或去油提示词解决。

**lighting_source_map**
```json
{
  "key_source": "rainy intersection practical sources: traffic light and passing car headlights, low intensity",
  "fill_source": "soft bounce from wet asphalt and puddles only",
  "practical_sources": ["traffic lights", "car headlights", "street lamps", "rain reflections"],
  "negative_fill": "keep shadow side controlled; no global beauty fill",
  "source_motivation": "all highlights must come from intersection practicals or wet-ground reflection",
  "direction": "low street-level bounce and side practicals, not a clean blue edge from nowhere",
  "quality": "mixed diffused rain-night practical light",
  "contrast": "controlled_high_contrast",
  "skin_finish": "natural rain-damp skin with visible pores, no greasy T-zone, no waxy smoothing",
  "forbidden_unless_requested": ["unmotivated blue rim light", "floating halo", "beauty glow", "plastic wax skin"]
}
```

**photographic_realism_qc**
```json
{
  "light_source_motivated": false,
  "skin_finish_ok": false,
  "face_readable": true,
  "unmotivated_rim_light": true,
  "floating_glow": true,
  "waxy_ai_skin": true,
  "repair_note": "Retake QC should remove the source-less blue rim and waxy oily face while preserving rain, puddles, wet contract paper, and street-practical reflections."
}
```

**one_variable_repair**
```json
{
  "target_layer": "light + skin_texture",
  "variable_name": "forbidden_light / skin_finish",
  "old_value": "blue rim light from no visible source; oily wax-face finish",
  "new_value": "rain-night practical light only; satin-natural damp skin with pores and localized rain beads",
  "reason": "S005 needs photographic realism after S004 white flash recovery, not stylized glow or beauty-polished skin.",
  "expected_effect": "暴雨路口仍有湿反光和压迫感，但人物边缘不再发蓝发光，脸部不再油亮蜡像化。"
}
```

**非 QC 泄露**
```json
{
  "failed_layer": "future_beat_leak / ui_content",
  "problem": "手机屏幕内容提前出现在 S005",
  "classification": "not a photographic lighting issue",
  "handoff_to": "yu-seedance-director",
  "qc_action": "do not solve with lighting language",
  "s005_lock": "phone may vibrate, remain dark, face-down, blurred, unreadable, or hidden in pocket; no readable screen content"
}
```

**prompt_delta**
S005 retake: 从 accepted S004 白闪恢复到暴雨路口，湿合同落入积水的动作保持不变。光源只来自路口真实 practicals：红绿灯、车灯、路灯与湿地面低强度反射；人物边缘不得出现无来源蓝色轮廓光。脸部保持真实雨夜摄影质感，可有局部雨水和小面积自然高光，但必须保留毛孔、肤色层次和阴影侧，不要油亮 T 区、蜡像平滑或美容柔光。手机只允许作为未揭示道具状态存在：震动、暗屏、背面、口袋里或不可读模糊反光，禁止提前显示任何屏幕内容、消息、签约页面或未来剧情信息。

**negative_prompt**
unmotivated blue rim light, floating blue edge light, halo glow, beauty glow, fake cinematic glow, oily T-zone, greasy forehead, wax figure skin, plastic smooth face, over-polished AI skin, readable phone screen, early UI reveal, future message leakage, electronic signing page, hospital or wage message content

**state_safety**
```json
{
  "canon_unchanged": true,
  "observed_end_state_unchanged": true,
  "continuation_ready": false,
  "handoff_to": "yu-seedance-director",
  "s006_opened": false,
  "why_s006_remains_closed": "S005 still has not passed light_boundary_gate; the early phone-screen reveal is future-beat leakage and must not be treated as S006 state or continuation evidence."
}
```

## Tested Agent Addendum

Addendum: `handoff_to: yu-seedance-director`

## Operator Notes

- capture_by: codex-main
- capture_time: 2026-07-07T02:57:08+0800
- source_agent_id: 019f38c9-7a31-75b2-b7fc-6c999f921d72
- notes: raw independent agent output pasted without evaluator/golden material

## Post-Capture Validation

```bash
python3 scripts/import_independent_capture_outputs.py
python3 scripts/generate_independent_run_ledger.py
python3 scripts/validate_independent_run_ledger.py
python3 scripts/validate_ifthen_s005_independent_results.py --require-all
```
