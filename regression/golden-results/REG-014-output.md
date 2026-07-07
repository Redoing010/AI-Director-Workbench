# REG-014 Golden Output

## production_asset_checklist

project_id: production-asset-system  
asset_goal: 把混合参考图升级成可继承、可排除污染、可服务 shot contract / clip contract / retake 的资产注册系统。

| asset_family | controls | must_not_control | handoff |
| --- | --- | --- | --- |
| character DNA | 面部身份、年龄段、骨相、基本体态 | 不控制镜头构图、场景空间、动作结果、灯光比 | shot contract 的 subject_lock |
| wardrobe | 服装层次、材质、脏污/湿度、时代信息 | 不控制人物表情、姿势、空间 geography | character continuity |
| expression spectrum | 情绪范围、眼神方向、呼吸/眨眼强度 | 不控制剧情结果、镜头运动、完整表演段落 | performance_microbeats |
| hand-object | 手型、握持点、接触面、道具受力方向 | 不控制角色身份、场景空间、未来动作结果 | action_contract / retake |
| prop sheet | 道具造型、尺寸、材质、可破坏/可操作部位 | 不控制人物姿态、环境光、画面构图 | action endpoint |
| master wide | 场景 geography、入口、出口、前中后景、可站立区域 | 不控制每个镜头的景别、人物身份、最终运镜 | space_lock |
| top-down plan | 轴线、路线、相对位置、摄影机可活动区 | 不控制氛围美术、人物脸、最终画面裁切 | continuity_locks |
| elevation | 高度关系、门窗、台阶、垂直遮挡、视线关系 | 不控制表情、UI 内容、动作节奏 | blocking / camera map |
| material board | 反光率、材质家族、磨损、湿度、颜色边界 | 不控制故事节拍、角色身份、镜头运动 | qc_repair / style lock |
| camera lighting map | 主光、补光、负补、反射来源、可见 practical source | 不控制人物皮肤美化、漂浮光、无来源 rim | asset_light_map |
| UI | screen-content-only、当前界面状态、可读信息层级 | 不控制整幅画面、手机机身、手部动作、空间光源 | evidence clip / retake |
| first_frame | 当前 clip 的起始画面状态 | 不覆盖真实生成结果，不决定未来 clip 结尾 | clip contract |
| last_frame | 计划中的理想结尾候选 | 不拥有 canon 权限，不替代 accepted generated state | planning only |
| observed_end_frame | 已接受生成片段的真实尾帧 | 不控制不相关角色身份或未出现道具 | continuation authority |

## reference_role_registry

每个 reference entry 必须写：

- ref_id
- asset_type
- controls
- must_not_control
- allowed_clip_ids
- forbidden_clip_ids
- priority_against_first_frame / last_frame / observed_end_frame

observed_end_frame: 权限最高，只要某个生成片段已被 accepted，它的真实尾帧就是下一镜续写的起点。planned last_frame 只能作为设计意图，不能覆盖真实尾帧。

mood frame: 只能控制世界观倾向、材质气质、色彩方向或氛围边界；必须被拆成 master wide、top-down plan、elevation、material board、camera lighting map 后，才进入生产。

## asset_light_map

每个 camera lighting map 必须说明：

- key source: 可见窗、灯、火、屏幕、裂缝光或其他实际来源。
- fill source: 地面、墙面、湿材质、屏幕弱补光或实际反射。
- negative fill: 哪一侧被压暗，为什么脸部仍可读。
- reflection source: 金属、玻璃、水面、湿石或屏幕反射来自哪里。
- QC rule: 任何无法追溯来源的脸部高光、轮廓光或蜡像皮肤，都进入 retake。

## Handoff

shot contract: 引用 subject_lock、space_lock、prop_lock、light_contract 和 performance_microbeats。  
clip contract: 只读取当前 clip 需要的 first_frame、action reference、camera map 和 clear_end_state。  
retake: 只改变一个失败变量，例如 hand-object、UI layer、space axis、light map 或 observed frame authority。
