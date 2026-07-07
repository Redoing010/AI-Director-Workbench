# Skill Patch Queue

tags: #patch-queue #skill-upgrade #blocked

## Status

status: blocked_waiting_for_project_gate
created_on: 2026-07-05

This queue records future skill changes. It does not authorize file edits.

Machine-readable mirror: [[50_Operations/skill-optimization-registry.json|Skill Optimization Registry]].

## Current Blockers

| blocker | source |
| --- | --- |
| `skill_patch_allowed = False` | `docs/director-goal-skill-upgrade-unlock-gate.current.md` |
| missing independent outputs | `REG-010`, `REG-011`, `REG-012` |
| pending human decisions | `REG-001`, `REG-009` |
| patch scope not approved | `DGSUG-GATE-005` |

## Queue

### PQ-001: cinematic-director performance microbeat gate

- target: `cinematic-director`
- source: [[20_Source_Registry/performance-acting-core|Performance Acting Core]]
- change: add compact objective/obstacle/playable-action/body-channel rule.
- risk: low if added as one paragraph.
- blocked_by: human decision + minimal patch scope.

### PQ-002: yu-seedance-director model-vs-surface caveat

- target: `yu-seedance-director`
- source: [[20_Source_Registry/seedance-2.0-import|Seedance 2.0 Import]]
- change: state that platform facts are surface-specific and must be source-gated before production.
- risk: low.
- blocked_by: `REG-011`, minimal patch scope.

### PQ-003: yu-seedance-director Motion Previs Gate input

- target: `yu-seedance-director`
- source: [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]]
- change: accept Blender blockout/reference video as camera/timing/blocking evidence only.
- risk: medium because reference roles can leak identity/style.
- blocked_by: `REG-011`, minimal patch scope.

### PQ-004: cinematic-deoil retake verdict delta

- target: `cinematic-deoil`
- source: [[20_Source_Registry/film-studies-core|Film Studies Core]]
- change: add a compact `retake_verdict_delta` for `light` and `skin_texture`.
- risk: low-medium.
- blocked_by: `REG-012`.

### PQ-005: dc-master OS compatibility note

- target: `dc-master`
- source: [[10_Skills/dc-master|dc-master]]
- change: clarify that `dc-master` is a methodology/workshop layer and should hand off OS work to `cinematic-director`.
- risk: low, but only if user wants `dc-master` changed.
- blocked_by: explicit scope approval.

## Not In Queue

- full rewrite of all skills;
- installed skill sync;
- direct Seedance API execution;
- copying external repo skill files into local skills;
- changing project canon or observed end state.
