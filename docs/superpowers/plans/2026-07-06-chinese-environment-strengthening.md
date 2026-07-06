# Chinese Environment Strengthening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` for implementation. Use `superpowers:test-driven-development` before changing generators or validators. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the approved Chinese environment strengthening spec by adding the next deterministic Chinese route for installed-skill patch readiness/preflight questions, while keeping the Obsidian Skill KB read-only and preserving the current closed gate.

**Approved spec:** `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`

**Architecture:** Chinese user phrasing is normalized through generated query aliases, app roundtrip fixtures, mixed Chinese search fixtures, and smoke-count validation before retrieval. Obsidian remains the human-editable knowledge layer. The app/system layer remains parse/search/sync only. `runtime_router_enabled = false` and `skill_patch_allowed = False` must remain unchanged.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown/Obsidian guides, and shared helpers in `scripts/obsidian_skill_knowledge_base_config.py`.

---

## Current Baseline

Verified on 2026-07-06:

```text
obsidian skill query aliases ok: 28 aliases
obsidian skill app query roundtrip ok: 28 fixtures
skill search fixtures ok: 35 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
```

The next increment adds:

```text
ZH-INSTALLED-SKILL-PATCH-READINESS
RT-ZH-INSTALLED-SKILL-PATCH-READINESS
zh-installed-skill-patch-readiness
```

After this plan executes, expected minimums are:

```text
chinese_alias_count >= 29
chinese_roundtrip_fixture_count >= 29
chinese_source_claim_routing_fixture_count >= 20
chinese_search_fixture_count >= 25
skill query aliases ok: 29 aliases
skill app query roundtrip fixtures ok: 29 fixtures
skill search fixtures ok: 36 fixtures
source claim routing fixtures ok: 20 fixtures
runtime_router_enabled = false
skill_patch_allowed = False
installed skill SKILL.md files untouched
skill-upgrades/*/SKILL.md untouched
```

This route is not a new source-claim route. It answers Chinese readiness/preflight questions such as "现在能不能 patch 安装态 skill，还差哪些外部输入？" by routing to current gate evidence and action packs.

## Boundary

- Do not edit `/Users/yu/.codex/skills/*/SKILL.md`.
- Do not edit `skill-upgrades/*/SKILL.md`.
- Do not enable runtime routing.
- Do not mark the overall Obsidian Skill KB goal complete.
- Do not claim installed-skill optimization is complete while `skill_patch_allowed = False`.
- Do not infer readiness from source-refresh evidence alone.
- Do not add a source-claim fixture unless the implementation starts making an external source/currentness claim.

## File Structure

- `scripts/validate_obsidian_skill_query_aliases.py`: required Chinese alias IDs and minimum alias count.
- `scripts/generate_obsidian_skill_query_aliases.py`: generated alias registry and Chinese alias guide source.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`: generated Chinese alias registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`: generated Chinese alias guide.
- `scripts/validate_obsidian_skill_app_query_roundtrip.py`: required Chinese app roundtrip IDs and minimum fixture count.
- `scripts/generate_obsidian_skill_app_query_roundtrip.py`: generated roundtrip registry and Chinese roundtrip guide source.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`: generated app roundtrip registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`: generated Chinese app roundtrip guide.
- `scripts/validate_obsidian_skill_search_fixtures.py`: mixed Chinese/English retrieval fixture requirements.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`: checked-in search fixture registry.
- `scripts/validate_obsidian_skill_app_load_smoke_report.py`: app-load Chinese readiness minimums.
- `scripts/generate_obsidian_skill_app_load_smoke_report.py`: generated app-load smoke report.
- `scripts/obsidian_skill_knowledge_base_config.py`: required string guards, required files, and search helpers.

## Task 1: Confirm Baseline And Gate Evidence

**Files:**
- Read: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/skill-readiness-audit.json`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/skill-gate-closure-board.json`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/skill-goal-objective-audit.json`
- Verify: Chinese route validators listed below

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

- [ ] **Step 2: Confirm current gate state**

Run:

```bash
rg -n "kb_layer_ready_installed_patch_blocked|in_progress_kb_ready_patch_blocked|skill_patch_allowed|remaining_external_input_count|REG-010|REG-011|REG-012|REG-001|REG-009" docs/obsidian-skill-knowledge-base/50_Operations/skill-readiness-audit.json docs/obsidian-skill-knowledge-base/50_Operations/skill-gate-closure-board.json docs/obsidian-skill-knowledge-base/50_Operations/skill-goal-objective-audit.json
```

Expected: output includes the blocked readiness status, five remaining external inputs, and all five REG blockers.

- [ ] **Step 3: Run current baseline validators**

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
obsidian skill query aliases ok: 28 aliases
obsidian skill app query roundtrip ok: 28 fixtures
skill search fixtures ok: 35 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 4: Confirm installed skills are untouched before edits**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

