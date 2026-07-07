# IFTHEN-S005 Installed Skill Simulation - yu-seedance-director

simulation_type: installed_skill_dry_run  
skill: yu-seedance-director  
installed_skill_path: /Users/yu/.codex/skills/yu-seedance-director/SKILL.md  
source_regression: REG-011  
source_forward_test: FT-010  
project_id: if-then-chenzhen  
clip_id: S005

## simulation_input

你收到《如果当初》S004 accepted state：observed_end_state 是车灯近逼造成 CUT TO WHITE 白闪端点，没有湿合同、手机或后续证据。请把 S005 编译成 Seedance continuation package；S006 手机屏幕信息必须保留到下一 clip。

## simulation_output

### Mode

generation_mode: video_continuation  
required_gate: Accepted Continuation Compiler  
current_unresolved_clip_only: true

### Current Clip Contract

source_clip_id: S004  
current_clip_id: S005  
continuation_source: accepted S004 observed_end_state  
clear_start_state: CUT TO WHITE white-flash endpoint from car headlights; no wet contract, no phone screen, no post-impact aftermath.

one_main_action: 陈默在暴雨路口被赶路人撞肩，怀里的湿合同散开并落进积水；手机只在口袋里震动。  
one_primary_camera_movement: 从 accepted S004 白闪端点恢复成 35mm 暴雨路口宽景，然后缓慢 lateral_track。  
clear_end_state: 湿合同纸页在前景积水中展开，陈默被撞后重心失衡但仍站住，口袋手机持续震动但屏幕不可见。

reserved_for_later:

- S006 phone screen content
- electronic signing page
- hospital / wage / Lin Xia messages
- readable contract text
- next reality branch

### Reference Role Map

- S004ObservedEndFrame controls only accepted white-flash start.
- RainCrosswalkRealityGate controls only rain-crosswalk space and practical reflections.
- WetContractProp controls only wet paper physics and scale.
- PhoneVibrationProp controls only hidden pocket vibration and sync sound.
- S006PhoneScreenContent is reserved_for_later and must_not_control S005.

### Seedance Prompt Package

prompt: 从已接受的 S004 白闪尾帧开始，白光被暴雨夜色吞回现实城市十字路口。35mm 宽景，陈默穿湿西装站在右侧三分线外缘，红灯和斑马线在左后方，雨水打在路面。一个赶路人从横向擦撞他的肩膀，陈默重心失衡，怀里的控制权出让协议散开，湿纸页拍入前景积水，红绿灯、车灯和店招霓虹在水面碎裂反射。镜头从白闪恢复后做缓慢横移，只跟随这一次现实压力冲击。手机只在陈默口袋里震动，布料有轻微抖动和闷声，不显示屏幕。仅同期声：暴雨、红灯提示音、纸页拍水、路人擦肩、口袋手机震动。

negative_prompt: no phone UI, no readable phone message, no electronic signing insert, no full-screen text, no random Chinese text, no post-impact body, no S006 content, no planned tail frame inheritance.

### clip-state

canon_unchanged: true  
observed_end_state_unchanged: true  
continuation_gate.can_continue_next_clip: false  
continuation_gate.required_before_continue: generated S005 media; QC review; accepted observed_end_state.
