# Chinese Environment Strengthening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Use superpowers:test-driven-development before changing generators or validators. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the approved Chinese environment strengthening layer from the current 34-route baseline by adding the missing deterministic Chinese route for REG-010/011/012 independent capture/import readiness, then revalidate the read-only Obsidian Skill KB gate state.

**Architecture:** Chinese task phrases remain a deterministic read-only routing layer: alias -> canonical query -> Skill object -> invocation packet -> template/example -> evidence path. This plan adds one route family and updates generated artifacts; it does not execute independent agents, write independent-results directly, enable a runtime router, or patch installed skills.

**Tech Stack:** Python generator/validator scripts, JSON operation registries, Markdown/Obsidian guides, generated search index/manifest/smoke/snapshot artifacts, and shared helpers in `scripts/obsidian_skill_knowledge_base_config.py`.

---

## Approved Spec

This plan implements the remaining execution slice of:

```text
docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md
```

The spec is already marked:

```text
status: approved_for_implementation
```

## Current Baseline

Verified on 2026-07-06 before writing this plan:

```text
obsidian skill query aliases ok: 34 aliases
obsidian skill app query roundtrip ok: 34 fixtures
skill search fixtures ok: 40 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
skill search index ok: 102 entries
obsidian skill knowledge base ok: 124 files
```

Current smoke artifact counts:

```text
chinese_alias_count = 34
chinese_roundtrip_fixture_count = 34
chinese_source_claim_routing_fixture_count = 20
chinese_search_fixture_count = 29
zh_guide_count = 23
```

Current gate blockers remain:

```text
skill_patch_allowed = False
runtime_router_enabled = false
REG-010
REG-011
REG-012
REG-001
REG-009
```

## Boundary

- Do not edit `/Users/yu/.codex/skills/*/SKILL.md`.
- Do not edit `skill-upgrades/*/SKILL.md`.
- Do not enable `runtime_router_enabled`.
- Do not set `skill_patch_allowed` to true.
- Do not handwrite `regression/independent-results/*`.
- Do not claim the overall Obsidian Skill KB goal is complete.
- Do not execute independent agents inside this route-strengthening task.
- Do not treat this plan as human approval for REG-001 or REG-009 ledger writes.

## New Route

Add exactly this route family:

```text
ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS
RT-ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS
zh-independent-capture-import-readiness
```

This route answers Chinese questions like:

```text
REG-010/011/012 capture 和 import 是否都准备好了？
```

It must retrieve:

```text
50_Operations/independent-missing-output-action-pack.json
70_Guides/independent-missing-output-action-pack.zh.md
50_Operations/skill-gate-closure-board.json
50_Operations/independent-evidence-gate.json
70_Guides/independent-evidence-gate.zh.md
```

It must preserve these facts:

```text
dispatch_packet_ready = true
capture_template_ready = true
source_prompt_sha256_matches = true
capture_first = true
direct_result_write_allowed = false
output_write_method = python3 scripts/import_independent_capture_outputs.py
skill_patch_allowed = False
runtime_router_enabled = false
```

## File Structure

- Modify: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify: `scripts/generate_obsidian_skill_query_aliases.py`
- Modify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`
- Modify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`

## Task 1: Confirm Baseline And Gap

**Files:**
- Read: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/independent-missing-output-action-pack.json`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/skill-gate-closure-board.json`
- Read: `docs/obsidian-skill-knowledge-base/50_Operations/independent-evidence-gate.json`
- Read: `scripts/generate_obsidian_skill_query_aliases.py`
- Read: `scripts/generate_obsidian_skill_app_query_roundtrip.py`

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

