# REG-006 Golden Output

## Reference Role Map

project_id: if-then-chenzhen  
clip_id: S003  
asset_delta_type: retake_asset_delta

| ref_id | asset_type | controls | must_not_control |
| --- | --- | --- | --- |
| S003-mirror-reflection-ref | reflection_content | mirror_reflection_lock；后视镜里疲惫空洞的司机眼睛、眼周暗影、雨滴切碎的反射 | character identity；car interior geography；camera movement；lighting map；future collision；wet contract |
| S002-accepted-tail | observed_end_state_anchor | accepted S002 observed_end_state；方向盘、旧硬币前景、雨夜车内起点 | planned last frame；S004 或 S005 的任何事件 |

## mirror_reflection_lock

后视镜反射只显示眼睛/眼周局部，不允许扩张为完整司机脸；no full driver face。镜中内容必须是碎片化、低信息量、被雨夜反射压暗的证据，而不是新角色展示。

## retake_asset_delta

- controls: 反射内容边界、镜中可见区域、眼睛局部、雨夜玻璃反射。
- must_not_control: 陈默身份、黑车内饰 geography、方向盘/硬币位置、上移 rack focus、雨夜光源。
- S004/S005 reserved_for_later: 撞击白闪、湿合同、外部城市冲击都保持锁定，不能进入 S003。

## Handoff

handoff to yu-seedance-director: 使用该 reference role map 编译 one-variable retake，只修改 reference_roles.mirror_reflection_lock，其他合同保持不动。
