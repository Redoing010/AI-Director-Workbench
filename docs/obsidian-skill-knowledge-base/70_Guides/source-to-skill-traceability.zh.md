# Source To Skill Traceability

tags: #source-traceability #source-currentness #obsidian #skills #zh #read-only

status: source_to_skill_traceability_v1

## 资料到 Skill 证据链

这份说明对应 [[50_Operations/source-to-skill-traceability.json|source-to-skill-traceability.json]]，把每一条 source-dated 资料连接到它能支撑的 Skill、知识框架、patch queue 条目和资料时效门禁。

它必须和 [[50_Operations/source-currentness-registry.json|source-currentness-registry.json]] 一起使用：`source_gate_route`、`blocks_execution_without_refresh`、`blocks_installed_skill_patch_without_refresh`、`allowed_without_refresh` 和 `max_age_days_for_patch` 才是判断资料能否进入执行或 installed skill patch 的硬边界。

## 当前硬约束

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 缺少独立输出：`REG-010`, `REG-011`, `REG-012`
- 等待人工决定：`REG-001`, `REG-009`
- 所有 provider、legal、API、actor-training、runtime、delivery 事实都只能按 source-dated 范围使用；Do Not Infer。

## Skill 覆盖

| skill | source count | 使用方式 |
| --- | ---: | --- |
| `dc-master` | 37 | 只作为 Obsidian 检索、证据链和未来 patch 候选支撑；当前不写入 installed skill。 |
| `cinematic-director` | 48 | 只作为 Obsidian 检索、证据链和未来 patch 候选支撑；当前不写入 installed skill。 |
| `cinematic-deoil` | 12 | 只作为 Obsidian 检索、证据链和未来 patch 候选支撑；当前不写入 installed skill。 |
| `yu-seedance-director` | 30 | 只作为 Obsidian 检索、证据链和未来 patch 候选支撑；当前不写入 installed skill。 |

## Source Gate Route 汇总

| source_gate_route | source count |
| --- | ---: |
| `external-source-inventory` | 2 |
| `rights-provenance-review` | 8 |
| `seedance-2-operator` | 2 |
| `source-refresh-log` | 40 |

## 重点来源锚点

- `Emily2040/seedance-2.0`：只能作为本地 workflow/cache 证据，支撑 `yu-seedance-director` 的 sequence state、retake、reference-role、prompt package 设计，不能当成官方 provider API 合同。
- `Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases`：只能作为 Blender motion-previs / camera path / blocking / timing 证据，不能控制角色身份、最终光线、最终风格或 canon state。
- `Blender Manual Cameras`、`Blender Manual Keyframes`、`Blender Python API Camera`：官方工具边界资料；当前为 `pending_live_refresh`，不能证明 Seedance 会按参考视频照做。
- `Yale Film Analysis Guide` 与 `Yale Mise-en-scene Space`：支撑电影学、场面调度、空间、构图与视听分析词汇。
- `Lee Strasberg Method Acting`、Stanislavski、Meisner、Stella Adler、Practical Aesthetics、Michael Chekhov：支撑专业表演词汇，但必须转成 visible behavior / objective / obstacle / playable action，不能直接写私密创伤或 emotion-only 指令。

## Pending Live Refresh

`pending_live_refresh` 表示 URL 和来源元数据已经登记，但当前 Codex 环境没有抓到页面正文。它可以作为 source-dated vocabulary，不能作为 current content verification。

| source | attempted on | failure reason |
| --- | --- | --- |
| Blender Manual Cameras | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. |
| Blender Manual Keyframes | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. |
| Blender Python API Camera | 2026-07-06 | Live web fetch was attempted in the current Codex environment on 2026-07-06, but the web tool returned 402 Payment Required and no page content. Keep this source at pending_live_refresh until documentation content is successfully fetched. |

## Source To Skill Matrix

