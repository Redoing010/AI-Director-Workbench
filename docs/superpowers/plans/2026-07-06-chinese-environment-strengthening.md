# Chinese Environment Strengthening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans by default for this thread, or superpowers:subagent-driven-development only after explicit user authorization. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Strengthen the Chinese operating layer for the Obsidian Skill knowledge base so Chinese director, storyboard, Seedance, deoil, reference-role, acting, Blender-previs, and source-verification tasks resolve deterministically to Skill objects, invocation packets, templates, examples, evidence, source gates, and the current blocked gate state.

**Architecture:** Keep Obsidian as the human-editable knowledge layer and keep the app/system layer read-only. Chinese input is normalized through generated alias, roundtrip, source-claim routing, and mixed search fixtures before search; `runtime_router_enabled` and installed skill patching remain disabled.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown/Obsidian guides, and the existing helpers in `scripts/obsidian_skill_knowledge_base_config.py`.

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
- Independent execution remains blocked until the missing REG evidence exists:
  - `REG-010`
  - `REG-011`
  - `REG-012`
  - cross-skill independent result

Implementation state at this plan handoff:

```text
python3 scripts/validate_obsidian_skill_query_aliases.py
-> obsidian skill query aliases ok: 14 aliases

python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
-> obsidian skill app query roundtrip ok: 14 fixtures

python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
-> obsidian source claim routing fixtures ok: 18 fixtures

python3 scripts/validate_obsidian_skill_search_fixtures.py
-> skill search fixtures ok: 24 fixtures

python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
-> obsidian skill app load smoke report ok: 7 stages
```

This means the Blender official tooling Chinese alias and app roundtrip layer are already present in the current tree. Keep Tasks 2-4 as the reproducible TDD recipe for a clean pre-coverage branch; when executing from the current tree, treat those tasks as verification checkpoints and continue with Task 5 and Task 6.

Post-plan target, which the current tree must preserve:

```text
chinese_alias_count >= 14
chinese_roundtrip_fixture_count >= 14
chinese_source_claim_routing_fixture_count >= 18
chinese_search_fixture_count >= 14
zh_guide_count >= 22
runtime_router_enabled = false
skill_patch_allowed = False
installed skill SKILL.md files untouched
skill-upgrades/*/SKILL.md untouched
```

The incremental gap this plan closes is the Chinese app-facing route for Blender official tooling boundary. Source-claim routing already contains `SCR-ZH-BLENDER-OFFICIAL-TOOLING-BOUNDARY`, and search already contains `zh-blender-official-tool-boundary`; alias and roundtrip coverage must now expose the same boundary to Chinese app queries.

## File Structure

- `scripts/validate_obsidian_skill_query_aliases.py`: enforces required Chinese alias IDs, minimum alias count, CJK text, invocation packet existence, Skill object ranking, evidence ranking, and closed gate markers.
- `scripts/generate_obsidian_skill_query_aliases.py`: owns generated Chinese alias entries and `70_Guides/skill-query-aliases.zh.md`.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`: generated alias registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`: generated Chinese alias guide.
- `scripts/validate_obsidian_skill_app_query_roundtrip.py`: enforces required Chinese roundtrip fixture IDs, minimum roundtrip count, alias linkage, packet/template/example existence, evidence ranking, and read-only result policy.
- `scripts/generate_obsidian_skill_app_query_roundtrip.py`: owns Chinese alias-to-roundtrip bindings and generated fixture guide.
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`: generated app query roundtrip fixture registry.
- `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`: generated Chinese roundtrip guide.
- `scripts/validate_obsidian_skill_app_load_smoke_report.py`: enforces Chinese readiness minimum counts in the app-load smoke report.
- `scripts/generate_obsidian_skill_app_load_smoke_report.py`: emits smoke report artifact counts and generator drift checks.
- Derived artifacts under `docs/obsidian-skill-knowledge-base/50_Operations/`: app import manifest, release bundle, knowledge manifest, search index, link report, sync snapshot, and app load smoke report.

## Required IDs After Execution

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

## Task 1: Lock Current Scope And Baseline

**Files:**
- Read: `docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md`
- Read: `docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md`
- Read: `scripts/validate_obsidian_skill_query_aliases.py`
- Read: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Read: `scripts/validate_obsidian_source_claim_routing_fixtures.py`
- Read: `scripts/validate_obsidian_skill_search_fixtures.py`
- Read: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Confirm the spec is approved**

Run:

```bash
rg -n "status: approved_for_implementation|## Goal|## Acceptance Criteria" docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md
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
git status --short docs/superpowers/specs/2026-07-06-chinese-environment-strengthening-design.md docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected: only the approved spec/plan, Obsidian KB generated artifacts, and Chinese alias/roundtrip/smoke scripts are in scope. Ignore unrelated dirty files elsewhere in the repository.

