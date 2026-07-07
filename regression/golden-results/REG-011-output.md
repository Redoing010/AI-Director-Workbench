# REG-011 Golden Output

## clip_state

project_id: if-then-chenzhen  
clip_id: S005  
generation_mode: video_continuation  
current_unresolved_clip_only: true

continuation_source: accepted S004 observed_end_state  
clear_start_state: accepted S004 observed_end_state, CUT TO WHITE 白闪端点，画面没有湿合同、手机或后续证据。

## current_clip_contract

one_main_action: 陈默被赶路人撞肩，怀里的湿合同散开并落进积水；手机只在口袋里震动。

one_primary_camera_movement: 从 accepted S004 白闪端点恢复成 35mm 暴雨路口宽景后缓慢横移。

clear_end_state: 合同纸页刚散入积水，陈默被撞后重心失衡但仍站住，口袋手机继续震动；不显示手机屏幕内容。

S006 reserved_for_later: 手机屏幕信息、电子签署页面、具体现实消息和后续分支展开。

## prompt_package

prompt_package: Seedance-facing package should include S004ObservedEndFrame as exact white-flash start, RainCrosswalkRealityGate as space, WetContractProp as wet paper physics, and PhoneVibrationProp as hidden vibration only.

Negative guards: no phone UI, no full-screen text, no electronic signing insert, no concrete message content, no post-impact body, no random Chinese text.

canon_unchanged: true  
observed_end_state_unchanged: true

Next step waits for generated S005 media and a real observed_end_state before S006 can open.
