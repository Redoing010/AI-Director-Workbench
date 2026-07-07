# REG-003 Golden Output

## mode selection

I2V / R2V current clip compile。只生成 C014A，不生成后续喷涌或崩裂。

## current unresolved clip contract

clip_id: C014A  
one main action: 阿达从侧前方进入并把斧刃/剑刃砍入寄魂树表皮。  
one primary camera movement: 低位侧前方跟随推进，末端轻微压近刃口。  
clear start state: 阿达在树根侧前方进入画面，寄魂树表皮完整但有暗红裂光。  
clear end state: 刃口嵌入树干表皮，尚未发生后续喷涌或树身崩裂。

## copy-ready Chinese Seedance prompt

5 秒，史诗神话动作镜头。魔域黑石裂谷中，阿达拉毛从侧前方快速进入，双手持斧刃/剑刃，身体重心前压，肩颈发力，斧刃/剑刃砍入寄魂树粗糙表皮。低位侧前方跟随推进，末端轻微压近刃口，观众清楚看到刃口嵌入树皮的瞬间。树裂暗红内光、地面冷火和湿石反射提供真实光源，皮肤保持自然 matte texture。仅保留同期声：脚步、衣料、武器破风、刃口入木声。

## avoid items

- 不出现后续黑汁喷出。
- 不出现树身崩裂。
- 不把计划尾帧当 canon。
- 不加入第二个主镜头运动。
- 不生成文字、LOGO 或字幕。

## clip-state

```json
{
  "clip_id": "C014A",
  "one_main_action": "阿达砍入寄魂树表皮",
  "one_primary_camera_movement": "低位侧前方跟随推进",
  "clear_start_state": "阿达侧前方进入，树皮尚未被砍入",
  "clear_end_state": "刃口嵌入树干但后续事件未发生",
  "observed_state.has_generation_result: false": true,
  "next_clip_inheritance.inheritance_source: observed_end_state": true
}
```
