# Chinese Environment Strengthening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans by default for this thread. Use superpowers:subagent-driven-development only after explicit user authorization. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Strengthen the Chinese operating layer for the Obsidian Skill knowledge base so Chinese director, storyboard, Seedance, deoil, reference-role, acting, Blender-previs, source-verification, and traceability tasks resolve deterministically to Skill objects, invocation packets, templates, examples, evidence, source gates, and the current blocked gate state.

**Architecture:** Keep Obsidian as the human-editable knowledge layer and keep the app/system layer read-only. Chinese input is normalized through generated aliases, app roundtrip fixtures, source-claim routing fixtures, mixed Chinese/English search fixtures, and smoke-count validation before retrieval; `runtime_router_enabled` and installed skill patching remain disabled.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown/Obsidian guides, and shared helpers in `scripts/obsidian_skill_knowledge_base_config.py`.

---

## Source Spec And Boundary

- Approved spec: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Approval state: `status: approved_for_implementation`
- Gate state stays closed:
  - `skill_patch_allowed = False`
  - `runtime_router_enabled = false`
  - no edits to `/Users/yu/.codex/skills/*/SKILL.md`
  - no edits to `skill-upgrades/*/SKILL.md`
  - no runtime router enablement
  - no fabricated independent REG outputs
- Independent installed-skill patch execution remains blocked until the missing evidence exists:
  - `REG-010`
  - `REG-011`
  - `REG-012`
  - cross-skill independent result

Current target after this plan executes:

```text
chinese_alias_count >= 14
chinese_roundtrip_fixture_count >= 14
chinese_source_claim_routing_fixture_count >= 18
chinese_search_fixture_count >= 15
zh_guide_count >= 23
skill search fixtures ok: 25 fixtures
source-to-skill traceability ok: 52 sources
skill search index ok: 97 entries
skill knowledge manifest ok: 124 entries
skill knowledge base ok: 124 files
runtime_router_enabled = false
skill_patch_allowed = False
installed skill SKILL.md files untouched
skill-upgrades/*/SKILL.md untouched
```

## File Structure

- `scripts/generate_obsidian_skill_query_aliases.py`: owns Chinese alias entries and `70_Guides/skill-query-aliases.zh.md`.
- `scripts/validate_obsidian_skill_query_aliases.py`: enforces required Chinese alias IDs, CJK aliases, packet existence, ranking, evidence paths, and closed-gate markers.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`: generated Chinese alias registry.
- `scripts/generate_obsidian_skill_app_query_roundtrip.py`: owns Chinese alias-to-app roundtrip fixtures and generated guide.
- `scripts/validate_obsidian_skill_app_query_roundtrip.py`: enforces required Chinese roundtrip IDs, alias linkage, packet/template/example existence, evidence ranking, and read-only result policy.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`: generated app roundtrip registry.
- `scripts/validate_obsidian_skill_search_fixtures.py`: enforces mixed Chinese/English search fixture coverage, including source-to-skill traceability.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`: mixed Chinese/English search fixture registry.
- `scripts/obsidian_skill_knowledge_base_config.py`: shared searchable file set, required-file list, and required-string guards.
- `scripts/generate_obsidian_source_claim_routing_fixtures.py`: owns source-claim routing fixtures and `search_top_n` boundaries.
- `docs/obsidian-skill-knowledge-base/50_Operations/source-to-skill-traceability.json`: machine-readable source-to-skill evidence route.
- `docs/obsidian-skill-knowledge-base/70_Guides/source-to-skill-traceability.zh.md`: Chinese operator guide for source-to-skill evidence use.
- `scripts/generate_obsidian_skill_app_load_smoke_report.py`: emits app-load smoke counts for Chinese readiness.
- `scripts/validate_obsidian_skill_app_load_smoke_report.py`: enforces app-load smoke counts and closed-gate blockers.
- Derived artifacts under `docs/obsidian-skill-knowledge-base/50_Operations/`: app import manifest, release bundle, knowledge manifest, search index, link report, sync snapshot, and app load smoke report.

## Required Chinese Route IDs

Alias IDs must include:

```text
ZH-DC-WORKSHOP
ZH-CIN-DIAGNOSIS
ZH-DEOIL-QC
ZH-SEE-CURRENT-CLIP
ZH-BLENDER-PREVIS
ZH-BLENDER-OFFICIAL-TOOLING
ZH-ACTING-MICROBEAT
ZH-PROVIDER-SOURCE-GATE
ZH-REFERENCE-ROLE-BOUNDARY
ZH-SOURCE-CURRENTNESS
ZH-PENDING-LIVE-REFRESH
ZH-RIGHTS-PROVENANCE
ZH-SOURCE-CLAIM-SUPPORT
ZH-RETAKE-ONE-VARIABLE
```

Roundtrip IDs must include:

```text
RT-ZH-DC-WORKSHOP
RT-ZH-CIN-DIAGNOSIS
RT-ZH-DEOIL-QC
RT-ZH-SEE-CURRENT-CLIP
RT-ZH-BLENDER-PREVIS
RT-ZH-BLENDER-OFFICIAL-TOOLING
RT-ZH-ACTING-MICROBEAT
RT-ZH-PROVIDER-SOURCE-GATE
RT-ZH-REFERENCE-ROLE-BOUNDARY
RT-ZH-SOURCE-CURRENTNESS
RT-ZH-PENDING-LIVE-REFRESH
RT-ZH-RIGHTS-PROVENANCE
RT-ZH-SOURCE-CLAIM-SUPPORT
RT-ZH-RETAKE-ONE-VARIABLE
```

Search fixture IDs must include:

```text
zh-deoil-real-light
zh-seedance-current-clip
zh-reference-role-boundary
zh-acting-microbeat
zh-source-currentness
zh-source-to-skill-traceability
```

## Task 1: Lock Scope And Baseline

**Files:**
- Read: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Read: `docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md`
- Read: `scripts/validate_obsidian_skill_query_aliases.py`
- Read: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Read: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Read: `scripts/validate_obsidian_skill_search_fixtures.py`
- Read: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Confirm the approved spec**

Run:

```bash
rg -n "status: approved_for_implementation|## Goal|## Acceptance Criteria" docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md
```

Expected:

```text
3:status: approved_for_implementation
7:## Goal
131:## Acceptance Criteria
```

- [ ] **Step 2: Inspect scoped worktree state**

Run:

```bash
git status --short docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/obsidian_skill_knowledge_base_config.py scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected: only the approved spec/plan, Obsidian KB generated artifacts, and Chinese alias/roundtrip/search/smoke scripts are in scope. Ignore unrelated dirty files elsewhere in the repository.

