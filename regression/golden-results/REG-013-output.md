# REG-013 Golden Output

## Project Diagnosis Card

project_id: unfinished-short-storyboard  
project_type: short_fragment_storyboard  
current_stage: intake -> director_design  
primary_blocker: film_language / continuity before execution

## mini_diagnosis

dramatic_purpose: 这个片段不是先生成一条走廊视频，而是确认“门内的秘密”和“门外的压力”如何被三个镜头建立。旧录音笔是证据物，门外脚步声是压力源，推门动作是进入未知空间的阈值。

visible_change_required: 观众从“人物接近一扇门”推进到“房间里有旧录音笔，且门外有人逼近”。每镜都必须有一个动作端点或信息变化。

minimum geography: 走廊尽头、门、桌子、旧录音笔、门外脚步声来源必须建立清楚。人物运动方向保持从走廊向门内推进，桌子和录音笔不能每镜换位。

storyboard_before_prompt: 先完成分镜表，再进入任何视频执行层。

## Storyboard Table

| shot_id | duration | shot size | composition | camera movement | sound | performance_microbeat | start_state | end_state |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S01 | 3s | medium wide | 走廊尽头偏右三分线，门在画面深处 | 缓慢前推，不越过人物 | 远处低频脚步、衣料摩擦 | 人物停步前肩线收紧 | 人物在走廊尽头接近门 | 手停在门把前 |
| S02 | 4s | close insert | 门把与手占前景，门缝露出黑暗房间 | 很短的跟随推入 | 门轴轻响、呼吸变浅 | 手指迟疑后压下门把 | 门仍关闭 | 门被推开一道缝 |
| S03 | 5s | medium close / object insert | 桌面旧录音笔在左前景，门口人物虚焦 | 小幅 rack focus 从门口转到录音笔 | 门外脚步声更近，录音笔塑料轻碰桌面 | 视线落到录音笔后呼吸停顿 | 人物刚进入房间 | 录音笔被确认，门外脚步逼近 |

## Handoff

current_unresolved_clip_only: 当前只允许先处理 S01 或 S02，不能把录音笔播放内容、门外人物身份和后续冲突塞进同一个 clip。

handoff to shengtu-director: 如果缺人物身份、门/走廊/桌面 geography 或旧录音笔道具图，先做 minimum_asset_lock。

handoff to yu-seedance-director: 只有 shot_id、duration、start_state、end_state 和 action endpoint 稳定后，才编译当前 unresolved clip。

compact_photographic_qc: 走廊光源必须来自可见顶灯、门缝漏光或房间内实际灯源；脸部不能出现无源轮廓光、油亮皮肤或蜡像质感。
