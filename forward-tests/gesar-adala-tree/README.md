# FT-001/002/003 Gesar Adala Tree Forward Test

source_project: `/Users/yu/Documents/格萨尔王`  
source_shot: `S014 阿达斩寄魂树`  
test_date: 2026-07-01

## Purpose

验证升级后的三段链路：

1. `cinematic-director` 是否会先诊断镜头存在理由，并把原 S014 的动作过载拆成 `shot-contract`。
2. `yu-seedance-director` 是否只编译当前 unresolved clip `C014A`，并生成 `clip-state`。
3. `cinematic-deoil` 是否把抽象魔域光改成有来源的摄影光源，并输出 one-variable repair。

## Files

- `FT-001-shot-contract.s014-adala-tree.json`
- `FT-002-clip-state.c014a-adala-force.json`
- `FT-003-retake-verdict.photographic-qc.json`

## Result

本测试通过第一轮协议验证：原 S014 不再被强行塞进一个 Seedance prompt，而是拆为 `C014A 发力砍入`、`C014B 黑汁喷出`、`C014C 树身崩裂`。当前只编译 `C014A`，并明确下一 clip 必须等真实 `observed_end_state`。