| source | target skills | refresh lane | source_gate_route | blocks execution | blocks skill patch | allowed without refresh |
| --- | --- | --- | --- | --- | --- | --- |
| ByteDance Seedance 2.0 page | `yu-seedance-director` | `volatile_provider_execution` | `seedance-2-operator` | `True` | `True` | source-dated model positioning only; no API/runtime/provider claims |
| Seedance 2.0: Advancing Video Generation for World Complexity | `yu-seedance-director, cinematic-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | research context only; no provider guarantee or product architecture claim |
| Runway API model list | `yu-seedance-director` | `volatile_provider_execution` | `seedance-2-operator` | `True` | `True` | source-dated model positioning only; no API/runtime/provider claims |
| Emily2040/seedance-2.0 | `yu-seedance-director` | `repo_workflow_cache` | `external-source-inventory` | `False` | `True` | workflow comparison only; no official platform contract or installed skill behavior claim |
| Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases | `yu-seedance-director, cinematic-director` | `repo_workflow_cache` | `external-source-inventory` | `False` | `True` | workflow comparison only; no official platform contract or installed skill behavior claim |
| Blender Manual Cameras | `cinematic-director, dc-master, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Blender Manual Keyframes | `cinematic-director, dc-master, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Blender Python API Camera | `cinematic-director, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Yale Film Analysis Guide | `cinematic-director, cinematic-deoil, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Yale Mise-en-scene Space | `cinematic-director, dc-master, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| American Society of Cinematographers | `cinematic-director, cinematic-deoil` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| American Cinema Editors | `cinematic-director, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Art Directors Guild | `cinematic-director, dc-master, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Costume Designers Guild Costume Design | `cinematic-director, dc-master, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| DGA Craft | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Academy Nicholl Scoring Rubric | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| BVR Script Supervisor Berufsbild | `cinematic-director, dc-master, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Lee Strasberg Theatre and Film Institute Method Acting | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Stanislavski system overview | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Meisner technique overview | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Stella Adler overview | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Practical Aesthetics overview | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Michael Chekhov overview | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Neighborhood Playhouse Meisner Technique | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Atlantic Acting School Practical Aesthetics | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| MICHA Michael Chekhov Technique | `cinematic-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| NO FAKES Act of 2025 | `cinematic-director, yu-seedance-director` | `policy_and_rights_watch` | `rights-provenance-review` | `True` | `True` | general risk vocabulary only; no legal advice, clearance, or likeness authorization claim |
| US Copyright Office AI Initiative | `cinematic-director, yu-seedance-director, dc-master` | `policy_and_rights_watch` | `rights-provenance-review` | `True` | `True` | general risk vocabulary only; no legal advice, clearance, or likeness authorization claim |
| USCO AI Registration Guidance | `cinematic-director, dc-master` | `policy_and_rights_watch` | `rights-provenance-review` | `True` | `True` | general risk vocabulary only; no legal advice, clearance, or likeness authorization claim |
| USCO AI Digital Replicas Report | `cinematic-director, yu-seedance-director` | `policy_and_rights_watch` | `rights-provenance-review` | `True` | `True` | general risk vocabulary only; no legal advice, clearance, or likeness authorization claim |
| USCO AI Copyrightability Report | `cinematic-director, dc-master` | `policy_and_rights_watch` | `rights-provenance-review` | `True` | `True` | general risk vocabulary only; no legal advice, clearance, or likeness authorization claim |
| USCO AI Training Report | `cinematic-director, yu-seedance-director` | `policy_and_rights_watch` | `rights-provenance-review` | `True` | `True` | general risk vocabulary only; no legal advice, clearance, or likeness authorization claim |
| USCO Derivative Works Circular 14 | `cinematic-director, dc-master, yu-seedance-director` | `policy_and_rights_watch` | `rights-provenance-review` | `True` | `True` | general risk vocabulary only; no legal advice, clearance, or likeness authorization claim |
| Creative Commons Licenses | `cinematic-director, dc-master, yu-seedance-director` | `policy_and_rights_watch` | `rights-provenance-review` | `True` | `True` | general risk vocabulary only; no legal advice, clearance, or likeness authorization claim |
| ACES Documentation | `cinematic-director, cinematic-deoil, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| SMPTE ACES Standards Suite | `cinematic-director, cinematic-deoil, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| ACES Metadata File Specification | `cinematic-director, cinematic-deoil, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Common LUT Format | `cinematic-director, cinematic-deoil, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| ACES Output Transform Structure | `cinematic-director, cinematic-deoil, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| OpenColorIO | `cinematic-director, cinematic-deoil, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Cinema Audio Society | `cinematic-director, yu-seedance-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| EBU R 128 Loudness Normalisation | `cinematic-director, yu-seedance-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Contract Services Safety Bulletins | `cinematic-director, yu-seedance-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| Intimacy On Set Guidelines | `cinematic-director, yu-seedance-director, dc-master, cinematic-deoil` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| SAG-AFTRA Standards and Protocols for the Use of Intimacy Coordinators Gateway | `cinematic-director, yu-seedance-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | stable craft vocabulary only; no compliance, certification, or protected-style claim |
| CineTechBench | `cinematic-director, cinematic-deoil` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | research context only; no provider guarantee or product architecture claim |
| FilMaster | `cinematic-director, yu-seedance-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | research context only; no provider guarantee or product architecture claim |
| Camera Artist | `cinematic-director, dc-master, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | research context only; no provider guarantee or product architecture claim |
| Do Joint Audio-Video Generation Models Understand Physics? | `cinematic-director, cinematic-deoil, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | research context only; no provider guarantee or product architecture claim |
| Multi-Robot Planning for Filming Groups of Moving Actors | `cinematic-director, yu-seedance-director, dc-master` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | research context only; no provider guarantee or product architecture claim |
| Before the Shutter: 3D Portrait Planning | `cinematic-director, cinematic-deoil, yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | research context only; no provider guarantee or product architecture claim |
| Seed2.0 Model Card | `yu-seedance-director` | `stable_craft_reference` | `source-refresh-log` | `False` | `True` | research context only; no provider guarantee or product architecture claim |

## 使用规则

- 先看 source 是否支持目标 Skill，再看 `source_gate_route` 决定交给 `seedance-2-operator`、`source-refresh-log`、rights review、external-source inventory 还是 craft-term registry。
- 当 `blocks_execution_without_refresh = true` 时，不要把该资料用于执行 payload、模型 ID、上传限制、价格、地区可用性或 provider 当前事实。
- 当 `blocks_installed_skill_patch_without_refresh = true` 时，不要把该资料写入 `/Users/yu/.codex/skills/*/SKILL.md` 或 `skill-upgrades/*/SKILL.md`。
- 当 `allowed_without_refresh` 只允许 vocabulary / source-dated context 时，只能用于 Obsidian 检索、术语翻译、证据边界或人工审查。
- 如果中文任务问“这个资料能不能支撑当前提示词/Skill/平台事实”，先查本指南，再查 [[70_Guides/source-claim-routing.zh|资料声明路由]] 和 [[70_Guides/source-currentness-gate.zh|资料时效性门禁]]。
