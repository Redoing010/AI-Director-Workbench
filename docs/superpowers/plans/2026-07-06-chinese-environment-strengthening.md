# Chinese Environment Strengthening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finalize and protect the Chinese operating layer for the Obsidian Skill knowledge base so Chinese director, storyboard, Seedance, deoil, reference-role, acting, and source-verification tasks resolve deterministically to aliases, invocation packets, templates, examples, evidence, source gates, and the current blocked gate state.

**Architecture:** Keep Obsidian as the editable knowledge layer and keep the app/system layer read-only. Chinese input is normalized through generated alias, roundtrip, source-claim routing, and mixed search fixtures before search; `runtime_router_enabled` and installed skill patching remain disabled.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown/Obsidian guides, and existing `obsidian_skill_knowledge_base_config.py` manifest/search helpers.

---

## Source Spec

- Approved spec: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Approval state: user-approved on 2026-07-06
- Current implementation baseline verified during this plan update:
  - `python3 scripts/validate_obsidian_skill_query_aliases.py` -> `obsidian skill query aliases ok: 12 aliases`
  - `python3 scripts/validate_obsidian_skill_app_query_roundtrip.py` -> `obsidian skill app query roundtrip ok: 12 fixtures`
  - `python3 scripts/validate_obsidian_source_claim_routing_fixtures.py` -> `obsidian source claim routing fixtures ok: 17 fixtures`
  - `python3 scripts/validate_obsidian_skill_search_fixtures.py` -> `skill search fixtures ok: 24 fixtures`
  - `python3 scripts/validate_obsidian_skill_app_load_smoke_report.py` -> `obsidian skill app load smoke report ok: 7 stages`
  - `python3 scripts/validate_obsidian_skill_knowledge_base.py` -> `obsidian skill knowledge base ok: 123 files`

## File Structure