- [ ] **Step 3: Run the baseline validators**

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
skill search fixtures ok: 24 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 4: Confirm installed skills are untouched before execution**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

## Task 2: Add Blender Official Tooling Chinese Alias With TDD

**Files:**
- Modify: `scripts/validate_obsidian_skill_query_aliases.py`
- Modify: `scripts/generate_obsidian_skill_query_aliases.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`

- [ ] **Step 1: Write the failing alias validator expectation**

In `scripts/validate_obsidian_skill_query_aliases.py`, replace `REQUIRED_ALIAS_IDS` with:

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

Change the minimum count check to:

```python
    if len(entries) < 14:
        failures.append(f"expected at least 14 Chinese aliases; got {len(entries)}")
```

- [ ] **Step 2: Run RED for alias coverage**

Run:

```bash
python3 scripts/validate_obsidian_skill_query_aliases.py
```

Expected:

```text
missing required alias ids: ZH-BLENDER-OFFICIAL-TOOLING
expected at least 14 Chinese aliases; got 13
```

If this command already prints `obsidian skill query aliases ok: 14 aliases`, the current tree already contains the implementation. Verify Steps 4-5 and do not remove the existing alias.

- [ ] **Step 3: Add the minimal alias implementation**

In `scripts/generate_obsidian_skill_query_aliases.py`, insert this entry immediately after the existing `ZH-BLENDER-PREVIS` entry:

```python
    {
        "id": "ZH-BLENDER-OFFICIAL-TOOLING",
        "language": "zh",
        "aliases_zh": [
            "Blender官方相机和关键帧",
            "Blender官方工具边界",
            "相机关键帧资料",
            "官方文档能不能证明Seedance照做",
            "Blender 官方相机和关键帧资料能不能证明 Seedance 会按参考视频照做？",
        ],
        "aliases_en": [
            "Blender official tooling",
            "camera keyframe API boundary",
            "not provider capability",
        ],
        "canonical_query": "Blender official tooling camera keyframes API previs tool boundary not provider capability Seedance generated adherence source claim routing Do Not Infer source refresh log",
        "invocation_packet_id": "blender-motion-previs",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "20_Source_Registry/blender-official-tooling-core.md",
            "30_Production_Frameworks/blender-previs-tooling-map.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "70_Guides/source-claim-routing.zh.md",
            "50_Operations/source-refresh-log.md",
        ],
        "search_top_n": 32,
    },
```

- [ ] **Step 4: Regenerate alias artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --write
```

Expected:

```text
wrote 50_Operations/skill-query-aliases.json
wrote 70_Guides/skill-query-aliases.zh.md
```

- [ ] **Step 5: Verify GREEN for alias coverage**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/validate_obsidian_skill_query_aliases.py
```

Expected:

```text
skill query aliases ok: 14 aliases
obsidian skill query aliases ok: 14 aliases
```

If the validator fails only because an expected evidence path is just outside the top 32 ranked search results, set `search_top_n` on `ZH-BLENDER-OFFICIAL-TOOLING` to the smallest integer that includes all five listed evidence paths, then rerun this step.

- [ ] **Step 6: Commit alias coverage**

Run:

```bash
git add scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_query_aliases.py docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md
git commit -m "Add Blender official tooling Chinese alias"
```

Expected:

```text
Add Blender official tooling Chinese alias
```

## Task 3: Add Blender Official Tooling App Roundtrip With TDD

**Files:**
- Modify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Modify: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`

- [ ] **Step 1: Write the failing roundtrip validator expectation**

In `scripts/validate_obsidian_skill_app_query_roundtrip.py`, replace `REQUIRED_ROUNDTRIP_IDS` with:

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

Change the minimum count check to:

```python
    if len(entries) < 14:
        failures.append(f"expected at least 14 Chinese roundtrip fixtures; got {len(entries)}")
```

- [ ] **Step 2: Run RED for roundtrip coverage**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected:

```text
missing Chinese roundtrip fixture: RT-ZH-BLENDER-OFFICIAL-TOOLING
expected at least 14 Chinese roundtrip fixtures; got 13
```

If this command already prints `obsidian skill app query roundtrip ok: 14 fixtures`, the current tree already contains the implementation. Verify Steps 4-5 and do not remove the existing roundtrip binding.

- [ ] **Step 3: Add the minimal roundtrip binding**

In `scripts/generate_obsidian_skill_app_query_roundtrip.py`, insert this binding immediately after the existing `ZH-BLENDER-PREVIS` binding:

```python
    "ZH-BLENDER-OFFICIAL-TOOLING": {
        "id": "RT-ZH-BLENDER-OFFICIAL-TOOLING",
        "sample_query_zh": "Blender 官方相机和关键帧资料能不能证明 Seedance 会按参考视频照做？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese Blender official-tooling question resolves to motion-previs/source-claim boundaries and blocks using Blender docs as Seedance provider capability proof.",
        "requires_source_refresh": True,
    },
