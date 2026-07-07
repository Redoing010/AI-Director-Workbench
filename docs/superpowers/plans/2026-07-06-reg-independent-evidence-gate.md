# REG Independent Evidence Gate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a read-only Obsidian evidence gate that makes the missing `REG-010`, `REG-011`, and `REG-012` independent outputs inspectable, searchable, app-loadable, and impossible to confuse with installed-skill patch authorization.

**Architecture:** Generate an Obsidian registry from the live independent-run manifest, independent operator console, readiness audit, and goal audit. Register the registry and Chinese guide in the existing KB config, then regenerate manifest/search/app-import/release/sync/smoke artifacts. Keep independent outputs flowing only through the existing capture/import path.

**Tech Stack:** Python generator/validator scripts, JSON registries, Markdown guide, existing `obsidian_skill_knowledge_base_config.py`, existing independent-run manifest and operator console exports.

---

## File Structure

- Create `scripts/validate_obsidian_independent_evidence_gate.py`: targeted validator for the new registry and guide.
- Create `scripts/generate_obsidian_independent_evidence_gate.py`: generator that reads the authoritative independent-run manifest and operator console.
- Create generated `docs/obsidian-skill-knowledge-base/50_Operations/independent-evidence-gate.json`.
- Create generated `docs/obsidian-skill-knowledge-base/70_Guides/independent-evidence-gate.zh.md`.
- Modify `scripts/obsidian_skill_knowledge_base_config.py`: register new files, required strings, metadata, and search fixture requirements.
- Modify `docs/obsidian-skill-knowledge-base/README.md` and `docs/obsidian-skill-knowledge-base/00_Index.md`: link the new guide and registry.
- Modify `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`: add a Chinese REG gate search fixture.
- Modify `scripts/validate_obsidian_skill_search_fixtures.py`: require the REG gate fixture ID.
- Modify `scripts/generate_obsidian_skill_app_import_manifest.py`: include the new registry and guide in an existing governance/source stage.
- Modify `scripts/generate_obsidian_skill_release_bundle.py`: include the new registry and guide in the release artifact list.
- Modify `scripts/generate_obsidian_skill_app_load_smoke_report.py`: add independent evidence gate counts/status to `artifact_counts`.
- Modify `scripts/validate_obsidian_skill_app_load_smoke_report.py`: require the independent evidence gate counts/status.
- Modify `scripts/generate_obsidian_skill_readiness_audit.py`: add the evidence gate as proof for blocked installed-skill patch readiness.
- Modify `scripts/generate_obsidian_skill_goal_objective_audit.py`: add the evidence gate to `OBJ-008` evidence and keep completion blocked.

## Target Output

The generated registry must expose:

```text
registry id: ai-director-independent-evidence-gate
required missing outputs: REG-010, REG-011, REG-012
imported reference output: REG-009
skill_patch_allowed = False
runtime_router_enabled = false
can_apply_installed_skill_patch_now = false
```

Each `REG-010`, `REG-011`, and `REG-012` task card must include:

```text
regression_id
skill_name
dispatch_packet_path
capture_path
output_path
expected_focus
operator_stage
validation_status
capture_first
hidden_material_attached
output_write_method = python3 scripts/import_independent_capture_outputs.py
required_validation_commands
```

The guide must include:

```text
独立证据门禁
REG-010
REG-011
REG-012
只发送 dispatch text
不要写 independent-results
scripts/import_independent_capture_outputs.py
skill_patch_allowed = False
runtime_router_enabled = false
no hidden rubrics
no golden outputs
no sample fixture promotion
```

## Task 1: Add RED Validator

**Files:**
- Create: `scripts/validate_obsidian_independent_evidence_gate.py`
- Modify: `scripts/validate_obsidian_skill_search_fixtures.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`

- [ ] **Step 1: Create the failing independent evidence gate validator**

Create `scripts/validate_obsidian_independent_evidence_gate.py` with these checks:

```python
REGISTRY_PATH = KB / "50_Operations" / "independent-evidence-gate.json"
GUIDE_PATH = KB / "70_Guides" / "independent-evidence-gate.zh.md"
REQUIRED_MISSING_OUTPUTS = {"REG-010", "REG-011", "REG-012"}
REQUIRED_GUIDE_MARKERS = {
    "独立证据门禁",
    "REG-010",
    "REG-011",
    "REG-012",
    "只发送 dispatch text",
    "不要写 independent-results",
    "scripts/import_independent_capture_outputs.py",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "no hidden rubrics",
    "no golden outputs",
    "no sample fixture promotion",
}
```

