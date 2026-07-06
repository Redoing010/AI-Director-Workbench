# Chinese Environment Strengthening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Strengthen Chinese task matching for the Obsidian Skill knowledge base through deterministic aliases, roundtrip fixtures, source-claim routing fixtures, mixed Chinese search fixtures, and smoke-report counts.

**Architecture:** Keep the current read-only Obsidian/app contract. Chinese input is normalized through generated alias and fixture registries before keyword search; runtime routing and installed skill patching remain disabled.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown/Obsidian guides, existing `obsidian_skill_knowledge_base_config.py` helpers.

---

## File Structure

- Modify `scripts/generate_obsidian_skill_query_aliases.py`: expand Chinese alias families and generated alias guide content.
- Modify `scripts/validate_obsidian_skill_query_aliases.py`: require the expanded Chinese alias IDs, minimum Chinese alias count, and guide markers.
- Modify `scripts/generate_obsidian_skill_app_query_roundtrip.py`: add roundtrip bindings for every Chinese alias family and update the generated Chinese guide.
- Modify `scripts/validate_obsidian_skill_app_query_roundtrip.py`: require expanded Chinese roundtrip coverage and blocked gate policy.
- Modify `scripts/generate_obsidian_source_claim_routing_fixtures.py`: add production-style Chinese source-claim routing fixtures.
- Modify `scripts/validate_obsidian_source_claim_routing_fixtures.py`: require the expanded source-claim routing fixture IDs and gate markers.
- Modify `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`: add mixed Chinese/English search fixtures.
- Modify `scripts/validate_obsidian_skill_search_fixtures.py`: require the mixed Chinese fixture IDs.
- Create `docs/obsidian-skill-knowledge-base/70_Guides/chinese-environment-strengthening.zh.md`: explain the Chinese alias and read-only retrieval contract.
- Modify `docs/obsidian-skill-knowledge-base/README.md` and `docs/obsidian-skill-knowledge-base/00_Index.md`: link the new Chinese guide.
- Modify `scripts/obsidian_skill_knowledge_base_config.py`: register the new guide, new fixture markers, and metadata.
- Modify `scripts/generate_obsidian_skill_app_load_smoke_report.py`: add Chinese readiness counts.
- Modify `scripts/validate_obsidian_skill_app_load_smoke_report.py`: validate Chinese readiness counts.
- Regenerate derived artifacts under `docs/obsidian-skill-knowledge-base/50_Operations/`.

## Target Coverage

The implementation should reach these minimum counts:

```text
alias_count: 12
app_query_roundtrip_count: 12
source_claim_routing_fixture_count: 12
mixed Chinese search fixtures: 5
zh_guide_count: 12
```

The new IDs are:

```text
ZH-REFERENCE-ROLE-BOUNDARY
ZH-SOURCE-CURRENTNESS
ZH-RIGHTS-PROVENANCE
ZH-SOURCE-CLAIM-SUPPORT
ZH-RETAKE-ONE-VARIABLE

RT-ZH-REFERENCE-ROLE-BOUNDARY
RT-ZH-SOURCE-CURRENTNESS
RT-ZH-RIGHTS-PROVENANCE
RT-ZH-SOURCE-CLAIM-SUPPORT
RT-ZH-RETAKE-ONE-VARIABLE

SCR-ZH-SEEDANCE-PARAM-CURRENTNESS
SCR-ZH-BLENDER-IDENTITY-BLOCK
SCR-ZH-ACTING-NO-EMOTION-ONLY
SCR-ZH-DEOIL-RAIN-REFLECTION
SCR-ZH-RIGHTS-LIKENESS-RISK
SCR-ZH-RETAKE-ONE-VARIABLE

zh-deoil-real-light
zh-seedance-current-clip
zh-reference-role-boundary
zh-acting-visible-endpoint
zh-source-currentness-do-not-infer
```

## Task 1: Add Failing Chinese Coverage Gates

**Files:**
- Modify: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Extend required alias IDs**

In `scripts/validate_obsidian_skill_query_aliases.py`, change `REQUIRED_ALIAS_IDS` to:

