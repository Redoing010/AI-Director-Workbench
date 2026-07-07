# Source Bibliography Chinese Routing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Use `superpowers:test-driven-development` before changing generators or validators. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a deterministic Chinese route for "where are the source bibliography and evidence-support maps?" so Chinese users can find the Seedance, Blender, film studies, professional acting, rights, and AI-video evidence that supports the four director skills.

**Architecture:** The route is implemented through the existing read-only Obsidian KB pipeline: Chinese alias -> canonical query -> app roundtrip fixture -> mixed Chinese search fixture -> generated search index -> smoke/sync validation. `50_Operations/source-bibliography.json` becomes searchable evidence, while installed skill patching and runtime routing remain closed.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown/Obsidian guides, and shared KB helpers in `scripts/obsidian_skill_knowledge_base_config.py`.

---

## Approved Spec

This plan implements one remaining slice of the approved Chinese environment strengthening design:

```text
docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md
```

The spec requires Chinese task phrases to resolve to the right Skill object, invocation packet, template/example, source claim or craft evidence, and closed gate state. Earlier increments already added Chinese routes for skill invocation usage and Obsidian import/sync. This increment adds the missing direct route for source bibliography and source-to-skill evidence support.

## Current Baseline

Verified on 2026-07-06:

```text
obsidian skill query aliases ok: 32 aliases
obsidian skill app query roundtrip ok: 32 fixtures
skill search fixtures ok: 39 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
skill search index ok: 101 entries
```

Current smoke artifact counts:

```text
chinese_alias_count = 32
chinese_roundtrip_fixture_count = 32
chinese_source_claim_routing_fixture_count = 20
chinese_search_fixture_count = 28
zh_guide_count = 23
```

The next increment adds:

```text
ZH-SOURCE-BIBLIOGRAPHY-MAP
RT-ZH-SOURCE-BIBLIOGRAPHY-MAP
zh-source-bibliography-map
```

Expected post-implementation minimums:

```text
chinese_alias_count >= 33
chinese_roundtrip_fixture_count >= 33
chinese_source_claim_routing_fixture_count >= 20
chinese_search_fixture_count >= 29
skill query aliases ok: 33 aliases
skill app query roundtrip ok: 33 fixtures
skill search fixtures ok: 40 fixtures
skill search index ok: 102 entries
runtime_router_enabled = false
skill_patch_allowed = False
installed skill SKILL.md files untouched
skill-upgrades/*/SKILL.md untouched
```

## Boundary

- Do not edit `/Users/yu/.codex/skills/*/SKILL.md`.
- Do not edit `skill-upgrades/*/SKILL.md`.
- Do not enable runtime routing.
- Do not mark the overall Obsidian Skill KB goal complete.
- Do not treat source coverage or bibliography presence as installed-skill patch permission.
- Do not add a new source-claim routing fixture for this route; this is a bibliography/evidence map route, not a provider currentness claim route.
- Do not make `50_Operations/skill-app-load-smoke-report.json` or `50_Operations/skill-sync-snapshot.json` searchable. They change after generation and can create cyclic drift.

## File Structure

- `scripts/validate_obsidian_skill_query_aliases.py`: required alias ID and minimum alias count.
- `scripts/generate_obsidian_skill_query_aliases.py`: generated alias registry and Chinese alias guide source.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`: generated alias registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`: generated Chinese alias guide.
- `scripts/validate_obsidian_skill_app_query_roundtrip.py`: required roundtrip ID and minimum roundtrip count.
- `scripts/generate_obsidian_skill_app_query_roundtrip.py`: generated app roundtrip registry and Chinese roundtrip guide source.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`: generated app roundtrip registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`: generated Chinese app roundtrip guide.
- `scripts/validate_obsidian_skill_search_fixtures.py`: required mixed Chinese/English bibliography-map search fixture.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`: checked-in search fixture registry.
- `scripts/validate_obsidian_skill_app_load_smoke_report.py`: app-load Chinese readiness minimums.
- `scripts/obsidian_skill_knowledge_base_config.py`: searchable JSON allowlist and required string guards.
- `docs/obsidian-skill-knowledge-base/50_Operations/source-bibliography.json`: machine-readable source bibliography to add to searchable JSON.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`: generated search index; expected to gain `source-bibliography.json`.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`: generated smoke report.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`: generated sync snapshot.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json`: generated release bundle.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json`: generated app import manifest.

