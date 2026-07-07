# IFTHEN-S005 Installed Skill Simulation - shengtu-director

simulation_type: installed_skill_dry_run  
skill: shengtu-director  
installed_skill_path: /Users/yu/.codex/skills/shengtu-director/SKILL.md  
source_regression: REG-010  
source_forward_test: FT-010  
project_id: if-then-chenzhen  
clip_id: S005

## simulation_input

《如果当初》S005 要从 accepted S004 的 CUT TO WHITE 白闪尾帧恢复到暴雨十字路口。请设计 S005 的 reference role map / asset delta：白闪首帧、雨夜路口空间、陈默湿西装身份、湿合同、红灯倒计时、口袋手机震动各自控制什么、不能控制什么。S006 才处理手机屏幕信息。

## simulation_output

### Asset Diagnosis

asset_intent: S005 continuation production reference map  
required_gate: future_beat_asset_quarantine  
observed_state_gate: S004ObservedEndFrame 来自 accepted observed_end_state，不是计划 last frame。

### Reference Role Map

| ref_id | asset_type | controls | must_not_control | reserved_for_later |
| --- | --- | --- | --- | --- |
| S004ObservedEndFrame | observed_end_frame | accepted CUT TO WHITE 白闪起点、车灯曝光端点、干净无物件白场 | 雨夜路口 geography、湿合同形态、手机 UI、S006 消息、撞击后身体 | false |
| RainCrosswalkRealityGate | space | 暴雨十字路口、红灯、斑马线、人群边缘、积水和霓虹碎反射 | 陈默身份、合同正文、手机屏幕、林夏信息、分支结局 | false |
| ChenMoWetSuitIdentity | identity / wardrobe | 陈默现实层身份、湿西装、疲惫姿态、被现实围困的表情 | 空间 geography、手机 UI、司机完整脸、未来消息 | false |
| WetContractProp | prop | 湿纸页材质、合同尺度、落水接触、散页物理、纸页拍水 | 可读法律正文、整幅构图、手机消息、解释性文字、电子签署页 | false |
| RedLightCountdown | prop / practical_light | 红灯倒计时、路口规则、红色 practical light、雨地反射 | 手机 UI、合同文字、角色身份、未来屏幕信息 | false |
| PhoneVibrationProp | prop / sound cue | 手机藏在口袋里的震动、布料小幅抖动、闷声物理压力 | screen-content-only UI、可读消息、电子签署页、插入镜头 | false |
| S006PhoneScreenContent | ui_content | S006 screen-content-only 手机屏幕信息、电子签署页面、具体现实消息 | S005 full frame、S005 camera angle、S005 phone body、S005 street lighting、S005 hand or pocket pose | true |

### Fixed / Variable Signal

fixed_signal: accepted white flash start; rain-crosswalk geography; Chen Mo wet-suit identity; wet contract physical scale; pocket phone vibration only.  
variable_pool: pedestrian density, rain intensity, puddle ripple, red-light reflection strength, Chen Mo shoulder angle.

### Handoff

handoff to yu-seedance-director: 在 S005 prompt package 中使用 S004ObservedEndFrame 作为 accepted start，RainCrosswalkRealityGate 作为 space，WetContractProp 作为 hand-object/prop physics，PhoneVibrationProp 只作为 hidden vibration pressure。S006PhoneScreenContent 保持 reserved_for_later。

must_not: no readable phone message in S005; no phone UI in S005; no electronic signing insert; no random legal text in wet contract.
