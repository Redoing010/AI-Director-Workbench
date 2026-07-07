# REG Independent Evidence Gate Design

created_on: 2026-07-06
status: design_for_review

## Goal

Add an Obsidian-visible evidence gate for the still-missing independent outputs that block installed-skill optimization:

- `REG-010`: `shengtu-director` reference-role separation for S005.
- `REG-011`: `yu-seedance-director` S005 continuation compile.
- `REG-012`: `cinematic-deoil` light-boundary QC.

This is an incremental layer on top of `docs/superpowers/specs/2026-07-05-skill-knowledge-base-design.md`. It makes the remaining gate inspectable, searchable, and app-readable without pretending the outputs exist.

## Constraints

The gate stays closed:

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- installed skill patching is not authorized
- `REG-001` and `REG-009` still require human director decisions
- `REG-010`, `REG-011`, and `REG-012` require real independent outputs

This design does not edit `/Users/yu/.codex/skills/*/SKILL.md`, does not edit `skill-upgrades/*/SKILL.md`, does not write `regression/independent-results/*` by hand, and does not treat sample fixtures as live independent output.

## Architecture

Add one operations registry and one Chinese operator guide to the Obsidian knowledge base:

```text
docs/obsidian-skill-knowledge-base/
  50_Operations/
    independent-evidence-gate.json
  70_Guides/
    independent-evidence-gate.zh.md
```

The registry is generated from existing authoritative project artifacts:

- `regression/independent-runs/IFTHEN-S005-live-run-manifest.json`
- `app-interface/exports/independent-operator-console.current.json`
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-readiness-audit.json`
- `docs/obsidian-skill-knowledge-base/50_Operations/skill-goal-objective-audit.json`

The Obsidian layer should mirror the current state. It must not become a second source of truth for dispatch prompts, captures, or output files.

## Components

### Independent Evidence Gate Registry

`independent-evidence-gate.json` records:

- run id, project id, project name, and status;
- global write policy and forbidden shortcuts;
- gate state copied from the readiness audit;
- per-regression task cards for `REG-010`, `REG-011`, and `REG-012`;
- dispatch packet path and capture-first status;
- target capture path and target output path;
- expected focus and owning skill;
- current operator stage and validation status from the console;
- required validation commands;
- required downstream proof before installed-skill patches may be reconsidered.

The registry explicitly excludes `REG-009` from the missing-output list when it is already imported, but still records that `REG-009` needs human director decision before the skill patch gate can open.

### Chinese Operator Guide

`independent-evidence-gate.zh.md` explains the workflow for the operator:

1. Open the dispatch for `REG-010`, `REG-011`, or `REG-012`.
2. Send only the dispatch text to the tested independent agent.
3. Paste the tested agent final answer into the capture path or app capture form.
4. Import through `scripts/import_independent_capture_outputs.py`.
5. Run the independent-result validators.
6. Keep `skill_patch_allowed = False` until all required outputs and human decisions are recorded.

The guide must name the forbidden shortcuts: no hidden rubrics, no golden outputs, no direct writes into `independent-results`, no sample-fixture promotion, and no runtime router enablement.

### Validation

Add a validator for the new registry and guide. It should prove:

- all three missing output IDs are present: `REG-010`, `REG-011`, `REG-012`;
- each task has dispatch, capture, output, expected focus, owning skill, and validation status;
- each dispatch is capture-first and hidden-material-free;
- each output path differs from its capture path;
- write policy names `scripts/import_independent_capture_outputs.py`;
- guide text includes the Chinese workflow markers and the blocked gate markers;
- the gate remains closed with `skill_patch_allowed = False` and `runtime_router_enabled = false`;
- the full Obsidian KB validator requires the new files.

### App And Search Integration

The new registry should be included in:

- the required-file config;
- the Obsidian manifest;
- the search index;
- the app import manifest;
- the release bundle;
- the sync snapshot;
- the app load smoke report;
- the readiness and goal objective audits.

Search fixtures should include at least one Chinese query that retrieves the evidence gate, for example:

```text
REG-011 独立输出 续写 编译 S005 不要提前打开 S006
```

The expected result should include both the registry and the Chinese guide.

## Data Flow

```text
independent-run manifest
+ independent operator console
+ readiness audit
+ goal objective audit
-> generated Obsidian evidence-gate registry
-> Chinese operator guide
-> app import manifest / release bundle / search index / sync snapshot
-> full KB validator
```

Live independent output still flows through the existing runtime path:

```text
dispatch text
-> tested independent agent
-> capture file or capture form
-> import_independent_capture_outputs.py
-> independent-results
-> independent-result validators
-> human director review
-> future skill patch gate reconsideration
```

## Error Handling

The generator should fail if:

- the manifest and operator console disagree on task IDs;
- a required task is missing;
- a dispatch leaks forbidden evaluator material;
- capture and output paths collide;
- `REG-010`, `REG-011`, or `REG-012` is marked imported without a corresponding output status;
- the readiness audit no longer lists the missing outputs while the independent output files are absent;
- any new registry claims `can_apply_now: true`.

The validator should report exact file paths and regression IDs so the operator can fix stale generated artifacts without guessing.

## Testing

Implementation should use the same TDD pattern as the existing Obsidian KB layers:

1. Add a failing validator requiring the evidence gate registry and guide.
2. Confirm the full KB validator fails before generation.
3. Add the generator.
4. Generate the registry and guide.
5. Wire the new files into config, manifest, search, app import, release, smoke, sync, readiness, and goal audit.
6. Run targeted validators.
7. Run the full KB validator.
8. Run installed-skill no-edit checks.

Expected final proof should include:

```text
python3 scripts/validate_obsidian_independent_evidence_gate.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
find /Users/yu/.codex/skills -maxdepth 2 -name SKILL.md -mtime -1 -print
find skill-upgrades -path '*/SKILL.md' -mtime -1 -print
```

The two `find` commands must print nothing before claiming no installed-skill edits occurred.

## Out Of Scope

- generating independent agent answers;
- writing `regression/independent-results/REG-010-output.md`, `REG-011-output.md`, or `REG-012-output.md` directly;
- judging REG outputs as human director decisions;
- changing `skill_patch_allowed`;
- enabling `runtime_router_enabled`;
- applying patch preview blocks to installed skills;
- changing Seedance execution behavior.
