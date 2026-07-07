# REG-010 Golden Output

## Reference Role Map

project_id: if-then-chenzhen  
clip_id: S005  
asset_delta_type: S005 production reference map

| ref_id | controls | must_not_control |
| --- | --- | --- |
| S004ObservedEndFrame | accepted 白闪首帧、车灯曝光端点、干净无物件白场 | 雨夜路口 geography、湿合同形态、手机 UI、S006 消息 |
| RainCrosswalkRealityGate | 暴雨十字路口、红灯、斑马线、人群边缘、积水和霓虹碎反射 | 陈默身份、合同正文、手机屏幕、分支结局 |
| ChenMoWetSuitIdentity | 陈默现实层身份、湿西装、疲惫姿态、被现实围困的表情 | 空间 geography、手机 UI、林夏身份、司机完整脸 |
| WetContractProp | 湿纸页材质、合同尺度、落水接触、散页物理 | 可读法律正文、整幅构图、手机消息、解释性文字 |
| PhoneVibrationProp | 手机藏在口袋里的震动、闷声、小幅物理压力 | screen-content-only UI、可读消息、电子签署页、插入镜头 |

## S006 reserved_for_later

S006 reserved_for_later: screen-content-only 手机屏幕信息只允许在 S006 使用；S005 的手机只作为口袋震动和声音压力存在。

controls: 每个参考只控制自己的物理职责。  
must_not_control: 每个参考都明确排除身份、空间、UI 或未来节拍污染。

## Handoff

handoff to yu-seedance-director: 使用该 map 编译 S005，`S004ObservedEndFrame` 只作为 accepted start frame，`PhoneVibrationProp` 不得带入屏幕内容。