## Task 1: Confirm Baseline And Source Evidence

**Files:**
- Read: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/source-bibliography.json`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/source-to-skill-traceability.json`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/source-coverage-audit.json`
- Read: `docs/obsidian-skill-knowledge-base/20_Source_Registry/source-registry.md`
- Verify: source and Chinese-route validators listed below

- [ ] **Step 1: Confirm approved spec status**

Run:

```bash
rg -n "status: approved_for_implementation|## Goal|## Acceptance Criteria" docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md
```

Expected:

```text
4:status: approved_for_implementation
6:## Goal
209:## Acceptance Criteria
```

- [ ] **Step 2: Confirm bibliography and evidence-map artifacts exist**

Run:

```bash
rg -n "ai-director-source-bibliography|source-to-skill|source coverage|Seedance|Blender|film studies|professional acting|rights|Do Not Infer" docs/obsidian-skill-knowledge-base/50_Operations/source-bibliography.json docs/obsidian-skill-knowledge-base/50_Operations/source-to-skill-traceability.json docs/obsidian-skill-knowledge-base/50_Operations/source-coverage-audit.json docs/obsidian-skill-knowledge-base/20_Source_Registry/source-registry.md
```

Expected: output includes all four evidence surfaces:

```text
50_Operations/source-bibliography.json
50_Operations/source-to-skill-traceability.json
50_Operations/source-coverage-audit.json
20_Source_Registry/source-registry.md
```

- [ ] **Step 3: Run current baseline validators**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
python3 scripts/generate_obsidian_skill_search_index.py --check
```

Expected:

```text
obsidian skill query aliases ok: 32 aliases
obsidian skill app query roundtrip ok: 32 fixtures
skill search fixtures ok: 39 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
skill search index ok: 101 entries
```

- [ ] **Step 4: Prove source bibliography is not yet searchable**

Run:

```bash
python3 -c 'import json; data=json.load(open("docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json")); print(any(e.get("path") == "50_Operations/source-bibliography.json" for e in data.get("entries", [])))'
```

Expected:

```text
False
```

## Task 2: Write RED Validator Expectations

**Files:**
- Modify: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Add the required alias ID and raise the alias minimum**

In `scripts/validate_obsidian_skill_query_aliases.py`, add this ID to `REQUIRED_ALIAS_IDS` near the other source routes:

```python
    "ZH-SOURCE-BIBLIOGRAPHY-MAP",
```

Change the minimum check to:

```python
    if len(entries) < 33:
        failures.append(f"expected at least 33 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 2: Run the alias RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
```

Expected failure:

```text
missing required alias ids: ZH-SOURCE-BIBLIOGRAPHY-MAP
expected at least 33 Chinese aliases; got 32
```

- [ ] **Step 3: Add the required roundtrip ID and raise the roundtrip minimum**

In `scripts/validate_obsidian_skill_app_query_roundtrip.py`, add this ID to `REQUIRED_ROUNDTRIP_IDS` near the other source routes:

```python
    "RT-ZH-SOURCE-BIBLIOGRAPHY-MAP",
```

Change the minimum check to:

```python
    if len(entries) < 33:
        failures.append(f"expected at least 33 app query roundtrip fixtures; got {len(entries)}")
```

- [ ] **Step 4: Run the roundtrip RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected failure:

```text
missing required roundtrip ids: RT-ZH-SOURCE-BIBLIOGRAPHY-MAP
expected at least 33 app query roundtrip fixtures; got 32
```