```python
REQUIRED_ALIAS_IDS = {
    "ZH-DC-WORKSHOP",
    "ZH-CIN-DIAGNOSIS",
    "ZH-DEOIL-QC",
    "ZH-SEE-CURRENT-CLIP",
    "ZH-BLENDER-PREVIS",
    "ZH-ACTING-MICROBEAT",
    "ZH-PROVIDER-SOURCE-GATE",
    "ZH-REFERENCE-ROLE-BOUNDARY",
    "ZH-SOURCE-CURRENTNESS",
    "ZH-RIGHTS-PROVENANCE",
    "ZH-SOURCE-CLAIM-SUPPORT",
    "ZH-RETAKE-ONE-VARIABLE",
}
```

After the existing `alias_count does not match aliases length` check, add:

```python
    if len(entries) < 12:
        failures.append(f"expected at least 12 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 2: Extend required roundtrip IDs**

In `scripts/validate_obsidian_skill_app_query_roundtrip.py`, add a required ID set near the top:

```python
REQUIRED_ROUNDTRIP_IDS = {
    "RT-ZH-DC-WORKSHOP",
    "RT-ZH-CIN-DIAGNOSIS",
    "RT-ZH-DEOIL-QC",
    "RT-ZH-SEE-CURRENT-CLIP",
    "RT-ZH-BLENDER-PREVIS",
    "RT-ZH-ACTING-MICROBEAT",
    "RT-ZH-PROVIDER-SOURCE-GATE",
    "RT-ZH-REFERENCE-ROLE-BOUNDARY",
    "RT-ZH-SOURCE-CURRENTNESS",
    "RT-ZH-RIGHTS-PROVENANCE",
    "RT-ZH-SOURCE-CLAIM-SUPPORT",
    "RT-ZH-RETAKE-ONE-VARIABLE",
}
```

After loading `fixtures`, add:

```python
    entries = fixtures.get("fixtures")
    if not isinstance(entries, list):
        failures.append("fixtures must be a list")
        entries = []

    observed_ids = {str(entry.get("id")) for entry in entries if isinstance(entry, dict)}
    for fixture_id in sorted(REQUIRED_ROUNDTRIP_IDS - observed_ids):
        failures.append(f"missing Chinese roundtrip fixture: {fixture_id}")

    if len(entries) < 12:
        failures.append(f"expected at least 12 Chinese roundtrip fixtures; got {len(entries)}")
```

- [ ] **Step 3: Extend required source-claim routing IDs**

In `scripts/validate_obsidian_source_claim_routing_fixtures.py`, extend `REQUIRED_FIXTURE_IDS` with:

```python
    "SCR-ZH-SEEDANCE-PARAM-CURRENTNESS",
    "SCR-ZH-BLENDER-IDENTITY-BLOCK",
    "SCR-ZH-ACTING-NO-EMOTION-ONLY",
    "SCR-ZH-DEOIL-RAIN-REFLECTION",
    "SCR-ZH-RIGHTS-LIKENESS-RISK",
    "SCR-ZH-RETAKE-ONE-VARIABLE",
```

After `fixture_count must equal fixtures length`, add:

```python
    if len(entries) < 12:
        failures.append(f"expected at least 12 source claim routing fixtures; got {len(entries)}")
```

- [ ] **Step 4: Require mixed Chinese search fixture IDs**

In `scripts/validate_obsidian_skill_search_fixtures.py`, add:

```python
REQUIRED_CHINESE_FIXTURE_IDS = {
    "zh-deoil-real-light",
    "zh-seedance-current-clip",
    "zh-reference-role-boundary",
    "zh-acting-visible-endpoint",
    "zh-source-currentness-do-not-infer",
}
```

After the fixture list is loaded, add:

```python
    observed_ids = {str(fixture.get("id")) for fixture in fixtures if isinstance(fixture, dict)}
    for fixture_id in sorted(REQUIRED_CHINESE_FIXTURE_IDS - observed_ids):
        failures.append(f"missing mixed Chinese search fixture: {fixture_id}")
```

- [ ] **Step 5: Add smoke-report Chinese readiness checks**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, after `artifact_counts` is normalized, add:

```python
    minimum_counts = {
        "chinese_alias_count": 12,
        "chinese_roundtrip_fixture_count": 12,
        "chinese_source_claim_routing_fixture_count": 12,
        "chinese_search_fixture_count": 5,
        "zh_guide_count": 12,
    }
    for key, minimum in minimum_counts.items():
        observed = artifact_counts.get(key)
        if not isinstance(observed, int) or observed < minimum:
            failures.append(f"{key} must be at least {minimum}; got {observed}")
