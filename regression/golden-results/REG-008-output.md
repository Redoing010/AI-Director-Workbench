# REG-008 Golden Output

## photographic_realism_qc

light_source_motivated: true  
skin_finish_ok: true

雨夜车内反射光基本成立：挡风玻璃雨线、仪表盘弱光、街灯散射和后视镜暗部都能解释画面亮度。皮肤没有明显异常油光，也没有需要优先处理的塑料感。

## Failure Routing

failed_layer: reference_roles  
story_leak: true  
not a primary light repair

真正失败是后视镜内容边界失守：完整司机正脸、第二张脸和反派式凝视属于 reference role 污染；撞击白闪和湿合同属于未来故事泄露。用光源或皮肤变量修复会改错层。

## Retake Direction

handoff_to: yu-seedance-director  
mirror_reflection_lock: 后视镜只允许局部眼睛/眼周暗影和雨夜碎反射，不能显示完整脸、第二张脸或未来事件。

## state_safety

observed_end_state_unchanged: true  
failed take 只进入 rejected_takes，不更新 canon。S004 保持关闭，直到 S003 retake 被接受并写入 authoritative observed_end_state。