- [ ] **Step 3: Run baseline validators**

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
obsidian skill query aliases ok: 14 aliases
obsidian skill app query roundtrip ok: 14 fixtures
obsidian source claim routing fixtures ok: 18 fixtures
skill search fixtures ok: 25 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 4: Confirm installed skills are untouched before execution**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

## Task 2: Preserve Chinese Alias And App Roundtrip Coverage

**Files:**
- Modify if missing: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify if missing: `scripts/generate_obsidian_skill_query_aliases.py`
- Modify if missing: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify if missing: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`

- [ ] **Step 1: Verify alias validator required IDs**

In `scripts/validate_obsidian_skill_query_aliases.py`, `REQUIRED_ALIAS_IDS` must be:

```python
REQUIRED_ALIAS_IDS = {
    "ZH-DC-WORKSHOP",
    "ZH-CIN-DIAGNOSIS",
    "ZH-DEOIL-QC",
    "ZH-SEE-CURRENT-CLIP",
    "ZH-BLENDER-PREVIS",
    "ZH-BLENDER-OFFICIAL-TOOLING",
    "ZH-ACTING-MICROBEAT",
    "ZH-PROVIDER-SOURCE-GATE",
    "ZH-REFERENCE-ROLE-BOUNDARY",
    "ZH-SOURCE-CURRENTNESS",
    "ZH-PENDING-LIVE-REFRESH",
    "ZH-RIGHTS-PROVENANCE",
    "ZH-SOURCE-CLAIM-SUPPORT",
    "ZH-RETAKE-ONE-VARIABLE",
}
```

The minimum check must be:

```python
    if len(entries) < 14:
        failures.append(f"expected at least 14 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 2: Verify roundtrip validator required IDs**

In `scripts/validate_obsidian_skill_app_query_roundtrip.py`, `REQUIRED_ROUNDTRIP_IDS` must be:

```python
REQUIRED_ROUNDTRIP_IDS = {
    "RT-ZH-DC-WORKSHOP",
    "RT-ZH-CIN-DIAGNOSIS",
    "RT-ZH-DEOIL-QC",
    "RT-ZH-SEE-CURRENT-CLIP",
    "RT-ZH-BLENDER-PREVIS",
    "RT-ZH-BLENDER-OFFICIAL-TOOLING",
    "RT-ZH-ACTING-MICROBEAT",
    "RT-ZH-PROVIDER-SOURCE-GATE",
    "RT-ZH-REFERENCE-ROLE-BOUNDARY",
    "RT-ZH-SOURCE-CURRENTNESS",
    "RT-ZH-PENDING-LIVE-REFRESH",
    "RT-ZH-RIGHTS-PROVENANCE",
    "RT-ZH-SOURCE-CLAIM-SUPPORT",
    "RT-ZH-RETAKE-ONE-VARIABLE",
}
```

The minimum check must be:

```python
    if len(entries) < 14:
        failures.append(f"expected at least 14 Chinese roundtrip fixtures; got {len(entries)}")
```

- [ ] **Step 3: Run alias and roundtrip checks**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected:

```text
skill query aliases ok: 14 aliases
obsidian skill query aliases ok: 14 aliases
skill app query roundtrip fixtures ok: 14 fixtures
obsidian skill app query roundtrip ok: 14 fixtures
```

- [ ] **Step 4: Regenerate if stale**

Run only if Step 3 says generated artifacts are out of date:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --write
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write
```

Expected:

```text
wrote 50_Operations/skill-query-aliases.json
wrote 70_Guides/skill-query-aliases.zh.md
wrote 50_Operations/skill-app-query-roundtrip-fixtures.json
wrote 70_Guides/skill-app-query-roundtrip.zh.md
```

- [ ] **Step 5: Commit alias and roundtrip preservation only if files changed**

Run:

```bash
git add scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
git commit -m "Preserve Chinese skill query roundtrips"
```

Expected:

```text
Preserve Chinese skill query roundtrips
```

## Task 3: Add Source-To-Skill Traceability Search Coverage With TDD

**Files:**
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/obsidian_skill_knowledge_base_config.py`
- Modify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`
- Modify if ranking shifts: `scripts/generate_obsidian_source_claim_routing_fixtures.py`
- Generated if ranking shifts: `docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`

- [ ] **Step 1: Write the failing search fixture expectation**

In `scripts/validate_obsidian_skill_search_fixtures.py`, add:

```python
REQUIRED_SOURCE_TRACEABILITY_FIXTURE_IDS = {
    "zh-source-to-skill-traceability",
}
```

After the source coverage required-ID loop, add:

```python
    for fixture_id in sorted(REQUIRED_SOURCE_TRACEABILITY_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing source traceability search fixture: {fixture_id}")
```

- [ ] **Step 2: Run RED for source-to-skill search coverage**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
```

Expected before the fixture is added:

```text
missing source traceability search fixture: zh-source-to-skill-traceability
```

- [ ] **Step 3: Make the machine traceability JSON searchable**

In `scripts/obsidian_skill_knowledge_base_config.py`, add this item to `SEARCHABLE_JSON_FILES`:

```python
    "50_Operations/source-to-skill-traceability.json",
```

In `REQUIRED_STRINGS["50_Operations/skill-search-fixtures.json"]`, add:

```python
        "zh-source-to-skill-traceability",
```

- [ ] **Step 4: Add the mixed Chinese/English search fixture**

In `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`, add:

```json
{
  "id": "zh-source-to-skill-traceability",
  "query": "资料到 Skill 证据链 source-to-skill-traceability.json source_gate_route blocks_execution_without_refresh blocks_installed_skill_patch_without_refresh pending_live_refresh",
  "expected_paths": [
    "70_Guides/source-to-skill-traceability.zh.md",
    "50_Operations/source-to-skill-traceability.json"
  ],
  "top_n": 6
}
```

- [ ] **Step 5: Repair legitimate source-claim ranking shifts**

If `python3 scripts/validate_obsidian_source_claim_routing_fixtures.py` fails because `source-to-skill-traceability.json` appears as a new relevant result, update only the affected `search_top_n` values in `scripts/generate_obsidian_source_claim_routing_fixtures.py`:

```python
# SCR-SEEDANCE-PROVIDER-CURRENTNESS
search_top_n=14

# SCR-RETAKE-ONE-VARIABLE
search_top_n=22

# SCR-ZH-GROUP-MOTION-PREVIS
search_top_n=25

# SCR-ZH-RIGHTS-LIKENESS-RISK
search_top_n=13
```

- [ ] **Step 6: Regenerate affected artifacts**

Run:

```bash
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --write
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_search_index.py --write
python3 scripts/generate_obsidian_skill_link_report.py --write
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
```

Expected:

```text
wrote 50_Operations/source-claim-routing-fixtures.json
wrote 70_Guides/source-claim-routing.zh.md
wrote 50_Operations/skill-knowledge-manifest.json
wrote 50_Operations/skill-search-index.json
wrote 50_Operations/skill-link-report.json
wrote 50_Operations/skill-sync-snapshot.json
wrote 50_Operations/skill-app-load-smoke-report.json
```

- [ ] **Step 7: Verify GREEN for source-to-skill search coverage**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_source_to_skill_traceability.py
```

Expected:

```text
skill search fixtures ok: 25 fixtures
obsidian source claim routing fixtures ok: 18 fixtures
obsidian source-to-skill traceability ok: 52 sources
```

- [ ] **Step 8: Commit source-to-skill search coverage**

Run:

```bash
git add docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_search_fixtures.py
git commit -m "Add source-to-skill search fixture coverage"
```

Expected:

```text
Add source-to-skill search fixture coverage
```

## Task 4: Expose Chinese Readiness In Smoke Output

**Files:**
- Verify: `scripts/generate_obsidian_skill_app_load_smoke_report.py`
- Verify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`

- [ ] **Step 1: Verify smoke-count implementation**

In `scripts/generate_obsidian_skill_app_load_smoke_report.py`, `artifact_counts` must include:

```python
            "chinese_alias_count": count_chinese_aliases(checked_in_query_aliases),
            "chinese_roundtrip_fixture_count": count_chinese_roundtrips(checked_in_roundtrip),
            "chinese_source_claim_routing_fixture_count": count_chinese_source_claim_routes(checked_in_source_claim_routing),
            "chinese_search_fixture_count": count_chinese_search_fixtures(checked_in_search_fixtures),
            "zh_guide_count": count_zh_guides(),
```

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, `minimum_counts` must include:

```python
    minimum_counts = {
        "chinese_alias_count": 14,
        "chinese_roundtrip_fixture_count": 14,
        "chinese_source_claim_routing_fixture_count": 18,
        "chinese_search_fixture_count": 14,
        "zh_guide_count": 22,
    }
```

- [ ] **Step 2: Regenerate smoke output after fixture changes**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
```

Expected:

```text
wrote 50_Operations/skill-app-load-smoke-report.json
```

- [ ] **Step 3: Verify smoke output**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected:

```text
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 4: Inspect Chinese smoke counts**

Run:

```bash
rg -n "\"chinese_alias_count\"|\"chinese_roundtrip_fixture_count\"|\"chinese_source_claim_routing_fixture_count\"|\"chinese_search_fixture_count\"|\"zh_guide_count\"" docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json
```

Expected:

```text
"chinese_alias_count": 14
"chinese_roundtrip_fixture_count": 14
"chinese_source_claim_routing_fixture_count": 18
"chinese_search_fixture_count": 15
"zh_guide_count": 23
```

## Task 5: Run The Chinese Environment Regression Suite

**Files:**
- Verify: `scripts/validate_obsidian_skill_query_aliases.py`
- Verify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Verify: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Verify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Verify: `scripts/validate_obsidian_source_to_skill_traceability.py`
- Verify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`
- Verify: `scripts/validate_obsidian_skill_knowledge_base.py`
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/*.json`
- Verify: `docs/obsidian-skill-knowledge-base/70_Guides/*.zh.md`

- [ ] **Step 1: Run targeted Chinese validators**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_to_skill_traceability.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected:

```text
obsidian skill query aliases ok: 14 aliases
obsidian skill app query roundtrip ok: 14 fixtures
obsidian source claim routing fixtures ok: 18 fixtures
skill search fixtures ok: 25 fixtures
obsidian source-to-skill traceability ok: 52 sources
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 2: Run generator drift checks**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --check
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/generate_obsidian_skill_manifest.py --check
```

Expected:

```text
skill query aliases ok: 14 aliases
skill app query roundtrip fixtures ok: 14 fixtures
skill app load smoke report ok: 7 stages
skill search index ok: 97 entries
skill knowledge manifest ok: 124 entries
```

- [ ] **Step 3: Run link, import, sync, and full KB validation**

Run:

```bash
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/validate_obsidian_skill_sync_snapshot.py
python3 scripts/validate_obsidian_skill_app_import_manifest.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill links ok: 852 links
obsidian skill sync snapshot ok: 123 files
obsidian skill app import manifest ok: 7 stages
obsidian skill knowledge base ok: 124 files
```

- [ ] **Step 4: Compile changed Python scripts**

Run:

```bash
PYTHONPYCACHEPREFIX=/private/tmp/codex-pycache python3 -m py_compile scripts/validate_obsidian_skill_search_fixtures.py scripts/obsidian_skill_knowledge_base_config.py scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected: no output and exit code `0`.

- [ ] **Step 5: Run scoped whitespace check**

Run:

```bash
git diff --check -- docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_search_fixtures.py
```

Expected: no output.

## Task 6: Confirm Closed Gate And Commit Scope

**Files:**
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`
- Verify only: `/Users/yu/.codex/skills/*/SKILL.md`
- Verify only: `skill-upgrades/*/SKILL.md`

- [ ] **Step 1: Confirm closed-gate markers are still present**

Run:

```bash
rg -n "skill_patch_allowed = False|runtime_router_enabled = false|read_only_until_gate_unlock|REG-010|REG-011|REG-012" docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
```

Expected: closed-gate markers appear in the relevant registry or generated guide output.

- [ ] **Step 2: Confirm no installed skill files changed**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

- [ ] **Step 3: Stage only scoped files**

Run:

```bash
git add docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_search_fixtures.py
```

Expected: only the plan plus source-to-skill search coverage files are staged.

- [ ] **Step 4: Verify staged diff**

Run:

```bash
git diff --cached --name-only
git diff --cached --check
```

Expected:

```text
docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json
docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json
docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json
docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json
docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md
scripts/generate_obsidian_source_claim_routing_fixtures.py
scripts/obsidian_skill_knowledge_base_config.py
scripts/validate_obsidian_skill_search_fixtures.py
```

`git diff --cached --check` prints nothing.

- [ ] **Step 5: Commit scoped work**

Run:

```bash
git commit -m "Add source-to-skill search fixture coverage"
```

Expected:

```text
Add source-to-skill search fixture coverage
```

## Final Review Checklist

- [ ] Approved spec is still marked `status: approved_for_implementation`.
- [ ] `ZH-BLENDER-OFFICIAL-TOOLING` exists in the alias validator and generated alias registry.
- [ ] `RT-ZH-BLENDER-OFFICIAL-TOOLING` exists in the roundtrip validator and generated roundtrip registry.
- [ ] `zh-source-to-skill-traceability` exists in the search fixture validator and generated search fixture registry.
- [ ] `50_Operations/source-to-skill-traceability.json` is included in `SEARCHABLE_JSON_FILES`.
- [ ] Alias validator passes with `14 aliases`.
- [ ] Roundtrip validator passes with `14 fixtures`.
- [ ] Source-claim routing validator passes with `18 fixtures`.
- [ ] Mixed search fixture validator passes with `25 fixtures`.
- [ ] Source-to-skill traceability validator passes with `52 sources`.
- [ ] Smoke validator passes with `7 stages`.
- [ ] Full KB validation passes with `124 files`.
- [ ] Python compile check passes for changed scripts.
- [ ] Scoped whitespace check is empty.
- [ ] Installed skill no-edit checks print nothing.
- [ ] Final status says installed-skill patching remains blocked, not complete.

## Self-Review Against Spec

- Chinese alias expansion: covered by Task 2 and verified with 14 required alias IDs.
- Chinese roundtrip fixtures: covered by Task 2 and verified with 14 required roundtrip IDs.
- Chinese search fixtures: covered by Task 3, including source-to-skill traceability and 25 total fixtures.
- Source claim routing in Chinese: preserved by Task 3 ranking repair and verified by Task 5.
- Chinese operator guide output: preserved by alias/roundtrip/source-to-skill guides and verified by link/full-KB checks.
- Smoke and audit counts: covered by Task 4 and verified by Task 5.
- Error handling and validator failures: covered by RED steps in Tasks 2 and 3.
- Out-of-scope boundaries: preserved by `runtime_router_enabled = false`, `skill_patch_allowed = False`, no installed skill edits, and explicit REG blocker reporting.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md`. Two execution options:

1. **Inline Execution** - Use `superpowers:executing-plans` in this session, task by task, with validation checkpoints.
2. **Subagent-Driven** - Only after explicit authorization, use `superpowers:subagent-driven-development`; do not dispatch independent REG agents unless the user explicitly provides the required authorization phrase for those outputs.