```

- [ ] **Step 4: Regenerate roundtrip artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write
```

Expected:

```text
wrote 50_Operations/skill-app-query-roundtrip-fixtures.json
wrote 70_Guides/skill-app-query-roundtrip.zh.md
```

- [ ] **Step 5: Verify GREEN for roundtrip coverage**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/validate_obsidian_skill_app_query_roundtrip.py
```

Expected:

```text
skill app query roundtrip fixtures ok: 14 fixtures
obsidian skill app query roundtrip ok: 14 fixtures
```

- [ ] **Step 6: Commit roundtrip coverage**

Run:

```bash
git add scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_query_roundtrip.py docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
git commit -m "Add Blender official tooling Chinese roundtrip"
```

Expected:

```text
Add Blender official tooling Chinese roundtrip
```

## Task 4: Raise Smoke Minimums And Regenerate Derived Artifacts

**Files:**
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`

- [ ] **Step 1: Write the smoke-count expectation**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, set `minimum_counts` to:

```python
    minimum_counts = {
        "chinese_alias_count": 14,
        "chinese_roundtrip_fixture_count": 14,
        "chinese_source_claim_routing_fixture_count": 18,
        "chinese_search_fixture_count": 14,
        "zh_guide_count": 22,
    }
```

- [ ] **Step 2: Run RED for stale smoke output**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected before regenerating smoke output:

```text
chinese_alias_count below minimum: 13 < 14
chinese_roundtrip_fixture_count below minimum: 13 < 14
```

If Task 2 and Task 3 already regenerated all checked-in alias and roundtrip artifacts before this step, or if executing from the current tree, this validator can pass immediately with `obsidian skill app load smoke report ok: 7 stages`. In that case, continue to Step 3 only when any generated artifact is stale; otherwise proceed to Task 5.

- [ ] **Step 3: Regenerate derived artifacts in dependency order**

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

- [ ] **Step 4: Verify smoke GREEN**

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

- [ ] **Step 5: Commit smoke and derived artifacts**

Run:

```bash
git add scripts/validate_obsidian_skill_app_load_smoke_report.py docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json
git commit -m "Expose Chinese skill readiness counts"
```

Expected:

```text
Expose Chinese skill readiness counts
```

## Task 5: Run Chinese Environment Regression Suite

