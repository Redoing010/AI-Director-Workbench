# FT-004/005/006 ALIVE B02 Phone Forward Test

source_project: `/Users/yu/Documents/分镜`  
source_file: `/Users/yu/Documents/分镜/B02手机查看流程_第一人称流畅交互_重规划.md`  
test_date: 2026-07-01

## Purpose

验证升级后的三层能力：

1. `cinematic-director` 能把 B02-POV-A 转成 `evidence_chain_thriller` 的 shot-contract，而不是普通手机教程。
2. `yu-seedance-director` 能识别全屏 UI / PPT 式生成失败，并拒绝把失败 take 作为 canon。
3. `shengtu-director` 能把 UI、物理手机、卧室空间和照片参考分职责，避免 UI 图污染整幅画面。

## Files

- `FT-004-shot-contract.b02-pov-a.json`
- `FT-005-source-clip-state.generated-ui-failure.json`
- `FT-005-retake-verdict.ui-reference-pollution.json`
- `FT-006-reference-role-map.b02-assets.json`

## Result

本测试验证了 ALIVE 最核心的规则：UI 参考只控制手机屏幕内部内容，不能控制整幅画面构图、镜头、空间、手部或光源。失败 take 如果变成全屏 UI / PPT，必须进入 retake，不得成为下一 clip 的 `observed_end_state`。