- [ ] **Step 2: Confirm the current Chinese baseline passes**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill query aliases ok: 34 aliases
obsidian skill app query roundtrip ok: 34 fixtures
skill search fixtures ok: 40 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
skill search index ok: 102 entries
obsidian skill knowledge base ok: 124 files
```

- [ ] **Step 3: Confirm the new route is not already present**

Run:

```bash
rg -n "ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS|RT-ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS|zh-independent-capture-import-readiness" scripts docs/obsidian-skill-knowledge-base
```

Expected: no output.

- [ ] **Step 4: Confirm the evidence fields exist**

Run:

```bash
rg -n "dispatch_packet_ready|capture_template_ready|source_prompt_sha256_matches|capture_first|direct_result_write_allowed|import_independent_capture_outputs.py|REG-010|REG-011|REG-012" docs/obsidian-skill-knowledge-base/50_Operations/independent-missing-output-action-pack.json docs/obsidian-skill-knowledge-base/50_Operations/skill-gate-closure-board.json docs/obsidian-skill-knowledge-base/50_Operations/independent-evidence-gate.json
```

Expected: output includes all seven evidence terms and all three REG IDs.

## Task 2: Write RED Validator Expectations

**Files:**
- Modify: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Require the new alias ID**

In `scripts/validate_obsidian_skill_query_aliases.py`, add this item to `REQUIRED_ALIAS_IDS`:

```python
    "ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS",
