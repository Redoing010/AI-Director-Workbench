# Chinese Environment Strengthening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Use `superpowers:test-driven-development` before changing generators or validators. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the next approved Chinese environment strengthening increment: a deterministic Chinese route for "how do I invoke or choose these skills?" questions across `dc-master`, `cinematic-director`, `cinematic-deoil`, and `yu-seedance-director`.

**Architecture:** Chinese usage questions resolve through generated aliases, app roundtrip fixtures, mixed Chinese search fixtures, and the search index. `50_Operations/skill-invocation-packets.json` becomes searchable evidence so the app can show read-only invocation guidance, while `runtime_router_enabled = false` and `skill_patch_allowed = False` remain closed.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown/Obsidian guides, and shared helpers in `scripts/obsidian_skill_knowledge_base_config.py`.

---

## Approved Spec

This plan implements the approved Chinese environment strengthening spec:

```text
docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md
```

The spec requires deterministic Chinese task phrase support for:

- the right Skill object;
- the right invocation packet;
- the right output template or example;
- the right source/craft/gate evidence;
- the current closed-gate state.

This plan focuses on the missing usage-entry route. It does not apply installed-skill patches and does not enable runtime routing.

## Current Baseline

Verified on 2026-07-06:

```text
obsidian skill query aliases ok: 30 aliases
obsidian skill app query roundtrip ok: 30 fixtures
skill search fixtures ok: 37 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
skill search index ok: 99 entries
obsidian skill links ok: 938 links
obsidian skill knowledge base ok: 124 files
```

Installed-skill no-edit checks currently print nothing:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

The next increment adds:

```text
ZH-SKILL-INVOKE-USAGE
RT-ZH-SKILL-INVOKE-USAGE
zh-skill-invoke-usage
```

Expected post-implementation minimums:

```text
chinese_alias_count >= 31
chinese_roundtrip_fixture_count >= 31
chinese_source_claim_routing_fixture_count >= 20
chinese_search_fixture_count >= 27
skill query aliases ok: 31 aliases
skill app query roundtrip fixtures ok: 31 fixtures
skill search fixtures ok: 38 fixtures
skill search index ok: 100 entries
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
- Do not claim installed-skill optimization is complete while `skill_patch_allowed = False`.
- Do not add a source-claim fixture for this route; this is an invocation/usage route, not an external source-currentness claim.
- Do not make `50_Operations/skill-app-load-smoke-report.json` searchable. That creates a drift loop because smoke output changes after the search index is generated.

## File Structure

- `scripts/validate_obsidian_skill_query_aliases.py`: required alias ID and minimum alias count.
- `scripts/generate_obsidian_skill_query_aliases.py`: generated alias registry and Chinese alias guide source.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`: generated alias registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`: generated Chinese alias guide.
- `scripts/validate_obsidian_skill_app_query_roundtrip.py`: required roundtrip ID and minimum roundtrip count.
- `scripts/generate_obsidian_skill_app_query_roundtrip.py`: generated app roundtrip registry and Chinese roundtrip guide source.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`: generated app roundtrip registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`: generated Chinese app roundtrip guide.
- `scripts/validate_obsidian_skill_search_fixtures.py`: required mixed Chinese/English usage search fixture.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`: checked-in search fixture registry.
- `scripts/validate_obsidian_skill_app_load_smoke_report.py`: app-load Chinese readiness minimums.
- `scripts/obsidian_skill_knowledge_base_config.py`: searchable JSON allowlist and required string guards.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`: generated search index; expected to gain `skill-invocation-packets.json`.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`: generated smoke report.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`: generated sync snapshot.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json`: generated release bundle.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json`: generated app import manifest.

## Task 1: Confirm Baseline And Invocation Evidence

**Files:**
- Read: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Read: `docs/obsidian-skill-knowledge-base/70_Guides/skill-operator-guide.zh.md`
- Read: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/skill-invocation-packets.json`
- Read: `docs/obsidian-skill-knowledge-base/30_Production_Frameworks/skill-routing-playbook.md`
- Verify: Chinese route validators listed below

- [ ] **Step 1: Confirm the approved spec status**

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

- [ ] **Step 2: Confirm invocation evidence exists**

Run:

