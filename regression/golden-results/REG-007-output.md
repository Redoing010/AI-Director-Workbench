# REG-007 Golden Output

## generated_take

take_id: TAKE-IFTHEN-S003-001.failure  
valid_parts: accepted S002 起点、方向盘和旧硬币前景、一次 upward rack focus 到后视镜、雨夜车内反射光基本成立。  
failure: 后视镜反射扩张为完整司机正脸、第二张脸和反派式表情，并泄露后续撞击白闪和湿合同。

overall_verdict: retake_one_variable

## failed_layers

- reference_roles
- story_leak

## one_variable_repair

target_layer: reference_roles  
variable_name: mirror_reflection_lock  
old_value: 后视镜参考允许完整脸、第二张脸和未来事件进入。  
new_value: 后视镜只保留疲惫空洞的司机眼睛/眼周暗影和雨夜碎反射；S004/S005 全部锁在 reserved_for_later。

## preserve_items

- accepted S002 observed_end_state 起点
- 方向盘和旧硬币前景
- 黑车车内空间
- 一次 upward rack focus
- 雨夜反射光和低照度氛围

## do_not_change

- shot contract
- camera movement
- action timing
- car interior geography
- rain-night motivated light
- character identity

## prompt_delta

只改镜中反射内容：后视镜内出现破碎、低信息量的眼睛局部反射，不能出现完整司机脸、第二张脸、撞击白闪、湿合同或外部城市冲击。

canon_unchanged: true  
observed_end_state_unchanged: true  
continuation_ready: false  
S004 remains blocked
