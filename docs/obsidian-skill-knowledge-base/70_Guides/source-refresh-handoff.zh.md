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

## Full Refresh Checklist

当前执行台账仍是 sampled-only：

- latest ledger date: `2026-07-06`
- refresh type: `sampled_refresh`
- checked sources: `10`
- checked lanes: `4`
- `source_refresh_completed_all = false`

完成 full refresh 之前，只能声明资料层有 source-dated coverage，不能声明 provider/API/model/price/upload/region、repo upstream、rights/legal clearance 或 installed skill patch 已经完成刷新。

### 必须 live official refresh 的项目

| 项目 | source ids | 完成证据 | 不能声明 |
| --- | --- | --- | --- |
| Seedance / provider execution surface | `bytedance-seedance-20-page`, `runway-model-list` | 官方页面或官方 docs 的 dated URL、当前观察到的 provider surface、source-gated execution note | active model ID、API payload、pricing、upload limits、region availability、provider policy |
| GitHub workflow cache | `emily2040-seedance-20`, `evolink-blender-seedance-workflow` | fresh git fetch 后的 upstream URL、commit hash、local cache path、inventory check | repo cache 是官方平台合同，或未 fetch 就声明 upstream 最新 |
| Rights / policy / license | `no-fakes-act-2025`, `usco-ai-*`, `creative-commons-licenses` | 官方来源 URL、checked date、not legal advice marker、项目级授权记录分离 | 法律意见、真实项目 clearance、肖像/声音/版权已授权 |
| Stable craft references | `stable_craft_reference` lane 的 40 个 source | dated source URL、bibliography entry、Do Not Infer boundary；fetch 失败时记录 pending_live_refresh | 把电影学/表演/Blender/研究资料当 provider execution guarantee |
| Source evidence rebuild | source bibliography/currentness/coverage/claim/traceability/search/manifest/release/snapshot | 对应 generate `--write` 后 validator 全部通过 | sampled refresh 被提升为 full refresh |
| Patch gate reinspection | skill goal objective audit、gate execution handoff、post-gate patch plan | gate board 明确允许之后再进入安装态 patch | source refresh 单独解锁 installed skill patch 或 runtime router |

### Full refresh 完成前的固定状态

- `source_refresh_completed_all` 必须保持 `false`。
- `skill_patch_allowed` 必须保持 `False`，除非 gate board 明确允许。
- `runtime_router_enabled` 必须保持 `false`。
- 外部 repo cache 只能作为 workflow evidence，不能作为官方 live refresh。
- sampled source refresh 不能被标记为 full refresh。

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