```bash
rg -n "skill-invocation-packets|Invocation packets|runtime_router_enabled|skill_patch_allowed|dc-master|cinematic-director|cinematic-deoil|yu-seedance-director" docs/obsidian-skill-knowledge-base/70_Guides/skill-operator-guide.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-invocation-packets.json docs/obsidian-skill-knowledge-base/30_Production_Frameworks/skill-routing-playbook.md
```

Expected: output includes `skill-invocation-packets`, all four skill names, `runtime_router_enabled`, and `skill_patch_allowed`.

- [ ] **Step 3: Run current baseline validators**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill query aliases ok: 30 aliases
obsidian skill app query roundtrip ok: 30 fixtures
skill search fixtures ok: 37 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
skill search index ok: 99 entries
obsidian skill links ok: 938 links
obsidian skill knowledge base ok: 124 files
```

- [ ] **Step 4: Confirm installed skills are untouched before edits**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

## Task 2: Write RED Expectations For Skill Invocation Usage

**Files:**
- Modify: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Add the required alias ID and raise the alias minimum**

In `scripts/validate_obsidian_skill_query_aliases.py`, add this ID to `REQUIRED_ALIAS_IDS`:

```python
    "ZH-SKILL-INVOKE-USAGE",
```

Change the minimum check to:

```python
    if len(entries) < 31:
        failures.append(f"expected at least 31 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 2: Run the alias RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
```

Expected failure:

```text
missing required alias ids: ZH-SKILL-INVOKE-USAGE
expected at least 31 Chinese aliases; got 30
```

- [ ] **Step 3: Add the required roundtrip ID and raise the roundtrip minimum**

In `scripts/validate_obsidian_skill_app_query_roundtrip.py`, add this ID to `REQUIRED_ROUNDTRIP_IDS`:

```python
    "RT-ZH-SKILL-INVOKE-USAGE",
```

Change the minimum check to:

```python
    if len(entries) < 31:
        failures.append(f"expected at least 31 Chinese roundtrip fixtures; got {len(entries)}")
```

- [ ] **Step 4: Run the roundtrip RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected failure:

```text
missing Chinese roundtrip fixture: RT-ZH-SKILL-INVOKE-USAGE
expected at least 31 Chinese roundtrip fixtures; got 30
```

- [ ] **Step 5: Add the required search fixture ID**

In `scripts/validate_obsidian_skill_search_fixtures.py`, add this set near the other route-specific required fixture sets:

```python
REQUIRED_SKILL_INVOKE_USAGE_FIXTURE_IDS = {
    "zh-skill-invoke-usage",
}
```

Add this failure loop after the Chinese environment support-status loop:

```python
    for fixture_id in sorted(REQUIRED_SKILL_INVOKE_USAGE_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing skill invocation usage search fixture: {fixture_id}")
```

- [ ] **Step 6: Run the search fixture RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
```

Expected failure:

```text
missing skill invocation usage search fixture: zh-skill-invoke-usage
```

- [ ] **Step 7: Raise app smoke Chinese readiness minimums**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, set:

```python
    minimum_counts = {
        "chinese_alias_count": 31,
        "chinese_roundtrip_fixture_count": 31,
        "chinese_source_claim_routing_fixture_count": 20,
        "chinese_search_fixture_count": 27,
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
chinese_alias_count must be at least 31; got 30
chinese_roundtrip_fixture_count must be at least 31; got 30
chinese_search_fixture_count must be at least 27; got 26
```

## Task 3: Implement Alias, Roundtrip, Search Fixture, And Searchable Evidence

**Files:**
- Modify: `scripts/generate_obsidian_skill_query_aliases.py`
- Modify: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Modify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`
- Modify: `scripts/obsidian_skill_knowledge_base_config.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`

- [ ] **Step 1: Add the Chinese alias entry**

In `scripts/generate_obsidian_skill_query_aliases.py`, add this object to `ALIASES` after `ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS`:

```python
{
    "id": "ZH-SKILL-INVOKE-USAGE",
    "language": "zh",
    "aliases_zh": [
        "这些 skill 怎么调用",
        "中文任务应该喊哪个 skill",
        "dc-master cinematic-director cinematic-deoil yu-seedance-director 怎么分工",
        "用中文怎么触发对应 skill",
        "$dc-master $cinematic-director $cinematic-deoil $yu-seedance-director 分别什么时候用？",
    ],
    "aliases_en": [
        "skill invocation usage",
        "which skill to call",
        "Chinese skill routing usage",
    ],
    "canonical_query": "skill invocation usage Chinese operator guide which skill to call dc-master cinematic-director cinematic-deoil yu-seedance-director dc-master-skill-object cinematic-director-skill-object cinematic-deoil-skill-object yu-seedance-director-skill-object Skill Invocation Packets skill-query-aliases skill-routing-playbook runtime_router_enabled false skill_patch_allowed False retrieval packet not installed runtime route",
    "invocation_packet_id": "goal-objective-audit-gate",
    "expected_skill_object_ids": [
        "dc-master-skill-object",
        "cinematic-director-skill-object",
        "cinematic-deoil-skill-object",
        "yu-seedance-director-skill-object",
    ],
    "skill_object_top_n": 4,
    "expected_search_paths": [
        "70_Guides/skill-operator-guide.zh.md",
        "70_Guides/skill-query-aliases.zh.md",
        "50_Operations/skill-invocation-packets.json",
        "30_Production_Frameworks/skill-routing-playbook.md",
        "10_Skills/dc-master-skill-object.md",
        "10_Skills/cinematic-director-skill-object.md",
        "10_Skills/cinematic-deoil-skill-object.md",
        "10_Skills/yu-seedance-director-skill-object.md",
    ],
    "search_top_n": 28,
},
```

- [ ] **Step 2: Add the app roundtrip binding**

In `scripts/generate_obsidian_skill_app_query_roundtrip.py`, add this binding to `ROUNDTRIP_BINDINGS`:

```python
"ZH-SKILL-INVOKE-USAGE": {
    "id": "RT-ZH-SKILL-INVOKE-USAGE",
    "sample_query_zh": "$dc-master $cinematic-director $cinematic-deoil $yu-seedance-director 分别什么时候用？",
    "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
    "expected_example_ids": ["EX-SEE-BAD-001"],
    "roundtrip_intent": "Chinese skill invocation usage question resolves to operator guide, alias registry, invocation packets, skill object notes, and routing playbook evidence without enabling runtime router or installed skill patching.",
    "requires_source_refresh": False,
},
```

- [ ] **Step 3: Make invocation packets searchable**

In `scripts/obsidian_skill_knowledge_base_config.py`, add this path to `SEARCHABLE_JSON_FILES`:

```python
    "50_Operations/skill-invocation-packets.json",
```

Keep `50_Operations/skill-app-load-smoke-report.json` out of `SEARCHABLE_JSON_FILES`.

- [ ] **Step 4: Add the mixed Chinese/English search fixture**

In `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`, add this fixture after `zh-chinese-environment-support-status`:

```json
{
  "id": "zh-skill-invoke-usage",
  "query": "这些 skill 怎么调用 中文任务 应该喊哪个 skill dc-master cinematic-director cinematic-deoil yu-seedance-director skill invocation packets operator guide skill-query-aliases skill routing playbook skill_patch_allowed False runtime_router_enabled false",
  "expected_paths": [
    "70_Guides/skill-operator-guide.zh.md",
    "70_Guides/skill-query-aliases.zh.md",
    "50_Operations/skill-invocation-packets.json",
    "30_Production_Frameworks/skill-routing-playbook.md"
  ],
  "top_n": 28
}
```

- [ ] **Step 5: Add required string guards**

In `scripts/obsidian_skill_knowledge_base_config.py`, update the required strings.

For `50_Operations/skill-search-fixtures.json`, add:

```python
        "zh-skill-invoke-usage",
```

For `50_Operations/skill-query-aliases.json`, add:

```python
        "ZH-SKILL-INVOKE-USAGE",
```

For `50_Operations/skill-app-query-roundtrip-fixtures.json`, add:

```python
        "RT-ZH-SKILL-INVOKE-USAGE",
```

For `70_Guides/skill-query-aliases.zh.md`, add:

```python
        "ZH-SKILL-INVOKE-USAGE",
```

For `70_Guides/skill-app-query-roundtrip.zh.md`, add:

```python
        "RT-ZH-SKILL-INVOKE-USAGE",
```

- [ ] **Step 6: Regenerate derived artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_invocation_packets.py --write
python3 scripts/generate_obsidian_skill_query_aliases.py --write
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write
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
generated obsidian skill invocation packets: docs/obsidian-skill-knowledge-base/50_Operations/skill-invocation-packets.json
generated obsidian skill query aliases: docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json
generated obsidian skill app query roundtrip fixtures: docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json
generated obsidian skill search index: docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json
generated obsidian skill manifest: docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json
generated obsidian skill link report: docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json
generated obsidian skill release bundle: docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json
generated obsidian skill app import manifest: docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json
generated obsidian skill app load smoke report: docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json
generated obsidian skill sync snapshot: docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
```

If a report-producing generator runs after the sync snapshot, rerun:

```bash
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
```

Expected:

```text
generated obsidian skill sync snapshot: docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
```

## Task 4: Verify GREEN And Drift-Free Artifacts

**Files:**
- Verify: generated Obsidian KB JSON and guide artifacts
- Verify: validator and generator scripts touched by the route

- [ ] **Step 1: Run targeted Chinese validators**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected:

```text
obsidian skill query aliases ok: 31 aliases
obsidian skill app query roundtrip ok: 31 fixtures
skill search fixtures ok: 38 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 2: Run generated-artifact checks**

Run:

```bash
python3 scripts/generate_obsidian_skill_invocation_packets.py --check
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/generate_obsidian_skill_manifest.py --check
python3 scripts/generate_obsidian_skill_link_report.py --check
python3 scripts/generate_obsidian_skill_release_bundle.py --check
python3 scripts/generate_obsidian_skill_app_import_manifest.py --check
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --check
python3 scripts/generate_obsidian_skill_sync_snapshot.py --check
```

Expected:

```text
skill invocation packets ok: 8 packets
obsidian skill query aliases ok: 31 aliases
obsidian skill app query roundtrip ok: 31 fixtures
skill search index ok: 100 entries
skill knowledge manifest ok: 124 entries
skill link report ok: 938/938 links
skill release bundle ok: 8 sections
skill app import manifest ok: 7 stages
skill app load smoke report ok: 7 stages
skill sync snapshot ok: 123 files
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
obsidian skill links ok: 938 links
obsidian skill sync snapshot ok: 123 files
obsidian skill app import manifest ok: 7 stages
obsidian skill release bundle ok: 8 sections
obsidian skill knowledge base ok: 124 files
```

- [ ] **Step 4: Compile touched scripts**

Run:

```bash
PYTHONPYCACHEPREFIX=/private/tmp/codex-pycache python3 -m py_compile scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/obsidian_skill_knowledge_base_config.py
```

Expected: command exits 0 and prints nothing.

- [ ] **Step 5: Confirm closed-gate strings stayed visible**

Run:

```bash
rg -n "ZH-SKILL-INVOKE-USAGE|RT-ZH-SKILL-INVOKE-USAGE|zh-skill-invoke-usage|skill_patch_allowed = False|runtime_router_enabled = false" docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
```

Expected: output includes the new alias ID, roundtrip ID, fixture ID, and both closed-gate strings.

- [ ] **Step 6: Confirm installed skills and skill-upgrades are untouched**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

- [ ] **Step 7: Check scoped diff hygiene**

Run:

```bash
git diff --check -- docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py
```

Expected: command exits 0 and prints nothing.

## Task 5: Commit The Scoped Plan And Route

**Files:**
- Stage only files touched by this route
- Commit with a route-specific message

- [ ] **Step 1: Inspect the scoped status**

Run:

```bash
git status --short -- docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py
```

Expected: output includes only the plan, route scripts, and generated route artifacts listed above.

- [ ] **Step 2: Stage the route files**

Run:

```bash
git add docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py
```

Expected: command exits 0 and prints nothing.

- [ ] **Step 3: Commit**

Run:

```bash
git commit -m "Add skill invocation usage Chinese routing"
```

Expected:

```text
[codex/skill <hash>] Add skill invocation usage Chinese routing
```

## Self-Review

- Spec coverage: this plan covers Chinese alias expansion, Chinese roundtrip fixtures, Chinese search fixtures, app smoke counts, guide linkage through generated guides, closed-gate evidence, and installed-skill no-edit checks.
- Source-claim routing: intentionally unchanged at 20 because this route answers invocation usage, not source/currentness/rights claims.
- Search architecture: `skill-invocation-packets.json` is added to searchable JSON so usage questions can retrieve the actual packet contract instead of relying only on guide text.
- Gate boundary: `runtime_router_enabled = false` and `skill_patch_allowed = False` remain required in validators, fixtures, generated guides, and smoke checks.
- Drift guard: sync snapshot is generated after smoke/report artifacts, and `skill-app-load-smoke-report.json` is not added to searchable JSON.