The validator must fail if either file is missing; if `gate_state.skill_patch_allowed` is not `False`; if `runtime_router_enabled` is not `False`; if any required missing output card is absent; if capture/output paths collide; if any task has `capture_first != True`; if any task has `hidden_material_attached != False`; or if the guide is missing markers.

- [ ] **Step 2: Require the REG search fixture ID**

In `scripts/validate_obsidian_skill_search_fixtures.py`, add:

```python
REQUIRED_REG_FIXTURE_IDS = {
    "zh-independent-evidence-gate-reg011",
}
```

Then after existing required fixture checks, add:

```python
    for fixture_id in sorted(REQUIRED_REG_FIXTURE_IDS - fixture_ids):
        failures.append(f"missing REG evidence gate search fixture: {fixture_id}")
```

- [ ] **Step 3: Add smoke-report RED checks**

In `scripts/validate_obsidian_skill_app_load_smoke_report.py`, after `minimum_counts`, add:

```python
    gate_counts = {
        "independent_evidence_gate_required_output_count": 3,
        "independent_evidence_gate_pending_output_count": 3,
    }
    for key, expected in gate_counts.items():
        observed = artifact_counts.get(key)
        if observed != expected:
            failures.append(f"{key} must equal {expected}; got {observed}")

    if artifact_counts.get("independent_evidence_gate_can_apply_now") is not False:
        failures.append("independent_evidence_gate_can_apply_now must remain false")
```

- [ ] **Step 4: Verify RED**

Run:

```bash
python3 scripts/validate_obsidian_independent_evidence_gate.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected failures:

```text
missing independent evidence gate registry: 50_Operations/independent-evidence-gate.json
missing REG evidence gate search fixture: zh-independent-evidence-gate-reg011
independent_evidence_gate_required_output_count must equal 3; got None
```

- [ ] **Step 5: Commit RED gates**

```bash
git add scripts/validate_obsidian_independent_evidence_gate.py scripts/validate_obsidian_skill_search_fixtures.py scripts/validate_obsidian_skill_app_load_smoke_report.py
git commit -m "Add REG independent evidence gate validators"
```

## Task 2: Add Generator And Generated Gate

**Files:**
- Create: `scripts/generate_obsidian_independent_evidence_gate.py`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/independent-evidence-gate.json`
- Generated: `docs/obsidian-skill-knowledge-base/70_Guides/independent-evidence-gate.zh.md`

- [ ] **Step 1: Implement generator inputs**

`scripts/generate_obsidian_independent_evidence_gate.py` must read:

```python
MANIFEST_PATH = ROOT / "regression/independent-runs/IFTHEN-S005-live-run-manifest.json"
CONSOLE_PATH = ROOT / "app-interface/exports/independent-operator-console.current.json"
READINESS_PATH = KB / "50_Operations/skill-readiness-audit.json"
GOAL_AUDIT_PATH = KB / "50_Operations/skill-goal-objective-audit.json"
```

- [ ] **Step 2: Build registry data**

The registry builder must:

```python
def build_independent_evidence_gate() -> dict[str, object]:
    manifest = read_json(MANIFEST_PATH)
    console = read_json(CONSOLE_PATH)
    readiness = read_json(READINESS_PATH)
    goal_audit = read_json(GOAL_AUDIT_PATH)
    tasks = build_task_cards(manifest, console)
    required_missing = ["REG-010", "REG-011", "REG-012"]
    return {
        "id": "ai-director-independent-evidence-gate",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "run_id": manifest["run_id"],
        "project_id": manifest["project_id"],
        "project_name": manifest["project_name"],
        "run_status": manifest["status"],
        "operator_console_status": console["overall_status"],
        "required_missing_output_ids": required_missing,
        "required_missing_output_count": 3,
        "pending_required_output_count": 3,
        "imported_reference_output_ids": ["REG-009"],
        "runtime_router_enabled": False,
        "can_apply_installed_skill_patch_now": False,
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "installed_skill_patch_authorized": False,
            "readiness_blockers": readiness["gate_state"]["blocked_by"],
            "goal_completion_claim_allowed": goal_audit["completion_claim_allowed"],
        },
        "write_policy": {
            "capture_paths_are_operator_writable": True,
            "independent_results_direct_write_allowed": False,
            "output_write_method": "python3 scripts/import_independent_capture_outputs.py",
            "forbidden_shortcuts": [
                "no hidden rubrics",
                "no golden outputs",
                "no direct writes into independent-results",
                "no sample fixture promotion",
                "no runtime router enablement",
            ],
        },
        "tasks": tasks,
    }
```

