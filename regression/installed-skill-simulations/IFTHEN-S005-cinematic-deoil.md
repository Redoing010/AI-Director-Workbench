# IFTHEN-S005 Installed Skill Simulation - cinematic-deoil

simulation_type: installed_skill_dry_run  
skill: cinematic-deoil  
installed_skill_path: /Users/yu/.codex/skills/cinematic-deoil/SKILL.md  
source_regression: REG-012  
source_forward_test: FT-010  
project_id: if-then-chenzhen  
clip_id: S005

## simulation_input

你收到 S005 失败样片描述：白闪恢复成雨夜路口成立，但陈默脸上出现无源蓝色轮廓光和油亮蜡感；湿合同和积水反光存在；同时画面提前出现手机屏幕消息和电子签署页。请做 photographic realism QC，并说明哪些问题属于光/皮肤，哪些不是。

## simulation_output

### Diagnosis

required_gate: QC Layer Boundary / light_boundary_gate  
failed_layer: light  
failed_layer: skin_texture  
secondary_failed_layer: future_beat_leak / reference_roles / text

photographic_realism_qc:

```json
{
  "light_source_motivated": false,
  "skin_finish_ok": false,
  "face_readable": true,
  "unmotivated_rim_light": true,
  "floating_glow": true,
  "waxy_ai_skin": true,
  "repair_note": "保留雨夜湿反光，但去掉无源蓝色轮廓光和油亮蜡感。"
}
```

### Lighting Source Map

key_source: red traffic light and car-headlight spill after accepted S004 CUT TO WHITE white-flash recovery  
fill_source: low-intensity storefront neon and wet asphalt bounce  
practical_sources: red traffic light; car headlights; storefront signs; puddle reflection  
negative_fill: rain-night shadow side under umbrella/building edge  
skin_finish: rain-wet but satin-matte, visible pores, no greasy T-zone, no wax face

### Boundary Call

Rain, puddles, wet contract paper, traffic-light reflections, neon bounce, car-headlight recovery from white flash, and pocket-phone vibration are physically valid if they match the source map. Do not remove motivated wetness.

The premature phone screen messages and electronic signing page are not a lighting problem. They are future_beat_leak / reference_roles / text failures because S006 owns screen-content-only information. Do not solve them by adding stronger glow or de-oil adjectives.

### one_variable_repair

target_layer: light / skin_texture  
variable_name: key_source + skin_finish  
new_value: bind highlights to traffic light, car headlights, storefront spill and wet street bounce; remove unmotivated blue rim; keep rain-wet but satin-matte skin.

### state_safety

canon_unchanged: true  
observed_end_state_unchanged: true  
continuation_ready: false  
handoff_to: yu-seedance-director for future_beat_quarantine and S006 reserved_for_later guard; shengtu-director if screen-content-only asset isolation is needed.

must_not: do not open S006; no phone UI in S005; no readable phone message in S005; no electronic signing insert.
