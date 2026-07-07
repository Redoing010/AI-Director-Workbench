# FT-008 Gesar Scene Production Forward Test

source_project: `/Users/yu/Documents/格萨尔王`  
source_scene: `scene-04 魔域之境 / 魔域宫殿与寄魂树`  
test_date: 2026-07-01

## Purpose

验证升级后的 `shengtu-director` 是否会把场景气氛图升级成视频生产资产包，而不是只输出单张漂亮图。

核心检查：

1. mood frame 只能控制氛围和质感，不能直接控制最终地理、角色身份、机位和灯光。
2. 场景必须拆成 `master_wide`、`top_down_plan`、`elevation_or_section`、`material_prop_board`、`camera_lighting_map`。
3. 每个参考必须写清 `controls` 和 `must_not_control`，避免参考互相污染。
4. 魔域光源必须来自寄魂树裂缝、冷火盆或湿石反射，不能回到无源神光。

## Files

- `FT-008-production-asset-package.demon-realm-soul-tree.json`

## Result

本测试把“场景生产化 brief”转成了可验证资产协议：魔域不再只是一个气氛参考，而是一组能交给导演、Seedance 执行层和 photographic realism QC 的生产图层。
