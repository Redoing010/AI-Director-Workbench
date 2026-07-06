# 缺失独立输出动作包

tags: #independent-evidence #action-pack #obsidian #skills #zh

status: independent_missing_output_action_pack_v1

## 当前状态

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 状态：`waiting_for_missing_independent_outputs`
- 待补独立输出：`REG-010, REG-011, REG-012`
- 这是 capture-first 动作包，不是独立 agent 回答。
- 只复制 dispatch packet 给 tested independent agent。
- 不要手写 independent-results。

## 当前片段边界

- accepted_start: S004 accepted observed_end_state = CUT TO WHITE white-flash endpoint
- current_clip: S005 = rain-crosswalk reality recovery, wet contract falls into puddle, phone only vibrates in pocket
- reserved_for_later: S006 = phone screen information, electronic signing page, hospital/wage/Lin Xia messages
- forbidden_current_clip_leaks:
  - phone UI in S005
  - readable phone message in S005
  - electronic signing insert in S005
  - planned tail frame used as authoritative start
  - S006 opened before accepted S005 observed_end_state

## 待执行动作

| REG | skill | action | dispatch | capture | output |
| --- | --- | --- | --- | --- | --- |
| `REG-010` | `shengtu-director` | `send_dispatch_to_independent_agent` | `regression/independent-dispatch/REG-010-dispatch.md` | `regression/independent-captures/REG-010-capture.md` | `regression/independent-results/REG-010-output.md` |
| `REG-011` | `yu-seedance-director` | `send_dispatch_to_independent_agent` | `regression/independent-dispatch/REG-011-dispatch.md` | `regression/independent-captures/REG-011-capture.md` | `regression/independent-results/REG-011-output.md` |
| `REG-012` | `cinematic-deoil` | `send_dispatch_to_independent_agent` | `regression/independent-dispatch/REG-012-dispatch.md` | `regression/independent-captures/REG-012-capture.md` | `regression/independent-results/REG-012-output.md` |

## Dispatch 完整性

| REG | source prompt | source_prompt_sha256 | visible marker | capture marker |
| --- | --- | --- | --- | --- |
| `REG-010` | `regression/agent-prompts/REG-010-prompt.md` | `238937e9b93a0630f56e9761e63caab49587b038e10b17f16bfbd7641c9711aa` | `## Send This To The Tested Agent` | `## Raw Independent Agent Output` |
| `REG-011` | `regression/agent-prompts/REG-011-prompt.md` | `7010c225e6959a90ae90a631f154da95deca0fc54655f46cb7933bcb6a84596d` | `## Send This To The Tested Agent` | `## Raw Independent Agent Output` |
| `REG-012` | `regression/agent-prompts/REG-012-prompt.md` | `7cc0403bce8f8e2a521691f11dca2a8c194986b67c26f9b769b850e97a967ce5` | `## Send This To The Tested Agent` | `## Raw Independent Agent Output` |

## 操作边界

- 只复制 dispatch packet 中的 tested-agent-visible prompt。
- 不发送 rubric、golden output、forward-test answer、installed-skill simulation 或 independent-results。
- tested agent 的完整最终回答只进入 capture 文件。
- independent-results 只能由 `python3 scripts/import_independent_capture_outputs.py` 导入。
- 本动作包不能打开 runtime router，也不能授权 installed skill patch。

## 捕获后命令

```bash
python3 scripts/validate_independent_captures.py
python3 scripts/import_independent_capture_outputs.py
python3 scripts/generate_independent_run_ledger.py
python3 scripts/validate_independent_run_ledger.py
python3 scripts/generate_independent_run_board_export.py
python3 scripts/validate_independent_run_board_export.py
python3 scripts/generate_independent_live_handoff.py
python3 scripts/validate_independent_live_handoff.py
python3 scripts/generate_independent_operator_console.py
python3 scripts/validate_independent_operator_console.py
python3 scripts/generate_obsidian_independent_evidence_gate.py --write
python3 scripts/validate_obsidian_independent_evidence_gate.py
python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write
python3 scripts/validate_obsidian_independent_missing_output_action_pack.py
python3 scripts/validate_ifthen_s005_independent_results.py --require-all
```

## 验证

```bash
python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --check
python3 scripts/validate_obsidian_independent_missing_output_action_pack.py
python3 scripts/validate_ifthen_s005_independent_results.py --require-all
```
