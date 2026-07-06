# Skill 评估场景

tags: #skill-evaluation #pressure-tests #obsidian #skills #zh

status: skill_evaluation_scenarios_v1

## 用途

这份说明对应 [[50_Operations/skill-evaluation-scenarios.json|Skill Evaluation Scenarios]]，用压力用例检查：Skill 是否选对、template/example 是否匹配、来源证据是否齐、source-gated 事实是否被刷新、patch gate 是否被保留。

它不是 runtime router，也不是 installed skill patch。当前仍保持 `skill_patch_allowed = False` 与 `runtime_router_enabled = false`。

## 场景表

| scenario | primary skill | packet | source refresh | patch gate |
| --- | --- | --- | --- | --- |
| `EVAL-DC-STORYBOARD-WORKSHOP` | `dc-master` | `deep-storyboard-workshop` | `False` | `False` |
| `EVAL-CIN-SHOT-CONTRACT` | `cinematic-director` | `shot-contract-router` | `False` | `False` |
| `EVAL-DEOIL-RETAKE-QC` | `cinematic-deoil` | `photographic-realism-qc` | `False` | `False` |
| `EVAL-SEE-CURRENT-CLIP` | `yu-seedance-director` | `seedance-current-clip` | `False` | `False` |
| `EVAL-BLENDER-PREVIS` | `yu-seedance-director` | `blender-motion-previs` | `False` | `False` |
| `EVAL-ACTING-MICROBEAT` | `cinematic-director` | `acting-performance-microbeat` | `False` | `False` |
| `EVAL-PROVIDER-SOURCE-GATE` | `yu-seedance-director` | `provider-source-fact-gate` | `True` | `False` |
| `EVAL-PENDING-LIVE-REFRESH` | `yu-seedance-director` | `provider-source-fact-gate` | `True` | `False` |
| `EVAL-PATCH-GATE` | `cinematic-director` | `shot-contract-router` | `True` | `True` |

## 使用规则

- 先按 scenario 找 [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]。
- 再核对 [[50_Operations/skill-template-registry.json|Skill Template Registry]] 与 [[50_Operations/skill-example-registry.json|Skill Example Registry]]。
- 如果 `requires_source_refresh = true`，必须读取 [[50_Operations/source-currentness-registry.json|Source Currentness Registry]] 和 [[70_Guides/source-currentness-gate.zh|资料时效性门禁]]。
- provider/API/model/price/region/upload-limit 场景必须 source-gated 到 `seedance-2-operator`。
- patch 场景必须保留 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009`，不能写 installed skills。

## Gate

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- missing independent outputs: `REG-010`, `REG-011`, `REG-012`
- pending human decisions: `REG-001`, `REG-009`
