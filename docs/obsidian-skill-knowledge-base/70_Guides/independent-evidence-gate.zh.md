# 独立证据门禁

tags: #independent-evidence #gate #zh #skills

status: independent_evidence_gate_v1

## 当前状态

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 不能写 installed skills。
- 不能手写 `regression/independent-results`。
- 当前缺少独立输出：`无`。
- 已关闭独立输出：`REG-010, REG-011, REG-012`。
- 下一步动作包：[[70_Guides/independent-missing-output-action-pack.zh|缺失独立输出动作包]] / [[50_Operations/independent-missing-output-action-pack.json|Independent Missing Output Action Pack]]。

## 操作顺序

1. 打开 REG-010、REG-011 或 REG-012 的 dispatch。
2. 只发送 dispatch text 给 tested independent agent。
3. 不发送 no hidden rubrics、no golden outputs、forward-test answer 或 installed-skill simulation。
4. 把 tested agent final answer 粘贴到 capture path。
5. 通过 `scripts/import_independent_capture_outputs.py` 写入 output path。
6. 运行 `python3 scripts/validate_ifthen_s005_independent_results.py --require-all`。

## Required Outputs

| regression | skill | operator stage | validation | output |
| --- | --- | --- | --- | --- |
| `REG-010` | `shengtu-director` | `passed_boundary_check` | `pass` | `regression/independent-results/REG-010-output.md` |
| `REG-011` | `yu-seedance-director` | `passed_boundary_check` | `pass` | `regression/independent-results/REG-011-output.md` |
| `REG-012` | `cinematic-deoil` | `passed_boundary_check` | `pass` | `regression/independent-results/REG-012-output.md` |

## 禁止捷径

- no hidden rubrics
- no golden outputs
- no sample fixture promotion
- no runtime router enablement
- 不要写 independent-results

## 验证

```bash
python3 scripts/validate_obsidian_independent_evidence_gate.py
python3 scripts/validate_ifthen_s005_independent_results.py --require-all
```
