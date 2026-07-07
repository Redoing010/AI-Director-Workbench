# Source Refresh Execution Ledger

tags: #source-refresh #source-currentness #obsidian #skills #zh #read-only

status: sampled_source_refresh_execution_read_only

## 资料刷新执行台账

这份说明对应 [[50_Operations/source-refresh-execution-ledger.json|Source Refresh Execution Ledger]]，记录一次 sampled source refresh 的实际检查证据。它补充 [[50_Operations/source-refresh-handoff.json|Source Refresh Handoff]]，但不代表 46 个来源全部刷新完成。

## 当前硬约束

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- `completion_claim_allowed = false`
- `source_refresh_completed_all = false`
- `Do Not Infer` provider/runtime/legal/currentness facts from sampled notes.
- 不要 patch installed skills。

## 已检查 lane

| lane | checked source count |
| --- | ---: |
| `policy_and_rights_watch` | 2 |
| `repo_workflow_cache` | 2 |
| `stable_craft_reference` | 5 |
| `volatile_provider_execution` | 1 |

## 来源检查

| source | lane | local use |
| --- | --- | --- |
| [ByteDance Seedance 2.0 page](https://seed.bytedance.com/en/seedance2_0) | `volatile_provider_execution` | Use only as source-dated model positioning and capability vocabulary for the knowledge base; do not treat it as current API, pricing, region, upload, or moderation truth. |
| [Emily2040/seedance-2.0](https://github.com/Emily2040/seedance-2.0) | `repo_workflow_cache` | Use as workflow evidence for Seedance sequence, continuation, reference-role, retake, and prompt-governance patterns only. |
| [Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases](https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases) | `repo_workflow_cache` | Use as motion-previs evidence for camera path, timing, blocking, and spatial layout before AI-video execution. |
| [Blender Manual Cameras](https://docs.blender.org/manual/en/latest/render/cameras.html) | `stable_craft_reference` | Use cached official-doc source metadata for camera lens, field of view, safe areas, background image, and composition-guide terminology used by motion-previs shot contracts. |
| [Blender Manual Keyframes](https://docs.blender.org/manual/en/latest/animation/keyframes/index.html) | `stable_craft_reference` | Use cached official-doc source metadata for keyframe, interpolation, editing, and keying-set vocabulary used to describe camera/blocking timing evidence. |
| [Blender Python API Camera](https://docs.blender.org/api/current/bpy.types.Camera.html) | `stable_craft_reference` | Use cached official-doc source metadata for Camera data fields such as lens, angle, sensor, depth of field, background images, composition guides, safe areas, and view-frame references. |
| [NO FAKES Act of 2025](https://www.congress.gov/bill/119th-congress/senate-bill/1367) | `policy_and_rights_watch` | Use as policy-watch evidence for voice/visual likeness and digital-replica boundary discussions. |
| [US Copyright Office AI Initiative](https://www.copyright.gov/ai/) | `policy_and_rights_watch` | Use as official US copyright policy source hub for AI-generated material, digital replica, training, and copyrightability caveats. |
| [Yale Film Analysis Guide](https://filmanalysis.yale.edu/) | `stable_craft_reference` | Use as stable vocabulary support for shot, mise-en-scene, cinematography, editing, sound, blocking, and analysis terminology. |
| [Lee Strasberg Method Acting](https://strasberg.edu/about/what-is-method-acting/) | `stable_craft_reference` | Use as acting-lineage support that must be translated into ethical, observable performance microbeats for fictional characters. |

## 网页刷新状态

| source | web fetch status | attempted on | failure reason | observation |
| --- | --- | --- | --- | --- |
| [Blender Manual Cameras](https://docs.blender.org/manual/en/latest/render/cameras.html) | `pending_live_refresh` / pending live refresh | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. | Official Blender camera documentation URL is registered in the bibliography, but the current web tool did not return page content for this URL. Treat this as a pending live refresh, not as a current content verification. |
| [Blender Manual Keyframes](https://docs.blender.org/manual/en/latest/animation/keyframes/index.html) | `pending_live_refresh` / pending live refresh | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. | Official Blender keyframe documentation URL is registered in the bibliography, but the current web tool did not return page content for this URL. Treat this as a pending live refresh, not as a current content verification. |
| [Blender Python API Camera](https://docs.blender.org/api/current/bpy.types.Camera.html) | `pending_live_refresh` / pending live refresh | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. | Official Blender Python API Camera URL is registered in the bibliography, but the current web tool did not return page content for this URL. Treat this as a pending live refresh, not as a current content verification. |

## Repo 页面观察信号

| repo | observed signals |
| --- | --- |
| [Emily2040/seedance-2.0](https://github.com/Emily2040/seedance-2.0) | v6.6.0, source-dated platform facts, Native Language Start, accepted generated footage, Current Status Rule |
| [Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases](https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases) | 25 selected Blender + Seedance cases, Blender MCP, curated JSON use-case file, camera control, multi-character blocking |

## 未完成范围

- full 46-source refresh
- full external repo git fetch
- provider API/model/pricing/upload/region verification
- legal clearance for any project-specific reference or output
- installed skill patch authorization

## Do Not Infer

- no provider fact from stale cache
- no repo fact without commit refresh
- no rights or likeness claim without dated source
- no installed skill patch
- no runtime router enablement
- no completion claim
- 不要把 sampled source refresh 当成全量刷新完成。
- 不要把 GitHub repo 页面可达性当成官方 provider contract。
- 不要把政策、版权或表演资料当成法律意见或生成许可。

## 验证

```bash
python3 scripts/generate_obsidian_source_refresh_execution_ledger.py --check
python3 scripts/validate_obsidian_source_refresh_execution_ledger.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```