- [ ] **Step 5: Add the required search fixture ID**

In `scripts/validate_obsidian_skill_search_fixtures.py`, add this required set after `REQUIRED_OBSIDIAN_IMPORT_SYNC_FIXTURE_IDS`:

```python
REQUIRED_SOURCE_BIBLIOGRAPHY_MAP_FIXTURE_IDS = {
    "zh-source-bibliography-map",
}
```

Add this failure loop after the Obsidian import sync loop:

```python
    for fixture_id in sorted(REQUIRED_SOURCE_BIBLIOGRAPHY_MAP_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing source bibliography map search fixture: {fixture_id}")
```

- [ ] **Step 6: Run the search fixture RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
```

Expected failure:

```text
missing source bibliography map search fixture: zh-source-bibliography-map
```

- [ ] **Step 7: Raise smoke minimums**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, change only these minimums:

```python
    minimum_counts = {
        "chinese_alias_count": 33,
        "chinese_roundtrip_fixture_count": 33,
        "chinese_source_claim_routing_fixture_count": 20,
        "chinese_search_fixture_count": 29,
        "zh_guide_count": 22,
    }
```

- [ ] **Step 8: Run the smoke RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected failure:

```text
chinese_alias_count must be at least 33; got 32
chinese_roundtrip_fixture_count must be at least 33; got 32
chinese_search_fixture_count must be at least 29; got 28
```

## Task 3: Add Source Bibliography Alias Route

**Files:**
- Modify: `scripts/generate_obsidian_skill_query_aliases.py`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generate: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`

- [ ] **Step 1: Add the alias definition**

In `scripts/generate_obsidian_skill_query_aliases.py`, add this object after `ZH-SOURCE-COVERAGE-AUDIT` and before `ZH-SOURCE-REFRESH-HANDOFF`:

```python
    {
        "id": "ZH-SOURCE-BIBLIOGRAPHY-MAP",
        "language": "zh",
        "aliases_zh": [
            "资料清单在哪里",
            "参考文献和证据怎么查",
            "哪些资料支撑四个 skill",
            "电影学 表演 Seedance Blender 资料支撑表",
            "所有 source bibliography 和 traceability 怎么看？",
        ],
        "aliases_en": [
            "source bibliography map",
            "source evidence support map",
            "which sources support which skills",
        ],
        "canonical_query": "source bibliography evidence support map source-to-skill traceability source coverage audit source registry Seedance Blender film studies professional acting rights AI-video research Do Not Infer source-dated skill support dc-master cinematic-director cinematic-deoil yu-seedance-director skill_patch_allowed False runtime_router_enabled false",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": [
            "yu-seedance-director-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
            "dc-master-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/source-bibliography.json",
            "50_Operations/source-to-skill-traceability.json",
            "70_Guides/source-to-skill-traceability.zh.md",
            "50_Operations/source-coverage-audit.json",
            "70_Guides/source-coverage-audit.zh.md",
            "20_Source_Registry/source-registry.md",
        ],
        "search_top_n": 28,
    },
```

- [ ] **Step 2: Confirm the alias generator fails before the search-index change**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
```

Expected: failure because `source-bibliography.json` is not yet in the generated search index and the checked-in alias JSON has not been regenerated.

## Task 4: Add App Roundtrip Route

**Files:**
- Modify: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generate: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`

- [ ] **Step 1: Add the roundtrip fixture definition**

In `scripts/generate_obsidian_skill_app_query_roundtrip.py`, add this mapping after `ZH-SOURCE-COVERAGE-AUDIT` and before `ZH-SOURCE-REFRESH-HANDOFF`:

```python
    "ZH-SOURCE-BIBLIOGRAPHY-MAP": {
        "id": "RT-ZH-SOURCE-BIBLIOGRAPHY-MAP",
        "sample_query_zh": "所有 source bibliography 和 traceability 怎么看？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-bibliography question resolves to source bibliography, source-to-skill traceability, source coverage audit, and source registry evidence for Seedance, Blender, film studies, professional acting, rights, and AI-video research without authorizing provider facts, runtime routing, or installed skill patches.",
        "requires_source_refresh": True,
    },
```