- [ ] **Step 3: Build task cards**

For each task in the manifest, merge matching console task by `regression_id`. Include `REG-009` as imported reference and include `REG-010`, `REG-011`, `REG-012` as required missing outputs. Each task card must include:

```python
{
    "regression_id": regression_id,
    "skill_name": task["skill_name"],
    "required_for_skill_patch_gate": regression_id in {"REG-010", "REG-011", "REG-012"},
    "dispatch_packet_path": task["dispatch_packet_path"],
    "capture_path": task["capture_path"],
    "output_path": task["output_path"],
    "expected_focus": task["expected_focus"],
    "operator_stage": console_task["operator_stage"],
    "validation_status": console_task["status"]["validation_status"],
    "output_status": console_task["status"]["output_status"],
    "capture_first": console_task["dispatch"]["capture_first"],
    "hidden_material_attached": console_task["dispatch"]["hidden_material_attached"],
    "required_validation_commands": [
        "python3 scripts/import_independent_capture_outputs.py",
        "python3 scripts/validate_ifthen_s005_independent_results.py",
        "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
    ],
}
```

- [ ] **Step 4: Build Chinese guide**

The guide builder must render:

```markdown
# 独立证据门禁

tags: #independent-evidence #gate #zh #skills

status: independent_evidence_gate_v1

## 当前状态

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- 不能写 installed skills。
- 不能手写 `regression/independent-results`。

## 操作顺序

1. 打开 REG-010、REG-011 或 REG-012 的 dispatch。
2. 只发送 dispatch text 给 tested independent agent。
3. 不发送 no hidden rubrics、no golden outputs、forward-test answer 或 installed-skill simulation。
4. 把 tested agent final answer 粘贴到 capture path。
5. 通过 `scripts/import_independent_capture_outputs.py` 写入 output path。
6. 运行 `python3 scripts/validate_ifthen_s005_independent_results.py --require-all`。

## 禁止捷径

- no hidden rubrics
- no golden outputs
- no sample fixture promotion
- no runtime router enablement
- 不要写 independent-results
```

- [ ] **Step 5: Generate and validate**

Run:

```bash
python3 scripts/generate_obsidian_independent_evidence_gate.py --write
python3 scripts/generate_obsidian_independent_evidence_gate.py --check
python3 scripts/validate_obsidian_independent_evidence_gate.py
```

Expected:

```text
wrote 50_Operations/independent-evidence-gate.json
wrote 70_Guides/independent-evidence-gate.zh.md
independent evidence gate ok: 3 pending required outputs
obsidian independent evidence gate ok: 3 pending required outputs
```

- [ ] **Step 6: Commit generator and generated gate**

```bash
git add scripts/generate_obsidian_independent_evidence_gate.py scripts/validate_obsidian_independent_evidence_gate.py docs/obsidian-skill-knowledge-base/50_Operations/independent-evidence-gate.json docs/obsidian-skill-knowledge-base/70_Guides/independent-evidence-gate.zh.md
git commit -m "Add REG independent evidence gate registry"
```

## Task 3: Wire Gate Into Obsidian KB