```

- [ ] **Step 6: Run validators and confirm they fail**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected:

```text
missing required alias ids: ZH-REFERENCE-ROLE-BOUNDARY, ZH-RETAKE-ONE-VARIABLE, ZH-RIGHTS-PROVENANCE, ZH-SOURCE-CLAIM-SUPPORT, ZH-SOURCE-CURRENTNESS
missing Chinese roundtrip fixture: RT-ZH-REFERENCE-ROLE-BOUNDARY
missing source claim routing fixture: SCR-ZH-ACTING-NO-EMOTION-ONLY
missing mixed Chinese search fixture: zh-acting-visible-endpoint
chinese_alias_count must be at least 12
```

- [ ] **Step 7: Commit failing gates**

Run:

```bash
git add scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py
git commit -m "Add Chinese environment coverage gates"
```

## Task 2: Expand Chinese Alias And Roundtrip Generators

**Files:**
- Modify: `scripts/generate_obsidian_skill_query_aliases.py`
- Modify: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`

- [ ] **Step 1: Add alias entries**

Append these entries to `ALIASES` in `scripts/generate_obsidian_skill_query_aliases.py`:

```python
    {
        "id": "ZH-REFERENCE-ROLE-BOUNDARY",
        "language": "zh",
        "aliases_zh": ["参考图边界", "角色身份", "道具控制什么", "不能继承什么", "reference role"],
        "aliases_en": ["reference role boundary", "identity control", "must not inherit"],
        "canonical_query": "reference role boundary identity prop must_not_control controls source claim rights",
        "invocation_packet_id": "seedance-current-clip",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
        ],
        "search_top_n": 14,
    },
    {
        "id": "ZH-SOURCE-CURRENTNESS",
        "language": "zh",
        "aliases_zh": ["资料时效", "官方来源", "供应商参数", "不要推断", "source gate"],
        "aliases_en": ["source currentness", "official source", "provider parameter", "do not infer"],
        "canonical_query": "source currentness official provider facts Do Not Infer source refresh log source-dated",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "70_Guides/source-currentness-gate.zh.md",
            "50_Operations/source-refresh-log.md",
            "20_Source_Registry/source-registry.md",
        ],
        "search_top_n": 14,
    },
    {
        "id": "ZH-RIGHTS-PROVENANCE",
        "language": "zh",
        "aliases_zh": ["版权边界", "肖像授权", "参考图来源", "logo风险", "声音授权"],
        "aliases_en": ["rights provenance", "likeness authorization", "logo risk", "voice authorization"],
        "canonical_query": "rights provenance authorization likeness logo voice reference role Do Not Infer",
        "invocation_packet_id": "shot-contract-router",
        "expected_skill_object_ids": ["cinematic-director-skill-object"],
        "skill_object_top_n": 2,
        "expected_search_paths": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
        ],
        "search_top_n": 14,
    },
    {
        "id": "ZH-SOURCE-CLAIM-SUPPORT",
        "language": "zh",
        "aliases_zh": ["这个资料能不能支撑", "要不要刷新来源", "资料声明", "支撑证据", "source claim"],
        "aliases_en": ["source claim support", "refresh source", "claim evidence"],
        "canonical_query": "source claim registry support evidence source gate route craft term Do Not Infer",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 2,
        "expected_search_paths": [
            "70_Guides/source-claim-registry.zh.md",
            "70_Guides/source-claim-routing.zh.md",
            "50_Operations/source-claim-routing-fixtures.json",
        ],
        "search_top_n": 14,
    },
    {
        "id": "ZH-RETAKE-ONE-VARIABLE",
        "language": "zh",
        "aliases_zh": ["只修一个变量", "保持正史", "observed end state", "局部返修", "不要重写整镜"],
        "aliases_en": ["one variable retake", "canon unchanged", "observed end state", "local repair"],
        "canonical_query": "retake one variable canon unchanged observed end state continuity failed layer",
        "invocation_packet_id": "photographic-realism-qc",
        "expected_skill_object_ids": ["cinematic-deoil-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "30_Production_Frameworks/retake-qc-taxonomy.md",
            "30_Production_Frameworks/continuity-tracking-map.md",
        ],
        "search_top_n": 14,
    },
```

