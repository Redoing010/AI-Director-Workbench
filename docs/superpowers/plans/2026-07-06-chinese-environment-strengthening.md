# Chinese Environment Strengthening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans by default for this thread. Use superpowers:subagent-driven-development only after explicit user authorization. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Strengthen the Chinese operating layer for the Obsidian Skill knowledge base so Chinese director, storyboard, Seedance, deoil, reference-role, acting, Blender-previs, source-verification, and external GitHub repository questions resolve deterministically to Skill objects, invocation packets, templates, examples, evidence, source gates, and the current blocked gate state.

**Architecture:** Keep Obsidian as the human-editable knowledge layer and keep the app/system layer read-only. Chinese input is normalized through generated aliases, app roundtrip fixtures, source-claim routing fixtures, mixed Chinese/English search fixtures, and smoke-count validation before retrieval; `runtime_router_enabled` and installed skill patching remain disabled.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown/Obsidian guides, and shared helpers in `scripts/obsidian_skill_knowledge_base_config.py`.

---

## Current Baseline

Approved spec: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`

Verified on 2026-07-06:

```text
obsidian skill query aliases ok: 21 aliases
obsidian skill app query roundtrip ok: 21 fixtures
obsidian source claim routing fixtures ok: 18 fixtures
skill search fixtures ok: 32 fixtures
obsidian skill app load smoke report ok: 7 stages
```

Already committed Chinese routes include:

```text
ZH-FILM-TERM-PROMPT-SAFE
ZH-ACTING-SCHOOL-SAFE-TRANSLATION
ZH-SEED2-SEEDANCE-NAMESPACE
```

The next increment adds one missing high-value Chinese route:

```text
ZH-GITHUB-REPO-CACHE-CURRENTNESS
RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS
zh-github-repo-cache-currentness
SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS
```

After this plan executes, expected counts are:

```text
chinese_alias_count >= 22
chinese_roundtrip_fixture_count >= 22
chinese_source_claim_routing_fixture_count >= 19
chinese_search_fixture_count >= 22
skill query aliases ok: 22 aliases
skill app query roundtrip fixtures ok: 22 fixtures
source claim routing fixtures ok: 19 fixtures
skill search fixtures ok: 33 fixtures
runtime_router_enabled = false
skill_patch_allowed = False
installed skill SKILL.md files untouched
skill-upgrades/*/SKILL.md untouched
```

## Boundary

- Do not edit `/Users/yu/.codex/skills/*/SKILL.md`.
- Do not edit `skill-upgrades/*/SKILL.md`.
- Do not enable a runtime router.
- Do not treat GitHub community workflow repositories as official provider/platform contracts.
- Do not treat cached repository content as current live GitHub content unless the refresh lane is run.
- Do not mark the overall Obsidian Skill KB goal complete.

## File Structure

- `scripts/validate_obsidian_skill_query_aliases.py`: required Chinese alias IDs and minimum alias count.
- `scripts/generate_obsidian_skill_query_aliases.py`: source of generated alias registry and Chinese alias guide.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`: generated Chinese alias registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`: generated Chinese alias guide.
- `scripts/validate_obsidian_skill_app_query_roundtrip.py`: required Chinese app roundtrip IDs and minimum fixture count.
- `scripts/generate_obsidian_skill_app_query_roundtrip.py`: source of generated roundtrip registry and Chinese app roundtrip guide.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`: generated app roundtrip registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`: generated Chinese app roundtrip guide.
- `scripts/validate_obsidian_skill_search_fixtures.py`: mixed Chinese/English retrieval fixture requirements.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`: generated search fixture registry.
- `scripts/validate_obsidian_source_claim_routing_fixtures.py`: required Chinese source-claim routes and minimum routing fixture count.
- `scripts/generate_obsidian_source_claim_routing_fixtures.py`: source of generated source-claim routing fixtures and guide.
- `docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json`: generated source-claim route registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md`: generated Chinese source-claim routing guide.
- `scripts/validate_obsidian_skill_app_load_smoke_report.py`: app-load Chinese readiness minimums.
- `scripts/generate_obsidian_skill_app_load_smoke_report.py`: generated smoke report counts.
- `scripts/obsidian_skill_knowledge_base_config.py`: required string guards, searchable JSON list, required files, and search helpers.

## Task 1: Confirm Baseline And Source Claim Exists

**Files:**
- Read: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/source-claim-registry.json`
- Verify: `scripts/validate_obsidian_skill_query_aliases.py`
- Verify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Verify: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Verify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Verify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Confirm the approved spec**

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

- [ ] **Step 2: Confirm the GitHub workflow source claim is already registered**

Run:

```bash
rg -n "CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT|GitHub 工作流仓库是本地证据缓存，不是官方平台合约|repo_workflow_cache|external-source-inventory" docs/obsidian-skill-knowledge-base/50_Operations/source-claim-registry.json
```

Expected: output includes all four markers.

- [ ] **Step 3: Run current baseline validators**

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
obsidian skill query aliases ok: 21 aliases
obsidian skill app query roundtrip ok: 21 fixtures
obsidian source claim routing fixtures ok: 18 fixtures
skill search fixtures ok: 32 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 4: Confirm installed skills are untouched before edits**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

## Task 2: Write RED Expectations For GitHub Repo Cache Currentness

**Files:**
- Modify: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Add the required alias ID and raise the alias minimum**

In `scripts/validate_obsidian_skill_query_aliases.py`, add this ID to `REQUIRED_ALIAS_IDS`:

```python
    "ZH-GITHUB-REPO-CACHE-CURRENTNESS",
```

Change the minimum check to:

```python
    if len(entries) < 22:
        failures.append(f"expected at least 22 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 2: Add the required roundtrip ID and raise the roundtrip minimum**

In `scripts/validate_obsidian_skill_app_query_roundtrip.py`, add this ID to `REQUIRED_ROUNDTRIP_IDS`:

```python
    "RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
```

Change the minimum check to:

```python
    if len(entries) < 22:
        failures.append(f"expected at least 22 Chinese roundtrip fixtures; got {len(entries)}")
```

- [ ] **Step 3: Add the required search fixture ID**

In `scripts/validate_obsidian_skill_search_fixtures.py`, add:

```python
REQUIRED_GITHUB_REPO_CACHE_FIXTURE_IDS = {
    "zh-github-repo-cache-currentness",
}
```

After the Seed2 namespace fixture loop, add:

```python
    for fixture_id in sorted(REQUIRED_GITHUB_REPO_CACHE_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing GitHub repo cache currentness search fixture: {fixture_id}")
```

- [ ] **Step 4: Add the required source-claim routing fixture ID and raise the routing minimum**

In `scripts/validate_obsidian_source_claim_routing_fixtures.py`, add this ID to `REQUIRED_FIXTURE_IDS`:

```python
    "SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
```

Change the minimum check to:

```python
    if len(entries) < 19:
        failures.append(f"expected at least 19 source claim routing fixtures; got {len(entries)}")
```

- [ ] **Step 5: Raise app smoke Chinese readiness minimums**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, set:

```python
    minimum_counts = {
        "chinese_alias_count": 22,
        "chinese_roundtrip_fixture_count": 22,
        "chinese_source_claim_routing_fixture_count": 19,
        "chinese_search_fixture_count": 22,
        "zh_guide_count": 22,
    }
```

- [ ] **Step 6: Run RED**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected before implementation:

```text
missing required alias ids: ZH-GITHUB-REPO-CACHE-CURRENTNESS
expected at least 22 Chinese aliases; got 21
missing Chinese roundtrip fixture: RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS
expected at least 22 Chinese roundtrip fixtures; got 21
missing GitHub repo cache currentness search fixture: zh-github-repo-cache-currentness
missing source claim routing fixture: SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS
expected at least 19 source claim routing fixtures; got 18
chinese_alias_count must be at least 22; got 21
chinese_roundtrip_fixture_count must be at least 22; got 21
chinese_source_claim_routing_fixture_count must be at least 19; got 18
chinese_search_fixture_count must be at least 22; got 21
```

## Task 3: Implement Alias, Roundtrip, Search, And Source-Claim Routes

**Files:**
- Modify: `scripts/generate_obsidian_skill_query_aliases.py`
- Modify: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Modify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`
- Modify: `scripts/generate_obsidian_source_claim_routing_fixtures.py`
- Modify: `scripts/obsidian_skill_knowledge_base_config.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`

- [ ] **Step 1: Add the Chinese alias entry**

In `scripts/generate_obsidian_skill_query_aliases.py`, add:

```python
{
    "id": "ZH-GITHUB-REPO-CACHE-CURRENTNESS",
    "language": "zh",
    "aliases_zh": [
        "GitHub仓库本地缓存能不能当当前资料",
        "外部仓库能不能当官方平台事实",
        "Emily2040仓库现在还能直接用吗",
        "Blender Seedance案例能不能证明平台能力",
        "GitHub 仓库本地缓存能不能当当前资料或官方平台事实？",
    ],
    "aliases_en": [
        "GitHub repo cache currentness",
        "external repo workflow evidence not platform contract",
        "repo workflow cache source gate",
    ],
    "canonical_query": "GitHub repo workflow cache currentness external source inventory seedance-reference-index blender-case-index source-claim-routing source-to-skill-traceability Do Not Infer official platform contract provider facts",
    "invocation_packet_id": "provider-source-fact-gate",
    "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
    "skill_object_top_n": 1,
    "expected_search_paths": [
        "50_Operations/source-to-skill-traceability.json",
        "70_Guides/source-to-skill-traceability.zh.md",
        "70_Guides/source-claim-routing.zh.md",
        "20_Source_Registry/seedance-reference-index.md",
        "20_Source_Registry/blender-case-index.md",
        "50_Operations/source-refresh-log.md",
    ],
    "search_top_n": 16,
},
```

- [ ] **Step 2: Add the app roundtrip fixture**

In `scripts/generate_obsidian_skill_app_query_roundtrip.py`, add:

```python
"ZH-GITHUB-REPO-CACHE-CURRENTNESS": {
    "id": "RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
    "sample_query_zh": "GitHub 仓库本地缓存能不能当当前资料或官方平台事实？",
    "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
    "expected_example_ids": ["EX-SEE-BAD-001"],
    "roundtrip_intent": "Chinese external-repo-cache currentness question resolves to provider-source-fact-gate and source-claim evidence, allowing GitHub repos as source-dated workflow evidence while blocking official platform/runtime or installed-skill claims without refresh.",
    "requires_source_refresh": True,
},
```

- [ ] **Step 3: Add the mixed Chinese/English search fixture**

In `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`, add:

```json
{
  "id": "zh-github-repo-cache-currentness",
  "query": "GitHub 仓库 本地缓存 当前资料 repo workflow cache currentness external source inventory seedance-reference-index blender-case-index source-claim-routing source-to-skill-traceability Do Not Infer official platform contract provider facts",
  "expected_paths": [
    "50_Operations/source-to-skill-traceability.json",
    "70_Guides/source-to-skill-traceability.zh.md",
    "70_Guides/source-claim-routing.zh.md",
    "20_Source_Registry/seedance-reference-index.md",
    "20_Source_Registry/blender-case-index.md",
    "50_Operations/source-refresh-log.md"
  ],
  "top_n": 16
}
```

- [ ] **Step 4: Add the source-claim routing fixture**

In `scripts/generate_obsidian_source_claim_routing_fixtures.py`, add:

```python
fixture(
    fixture_id="SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
    sample_query_zh="GitHub 仓库本地缓存能不能当当前资料或官方平台事实？",
    canonical_query="GitHub repo workflow cache currentness external source inventory seedance-reference-index blender-case-index source-claim-routing source-to-skill-traceability Do Not Infer official platform contract provider facts",
    expected_claim_ids=[
        "CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT",
    ],
    expected_craft_term_ids=[
        "reference_role_boundary",
        "motion_previs_boundary",
    ],
    expected_source_gate_route="external-source-inventory",
    expected_skill_targets=["cinematic-director", "yu-seedance-director"],
    expected_evidence_paths=[
        "50_Operations/external-source-inventory.json",
        "20_Source_Registry/seedance-reference-index.md",
        "20_Source_Registry/blender-case-index.md",
        "50_Operations/source-refresh-log.md",
        "70_Guides/source-claim-routing.zh.md",
    ],
    search_top_n=16,
    acceptance_criteria=[
        "allows GitHub repositories as source-dated workflow evidence only",
        "requires pinned commit or refreshed cache before workflow claims",
        "routes official provider/runtime claims to provider source fact gate",
    ],
    rejection_criteria=[
        "treats GitHub workflow examples as official platform contract",
        "uses cached repository behavior as installed skill behavior",
        "cites stale local cache as current live GitHub content",
    ],
),
```

- [ ] **Step 5: Add required-string guards**

In `scripts/obsidian_skill_knowledge_base_config.py`, add these strings under the existing required-string guards for the matching generated artifacts:

```python
"ZH-GITHUB-REPO-CACHE-CURRENTNESS"
"RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS"
"zh-github-repo-cache-currentness"
"SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS"
"CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT"
```

- [ ] **Step 6: Regenerate derived artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --write
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --write
python3 scripts/generate_obsidian_skill_search_index.py --write
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_link_report.py --write
python3 scripts/generate_obsidian_skill_release_bundle.py --write
python3 scripts/generate_obsidian_skill_app_import_manifest.py --write
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
```

Expected:

```text
wrote 50_Operations/skill-query-aliases.json
wrote 70_Guides/skill-query-aliases.zh.md
wrote 50_Operations/skill-app-query-roundtrip-fixtures.json
wrote 70_Guides/skill-app-query-roundtrip.zh.md
wrote 50_Operations/source-claim-routing-fixtures.json
wrote 70_Guides/source-claim-routing.zh.md
wrote 50_Operations/skill-search-index.json
wrote 50_Operations/skill-knowledge-manifest.json
wrote 50_Operations/skill-link-report.json
wrote 50_Operations/skill-release-bundle.json
wrote 50_Operations/skill-app-import-manifest.json
wrote 50_Operations/skill-app-load-smoke-report.json
wrote 50_Operations/skill-sync-snapshot.json
```

## Task 4: Verify GREEN And Drift-Free Artifacts

**Files:**
- Verify: all files modified in Tasks 2 and 3
- Verify: generated Obsidian KB JSON and guide artifacts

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
obsidian skill query aliases ok: 22 aliases
obsidian skill app query roundtrip ok: 22 fixtures
obsidian source claim routing fixtures ok: 19 fixtures
skill search fixtures ok: 33 fixtures
obsidian source-to-skill traceability ok: 52 sources
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 2: Run generator drift checks**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --check
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --check
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/generate_obsidian_skill_manifest.py --check
python3 scripts/generate_obsidian_skill_link_report.py --check
python3 scripts/generate_obsidian_skill_release_bundle.py --check
python3 scripts/generate_obsidian_skill_app_import_manifest.py --check
```

Expected:

```text
skill query aliases ok: 22 aliases
skill app query roundtrip fixtures ok: 22 fixtures
source claim routing fixtures ok: 19 fixtures
skill app load smoke report ok: 7 stages
skill search index ok
skill knowledge manifest ok
skill link report ok
skill release bundle ok
skill app import manifest ok
```

- [ ] **Step 3: Run full KB validation**

Run:

```bash
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/validate_obsidian_skill_sync_snapshot.py
python3 scripts/validate_obsidian_skill_app_import_manifest.py
python3 scripts/validate_obsidian_skill_release_bundle.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill links ok
obsidian skill sync snapshot ok
obsidian skill app import manifest ok: 7 stages
obsidian skill release bundle ok
obsidian skill knowledge base ok: 124 files
```

- [ ] **Step 4: Compile changed Python scripts**

Run:

```bash
PYTHONPYCACHEPREFIX=/private/tmp/codex-pycache python3 -m py_compile scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_source_claim_routing_fixtures.py scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/obsidian_skill_knowledge_base_config.py
```

Expected: no output and exit code `0`.

- [ ] **Step 5: Confirm closed-gate and no installed-skill edits**

Run:

```bash
rg -n "skill_patch_allowed = False|runtime_router_enabled = false|read_only_until_gate_unlock|REG-010|REG-011|REG-012" docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: gate markers are found, and both `find` commands print nothing.

- [ ] **Step 6: Run scoped whitespace check**

Run:

```bash
git diff --check -- docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_source_claim_routing_fixtures.py
```

Expected: no output.

## Task 5: Commit The Scoped Plan And Route

**Files:**
- Stage only scoped files changed by this plan.
- Do not stage unrelated dirty files already present in the repository.

- [ ] **Step 1: Inspect scoped status**

Run:

```bash
git status --short -- docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_source_claim_routing_fixtures.py
```

Expected: only scoped files from the command appear.

- [ ] **Step 2: Stage scoped files**

Run:

```bash
git add docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/50_Operations/source-claim-routing-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/source-claim-routing.zh.md scripts/generate_obsidian_source_claim_routing_fixtures.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_source_claim_routing_fixtures.py
```

Expected: command exits `0`.

- [ ] **Step 3: Commit**

Run:

```bash
git commit -m "Add GitHub repo cache currentness Chinese routing"
```

Expected:

```text
Add GitHub repo cache currentness Chinese routing
```

## Self-Review Against Spec

- Chinese alias expansion: Task 2 and Task 3 add `ZH-GITHUB-REPO-CACHE-CURRENTNESS` and raise alias coverage from 21 to 22.
- Chinese roundtrip fixtures: Task 2 and Task 3 add `RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS` and raise app roundtrip coverage from 21 to 22.
- Chinese search fixtures: Task 2 and Task 3 add `zh-github-repo-cache-currentness` and raise search fixtures from 32 to 33.
- Source claim routing in Chinese: Task 2 and Task 3 add `SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS` and raise source-claim routing fixtures from 18 to 19.
- Chinese operator guide output: generated alias, roundtrip, and source-claim guides are regenerated and validated.
- Smoke and audit counts: app smoke minimums are raised and validated.
- Out-of-scope boundaries: the plan keeps `runtime_router_enabled = false`, `skill_patch_allowed = False`, no installed skill edits, no runtime router, and no claim that GitHub repositories are official provider contracts.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md`. Two execution options:

1. **Inline Execution** - Use `superpowers:executing-plans` in this session, task by task, with validation checkpoints.
2. **Subagent-Driven** - Only after explicit authorization, use `superpowers:subagent-driven-development`; do not dispatch independent REG agents unless the user explicitly provides the required authorization phrase for those outputs.