- `scripts/generate_obsidian_skill_query_aliases.py`: owns Chinese alias families and generated alias guide text.
- `scripts/validate_obsidian_skill_query_aliases.py`: enforces required Chinese aliases, CJK text, invocation packet existence, Skill object ranking, evidence ranking, and closed gate markers.
- `scripts/generate_obsidian_skill_app_query_roundtrip.py`: owns Chinese task phrase -> canonical query -> Skill object -> invocation packet -> template/example/evidence fixtures.
- `scripts/validate_obsidian_skill_app_query_roundtrip.py`: validates every roundtrip fixture against aliases, packets, templates, examples, search ranking, and read-only result policy.
- `scripts/generate_obsidian_source_claim_routing_fixtures.py`: owns Chinese source-verification routing fixtures for provider currentness, Blender previs, acting, deoil, rights, and one-variable retakes.
- `scripts/validate_obsidian_source_claim_routing_fixtures.py`: validates fixture IDs, claim IDs, craft-term IDs, source gate routes, target skills, evidence paths, and blocked gate markers.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`: contains mixed Chinese/English search fixtures for keyword-index retrieval.
- `scripts/validate_obsidian_skill_search_fixtures.py`: requires Chinese search fixture IDs and verifies expected paths rank in the configured top N.
- `scripts/obsidian_skill_knowledge_base_config.py`: keeps Chinese punctuation normalized for mixed Chinese/English search and registers the Chinese guide, required file count, required strings, metadata, and searchable/manifest behavior.
- `scripts/generate_obsidian_craft_term_registry.py`: emits prompt-safe craft-term guide text, including mixed Chinese/English retrieval phrases for acting and reference-role boundaries.
- `scripts/validate_obsidian_craft_term_registry.py`: enforces the craft-term guide markers and mixed retrieval phrases.
- `docs/obsidian-skill-knowledge-base/70_Guides/chinese-environment-strengthening.zh.md`: explains the Chinese alias/read-only retrieval contract for human operators.
- `scripts/generate_obsidian_skill_app_load_smoke_report.py`: exposes Chinese readiness counts in app-load smoke output.
- `scripts/validate_obsidian_skill_app_load_smoke_report.py`: enforces Chinese readiness minimums and drift checks.
- Derived artifacts under `docs/obsidian-skill-knowledge-base/50_Operations/`: manifest, search index, link report, sync snapshot, app import manifest, release bundle, and smoke report.

## Target Coverage

The implementation is accepted only when these minimums are true:

```text
chinese_alias_count >= 12
chinese_roundtrip_fixture_count >= 12
chinese_source_claim_routing_fixture_count >= 17
chinese_search_fixture_count >= 14
zh_guide_count >= 22
runtime_router_enabled = false
skill_patch_allowed = False
installed skill SKILL.md files untouched
skill-upgrades/*/SKILL.md untouched
```

The required Chinese IDs are:

```text
ZH-DC-WORKSHOP
ZH-CIN-DIAGNOSIS
ZH-DEOIL-QC
ZH-SEE-CURRENT-CLIP
ZH-BLENDER-PREVIS
ZH-ACTING-MICROBEAT
ZH-PROVIDER-SOURCE-GATE
ZH-REFERENCE-ROLE-BOUNDARY
ZH-SOURCE-CURRENTNESS
ZH-RIGHTS-PROVENANCE
ZH-SOURCE-CLAIM-SUPPORT
ZH-RETAKE-ONE-VARIABLE

RT-ZH-DC-WORKSHOP
RT-ZH-CIN-DIAGNOSIS
RT-ZH-DEOIL-QC
RT-ZH-SEE-CURRENT-CLIP
RT-ZH-BLENDER-PREVIS
RT-ZH-ACTING-MICROBEAT
RT-ZH-PROVIDER-SOURCE-GATE
RT-ZH-REFERENCE-ROLE-BOUNDARY
RT-ZH-SOURCE-CURRENTNESS
RT-ZH-RIGHTS-PROVENANCE
RT-ZH-SOURCE-CLAIM-SUPPORT
RT-ZH-RETAKE-ONE-VARIABLE

SCR-SEEDANCE-PROVIDER-CURRENTNESS
SCR-BLENDER-PREVIS-BOUNDARY
SCR-ACTING-VISIBLE-BEHAVIOR
SCR-LIGHTING-DEOIL-QC
SCR-RIGHTS-REFERENCE-PRECHECK
SCR-RETAKE-ONE-VARIABLE
SCR-ZH-SEEDANCE-PARAM-CURRENTNESS
SCR-ZH-BLENDER-IDENTITY-BLOCK
SCR-ZH-BLENDER-OFFICIAL-TOOLING-BOUNDARY
SCR-ZH-ACTING-NO-EMOTION-ONLY
SCR-ZH-BLOCKING-PERFORMANCE-CAMERA
SCR-ZH-GROUP-MOTION-PREVIS
SCR-ZH-ACTION-SAFETY-BOUNDARY
SCR-ZH-PERFORMANCE-CONSENT-BOUNDARY
SCR-ZH-DEOIL-RAIN-REFLECTION
SCR-ZH-RIGHTS-LIKENESS-RISK
SCR-ZH-RETAKE-ONE-VARIABLE

zh-deoil-real-light
zh-seedance-current-clip
zh-reference-role-boundary
zh-acting-visible-endpoint
zh-performance-consent-boundary
zh-blender-official-tool-boundary
zh-source-currentness-do-not-infer
```

## Task 1: Lock Current Scope And Baseline

**Files:**
- Read: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Read: `docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md`
- Read: `docs/obsidian-skill-knowledge-base/70_Guides/chinese-environment-strengthening.zh.md`
- Read: `scripts/validate_obsidian_skill_query_aliases.py`
- Read: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Read: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Read: `scripts/validate_obsidian_skill_search_fixtures.py`
- Read: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Confirm the approved spec state**

Run:

```bash
rg -n "status: approved_for_implementation|Goal|Acceptance Criteria" docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md
```

Expected:

```text
status: approved_for_implementation
## Goal
## Acceptance Criteria
```

- [ ] **Step 2: Inspect scoped worktree state**

Run:

```bash
git status --short docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_skill_search_fixtures.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/obsidian_skill_knowledge_base_config.py
```

Expected: only Chinese-environment and Obsidian KB files should be considered for this plan. Ignore unrelated dirty files elsewhere in the repository.

- [ ] **Step 3: Run the Chinese baseline validators**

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
obsidian skill query aliases ok: 12 aliases
obsidian skill app query roundtrip ok: 12 fixtures
obsidian source claim routing fixtures ok: 17 fixtures
skill search fixtures ok: 24 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 4: Confirm no installed skill edits**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

## Task 2: Preserve Deterministic Chinese Alias And Roundtrip Coverage

**Files:**
- Modify only if validation fails: `scripts/generate_obsidian_skill_query_aliases.py`
- Modify only if validation fails: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify only if validation fails: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Modify only if validation fails: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`

- [ ] **Step 1: Verify alias generator output is current**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/validate_obsidian_skill_query_aliases.py
```

Expected:

```text
skill query aliases ok: 12 aliases
obsidian skill query aliases ok: 12 aliases
```

- [ ] **Step 2: Verify the alias validator enforces the exact required set**

In `scripts/validate_obsidian_skill_query_aliases.py`, the required set must be:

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

The validator must also include this minimum-count check:

```python
    if len(entries) < 12:
        failures.append(f"expected at least 12 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 3: Verify roundtrip generator output is current**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected:

```text
skill app query roundtrip fixtures ok: 12 fixtures
obsidian skill app query roundtrip ok: 12 fixtures
```

- [ ] **Step 4: Verify the roundtrip result policy remains read-only**

Every generated roundtrip fixture must include:

```python
"result_policy": {
    "load_mode": "read_only_until_gate_unlock",
    "runtime_router_enabled": False,
    "skill_patch_allowed": False,
}
```

Run:

```bash
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected:

```text
obsidian skill app query roundtrip ok: 12 fixtures
```

## Task 3: Preserve Chinese Source-Claim Routing And Mixed Search

**Files:**
- Modify only if validation fails: `scripts/generate_obsidian_source_claim_routing_fixtures.py`
- Modify only if validation fails: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Modify only if validation fails: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`
- Modify only if validation fails: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify only if validation fails: `scripts/obsidian_skill_knowledge_base_config.py`
- Modify only if validation fails: `scripts/generate_obsidian_craft_term_registry.py`
- Modify only if validation fails: `scripts/validate_obsidian_craft_term_registry.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/craft-term-registry.zh.md`

- [ ] **Step 1: Verify source-claim routing generator output is current**

Run:

```bash
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --check
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
```

Expected:

```text
source claim routing fixtures ok: 17 fixtures
obsidian source claim routing fixtures ok: 17 fixtures
```

- [ ] **Step 2: Verify the source-claim validator enforces Chinese production fixtures**

In `scripts/validate_obsidian_source_claim_routing_fixtures.py`, `REQUIRED_FIXTURE_IDS` must include:

```python
    "SCR-ZH-SEEDANCE-PARAM-CURRENTNESS",
    "SCR-ZH-BLENDER-IDENTITY-BLOCK",
    "SCR-ZH-BLENDER-OFFICIAL-TOOLING-BOUNDARY",
    "SCR-ZH-ACTING-NO-EMOTION-ONLY",
    "SCR-ZH-BLOCKING-PERFORMANCE-CAMERA",
    "SCR-ZH-GROUP-MOTION-PREVIS",
    "SCR-ZH-ACTION-SAFETY-BOUNDARY",
    "SCR-ZH-PERFORMANCE-CONSENT-BOUNDARY",
    "SCR-ZH-DEOIL-RAIN-REFLECTION",
    "SCR-ZH-RIGHTS-LIKENESS-RISK",
    "SCR-ZH-RETAKE-ONE-VARIABLE",
```

It must also enforce:

```python
    if len(entries) < 17:
        failures.append(f"expected at least 17 source claim routing fixtures; got {len(entries)}")
```

- [ ] **Step 3: Verify Chinese punctuation is normalized for mixed search**

In `scripts/obsidian_skill_knowledge_base_config.py`, `_tokenize_text()` must include Chinese punctuation in `separators`:

```python
def _tokenize_text(text: str) -> set[str]:
    separators = "/,.;:()[]{}|+\"'`#*<>=\\，。；：！？（）【】《》、"
```

Run:

```bash
python3 - <<'PY'
from obsidian_skill_knowledge_base_config import tokenize_query
tokens = tokenize_query("Do Not Infer。参考图：visible endpoint")
assert "infer" in tokens
assert "参考图" in tokens
assert "visible" in tokens
assert "endpoint" in tokens
print("mixed Chinese punctuation tokenization ok")
PY
```

Expected:

```text
mixed Chinese punctuation tokenization ok
```

- [ ] **Step 4: Verify craft-term mixed retrieval phrases**

In `scripts/generate_obsidian_craft_term_registry.py`, `build_craft_term_guide()` must include:

```python
        "## 检索短语",
        "",
        "- 表演微动作 目标 障碍 visible endpoint objective obstacle playable action body_channel",
        "- 参考图 角色身份 道具 reference role boundary rights provenance Do Not Infer prompt safe translation",
```

In `scripts/validate_obsidian_craft_term_registry.py`, guide marker checks must include the same two phrase strings.

Run:

```bash
python3 scripts/generate_obsidian_craft_term_registry.py --check
python3 scripts/validate_obsidian_craft_term_registry.py
```

Expected:

```text
craft term registry ok: 27 terms
obsidian craft term registry ok: 27 terms
```

- [ ] **Step 5: Verify mixed Chinese search fixtures**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
```

Expected:

```text
skill search fixtures ok: 24 fixtures
```

- [ ] **Step 6: Verify the required Chinese search fixture IDs**

In `scripts/validate_obsidian_skill_search_fixtures.py`, the required mixed Chinese search IDs must be:

```python
REQUIRED_CHINESE_FIXTURE_IDS = {
    "zh-deoil-real-light",
    "zh-seedance-current-clip",
    "zh-reference-role-boundary",
    "zh-acting-visible-endpoint",
    "zh-performance-consent-boundary",
    "zh-blender-official-tool-boundary",
    "zh-source-currentness-do-not-infer",
}
```

## Task 4: Preserve Chinese Operator Guide And Config Registration

**Files:**
- Modify only if validation fails: `docs/obsidian-skill-knowledge-base/70_Guides/chinese-environment-strengthening.zh.md`
- Modify only if validation fails: `docs/obsidian-skill-knowledge-base/README.md`
- Modify only if validation fails: `docs/obsidian-skill-knowledge-base/00_Index.md`
- Modify only if validation fails: `scripts/obsidian_skill_knowledge_base_config.py`

- [ ] **Step 1: Verify guide markers**

Run:

```bash
rg -n "中文环境强化|canonical query|read-only retrieval|skill_patch_allowed = False|runtime_router_enabled = false|不要启用 runtime router" docs/obsidian-skill-knowledge-base/70_Guides/chinese-environment-strengthening.zh.md
```

Expected: each marker appears at least once.

- [ ] **Step 2: Verify README and index links**

Run:

```bash
rg -n "中文环境强化|chinese-environment-strengthening" docs/obsidian-skill-knowledge-base/README.md docs/obsidian-skill-knowledge-base/00_Index.md
```

Expected: both files link or name the Chinese strengthening guide.

- [ ] **Step 3: Verify config registration**

In `scripts/obsidian_skill_knowledge_base_config.py`, `REQUIRED_FILES` must include:

```python
"70_Guides/chinese-environment-strengthening.zh.md",
```

`REQUIRED_STRINGS` must include:

```python
"70_Guides/chinese-environment-strengthening.zh.md": [
    "中文环境强化",
    "canonical query",
    "read-only retrieval",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
],
```

`ENTRY_METADATA` must include:

```python
"70_Guides/chinese-environment-strengthening.zh.md": ("operator_guide", "Chinese environment strengthening guide"),
```

- [ ] **Step 4: Run link and KB structural checks**

Run:

```bash
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill links ok:
obsidian skill knowledge base ok: 123 files
```

The link validator prints the final link count after `ok:`; any positive count is acceptable.

## Task 5: Preserve App Smoke Counts And Derived Artifacts

**Files:**
- Modify only if validation fails: `scripts/generate_obsidian_skill_app_load_smoke_report.py`
- Modify only if validation fails: `scripts/validate_obsidian_skill_app_load_smoke_report.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`

- [ ] **Step 1: Verify smoke generator exposes Chinese counts**

In `scripts/generate_obsidian_skill_app_load_smoke_report.py`, `artifact_counts` must include:

```python
            "chinese_alias_count": count_chinese_aliases(checked_in_query_aliases),
            "chinese_roundtrip_fixture_count": count_chinese_roundtrips(checked_in_roundtrip),
            "chinese_source_claim_routing_fixture_count": count_chinese_source_claim_routes(checked_in_source_claim_routing),
            "chinese_search_fixture_count": count_chinese_search_fixtures(checked_in_search_fixtures),
            "zh_guide_count": count_zh_guides(),
```

- [ ] **Step 2: Verify smoke validator enforces minimum counts**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, `minimum_counts` must be:

```python
    minimum_counts = {
        "chinese_alias_count": 12,
        "chinese_roundtrip_fixture_count": 12,
        "chinese_source_claim_routing_fixture_count": 17,
        "chinese_search_fixture_count": 14,
        "zh_guide_count": 22,
    }
```

- [ ] **Step 3: Regenerate derived artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_import_manifest.py --write
python3 scripts/generate_obsidian_skill_release_bundle.py --write
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_search_index.py --write
python3 scripts/generate_obsidian_skill_link_report.py --write
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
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
wrote 50_Operations/skill-app-load-smoke-report.json
```

- [ ] **Step 4: Validate smoke and sync**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
python3 scripts/validate_obsidian_skill_sync_snapshot.py
```

Expected:

```text
obsidian skill app load smoke report ok: 7 stages
obsidian skill sync snapshot ok:
```

The sync validator prints the final snapshot count after `ok:`; any positive count is acceptable.

## Task 6: Final Verification And Commit

**Files:**
- Verify: all files listed in this plan
- Do not modify: `/Users/yu/.codex/skills/*/SKILL.md`
- Do not modify: `skill-upgrades/*/SKILL.md`

- [ ] **Step 1: Run targeted Chinese validators**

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
obsidian skill query aliases ok: 12 aliases
obsidian skill app query roundtrip ok: 12 fixtures
obsidian source claim routing fixtures ok: 17 fixtures
skill search fixtures ok: 24 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 2: Run full KB validation**

Run:

```bash
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill knowledge base ok: 123 files
```

- [ ] **Step 3: Run no-installed-skill-edit checks**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

- [ ] **Step 4: Run whitespace check on the scoped diff**

Run:

```bash
git diff --check docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_skill_search_fixtures.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/generate_obsidian_craft_term_registry.py scripts/validate_obsidian_craft_term_registry.py scripts/obsidian_skill_knowledge_base_config.py
```

Expected: no output.

- [ ] **Step 5: Stage scoped files**

Run:

```bash
git add docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_skill_search_fixtures.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/generate_obsidian_craft_term_registry.py scripts/validate_obsidian_craft_term_registry.py scripts/obsidian_skill_knowledge_base_config.py
```

Expected: only Chinese environment, Obsidian KB, and plan/spec files are staged.

- [ ] **Step 6: Commit**

Run:

```bash
git commit -m "Strengthen Chinese skill knowledge base environment"
```

Expected:

```text
[codex/... ...] Strengthen Chinese skill knowledge base environment
```

## Final Review Checklist

- [ ] The spec is marked `approved_for_implementation`.
- [ ] Chinese alias count is at least 12.
- [ ] Chinese roundtrip fixture count is at least 12.
- [ ] Chinese source-claim routing fixture count is at least 17.
- [ ] Chinese search fixture count is at least 14.
- [ ] Chinese guide count is at least 22.
- [ ] `skill_patch_allowed = False` remains present in aliases, roundtrip fixtures, source-claim routing fixtures, smoke report, and guides.
- [ ] `runtime_router_enabled = false` remains present in aliases, roundtrip fixtures, source-claim routing fixtures, smoke report, and guides.
- [ ] Full KB validation passes with `123 files`.
- [ ] Installed skill no-edit checks are empty.
- [ ] Overall goal remains in progress because independent outputs and human gate decisions are still pending.

## Self-Review Against Spec

- Chinese alias expansion: covered by Task 2 and required alias IDs.
- Chinese roundtrip fixtures: covered by Task 2 and required roundtrip IDs.
- Chinese search fixtures: covered by Task 3 and required mixed Chinese fixture IDs.
- Source claim routing in Chinese: covered by Task 3 and required `SCR-*` fixture IDs.
- Chinese operator guide update: covered by Task 4.
- Smoke and audit counts: covered by Task 5.
- Error handling and validator failures: covered by Tasks 2 through 6.
- Out-of-scope boundaries: preserved by `runtime_router_enabled = false`, `skill_patch_allowed = False`, and installed-skill no-edit checks.