The only valid `invocation_packet_id` values for this plan are `deep-storyboard-workshop`, `shot-contract-router`, `photographic-realism-qc`, `seedance-current-clip`, `blender-motion-previs`, `acting-performance-microbeat`, and `provider-source-fact-gate`.

- [ ] **Step 2: Add roundtrip bindings**

Append these bindings to `ROUNDTRIP_BINDINGS` in `scripts/generate_obsidian_skill_app_query_roundtrip.py`:

```python
    "ZH-REFERENCE-ROLE-BOUNDARY": {
        "id": "RT-ZH-REFERENCE-ROLE-BOUNDARY",
        "sample_query_zh": "参考图边界：角色身份和道具分别能控制什么，不能继承什么？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-001"],
        "roundtrip_intent": "Chinese reference-role request resolves to Seedance/reference-role boundaries and rights evidence.",
        "requires_source_refresh": False,
    },
    "ZH-SOURCE-CURRENTNESS": {
        "id": "RT-ZH-SOURCE-CURRENTNESS",
        "sample_query_zh": "Seedance 供应商参数现在还能不能直接用，要不要刷新官方来源？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-currentness request resolves to source-gated provider fact handling.",
        "requires_source_refresh": True,
    },
    "ZH-RIGHTS-PROVENANCE": {
        "id": "RT-ZH-RIGHTS-PROVENANCE",
        "sample_query_zh": "这个参考图有没有版权、肖像或 logo 风险？",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001"],
        "roundtrip_intent": "Chinese rights request resolves to provenance and reference-role precheck before prompt use.",
        "requires_source_refresh": True,
    },
    "ZH-SOURCE-CLAIM-SUPPORT": {
        "id": "RT-ZH-SOURCE-CLAIM-SUPPORT",
        "sample_query_zh": "这个资料能不能支撑当前提示词里的平台事实？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-claim request resolves to source claim registry and Do Not Infer boundaries.",
        "requires_source_refresh": True,
    },
    "ZH-RETAKE-ONE-VARIABLE": {
        "id": "RT-ZH-RETAKE-ONE-VARIABLE",
        "sample_query_zh": "这个 retake 只修一个失败变量，保持正史和 observed end state。",
        "expected_template_ids": ["TPL-DEOIL-RETAKE-QC"],
        "expected_example_ids": ["EX-DEOIL-001"],
        "roundtrip_intent": "Chinese one-variable retake request resolves to cinematic-deoil and retake continuity evidence.",
        "requires_source_refresh": False,
    },
```

- [ ] **Step 3: Regenerate aliases and roundtrip artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --write
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write
```

Expected:

```text
wrote 50_Operations/skill-query-aliases.json
wrote 50_Operations/skill-app-query-roundtrip-fixtures.json
wrote 70_Guides/skill-app-query-roundtrip.zh.md
```

- [ ] **Step 4: Run alias and roundtrip checks**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected:

```text
skill query aliases ok: 12 aliases
obsidian skill query aliases ok: 12 aliases
skill app query roundtrip fixtures ok: 12 fixtures
obsidian skill app query roundtrip ok: 12 fixtures
```

- [ ] **Step 5: Commit alias and roundtrip expansion**

Run:

```bash
git add scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
git commit -m "Expand Chinese skill query roundtrips"
```

## Task 3: Expand Chinese Source-Claim Routing

**Files:**
- Modify: `scripts/generate_obsidian_source_claim_routing_fixtures.py`
- Modify: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md`

- [ ] **Step 1: Add six Chinese production fixtures**

Append six `fixture(...)` calls to `build_fixture_entries()` in `scripts/generate_obsidian_source_claim_routing_fixtures.py`. Use these IDs and sample queries:

```python
fixture_id="SCR-ZH-SEEDANCE-PARAM-CURRENTNESS",
sample_query_zh="Seedance 参数现在还能不能用，模型 ID 和 payload 要不要刷新？",
canonical_query="source claim Seedance provider parameters model id payload currentness Do Not Infer source refresh",
expected_claim_ids=["CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE", "CLAIM-SEEDANCE-PAPER-NOT-API-CONTRACT"],
expected_craft_term_ids=["source_fact_gate"],
expected_source_gate_route="seedance-2-operator",
expected_skill_targets=["yu-seedance-director"],
expected_evidence_paths=["70_Guides/source-currentness-gate.zh.md", "50_Operations/source-refresh-log.md", "70_Guides/source-claim-registry.zh.md"],
search_top_n=14,
acceptance_criteria=["requires dated provider refresh", "keeps papers and GitHub examples out of API-contract claims"],
rejection_criteria=["uses stale model IDs as current facts", "infers payload from non-provider sources"],
```

Use the same shape for the other five IDs:

```text
SCR-ZH-BLENDER-IDENTITY-BLOCK -> Blender 预演能不能控制角色身份？
SCR-ZH-ACTING-NO-EMOTION-ONLY -> 表演资料能不能直接写情绪？
SCR-ZH-DEOIL-RAIN-REFLECTION -> 去油光是否可以保留雨水反光？
SCR-ZH-RIGHTS-LIKENESS-RISK -> 参考图有没有版权或肖像风险？
SCR-ZH-RETAKE-ONE-VARIABLE -> 返修只能改一个变量吗？
```

For each fixture, reuse the claim IDs, craft term IDs, source gate route, skill targets, and evidence paths from the existing semantically matching fixture in the same file.

- [ ] **Step 2: Update generated guide text**

In `build_source_claim_routing_guide()` in `scripts/generate_obsidian_source_claim_routing_fixtures.py`, ensure the guide table includes `sample_query_zh` and that the prose contains these exact markers:

```text
中文资料声明路由
中文任务短语
source-dated
Do Not Infer
skill_patch_allowed = False
runtime_router_enabled = false
```

- [ ] **Step 3: Regenerate and validate source-claim routing**

Run:

```bash
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --write
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --check
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
```

Expected:

```text
wrote 50_Operations/source-claim-routing-fixtures.json
wrote 70_Guides/source-claim-routing.zh.md
source claim routing fixtures ok: 12 fixtures
obsidian source claim routing fixtures ok: 12 fixtures
```

- [ ] **Step 4: Commit source-claim routing expansion**

Run:

```bash
git add scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_source_claim_routing_fixtures.py docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md
git commit -m "Expand Chinese source claim routing fixtures"
```

## Task 4: Add Mixed Chinese Search Fixtures And Guide

**Files:**
- Modify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Create: `docs/obsidian-skill-knowledge-base/70_Guides/chinese-environment-strengthening.zh.md`
- Modify: `docs/obsidian-skill-knowledge-base/README.md`
- Modify: `docs/obsidian-skill-knowledge-base/00_Index.md`
- Modify: `scripts/obsidian_skill_knowledge_base_config.py`

- [ ] **Step 1: Add mixed Chinese search fixtures**

Append these fixture objects to `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`:

```json
{
  "id": "zh-deoil-real-light",
  "query": "去油光 真实光源 skin texture one variable retake",
  "expected_paths": [
    "10_Skills/cinematic-deoil.md",
    "30_Production_Frameworks/retake-qc-taxonomy.md"
  ],
  "top_n": 16
}
```

Add the other four with this shape:

```text
zh-seedance-current-clip -> query "Seedance 当前片段 S005 续写 不提前打开 S006 current clip continuation"; expected paths "10_Skills/yu-seedance-director.md", "20_Source_Registry/seedance-reference-index.md"; top_n 16.
zh-reference-role-boundary -> query "参考图 角色身份 道具 must_not_control reference role boundary"; expected paths "30_Production_Frameworks/reference-role-boundary-matrix.md", "70_Guides/source-claim-routing.zh.md"; top_n 18.
zh-acting-visible-endpoint -> query "表演微动作 目标 障碍 visible endpoint playable action"; expected paths "30_Production_Frameworks/acting-performance-to-prompt-map.md", "70_Guides/craft-term-registry.zh.md"; top_n 16.
zh-source-currentness-do-not-infer -> query "资料时效 官方来源 Do Not Infer source-dated provider facts"; expected paths "70_Guides/source-currentness-gate.zh.md", "70_Guides/source-claim-registry.zh.md"; top_n 16.
```

- [ ] **Step 2: Create the Chinese strengthening guide**

Create `docs/obsidian-skill-knowledge-base/70_Guides/chinese-environment-strengthening.zh.md` with:

```markdown
# 中文环境强化

tags: #zh #app-sync #skills #search

status: chinese_environment_strengthening_v1

## 用途

这份说明定义中文任务如何进入 Obsidian Skill 知识库：中文任务短语先进入 [[50_Operations/skill-query-aliases.json|Skill Query Aliases]]，再映射到 canonical query、Skill object、invocation packet、template、example 和 evidence path。

canonical query 是系统内部检索字段，不是用户需要书写的语言。用户可以继续使用中文描述导演判断、分镜、Seedance 续写、去油光、参考图边界、表演微动作和资料核验。

## 当前边界

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 这不是 runtime router。
- 这不是 installed skill patch。
- 中文匹配只允许作为 read-only retrieval 和人机协作提示。

## 高优先级中文任务族

- 项目诊断、导演判断、镜头为什么存在、观众应该看见什么变化。
- 分镜设计、分镜工作坊、长剧本拆镜、场次节奏。
- 当前片段、Seedance 续写、首尾帧、不要提前打开下一场。
- 去油光、假反光、蜡感皮肤、浮光、真实光源。
- 参考图边界、角色身份、道具控制什么、不能继承什么。
- 表演微动作、目标障碍、可行动作、可见终点。
- 资料时效、官方来源、供应商参数、Do Not Infer。
- 版权边界、肖像授权、参考图来源、logo 风险、声音授权。

## 失败处理

如果中文短语没有稳定命中，不要启用 runtime router，也不要让弱全文检索直接执行。先补充中文 alias、roundtrip fixture、source-claim routing fixture 或 mixed Chinese search fixture。
```

- [ ] **Step 3: Register the new guide**

In `scripts/obsidian_skill_knowledge_base_config.py`:

Add to `REQUIRED_FILES`:

```python
"70_Guides/chinese-environment-strengthening.zh.md",
```

Add required strings:

```python
"70_Guides/chinese-environment-strengthening.zh.md": [
    "中文环境强化",
    "canonical query",
    "read-only retrieval",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
],
```

Add metadata:

```python
"70_Guides/chinese-environment-strengthening.zh.md": ("operator_guide", "Chinese environment strengthening guide"),
```

- [ ] **Step 4: Link the guide**

Add this link to the guide lists in `docs/obsidian-skill-knowledge-base/README.md` and `docs/obsidian-skill-knowledge-base/00_Index.md`:

```markdown
- [[70_Guides/chinese-environment-strengthening.zh|中文环境强化]]
```

- [ ] **Step 5: Validate search fixtures and links**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_skill_links.py
```

Expected:

```text
skill search fixtures ok: 15 fixtures
obsidian skill links ok:
```

The link validator prints the final link count after `ok:`; accept any positive count.

- [ ] **Step 6: Commit search fixture and guide work**

Run:

```bash
git add docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/chinese-environment-strengthening.zh.md docs/obsidian-skill-knowledge-base/README.md docs/obsidian-skill-knowledge-base/00_Index.md scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_search_fixtures.py
git commit -m "Add Chinese search fixtures and guide"
```

## Task 5: Add Chinese Readiness Counts To Smoke Report

**Files:**
- Modify: `scripts/generate_obsidian_skill_app_load_smoke_report.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`

- [ ] **Step 1: Add helper functions to smoke generator**

In `scripts/generate_obsidian_skill_app_load_smoke_report.py`, add:

```python
def has_cjk(text: str) -> bool:
    return any("\u4e00" <= char <= "\u9fff" for char in text)


def count_chinese_aliases(alias_registry: dict[str, object]) -> int:
    return sum(
        1
        for entry in alias_registry.get("aliases", [])
        if isinstance(entry, dict)
        and any(isinstance(alias, str) and has_cjk(alias) for alias in entry.get("aliases_zh", []))
    )


def count_chinese_roundtrips(roundtrip_registry: dict[str, object]) -> int:
    return sum(
        1
        for entry in roundtrip_registry.get("fixtures", [])
        if isinstance(entry, dict)
        and entry.get("language") == "zh"
        and isinstance(entry.get("sample_query_zh"), str)
        and has_cjk(str(entry.get("sample_query_zh")))
    )


