# cinematic-deoil

tags: #skill #qc #lighting #skin-texture #photographic-realism

## Source

- installed skill: `/Users/yu/.codex/skills/cinematic-deoil/SKILL.md`
- workspace upgrade copy: `skill-upgrades/cinematic-deoil/SKILL.md`
- main reference: `/Users/yu/.codex/skills/cinematic-deoil/references/film-deoil-framework.md`

## Current Role

`cinematic-deoil` is the photographic realism QC layer. It diagnoses light source logic, skin finish, specular highlights, waxy AI skin, floating glow, unmotivated rim light, and one-variable retake repairs.

## Strong Capabilities

- `lighting_source_map`.
- Skin finish classification: natural dimension, motivated wetness, makeup gloss, oily reflection, plastic/wax skin, floating glow.
- One-variable repair for `key_source`, `skin_finish`, `forbidden_light`, or `material_finish`.
- Clear boundary between real light/skin failure and story/UI/reference pollution.

## Current Gaps

- Needs independent evidence that it routes non-light failures away instead of over-repairing with negative prompts.
- Needs stronger bridge into `retake-verdict` so generated-take review can preserve canon safety.
- Needs source-registry support for cinematography and skin/specular logic.

## Optimization Direction

Use as:

```text
generated take / prompt / storyboard light note
-> lighting_source_map
-> highlight classification
-> photographic_realism_qc
-> one_variable_repair
-> retake-verdict fields
```

Do not use it to fix:

- future beat leaks,
- fake UI text,
- action overload,
- unclear director intent,
- missing assets.

## Patch Queue

Blocked by gate. Proposed minimal patch only:

1. Add source links to film-lighting and photographic logic in [[20_Source_Registry/film-studies-core|Film Studies Core]].
2. Strengthen `light_boundary_gate`: if exact text/UI appears too early, route to `yu-seedance-director` or asset isolation.
3. Add a compact `retake_verdict_delta` output for `light` and `skin_texture` failures.

## Validation Need

- `REG-012`: independent evidence for If Then S005 light-boundary case.
- Verify that rain, puddle reflection, screen fill, and wet paper are preserved when motivated.
