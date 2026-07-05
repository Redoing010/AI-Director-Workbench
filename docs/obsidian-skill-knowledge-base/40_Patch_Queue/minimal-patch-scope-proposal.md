# Minimal Patch Scope Proposal

tags: #patch-scope #proposal #not-authorized

## Purpose

Define the smallest future skill patch surface after evidence gates pass.

Machine-readable mirror: [[50_Operations/skill-optimization-registry.json|Skill Optimization Registry]].

## Proposed Scope

### cinematic-director

Add only:

```text
Performance microbeat gate:
Do not name emotion only. Convert it into given circumstances, objective, obstacle, playable action, body channel, and visible endpoint.
```

Add optional handoff:

```text
If camera path, blocking, or spatial choreography is too fragile for prompt-only execution, open Motion Previs Gate before Seedance compilation.
```

### yu-seedance-director

Add only:

```text
Model-vs-surface source gate:
Treat Seedance model capability, provider API schema, model ID, upload count, pricing, region, face policy, and output resolution as surface-specific. Recheck before production.
```

Add reference role:

```text
Blender/viewport/clay-pass reference controls camera_path, timing, blocking, and spatial_layout only; it must not control identity, final_style, final_light, story_outcome, or canon_state.
```

### cinematic-deoil

Add only:

```text
retake_verdict_delta for light/skin_texture failures:
failed_layer, preserve_items, one_variable_repair, prompt_delta, canon_unchanged.
```

### dc-master

Add only if explicitly approved:

```text
In AI Director OS workspaces, use dc-master as a deep director-workshop layer and route shot-contract/runtime work to cinematic-director.
```

## Explicitly Out Of Scope

- Replace skill architecture with Emily2040/seedance-2.0.
- Add live API dispatch to `yu-seedance-director`.
- Copy community prompt examples into local skills.
- Quote prices/model IDs without a current primary source.
- Patch `/Users/yu/.codex/skills/*` before installed skill sync authorization.

## Required Evidence Before Applying

- `REG-010` accepted.
- `REG-011` accepted.
- `REG-012` accepted.
- human decisions recorded for `REG-001` and `REG-009`.
- patch scope ledger says `skill_patch_allowed = True`.