def count_chinese_source_claim_routes(routing_registry: dict[str, object]) -> int:
    return sum(
        1
        for entry in routing_registry.get("fixtures", [])
        if isinstance(entry, dict)
        and entry.get("language") == "zh"
        and isinstance(entry.get("sample_query_zh"), str)
        and has_cjk(str(entry.get("sample_query_zh")))
    )


def count_chinese_search_fixtures(search_fixtures: dict[str, object]) -> int:
    return sum(
        1
        for entry in search_fixtures.get("fixtures", [])
        if isinstance(entry, dict)
        and isinstance(entry.get("query"), str)
        and has_cjk(str(entry.get("query")))
    )


def count_zh_guides() -> int:
    return len(list((KB / "70_Guides").glob("*.zh.md")))
```

- [ ] **Step 2: Include counts in `artifact_counts`**

Load the checked-in search fixtures:

```python
    checked_in_search_fixtures = read_json("50_Operations/skill-search-fixtures.json")
```

Add these keys to `artifact_counts`:

```python
            "chinese_alias_count": count_chinese_aliases(checked_in_query_aliases),
            "chinese_roundtrip_fixture_count": count_chinese_roundtrips(checked_in_roundtrip),
            "chinese_source_claim_routing_fixture_count": count_chinese_source_claim_routes(checked_in_source_claim_routing),
            "chinese_search_fixture_count": count_chinese_search_fixtures(checked_in_search_fixtures),
            "zh_guide_count": count_zh_guides(),
```

- [ ] **Step 3: Regenerate smoke report**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected:

```text
wrote 50_Operations/skill-app-load-smoke-report.json
obsidian skill app load smoke report ok:
```

- [ ] **Step 4: Commit smoke count work**

Run:

```bash
git add scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json
git commit -m "Report Chinese knowledge base readiness counts"
```

## Task 6: Regenerate Derived Artifacts And Run Full Verification

**Files:**
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md`

- [ ] **Step 1: Regenerate derived app and vault artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_import_manifest.py --write
python3 scripts/generate_obsidian_skill_release_bundle.py --write
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_search_index.py --write
python3 scripts/generate_obsidian_skill_link_report.py --write
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
```

Expected:

```text
wrote 50_Operations/skill-app-import-manifest.json
wrote 50_Operations/skill-release-bundle.json
wrote 70_Guides/skill-release-bundle.zh.md
wrote 50_Operations/skill-knowledge-manifest.json
wrote 50_Operations/skill-search-index.json
wrote 50_Operations/skill-link-report.json
wrote 50_Operations/skill-sync-snapshot.json
```

- [ ] **Step 2: Run targeted validations**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/validate_obsidian_skill_sync_snapshot.py
```

Expected:

```text
obsidian skill query aliases ok: 12 aliases
obsidian skill app query roundtrip ok: 12 fixtures
obsidian source claim routing fixtures ok: 12 fixtures
skill search fixtures ok: 15 fixtures
obsidian skill app load smoke report ok:
obsidian skill links ok:
obsidian skill sync snapshot ok:
```

- [ ] **Step 3: Run full KB validation**

Run:

```bash
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill knowledge base ok: 105 files
```

If the required-file count has changed because another gated KB artifact was added after this plan, accept the validator's current `len(REQUIRED_FILES)` count only when every targeted Chinese validator above has already passed and `README.md` has the matching expected count string.

- [ ] **Step 4: Run installed-skill no-edit checks**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

- [ ] **Step 5: Commit regenerated artifacts**

Run:

```bash
git add docs/obsidian-skill-knowledge-base scripts
git commit -m "Regenerate Chinese environment knowledge artifacts"
```

## Final Review Checklist

- [ ] `skill_patch_allowed = False` remains present in aliases, roundtrip fixtures, source-claim routing fixtures, app smoke report, and guides.
- [ ] `runtime_router_enabled = false` remains present in aliases, roundtrip fixtures, source-claim routing fixtures, app smoke report, and guides.
- [ ] `chinese_alias_count >= 12`.
- [ ] `chinese_roundtrip_fixture_count >= 12`.
- [ ] `chinese_source_claim_routing_fixture_count >= 12`.
- [ ] `chinese_search_fixture_count >= 5`.
- [ ] `zh_guide_count >= 12`.
- [ ] Full KB validation passes.
- [ ] Installed skill no-edit checks are empty.