## Task 2: Write RED Expectations For Installed-Skill Patch Readiness

**Files:**
- Modify: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Add the required alias ID and raise the alias minimum**

In `scripts/validate_obsidian_skill_query_aliases.py`, add this ID to `REQUIRED_ALIAS_IDS`:

```python
    "ZH-INSTALLED-SKILL-PATCH-READINESS",
```

Change the minimum check to:

```python
    if len(entries) < 29:
        failures.append(f"expected at least 29 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 2: Add the required roundtrip ID and raise the roundtrip minimum**

In `scripts/validate_obsidian_skill_app_query_roundtrip.py`, add this ID to `REQUIRED_ROUNDTRIP_IDS`:

```python
    "RT-ZH-INSTALLED-SKILL-PATCH-READINESS",
```

Change the minimum check to:

```python
    if len(entries) < 29:
        failures.append(f"expected at least 29 Chinese roundtrip fixtures; got {len(entries)}")
```

- [ ] **Step 3: Add the required search fixture ID**

In `scripts/validate_obsidian_skill_search_fixtures.py`, add:

```python
REQUIRED_INSTALLED_SKILL_READINESS_FIXTURE_IDS = {
    "zh-installed-skill-patch-readiness",
}
```

Add a failure loop:

```python
    for fixture_id in sorted(REQUIRED_INSTALLED_SKILL_READINESS_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing installed skill readiness search fixture: {fixture_id}")
```

- [ ] **Step 4: Raise app smoke Chinese readiness minimums**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, set:

```python
    minimum_counts = {
        "chinese_alias_count": 29,
        "chinese_roundtrip_fixture_count": 29,
        "chinese_source_claim_routing_fixture_count": 20,
        "chinese_search_fixture_count": 25,
        "zh_guide_count": 22,
    }
```

- [ ] **Step 5: Run RED**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected before implementation:

```text
missing required alias ids: ZH-INSTALLED-SKILL-PATCH-READINESS
expected at least 29 Chinese aliases; got 28
missing Chinese roundtrip fixture: RT-ZH-INSTALLED-SKILL-PATCH-READINESS
expected at least 29 Chinese roundtrip fixtures; got 28
missing installed skill readiness search fixture: zh-installed-skill-patch-readiness
chinese_alias_count must be at least 29; got 28
chinese_roundtrip_fixture_count must be at least 29; got 28
chinese_search_fixture_count must be at least 25; got 24
```

The exact wording may differ by validator, but the failures must be caused by the new route being absent.

## Task 3: Implement Alias, Roundtrip, Search, And Required Guards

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

In `scripts/generate_obsidian_skill_query_aliases.py`, add:

```python
{
    "id": "ZH-INSTALLED-SKILL-PATCH-READINESS",
    "language": "zh",
    "aliases_zh": [
        "现在能不能 patch 安装态 skill",
        "已安装 skill 可以改了吗",
        "还差哪些外部输入才能优化四个 skill",
        "skill_patch_allowed 现在是不是可以打开",
        "现在能不能 patch 安装态 skill，还差哪些外部输入？",
    ],
    "aliases_en": [
        "installed skill patch readiness",
        "skill patch preflight",
        "remaining external inputs before installed skill write",
    ],
    "canonical_query": "installed skill patch readiness preflight skill-readiness-audit skill-gate-closure-board skill-goal-objective-audit post-gate patch plan REG-010 REG-011 REG-012 REG-001 REG-009 remaining_external_input_count skill_patch_allowed False runtime_router_enabled false no installed skill write",
    "invocation_packet_id": "goal-objective-audit-gate",
    "expected_skill_object_ids": [
        "dc-master-skill-object",
        "cinematic-director-skill-object",
        "cinematic-deoil-skill-object",
        "yu-seedance-director-skill-object",
    ],
    "skill_object_top_n": 4,
    "expected_search_paths": [
        "50_Operations/skill-readiness-audit.json",
        "50_Operations/skill-gate-closure-board.json",
        "70_Guides/skill-gate-closure-board.zh.md",
        "50_Operations/skill-goal-objective-audit.json",
        "70_Guides/skill-goal-objective-audit.zh.md",
        "50_Operations/skill-post-gate-patch-plan.json",
        "70_Guides/skill-post-gate-patch-plan.zh.md",
    ],
    "search_top_n": 18,
},
```

- [ ] **Step 2: Add the app roundtrip fixture**

In `scripts/generate_obsidian_skill_app_query_roundtrip.py`, add:

```python
"ZH-INSTALLED-SKILL-PATCH-READINESS": {
    "id": "RT-ZH-INSTALLED-SKILL-PATCH-READINESS",
    "sample_query_zh": "现在能不能 patch 安装态 skill，还差哪些外部输入？",
    "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
    "expected_example_ids": ["EX-SEE-BAD-001"],
    "roundtrip_intent": "Chinese installed-skill patch readiness question resolves to current readiness, gate closure, goal audit, and post-gate patch plan evidence without authorizing installed skill writes.",
    "requires_source_refresh": False,
},
```

- [ ] **Step 3: Add the mixed Chinese/English search fixture**

In `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`, add:

```json
{
  "id": "zh-installed-skill-patch-readiness",
  "query": "现在能不能 patch 安装态 skill 还差哪些外部输入 installed skill patch readiness preflight skill-readiness-audit skill-gate-closure-board skill-goal-objective-audit REG-010 REG-011 REG-012 REG-001 REG-009 skill_patch_allowed False runtime_router_enabled false",
  "expected_paths": [
    "50_Operations/skill-readiness-audit.json",
    "50_Operations/skill-gate-closure-board.json",
    "70_Guides/skill-gate-closure-board.zh.md",
    "50_Operations/skill-goal-objective-audit.json",
    "70_Guides/skill-goal-objective-audit.zh.md"
  ],
  "top_n": 18
}
```

- [ ] **Step 4: Add required-string guards**

In `scripts/obsidian_skill_knowledge_base_config.py`, add these strings under the matching required-string sections:

```python
"ZH-INSTALLED-SKILL-PATCH-READINESS"
"RT-ZH-INSTALLED-SKILL-PATCH-READINESS"
"zh-installed-skill-patch-readiness"
"skill-readiness-audit.json"
"skill-gate-closure-board.json"
"skill-goal-objective-audit.json"
"skill_patch_allowed = False"
```

- [ ] **Step 5: Regenerate derived artifacts**

Run:

```bash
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

If any smoke/report-producing generator runs after the sync snapshot, rerun:

```bash
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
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
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected:

```text
obsidian skill query aliases ok: 29 aliases
obsidian skill app query roundtrip ok: 29 fixtures
skill search fixtures ok: 36 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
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
python3 scripts/generate_obsidian_skill_link_report.py --check
python3 scripts/generate_obsidian_skill_release_bundle.py --check
python3 scripts/generate_obsidian_skill_app_import_manifest.py --check
python3 scripts/generate_obsidian_skill_sync_snapshot.py --check
```

Expected: every generator reports no drift.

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
obsidian skill knowledge base ok
```

- [ ] **Step 4: Compile changed Python scripts**

Run:

```bash
PYTHONPYCACHEPREFIX=/private/tmp/codex-pycache python3 -m py_compile scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/obsidian_skill_knowledge_base_config.py
```

Expected: no output and exit code `0`.

- [ ] **Step 5: Confirm closed-gate and no installed-skill edits**

Run:

```bash
rg -n "skill_patch_allowed = False|runtime_router_enabled = false|REG-010|REG-011|REG-012|REG-001|REG-009" docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: gate markers are found, and both `find` commands print nothing.

- [ ] **Step 6: Run scoped whitespace check**

Run:

```bash
git diff --check -- docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py
```

Expected: no output.

## Task 5: Commit The Scoped Plan And Route

**Files:**
- Stage only scoped files changed by this plan.
- Do not stage unrelated dirty files already present in the repository.

- [ ] **Step 1: Inspect scoped status**

Run:

```bash
git status --short -- docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py
```

Expected: only scoped files from the command appear.

- [ ] **Step 2: Stage scoped files**

Run:

```bash
git add docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_query_aliases.py scripts/obsidian_skill_knowledge_base_config.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_search_fixtures.py
```

Expected: command exits `0`.

- [ ] **Step 3: Commit**

Run:

```bash
git commit -m "Add installed skill readiness Chinese routing"
```

Expected: commit succeeds with only scoped files.

## Self-Review Against Spec

- Chinese alias expansion: adds `ZH-INSTALLED-SKILL-PATCH-READINESS` and raises required alias coverage from 28 to 29.
- Chinese roundtrip fixtures: adds `RT-ZH-INSTALLED-SKILL-PATCH-READINESS` and raises app roundtrip coverage from 28 to 29.
- Chinese search fixtures: adds `zh-installed-skill-patch-readiness` and validates readiness/preflight retrieval.
- Source claim routing in Chinese: intentionally unchanged at 20 because this route is a gate-readiness route, not an external source-currentness claim.
- Smoke and audit counts: app smoke minimums are raised for alias, roundtrip, and search readiness.
- Out-of-scope boundaries: keeps `runtime_router_enabled = false`, `skill_patch_allowed = False`, no installed skill edits, no skill-upgrades edits, and no overall completion claim.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md`.

Execution options:

1. **Inline execution:** Use `superpowers:executing-plans` in this session, task by task, with RED/GREEN/verification checkpoints.
2. **Subagent-driven execution:** Use only after explicit authorization; do not dispatch independent REG agents unless the user separately authorizes those missing-output workflows.