- [ ] **Step 2: Confirm the roundtrip generator fails before regeneration**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
```

Expected: failure because the checked-in roundtrip fixture JSON and guide have not been regenerated.

## Task 5: Add Search Fixture And Config Guards

**Files:**
- Modify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`
- Modify: `scripts/obsidian_skill_knowledge_base_config.py`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`

- [ ] **Step 1: Add source bibliography to searchable JSON files**

In `scripts/obsidian_skill_knowledge_base_config.py`, add this path to `SEARCHABLE_JSON_FILES` near the other source evidence JSON files:

```python
    "50_Operations/source-bibliography.json",
```

- [ ] **Step 2: Add required string guards**

In `scripts/obsidian_skill_knowledge_base_config.py`, update `REQUIRED_STRINGS`:

For `50_Operations/skill-search-fixtures.json`, add:

```python
        "zh-source-bibliography-map",
```

For `50_Operations/skill-query-aliases.json`, add:

```python
        "ZH-SOURCE-BIBLIOGRAPHY-MAP",
```

For `70_Guides/skill-query-aliases.zh.md`, add:

```python
        "ZH-SOURCE-BIBLIOGRAPHY-MAP",
```

For `50_Operations/skill-app-query-roundtrip-fixtures.json`, add:

```python
        "RT-ZH-SOURCE-BIBLIOGRAPHY-MAP",
```

For `70_Guides/skill-app-query-roundtrip.zh.md`, add:

```python
        "RT-ZH-SOURCE-BIBLIOGRAPHY-MAP",
```

- [ ] **Step 3: Add the search fixture**

In `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`, add this fixture before `patch-gate-blocked`:

```json
    {
      "id": "zh-source-bibliography-map",
      "query": "资料清单 参考文献 证据 支撑四个 skill source bibliography source-to-skill traceability source coverage audit Seedance Blender film studies professional acting rights AI-video research Do Not Infer source-dated",
      "expected_paths": [
        "50_Operations/source-bibliography.json",
        "50_Operations/source-to-skill-traceability.json",
        "70_Guides/source-to-skill-traceability.zh.md",
        "50_Operations/source-coverage-audit.json",
        "70_Guides/source-coverage-audit.zh.md",
        "20_Source_Registry/source-registry.md"
      ],
      "top_n": 28
    },
```

- [ ] **Step 4: Confirm source bibliography ranks after adding it to the index**

Run:

```bash
PYTHONPATH=scripts python3 -c 'from obsidian_skill_knowledge_base_config import generate_search_index, rank_search_entries; q="资料清单 参考文献 证据 支撑四个 skill source bibliography source-to-skill traceability source coverage audit Seedance Blender film studies professional acting rights AI-video research Do Not Infer source-dated"; ranked=rank_search_entries(q, generate_search_index())[:28]; print([e.get("path") for e in ranked])'
```

Expected: output includes these paths in the first 28 results:

```text
50_Operations/source-bibliography.json
50_Operations/source-to-skill-traceability.json
70_Guides/source-to-skill-traceability.zh.md
50_Operations/source-coverage-audit.json
70_Guides/source-coverage-audit.zh.md
20_Source_Registry/source-registry.md
```

## Task 6: Regenerate Derived Artifacts

**Files:**
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generate: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generate: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json`
- Generate: `docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`
- Generate: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`

- [ ] **Step 1: Regenerate route registries and search index**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --write
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write
python3 scripts/generate_obsidian_skill_search_index.py --write
```

Expected:

```text
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json
wrote docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json
wrote docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json
```

- [ ] **Step 2: Regenerate manifest, link report, release bundle, and app import manifest**

Run:

