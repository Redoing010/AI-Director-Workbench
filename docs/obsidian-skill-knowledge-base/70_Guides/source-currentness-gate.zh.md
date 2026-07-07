# Source 资料时效性门禁

tags: #source-currentness #source-gated #obsidian #skills #zh

status: source_currentness_gate_v1

## 用途

这份说明对应 [[50_Operations/source-currentness-registry.json|Source Currentness Registry]]，用于判断外部资料什么时候可以直接作为知识库证据，什么时候必须刷新后才能用于执行、法律/授权判断或 installed skill patch。

核心规则：资料只能作为 source-dated 证据；任何过期或高波动事实都必须回到原始来源刷新，不能 Do Not Infer。

## 当前门禁

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 缺少独立输出：`REG-010`, `REG-011`, `REG-012`
- 等待人工决定：`REG-001`, `REG-009`

## 刷新 Lane

| lane | source 数 | 用途 |
| --- | ---: | --- |
| `volatile_provider_execution` | 2 | Provider/API/model-surface facts that can block execution unless refreshed immediately. |
| `repo_workflow_cache` | 2 | Pinned GitHub workflow caches used as evidence, not official platform contracts. |
| `policy_and_rights_watch` | 8 | Legal, rights, likeness, copyright, and license sources that require current review before clearance claims. |
| `stable_craft_reference` | 40 | Film, acting, color, sound, and AI-video research references that can support vocabulary but still need dated citation for patches. |

## 执行前硬规则

- 只要任务涉及 active API model ID、价格、上传限制、地区可用性、payload、平台政策，必须先走 source-gated `seedance-2-operator` 检查。
- GitHub workflow repo 只能作为 workflow evidence 或 motion-previs evidence，不能当成官方平台合同。
- 法律、版权、肖像、声音、digital replica、license 只能作为风险词汇和检查入口，不能当成 legal advice 或 clearance。
- 电影学、表演、摄影、剪辑、声音、色彩资料可作为稳定 craft vocabulary，但转成 installed skill patch 前仍要刷新相关来源。

## Pending Live Refresh

- `pending_live_refresh` 表示来源 URL 已登记，但 current web tool did not return page content。
- 这类来源只能使用 cached official-doc metadata 作为 source-dated vocabulary，不能引用为 current content verification。
- 需要执行、法律/授权判断、provider/API 参数或 installed skill patch 时，必须重新刷新原始页面。

| source | attempted on | failure reason |
| --- | --- | --- |
| [Blender Manual Cameras](https://docs.blender.org/manual/en/latest/render/cameras.html) | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. |
| [Blender Manual Keyframes](https://docs.blender.org/manual/en/latest/animation/keyframes/index.html) | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. |
| [Blender Python API Camera](https://docs.blender.org/api/current/bpy.types.Camera.html) | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. |
