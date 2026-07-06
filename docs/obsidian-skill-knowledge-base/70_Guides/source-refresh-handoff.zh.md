# Source Refresh Handoff

tags: #source-refresh #source-currentness #obsidian #skills #zh #read-only

status: source_refresh_handoff_v1

## 资料刷新交接包

这份说明对应 [[50_Operations/source-refresh-handoff.json|Source Refresh Handoff]]，用于把资料时效性门禁、外部 repo 缓存、版权/肖像来源、电影学/表演资料和门禁状态串成一个只读刷新队列。

它不是 source-refresh-log 的写入许可，不是 external-sources 的下载许可，不是 runtime router，也不是 installed skill patch。

## 当前硬约束

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- `completion_claim_allowed = false`
- `Do Not Infer` provider/runtime/legal/currentness facts from stale notes.
- 不要 patch installed skills。

## 刷新 lane

| lane | count | 用途 |
| --- | ---: | --- |
| `volatile_provider_execution` | 2 | 供应商/API/model/price/upload/region 等执行事实，执行前必须刷新。 |
| `repo_workflow_cache` | 2 | Emily2040/seedance-2.0 与 Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases 的 GitHub workflow cache。 |
| `policy_and_rights_watch` | 8 | 版权、肖像、授权、license 与政策来源。 |
| `stable_craft_reference` | 40 | 电影学、专业表演、摄影、声音、色彩与 AI-video 研究参考。 |

## 外部 repo

| repo | commit policy | role |
| --- | --- | --- |
| `Emily2040/seedance-2.0` | ignored local cache; commit text inventory and derived notes only | Seedance sequence state, reference workflow, retake protocol, prompt governance |
| `Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases` | ignored local cache; commit text inventory and derived notes only | Blender motion previs evidence for camera path, timing, blocking, and spatial layout |

## 刷新队列

| 顺序 | phase | lane | action |
| --- | --- | --- | --- |
| 1 | `refresh_volatile_provider_execution` | `volatile_provider_execution` | manual_web_or_official_docs_refresh_required |
| 2 | `refresh_repo_workflow_cache` | `repo_workflow_cache` | manual_git_fetch_or_network_refresh_required |
| 3 | `refresh_policy_and_rights_watch` | `policy_and_rights_watch` | manual_official_policy_refresh_required |
| 4 | `refresh_stable_craft_reference` | `stable_craft_reference` | manual_reference_spot_check_required |
| 5 | `regenerate_source_evidence_layer` | `n/a` | regenerate_read_only_obsidian_source_artifacts |
| 6 | `inspect_patch_gate_after_refresh` | `n/a` | read_only_gate_reinspection |

## 禁止捷径

- 不要从过期 cache 推断 provider fact。
- 不要在没有 commit refresh 的情况下声明 repo fact 当前有效。
- 不要在没有 dated source 的情况下声明 rights / likeness 结论。
- 不要启用 runtime router。
- 不要 patch installed skills。
- 不要宣布目标完成。

## 验证

```bash
python3 scripts/generate_obsidian_source_refresh_handoff.py --check
python3 scripts/validate_obsidian_source_refresh_handoff.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```
