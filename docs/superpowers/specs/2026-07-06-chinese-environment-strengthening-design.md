# Chinese Environment Strengthening Design

created_on: 2026-07-06
status: approved_for_implementation

## Goal

Strengthen the Chinese operating layer of the Obsidian Skill knowledge base so a Chinese user task can reliably resolve to:

- the right Skill object;
- the right invocation packet;
- the right output template;
- the right example or anti-example;
- the right source claim, craft term, and source gate;
- the current blocked gate state.

This is an incremental design on top of `docs/superpowers/specs/2026-07-05-skill-knowledge-base-design.md`. The goal is not to build a full Chinese search engine. The goal is to make high-frequency Chinese director, storyboard, AI-video, Seedance, deoil, reference-role, acting, and source-verification requests deterministic through aliases, roundtrip fixtures, and validator coverage.

## Current State

The current knowledge base already supports a Chinese workflow at the guide and alias layer:

- `70_Guides/*.zh.md` contains Chinese operator, alias, audit, evaluation, source, claim, and craft-term guides.
- `skill-query-aliases.json` contains Chinese aliases.
- `skill-app-query-roundtrip-fixtures.json` validates Chinese query -> canonical query -> Skill object -> invocation packet -> template/example/evidence.
- `source-claim-routing-fixtures.json` validates Chinese task phrase -> source claim route.
- the app has a basic `zh-CN` UI dictionary.

The gap is that direct Chinese full-text search is not yet reliable enough for production-like use. Chinese support should therefore be strengthened first through deterministic query normalization and fixture coverage.

## Constraints

The gate stays closed:

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- installed skill patching is not authorized
- runtime app routing remains read-only and test-only

This design does not edit `/Users/yu/.codex/skills/*/SKILL.md`, does not edit `skill-upgrades/*/SKILL.md`, does not enable a runtime router, and does not implement a full tokenizer or vector search layer.

## Recommended Approach

Use a deterministic Chinese task phrase layer before search:

```text
Chinese user phrase
-> Chinese alias / phrase family
-> canonical query
-> Skill object search
-> invocation packet
-> template and example
-> evidence path
-> source claim / craft term / gate route when needed
```

This preserves the current app/Obsidian contract: Obsidian remains the human-editable knowledge layer, while the app/system layer can parse generated registries, validate query coverage, and run read-only matching.

## Components

### Chinese Alias Expansion

Expand `50_Operations/skill-query-aliases.json` to cover high-frequency Chinese task families:

- director diagnosis: `项目诊断`, `导演判断`, `镜头为什么存在`, `观众应该看见什么变化`;
- storyboard workshop: `分镜设计`, `分镜工作坊`, `长剧本拆镜`, `场次节奏`;
- Seedance current clip: `当前片段`, `续写`, `首尾帧`, `只处理当前未解决片段`, `不要提前打开下一场`;
- deoil QC: `去油光`, `假反光`, `蜡感皮肤`, `浮光`, `真实光源`;
- reference-role boundary: `参考图边界`, `角色身份`, `道具控制什么`, `不能继承什么`;
- acting microbeats: `表演微动作`, `目标障碍`, `可行动作`, `可见终点`;
- source currentness: `资料时效`, `官方来源`, `供应商参数`, `不要推断`;
- source claim routing: `这个资料能不能支撑`, `要不要刷新来源`, `版权和肖像边界`.

Every alias must preserve the blocked gate markers and avoid implying that matching equals runtime execution.

### Chinese Roundtrip Fixtures

Expand `50_Operations/skill-app-query-roundtrip-fixtures.json` so each alias family proves:

- `sample_query_zh` is present and natural;
- `canonical_query` is stable;
- expected Skill object ranks in the required top N;
- expected invocation packet is selected;
- expected template and example IDs are reachable;
- evidence paths include both Skill object and framework/source support;
- result policy keeps `runtime_router_enabled = false` and `skill_patch_allowed = false`.

The fixtures should include task phrases that look like real user asks, not only short keywords.

### Chinese Search Fixtures

Add Chinese-oriented cases to `50_Operations/skill-search-fixtures.json` without claiming full Chinese tokenizer support. These tests should prove that common mixed Chinese/English production phrases retrieve the expected Chinese guides and key evidence pages.

Example fixture themes:

- `去油光 真实光源 skin texture one variable retake`
- `Seedance 当前片段 S005 续写 不提前打开 S006`
- `参考图 角色身份 道具 must_not_control`
- `表演微动作 目标 障碍 visible endpoint`
- `资料时效 官方来源 Do Not Infer`

Mixed Chinese/English fixtures are acceptable because the current index is keyword based.

### Source Claim Routing In Chinese

Expand `50_Operations/source-claim-routing-fixtures.json` to include Chinese source-verification phrases:

- `Seedance 参数现在还能不能用`;
- `Blender 预演能不能控制角色身份`;
- `表演资料能不能直接写情绪`;
- `去油光是否可以保留雨水反光`;
- `参考图有没有版权或肖像风险`;
- `返修只能改一个变量吗`.

Each fixture should map to:

- expected source claim IDs;
- expected craft term IDs;
- expected source gate route;
- expected target skills;
- evidence paths;
- blocked gate policy.

### Chinese Operator Guide Update

Update or add a Chinese guide that explains the contract:

- 中文触发词先映射到 canonical query;
- canonical query is an implementation detail, not user-facing language;
- the app can use aliases for read-only retrieval;
- runtime router remains disabled;
- installed skill patch remains blocked;
- if a Chinese phrase does not match, add alias/fixture coverage instead of silently falling back to weak search.

This guide should be linked from `README.md` and `00_Index.md`.

### Smoke And Audit Counts

Update app smoke/report artifacts to expose Chinese readiness counts:

- `chinese_alias_count`;
- `chinese_roundtrip_fixture_count`;
- `chinese_source_claim_routing_fixture_count`;
- `chinese_search_fixture_count`;
- `zh_guide_count`.

These counts should make regressions visible without manually inspecting every JSON file.

## Data Flow

```text
Chinese task phrase
-> skill-query-aliases.json
-> canonical query
-> search index / Skill object registry
-> invocation packet
-> template and example registry
-> framework/source evidence
-> source claim routing when source support is part of the question
-> read-only app import / smoke report
```

## Error Handling

Validators should fail when:

- a Chinese alias has no canonical query;
- an alias points to a missing invocation packet;
- a roundtrip fixture expects missing Skill objects, templates, examples, or evidence paths;
- a Chinese source-claim fixture has no source claim or source gate route;
- a Chinese fixture omits `skill_patch_allowed = False` or `runtime_router_enabled = false`;
- app smoke counts drift below the expected minimum;
- README or index omit the Chinese guide link.

When direct Chinese search does not rank correctly, prefer adding an alias or mixed-language fixture before changing the search algorithm.

## Testing

Implementation should follow the existing TDD style:

1. Add failing validator expectations for the new Chinese coverage counts.
2. Confirm targeted validators fail before the fixtures are expanded.
3. Expand aliases and fixtures.
4. Generate derived artifacts.
5. Run targeted validators:
   - `python3 scripts/validate_obsidian_skill_query_aliases.py`
   - `python3 scripts/validate_obsidian_skill_app_query_roundtrip.py`
   - `python3 scripts/validate_obsidian_source_claim_routing_fixtures.py`
   - `python3 scripts/validate_obsidian_skill_search_fixtures.py`
   - `python3 scripts/validate_obsidian_skill_app_load_smoke_report.py`
6. Run full validation:
   - `python3 scripts/validate_obsidian_skill_knowledge_base.py`
7. Run installed-skill no-edit checks:
   - `find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print`
   - `find skill-upgrades -path '*/SKILL.md' -mtime -1 -print`

The two `find` commands must print nothing before claiming no installed-skill edits occurred.

## Out Of Scope

- full Chinese tokenizer implementation;
- vector search or embedding search;
- full app UI localization;
- browser/runtime router enablement;
- installed skill patch application;
- changing Seedance execution behavior;
- treating Chinese matching as permission to execute generation.

## Acceptance Criteria

The Chinese strengthening layer is ready when:

- Chinese alias count is reported in smoke output;
- every target Chinese task family has at least one roundtrip fixture;
- source-claim routing has Chinese production phrases for source/currentness/rights/acting/light/previs cases;
- mixed Chinese search fixtures pass;
- Chinese guide links resolve from `README.md` and `00_Index.md`;
- full KB validation passes;
- installed-skill no-edit checks remain empty.