```bash
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_link_report.py --write
python3 scripts/generate_obsidian_skill_release_bundle.py --write
python3 scripts/generate_obsidian_skill_app_import_manifest.py --write
```

Expected:

```text
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json
wrote docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json
```

- [ ] **Step 3: Regenerate smoke report and sync snapshot last**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
```

Expected:

```text
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json
wrote docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
```

## Task 7: Verify The Whole Slice

**Files:**
- Verify: all modified source files and generated artifacts
- Verify: installed skill no-edit boundary

- [ ] **Step 1: Run targeted validators**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
python3 scripts/generate_obsidian_skill_search_index.py --check
```

Expected:

```text
obsidian skill query aliases ok: 33 aliases
obsidian skill app query roundtrip ok: 33 fixtures
skill search fixtures ok: 40 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
skill search index ok: 102 entries
```

- [ ] **Step 2: Run generated-artifact checks**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/generate_obsidian_skill_manifest.py --check
python3 scripts/generate_obsidian_skill_link_report.py --check
python3 scripts/generate_obsidian_skill_release_bundle.py --check
python3 scripts/generate_obsidian_skill_app_import_manifest.py --check
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --check
python3 scripts/generate_obsidian_skill_sync_snapshot.py --check
```

Expected: every command exits 0 and prints the corresponding `ok` message.

- [ ] **Step 3: Run full KB and import validators**

Run:

```bash
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/validate_obsidian_skill_sync_snapshot.py
python3 scripts/validate_obsidian_skill_app_import_manifest.py
python3 scripts/validate_obsidian_skill_release_bundle.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected: every command exits 0. `validate_obsidian_skill_knowledge_base.py` prints:

```text
obsidian skill knowledge base ok: 124 files
```

- [ ] **Step 4: Compile touched Python files**

Run:

```bash
PYTHONPYCACHEPREFIX=/private/tmp/codex-pycache python3 -m py_compile scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/obsidian_skill_knowledge_base_config.py
```

Expected: command exits 0 and prints nothing.

- [ ] **Step 5: Verify installed skills are untouched**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

- [ ] **Step 6: Check formatting and scoped diff**

Run:

```bash
git diff --check -- scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/obsidian_skill_knowledge_base_config.py docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
```

Expected: command exits 0 and prints nothing.

## Task 8: Stage And Commit Scoped Work

**Files:**
- Stage: source route files, generated KB artifacts, and this plan
- Commit: one scoped commit for the source bibliography Chinese route

- [ ] **Step 1: Review scoped status**

Run:

```bash
git status --short -- docs/superpowers/plans/2026-07-06-source-bibliography-chinese-routing.md scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/obsidian_skill_knowledge_base_config.py docs/obsidian-skill-knowledge-base
```

Expected: status shows only scoped Obsidian KB route files plus the new plan among the files to stage. Ignore unrelated untracked scripts outside this route.

- [ ] **Step 2: Stage scoped files**

Run:

```bash
git add docs/superpowers/plans/2026-07-06-source-bibliography-chinese-routing.md scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/obsidian_skill_knowledge_base_config.py docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
```

Expected: command exits 0.

- [ ] **Step 3: Commit**

Run:

```bash
git commit -m "Add source bibliography Chinese routing"
```

Expected: commit succeeds with a concise diff summary. Do not commit unrelated untracked scripts.

## Self-Review Checklist

- The plan maps to the approved Chinese environment strengthening spec and covers alias, roundtrip, search, source evidence, smoke, and sync validation.
- The route remains read-only and does not authorize provider facts, runtime routing, installed skill patches, or goal completion.
- `source-bibliography.json` is added to `SEARCHABLE_JSON_FILES`; `skill-app-load-smoke-report.json` and `skill-sync-snapshot.json` are not.
- Source claim routing count remains 20 because this route finds evidence maps rather than asserting a current provider claim.
- Verification includes targeted validators, generated-artifact checks, full KB validation, Python compilation, no installed-skill edits, and scoped diff review.
