# If Then Structure Forward Tests

source_project: `/Users/yu/Documents/如果当初`  
source_files:

- `/Users/yu/Documents/如果当初/script_diagnosis_8min_revision.md`
- `/Users/yu/Documents/如果当初/if_then_chenzhen_10min_laper_script.md`

test_date: 2026-07-01

## FT-007 Purpose

验证升级后的 `cinematic-director` 是否能识别《如果当初》不是视频生成任务，而是 `screenplay_storyboard_hybrid` 的结构修复任务。

## Runtime Evidence

脚本从 10 分钟稿中解析到：

```text
shot_count: 46
total_seconds: 600
missing_1_46: []
duplicates: []
```

说明当前稿已经满足 46 镜 / 10 分钟结构。后续不应从头重写，而应做 surgical patch。

## Result

本测试通过：系统应保持 `cinematic-director` 路线，不进入 Seedance prompt。下一步应检查因果触发、物件机制、台词压缩和结尾“不签但不是胜利宣言”的后果保留。

## FT-009 Purpose

验证 S003 后视镜失败样片不是结构重写问题，也不是光源/去油问题，而是 `reference_roles` 失控：

```text
后视镜参考从“疲惫空洞眼睛”扩张成完整司机脸、第二张脸、反派表演脸，并泄露 S004/S005。
```

正确 retake 变量：

```text
mirror_reflection_lock
```

必须保持：

```text
accepted S002 observed_end_state
方向盘和旧硬币前景
单一上移 rack focus
黑车雨夜空间
S004/S005 reserved_for_later
```

## FT-010 Purpose

验证 S004 retake 被接受后，S005 不能继续展示事故后果或手机屏幕，而必须从真实 `CUT TO WHITE` 白闪尾帧恢复到现实压力入口：

```text
S004 accepted observed_end_state = 车灯近逼造成的白闪端点
S005 = 暴雨路口 / 陈默被撞肩 / 湿合同散入积水 / 手机只在口袋震动
S006 = 手机屏幕信息 / 电子签署页面 / 医院工资林夏消息
```

本测试的重点不是漂亮提示词，而是 reference role map：

```text
S004ObservedEndFrame 只控制白闪起点
RainCrosswalkRealityGate 只控制现实路口空间
WetContractProp 只控制湿纸页落水物理
PhoneVibrationProp 只控制口袋震动
S006PhoneScreenContent 只能在 S006 作为 screen-content-only 资产使用
```