**Files:**
- Modify: `scripts/obsidian_skill_knowledge_base_config.py`
- Modify: `docs/obsidian-skill-knowledge-base/README.md`
- Modify: `docs/obsidian-skill-knowledge-base/00_Index.md`
- Modify: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json`

- [ ] **Step 1: Register required files and strings**

Add to `REQUIRED_FILES`:

```python
"70_Guides/independent-evidence-gate.zh.md",
"50_Operations/independent-evidence-gate.json",
```

Add required strings:

```python
"70_Guides/independent-evidence-gate.zh.md": [
    "独立证据门禁",
    "REG-010",
    "REG-011",
    "REG-012",
    "scripts/import_independent_capture_outputs.py",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
],
"50_Operations/independent-evidence-gate.json": [
    "ai-director-independent-evidence-gate",
    "REG-010",
    "REG-011",
    "REG-012",
    "can_apply_installed_skill_patch_now",
    "skill_patch_allowed = False",
    "runtime_router_enabled",
],
```

Add metadata:

```python
"70_Guides/independent-evidence-gate.zh.md": ("operator_guide", "Chinese independent evidence gate guide"),
"50_Operations/independent-evidence-gate.json": ("operations", "machine-readable independent evidence gate"),
```

- [ ] **Step 2: Link guide and registry**

Add to README and `00_Index.md` guide/operations lists:

```markdown
- [[70_Guides/independent-evidence-gate.zh|独立证据门禁]]
- [[50_Operations/independent-evidence-gate.json|Independent Evidence Gate]]
```

- [ ] **Step 3: Add REG search fixture**

Append to `skill-search-fixtures.json`:

```json
{
  "id": "zh-independent-evidence-gate-reg011",
  "query": "REG-011 独立输出 续写 编译 S005 不要提前打开 S006 independent evidence gate",
  "expected_paths": [
    "70_Guides/independent-evidence-gate.zh.md",
    "50_Operations/independent-evidence-gate.json"
  ],
  "top_n": 20
}
```

- [ ] **Step 4: Validate search and KB**

Run:

```bash
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
skill search fixtures ok: 16 fixtures
obsidian skill knowledge base ok: 99 files
```

- [ ] **Step 5: Commit KB wiring**

```bash
git add scripts/obsidian_skill_knowledge_base_config.py docs/obsidian-skill-knowledge-base/README.md docs/obsidian-skill-knowledge-base/00_Index.md docs/obsidian-skill-knowledge-base/50_Operations/skill-search-fixtures.json scripts/validate_obsidian_skill_search_fixtures.py
git commit -m "Wire REG evidence gate into Obsidian knowledge base"
```

## Task 4: Wire App Import, Release, Smoke, Readiness, And Goal Audits

**Files:**
- Modify: `scripts/generate_obsidian_skill_app_import_manifest.py`
- Modify: `scripts/generate_obsidian_skill_release_bundle.py`
- Modify: `scripts/generate_obsidian_skill_app_load_smoke_report.py`
- Modify: `scripts/validate_obsidian_skill_app_load_smoke_report.py`
- Modify: `scripts/generate_obsidian_skill_readiness_audit.py`
- Modify: `scripts/generate_obsidian_skill_goal_objective_audit.py`

- [ ] **Step 1: Include gate in app import**

In `scripts/generate_obsidian_skill_app_import_manifest.py`, add both new paths to the governance or preflight stage required paths:

```python
"50_Operations/independent-evidence-gate.json",
"70_Guides/independent-evidence-gate.zh.md",
```

- [ ] **Step 2: Include gate in release bundle**

In `scripts/generate_obsidian_skill_release_bundle.py`, add both new paths to the artifact list so downstream consumers receive the gate.

- [ ] **Step 3: Add smoke report counts**

In `scripts/generate_obsidian_skill_app_load_smoke_report.py`, read the gate JSON and add:

```python
checked_in_independent_gate = read_json("50_Operations/independent-evidence-gate.json")
```

Then add artifact counts:

```python
"independent_evidence_gate_required_output_count": checked_in_independent_gate.get("required_missing_output_count"),
"independent_evidence_gate_pending_output_count": checked_in_independent_gate.get("pending_required_output_count"),
"independent_evidence_gate_can_apply_now": checked_in_independent_gate.get("can_apply_installed_skill_patch_now"),
```

- [ ] **Step 4: Add readiness and goal audit evidence**

In `scripts/generate_obsidian_skill_readiness_audit.py`, add evidence path:

```python
{"path": "50_Operations/independent-evidence-gate.json", "role": "machine-readable independent evidence gate"}
```

In `scripts/generate_obsidian_skill_goal_objective_audit.py`, add the same path to `OBJ-008` evidence and keep:

```python
"completion_claim_allowed": False
```

- [ ] **Step 5: Regenerate dependent artifacts**

Run:

```bash
python3 scripts/generate_obsidian_skill_app_import_manifest.py --write
python3 scripts/generate_obsidian_skill_release_bundle.py --write
python3 scripts/generate_obsidian_skill_readiness_audit.py --write
python3 scripts/generate_obsidian_skill_goal_objective_audit.py --write
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_search_index.py --write
python3 scripts/generate_obsidian_skill_link_report.py --write
python3 scripts/generate_obsidian_skill_sync_snapshot.py --write
python3 scripts/generate_obsidian_skill_app_load_smoke_report.py --write
```

- [ ] **Step 6: Validate app/load/audits**

Run:

```bash
python3 scripts/validate_obsidian_skill_app_import_manifest.py
python3 scripts/validate_obsidian_skill_release_bundle.py
python3 scripts/validate_obsidian_skill_readiness_audit.py
python3 scripts/validate_obsidian_skill_goal_objective_audit.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
```

Expected all exit `0`.

- [ ] **Step 7: Commit app and audit integration**

```bash
git add scripts/generate_obsidian_skill_app_import_manifest.py scripts/generate_obsidian_skill_release_bundle.py scripts/generate_obsidian_skill_app_load_smoke_report.py scripts/validate_obsidian_skill_app_load_smoke_report.py scripts/generate_obsidian_skill_readiness_audit.py scripts/generate_obsidian_skill_goal_objective_audit.py docs/obsidian-skill-knowledge-base/50_Operations/skill-app-import-manifest.json docs/obsidian-skill-knowledge-base/50_Operations/skill-release-bundle.json docs/obsidian-skill-knowledge-base/70_Guides/skill-release-bundle.zh.md docs/obsidian-skill-knowledge-base/50_Operations/skill-readiness-audit.json docs/obsidian-skill-knowledge-base/50_Operations/skill-goal-objective-audit.json docs/obsidian-skill-knowledge-base/50_Operations/skill-app-load-smoke-report.json
git commit -m "Add REG evidence gate to app import and audits"
```

## Task 5: Final Regeneration And Verification

**Files:**
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-knowledge-manifest.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-search-index.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-link-report.json`
- Generated: `docs/obsidian-skill-knowledge-base/50_Operations/skill-sync-snapshot.json`

