# REG-002 Golden Output

## Asset Package Diagnosis

asset_intent: 把《格萨尔王》魔域寄魂树 mood frame 升级为可服务阿达斩树、鲁赞苏醒和终局对撞的生产资产系统。  
asset_type: scene_geography

## fixed_signal

- 魔域寄魂树位于黑石裂谷中心。
- 树皮裂缝内有暗红内光，地面有冷火和湿石反射。
- 空间必须支持阿达近身砍入、鲁赞远处威胁和终局尺度对撞。

## variable_pool

- 镜头景别、阿达入画方向、树裂内光强度、黑石前景遮挡、风雪/灰烬密度。

## risk_points

- mood frame 被当成最终空间。
- 场景资产反向污染角色身份。
- 只保留气氛，丢失路线、比例、材质和光源。

## Production Assets

- master_wide: 控制树、黑石祭坛、裂谷和远处魔域尺度。
- top_down_plan: 控制阿达进入路线、树根范围、鲁赞苏醒位置、终局对撞方向。
- elevation_or_section: 控制树干高度、裂缝层级、根系与地面落差。
- material_prop_board: 控制树皮、黑汁、湿石、冷火、斧刃/剑刃接触材质。
- camera_lighting_map: 控制树裂暗红光、地面冷火、湿石反射、负补光和镜头可读性。

## Reference Role Map

| ref | controls | must_not_control |
| --- | --- | --- |
| mood frame | 气氛、色域、魔域压迫感 | 角色身份、最终构图、动作端点、镜头运动 |
| master wide | 空间 geography 和尺度 | 每一镜景别、角色表演、武器动作 |
| camera_lighting_map | motivated light source 和反射来源 | 角色面部结构、服装身份 |

## Handoff

handoff to cinematic-director: 用资产边界反推每个镜头的空间与动作任务。  
handoff to yu-seedance-director: 只在当前 shot contract 稳定后编译单个 clip。  
handoff to cinematic-deoil: 检查暗红树裂光、冷火、湿石反射是否都可解释。
