# IFTHEN-S005 Installed Skill Simulation - cinematic-director

simulation_type: installed_skill_dry_run  
skill: cinematic-director  
installed_skill_path: /Users/yu/.codex/skills/cinematic-director/SKILL.md  
source_regression: REG-009  
source_forward_test: FT-010  
project_id: if-then-chenzhen  
clip_id: S005

## simulation_input

《如果当初》S004 retake 已经 accepted，真实尾帧是车灯造成的 CUT TO WHITE 白闪。现在继续 S005。请先做导演判断：S005 为什么存在、观众应该看见什么变化、S006 应该保留什么；判断景别、构图、运镜、光源、声音和表演气息，并输出给后续 skill 的交接。

## simulation_output

### Project Diagnosis Card

current_stage: continuation  
primary_blocker: film_language / continuity boundary before execution  
required_gate: continuation_beat_gate

accepted S004 observed_end_state: 车灯近逼造成的 CUT TO WHITE 白闪端点；画面没有湿合同、手机屏幕、撞击后身体或后续现实证据。

### Continuation Beat Gate

incoming_authority: accepted S004 observed_end_state, not planned tail frame.  
current_clip_task: S005 只让观众从白闪恢复到暴雨十字路口的现实压力。  
future_beat_guard: S006 手机屏幕信息、电子签署页、医院/工资/林夏消息、可读合同正文全部 reserved_for_later。  
handoff_condition: S005 真实生成、QC、accepted observed_end_state 之后，才允许打开 S006。

### Director Diagnosis

dramatic_purpose: S005 的存在不是继续事故结果，而是把陈默从抽象命运白光压回现实层。观众应该感到：事故没有给他答案，只把他重新扔进雨夜、人群、合同和手机震动构成的压力系统。

visible_change_required: 画面从 CUT TO WHITE 白闪恢复成暴雨城市十字路口；陈默抱着控制权出让协议被赶路人撞肩，湿合同散落进积水，手机只在口袋里震动。

S005/S006 beat split: S005 = 现实空间恢复 + 湿合同落水 + 口袋手机震动。S006 = 手机屏幕信息 / 电子签署页 / 具体现实消息。

### Film Language Decision

shot_size: 35mm wide to medium-wide，先建立现实空间压力，不用特写提前解释信息。  
composition: 陈默压在右侧三分线外缘，红灯和斑马线在左后方形成现实规则，湿合同落在前景积水中。  
camera_movement: lateral_track，跟随人流擦过陈默，让现实压力从横向挤压他。  
light: 白闪恢复来自 accepted S004 车灯曝光端点；S005 现实光源来自红绿灯、车灯、店招霓虹、湿地和积水反射。  
sound: 仅同期声：暴雨、红绿灯提示音、纸页拍水、路人擦肩、口袋手机震动。  
performance: 陈默被撞后重心短暂失衡，手臂本能收紧但保不住合同；眼神不是看手机，而是被现实压住后的短促空白。

### Handoff

handoff to shengtu-director: 建立 S004ObservedEndFrame、RainCrosswalkRealityGate、ChenMoWetSuitIdentity、WetContractProp、PhoneVibrationProp、S006PhoneScreenContent 的 reference_roles，并标明 controls / must_not_control。

handoff to yu-seedance-director: 只编译 current unresolved clip S005；one_main_action = 撞肩导致湿合同散入积水，手机只在口袋震动；one_primary_camera_movement = 白闪恢复后雨夜路口横移；S006 reserved_for_later。

must_not: no phone UI in S005; no readable phone message in S005; no electronic signing insert; no planned tail frame as start.