- [ ] **Step 1: Run targeted validators**

```bash
python3 scripts/generate_obsidian_independent_evidence_gate.py --check
python3 scripts/validate_obsidian_independent_evidence_gate.py
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_skill_app_import_manifest.py
python3 scripts/validate_obsidian_skill_release_bundle.py
python3 scripts/validate_obsidian_skill_readiness_audit.py
python3 scripts/validate_obsidian_skill_goal_objective_audit.py
python3 scripts/validate_obsidian_skill_app_load_smoke_report.py
python3 scripts/validate_obsidian_skill_links.py
python3 scripts/validate_obsidian_skill_sync_snapshot.py
```

- [ ] **Step 2: Run full KB validation**

```bash
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

Expected:

```text
obsidian skill knowledge base ok: 99 files
```

- [ ] **Step 3: Run no-edit checks**

```bash
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

Expected: both commands print nothing.

- [ ] **Step 4: Commit final generated artifacts**

```bash
git add docs/obsidian-skill-knowledge-base scripts/generate_obsidian_*.py scripts/validate_obsidian_*.py scripts/obsidian_skill_knowledge_base_config.py
git commit -m "Regenerate REG independent evidence gate artifacts"
```

## Final Review Checklist

- [ ] `independent-evidence-gate.json` exists and lists `REG-010`, `REG-011`, `REG-012`.
- [ ] `independent-evidence-gate.zh.md` exists and explains the operator flow in Chinese.
- [ ] Search fixture `zh-independent-evidence-gate-reg011` passes.
- [ ] App import manifest includes both new files.
- [ ] Release bundle includes both new files.
- [ ] Smoke report records required output count `3`, pending output count `3`, and can-apply-now `false`.
- [ ] Readiness and goal audits reference the independent evidence gate but still block installed skill patching.
- [ ] Full KB validation passes.
- [ ] Installed skill no-edit checks are empty.
