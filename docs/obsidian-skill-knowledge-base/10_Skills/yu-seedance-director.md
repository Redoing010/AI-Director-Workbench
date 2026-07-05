# yu-seedance-director

tags: #skill #seedance #execution #clip-state #retake

## Source

- installed skill: `/Users/yu/.codex/skills/yu-seedance-director/SKILL.md`
- workspace upgrade copy: `skill-upgrades/yu-seedance-director/SKILL.md`
- imported external reference: `external-sources/seedance-2.0`

## Current Role

`yu-seedance-director` compiles a stable upstream shot contract into the current unresolved Seedance clip. It owns mode selection, reference role maps, prompt packages, clip-state updates, generation review, retake verdicts, and continuation from accepted `observed_end_state`.

## Strong Capabilities

- Current clip only.
- One main action and one primary camera movement.
- Reference transfer exclusion.
- Accepted continuation compiler.
- `clip-state` and generated-take review boundaries.
- One-variable retake gate.

## Current Gaps

- Needs independent evidence for `REG-011` If Then S005 continuation.
- Needs a fuller source-gated map for Seedance 2.0 surfaces, model IDs, reference counts, and platform volatility.
- Needs to absorb useful pieces of `Emily2040/seedance-2.0` without replacing its local OS role.

## External Import Signals

From `external-sources/seedance-2.0`:

- Treat Seedance work as a directed scene, not a decorated prompt.
- Keep source-dated platform claims.
- Separate reference assets by role.
- For long stories, generate clip 01, observe actual ending, then write clip 02 from the real ending.
- Use professional film workflow objects before prompt batches.

## Recommended Boundary

`yu-seedance-director` should import:

- sequence/project-state thinking,
- retake protocol vocabulary,
- reference workflow checks,
- model/surface claim boundary,
- prompt compression and anti-slop vocabulary.

It should not import:

- a second broad upstream director role that duplicates `cinematic-director`,
- live API dispatch,
- copyrighted-character examples,
- provider-specific IDs as universal defaults.

## Patch Queue

Blocked by gate. Proposed minimal patch only:

1. Add a dated `Seedance source-gate` section referencing [[20_Source_Registry/seedance-2.0-import|Seedance 2.0 Import]].
2. Add `Motion Previs Gate` input type: Blender blockout controls camera/timing/blocking only.
3. Add explicit `model_vs_surface` caveat before quoting any model ID, price, region, reference limit, face policy, or output resolution.

## Validation Need

- `REG-011`: independent continuation compile.
- Runtime/API details must be handled by `seedance-2-operator` or a future provider adapter, not by this skill alone.