```

Change the minimum alias count check to:

```python
    if len(entries) < 35:
        failures.append(f"expected at least 35 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 2: Run the alias RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
```

Expected failure:

```text
missing required alias ids: ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS
expected at least 35 Chinese aliases; got 34
```

- [ ] **Step 3: Require the new roundtrip ID**

In `scripts/validate_obsidian_skill_app_query_roundtrip.py`, add this item to `REQUIRED_ROUNDTRIP_IDS`:

```python
    "RT-ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS",
```

Change the minimum roundtrip count check to:

```python
    if len(entries) < 35:
        failures.append(f"expected at least 35 Chinese roundtrip fixtures; got {len(entries)}")
```

- [ ] **Step 4: Run the roundtrip RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected failure:

```text
missing Chinese roundtrip fixture: RT-ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS
expected at least 35 Chinese roundtrip fixtures; got 34
```

- [ ] **Step 5: Require the new search fixture ID**

In `scripts/validate_obsidian_skill_search_fixtures.py`, add this set near the other route-specific required sets:

```python
REQUIRED_INDEPENDENT_CAPTURE_IMPORT_READINESS_FIXTURE_IDS = {
    "zh-independent-capture-import-readiness",
}
```

Add this loop after the existing installed-skill readiness or independent-missing-output fixture checks:

```python
    for fixture_id in sorted(REQUIRED_INDEPENDENT_CAPTURE_IMPORT_READINESS_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing independent capture/import readiness search fixture: {fixture_id}")
```

- [ ] **Step 6: Run the search-fixture RED check**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
```

Expected failure:

```text
missing independent capture/import readiness search fixture: zh-independent-capture-import-readiness
```

- [ ] **Step 7: Raise smoke report Chinese minimums**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, update `minimum_counts`:

```python
    minimum_counts = {
        "chinese_alias_count": 35,
        "chinese_roundtrip_fixture_count": 35,
        "chinese_source_claim_routing_fixture_count": 20,
        "chinese_search_fixture_count": 30,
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
chinese_alias_count must be at least 35; got 34
chinese_roundtrip_fixture_count must be at least 35; got 34
chinese_search_fixture_count must be at least 30; got 29
```

- [ ] **Step 9: Commit RED expectations**

Run:

```bash
git add scripts/validate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py
git commit -m "test: require independent capture import Chinese route"
```

Expected: commit succeeds with only the four validator files staged.

## Task 3: Implement The Route

**Files:**
- Modify: `scripts/generate_obsidian_skill_query_aliases.py`
- Modify: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Modify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`

- [ ] **Step 1: Add the alias generator entry**

In `scripts/generate_obsidian_skill_query_aliases.py`, add this dict to `ALIASES` near `ZH-INDEPENDENT-MISSING-OUTPUT-ACTION`:

```python
    {
        "id": "ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS",
        "language": "zh",
        "aliases_zh": [
            "REG-010/011/012 capture 和 import 是否都准备好了",
            "独立输出 capture 模板是否准备好",
            "source prompt sha256 是否匹配",
            "能不能手写 independent-results",
            "REG-010/011/012 capture 和 import 是否都准备好了？",
        ],
        "aliases_en": [
            "independent capture import readiness",
            "capture template ready",
            "source prompt sha256 matches",
        ],
        "canonical_query": "independent capture import readiness REG-010 REG-011 REG-012 dispatch_packet_ready capture_template_ready source_prompt_sha256_matches capture_first import_independent_capture_outputs no direct independent-results write skill_patch_allowed False runtime_router_enabled false independent evidence gate missing output action pack gate closure board",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "cinematic-director-skill-object",
            "dc-master-skill-object",
            "cinematic-deoil-skill-object",
            "yu-seedance-director-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/independent-missing-output-action-pack.json",
            "70_Guides/independent-missing-output-action-pack.zh.md",
            "50_Operations/skill-gate-closure-board.json",
            "50_Operations/independent-evidence-gate.json",
            "70_Guides/independent-evidence-gate.zh.md",
        ],
        "search_top_n": 16,
    },
```

- [ ] **Step 2: Add the roundtrip binding**

In `scripts/generate_obsidian_skill_app_query_roundtrip.py`, add this binding to `ROUNDTRIP_BINDINGS` near `ZH-INDEPENDENT-MISSING-OUTPUT-ACTION`:

```python
    "ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS": {
        "id": "RT-ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS",
        "sample_query_zh": "REG-010/011/012 capture 和 import 是否都准备好了？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese independent capture/import readiness question resolves to dispatch packet, source prompt checksum, capture template, capture-first import, independent evidence gate, and gate closure evidence without direct independent-results writes or installed skill patching.",
        "requires_source_refresh": False,
    },
```

- [ ] **Step 3: Add the mixed Chinese search fixture**

In `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`, add this object near `zh-independent-missing-output-action-pack`:

```json
    {
      "id": "zh-independent-capture-import-readiness",
      "query": "REG-010 REG-011 REG-012 capture_template_ready source_prompt_sha256_matches dispatch_packet_ready capture_first import_independent_capture_outputs 不要手写 independent-results",
      "expected_paths": [
        "50_Operations/independent-missing-output-action-pack.json",
        "70_Guides/independent-missing-output-action-pack.zh.md",
        "50_Operations/skill-gate-closure-board.json",
        "50_Operations/independent-evidence-gate.json",
        "70_Guides/independent-evidence-gate.zh.md"
      ],
      "top_n": 16
    },
```

- [ ] **Step 4: Run targeted GREEN validators before regeneration**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
```

Expected:

```text
skill search fixtures ok: 41 fixtures
```

The planned query was checked against the current search index before writing this plan. The five expected evidence paths rank at positions 1, 2, 4, 5, and 13, so `top_n = 16` is sufficient.

- [ ] **Step 5: Regenerate alias and roundtrip artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --write
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write
```

Expected: the commands rewrite:

```text
docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json
docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md
docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json
docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
```

- [ ] **Step 6: Run route GREEN validators**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
```

Expected:

```text
obsidian skill query aliases ok: 35 aliases
obsidian skill app query roundtrip ok: 35 fixtures
skill search fixtures ok: 41 fixtures
```

- [ ] **Step 7: Commit GREEN route implementation**

Run:

```bash
git add scripts/generate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json
git commit -m "feat: add independent capture import Chinese routing"
```

Expected: commit succeeds with only the listed route files staged.

## Task 4: Regenerate Derived Artifacts In Stable Order

**Files:**
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`

- [ ] **Step 1: Regenerate search, manifest, link, release, and import artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_search_index.py --write
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_link_report.py --write
python3 scripts/generate_obsidian_skill_release_bundle.py --write
python3 scripts/generate_obsidian_skill_app_import_manifest.py --write
```

Expected: each command exits 0 and rewrites only generated Obsidian KB operation artifacts.

- [ ] **Step 2: Regenerate search index again after app import manifest**

Run:

```bash
python3 scripts/generate_obsidian_skill_search_index.py --write
```

Expected:

```text
docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json
```

The search index should still report 102 entries on `--check` because this route changes searchable content in existing files, not the number of indexed files.

- [ ] **Step 3: Regenerate smoke report**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
```

Expected: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json` has:

```text
chinese_alias_count = 35
chinese_roundtrip_fixture_count = 35
chinese_source_claim_routing_fixture_count = 20
chinese_search_fixture_count = 30
zh_guide_count = 23
```

- [ ] **Step 4: Regenerate sync snapshot last**

Run:

```bash
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
```

Expected: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json` reflects the final hashes after smoke report generation.

- [ ] **Step 5: Run generated-artifact checks**

Run:

```bash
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
skill query aliases ok: 35 aliases
skill app query roundtrip fixtures ok: 35 fixtures
skill search index ok: 102 entries
```

The remaining commands should exit 0 and print their existing `ok` lines.

- [ ] **Step 6: Commit generated artifacts**

Run:

```bash
git add docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
git commit -m "chore: refresh Chinese route generated artifacts"
```

Expected: commit succeeds with only generated KB artifacts staged.

## Task 5: Full Verification And Handoff

**Files:**
- Verify: all files changed by Tasks 2-4
- Verify no edits: `/Users/yu/.codex/skills/*/SKILL.md`
- Verify no edits: `skill-upgrades/*/SKILL.md`

- [ ] **Step 1: Run route and source validators**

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
obsidian skill query aliases ok: 35 aliases
obsidian skill app query roundtrip ok: 35 fixtures
skill search fixtures ok: 41 fixtures
obsidian source claim routing fixtures ok: 20 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 2: Run full KB artifact validators**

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
obsidian skill links ok: 959 links
obsidian skill sync snapshot ok: 124 files
obsidian skill app import manifest ok
obsidian skill release bundle ok
obsidian skill knowledge base ok: 124 files
```

- [ ] **Step 3: Compile touched Python files**

Run:

```bash
PYTHONPYCACHEPREFIX=/private/tmp/codex-pycache python3 -m py_compile scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected: command exits 0 with no output.

- [ ] **Step 4: Confirm installed skills remain untouched**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

- [ ] **Step 5: Check scoped whitespace**

Run:

```bash
git diff --check -- scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
```

Expected: command exits 0 with no output.

- [ ] **Step 6: Report final state**

Final handoff must state:

```text
Chinese route layer supports 35 deterministic aliases, 35 app roundtrip fixtures, 30 Chinese search fixture counts, and 20 source-claim routing fixtures.
The new route covers REG-010/011/012 independent capture/import readiness.
The KB remains read-only: skill_patch_allowed = False and runtime_router_enabled = false.
Installed skill SKILL.md files were not edited.
The overall Obsidian Skill KB goal remains in progress until REG-010/011/012 independent outputs and REG-001/009 human decisions are truly closed.
```

## Self-Review

- Spec coverage: this plan covers the approved deterministic Chinese layer, the current closed-gate state, mixed Chinese search fixture coverage, smoke counts, guide/generated artifact regeneration, and installed-skill no-edit checks.
- Boundary coverage: this plan explicitly blocks installed skill patching, runtime routing, direct independent-results writes, independent-agent execution, and goal completion claims.
- Type consistency: route keys use one exact spelling across alias, roundtrip, search fixture, validators, and smoke minimums.
- Execution safety: every code change starts with a RED validator expectation and ends with generated-artifact checks plus no-installed-skill-edit verification.