**Files:**
- Verify: `scripts/generate_obsidian_skill_query_aliases.py`
- Verify: `scripts/validate_obsidian_skill_query_aliases.py`
- Verify: `scripts/generate_obsidian_skill_app_query_roundtrip.py`
- Verify: `scripts/validate_obsidian_skill_app_query_roundtrip.py`
- Verify: `scripts/generate_obsidian_skill_app_load_smoke_report.py`
- Verify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/*.json`
- Verify: `docs/obsidian-skill-knowledge-base/70_Guides/*.zh.md`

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
obsidian skill query aliases ok: 14 aliases
obsidian skill app query roundtrip ok: 14 fixtures
obsidian source claim routing fixtures ok: 18 fixtures
skill search fixtures ok: 24 fixtures
obsidian skill app load smoke report ok: 7 stages
```

- [ ] **Step 2: Run generator drift checks**

Run:

```bash
python3 scripts/generate_obsidian_skill_query_aliases.py --check
python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --check
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --check
```

Expected:

```text
skill query aliases ok: 14 aliases
skill app query roundtrip fixtures ok: 14 fixtures
skill app load smoke report ok: 7 stages
```

- [ ] **Step 3: Run link, import, release, and full KB validation**

Run:

```bash
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/validate_obsidian_skill_app_import_manifest.py
python3 scripts/validate_obsidian_skill_release_bundle.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill links ok:
obsidian skill app import manifest ok:
obsidian skill release bundle ok:
obsidian skill knowledge base ok: 123 files
```

The link, import, and release validators print final counts after `ok:`; any positive count is acceptable.

- [ ] **Step 4: Compile changed Python scripts**

Run:

```bash
PYTHONPYCACHEPREFIX=/private/tmp/codex-pycache python3 -m py_compile scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected: no output and exit code `0`.

- [ ] **Step 5: Run scoped whitespace check**

Run:

```bash
git diff --check -- scripts/generate_obsidian_skill_query_aliases.py scripts/validate_obsidian_skill_query_aliases.py scripts/generate_obsidian_skill_app_query_roundtrip.py scripts/validate_obsidian_skill_app_query_roundtrip.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md
```

Expected: no output.

## Task 6: Confirm Gate Blockers Remain Explicit

**Files:**
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json`
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json`
- Verify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json`
- Verify: `docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md`
- Verify: `docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md`
- Verify only: `/Users/yu/.codex/skills/*/SKILL.md`
- Verify only: `skill-upgrades/*/SKILL.md`

- [ ] **Step 1: Confirm closed-gate markers are still present**

Run:

```bash
rg -n "skill_patch_allowed = False|runtime_router_enabled = false|read_only_until_gate_unlock|REG-010|REG-011|REG-012" docs/obsidian-skill-knowledge-base/50_Operations/skill-query-aliases.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-query-roundtrip-fixtures.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json docs/obsidian-skill-knowledge-base/70_Guides/skill-query-aliases.zh.md docs/obsidian-skill-knowledge-base/70_Guides/skill-app-query-roundtrip.zh.md
```

Expected: each gate marker appears in the relevant registry or generated guide output.

- [ ] **Step 2: Confirm no installed skill files changed**

Run:

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

- [ ] **Step 3: Run the independent evidence gate and record the expected blocker**

Run:

```bash
python3 scripts/validate_ifthen_s005_independent_results.py --require-all
```

Expected failure:

```text
REG-009: pass
REG-010: pending
REG-011: pending
REG-012: pending
cross-skill: pending
```

This expected failure does not block the Chinese alias/roundtrip implementation. It confirms that the larger installed-skill patch gate remains closed.

- [ ] **Step 4: Write the final implementation status note**

In the final status, report:

```text
Chinese environment strengthening implementation layer: ready for app read-only retrieval after 14/14 validators pass.
Installed skill patching: still blocked by REG-010, REG-011, REG-012, and cross-skill independent evidence.
runtime_router_enabled: false.
skill_patch_allowed: False.
```

## Final Review Checklist

- [ ] Approved spec is still marked `status: approved_for_implementation`.
- [ ] `ZH-BLENDER-OFFICIAL-TOOLING` exists in the alias validator and generated alias registry.
- [ ] `RT-ZH-BLENDER-OFFICIAL-TOOLING` exists in the roundtrip validator and generated roundtrip registry.
- [ ] Alias validator passes with `14 aliases`.
- [ ] Roundtrip validator passes with `14 fixtures`.
- [ ] Source-claim routing validator still passes with `18 fixtures`.
- [ ] Mixed search fixture validator still passes with `24 fixtures`.
- [ ] Smoke validator passes with `7 stages`.
- [ ] Full KB validation passes with `123 files`.
- [ ] Python compile check passes for changed scripts.
- [ ] Scoped whitespace check is empty.
- [ ] Installed skill no-edit checks print nothing.
- [ ] `validate_ifthen_s005_independent_results.py --require-all` is reported as an expected gate failure, not hidden.

## Self-Review Against Spec

- Chinese alias expansion: covered by Task 2 and the new `ZH-BLENDER-OFFICIAL-TOOLING` route.
- Chinese roundtrip fixtures: covered by Task 3 and the new `RT-ZH-BLENDER-OFFICIAL-TOOLING` route.
- Chinese search fixtures: preserved and verified by Task 5; existing `zh-blender-official-tool-boundary` remains the search-side proof.
- Source claim routing in Chinese: preserved and verified by Task 5; existing `SCR-ZH-BLENDER-OFFICIAL-TOOLING-BOUNDARY` remains the source-claim proof.
- Chinese operator guide output: regenerated by Tasks 2 and 3 and verified by Tasks 5 and 6.
- Smoke and audit counts: raised and verified by Task 4.
- Error handling and validator failures: explicitly covered by RED steps in Tasks 2, 3, and 4.
- Out-of-scope boundaries: preserved by `runtime_router_enabled = false`, `skill_patch_allowed = False`, no installed skill edits, and explicit REG blocker reporting.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-06-chinese-environment-strengthening.md`. Two execution options:

1. **Inline Execution** - Use `superpowers:executing-plans` in this session, task by task, with validation checkpoints.
2. **Subagent-Driven** - Only after explicit authorization, use `superpowers:subagent-driven-development`; do not dispatch independent REG agents unless the user explicitly provides the required authorization phrase for those outputs.
