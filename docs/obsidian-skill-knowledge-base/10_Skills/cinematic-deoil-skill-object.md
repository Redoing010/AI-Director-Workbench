---
id: "cinematic-deoil-skill-object"
name: "cinematic-deoil"
title: "cinematic-deoil Skill Object"
type: "skill_object_v1"
version: "v1"
status: "blocked"
tags:
  - ai-director-os
  - lighting
  - qc
  - skin-texture
owner_skill:
  - "cinematic-deoil"
source_status: "local_project"
source_checked: "2026-07-06"
app_sync:
  parse: true
  expose_to_search: true
  expose_to_skill_router: false
  requires_gate: true
applicable_input:
  - generated_take_notes
  - image_prompt
  - storyboard_lighting_note
priority: 60
applicable_scenarios:
  - "Use when the blocker is unmotivated gloss, floating light, oily skin, wax skin, or light-source mismatch."
input_requirements:
  required:
    - current_visual_description
    - expected_light_sources
  optional:
    - generated_take_notes
    - reference_assets
analysis_method:
  - "Map motivated light sources."
  - "Classify highlight and skin finish."
  - "Choose one-variable retake repair or route away if the failure is not lighting/skin."
output_format:
  primary: markdown
  sections:
    - lighting_source_map
    - photographic_realism_qc
    - retake_verdict_delta
prompt_template: "60_Examples/skill-template-library#TPL-DEOIL-RETAKE-QC"
quality_criteria:
  - "Gloss is allowed only when physically motivated."
  - "Rain, sweat, tears, makeup, and screen fill are preserved when justified."
  - "Non-light failures route to the correct owner instead of negative-prompt masking."
good_examples:
  - "60_Examples/skill-example-library#EX-DEOIL-001"
bad_examples:
  - "60_Examples/skill-example-library#EX-DEOIL-BAD-001"
related_notes:
  - "10_Skills/cinematic-deoil"
  - "30_Production_Frameworks/film-craft-qc-checklist"
---

# cinematic-deoil Skill Object

## Purpose

Represent `cinematic-deoil` as the app-readable photographic realism QC object for light, gloss, and skin texture issues.

This note does not patch `/Users/yu/.codex/skills/cinematic-deoil/SKILL.md`.

## When To Use

- Generated take or prompt output has oily shine, waxy AI skin, floating glow, fake rim light, or unexplained gloss.
- A shot needs physically motivated light-source diagnosis.
- A retake should modify one visual variable without disturbing canon.

## Inputs

| input | required | notes |
| --- | --- | --- |
| current_visual_description | yes | prompt, take note, or storyboard light note |
| expected_light_sources | yes | practicals, daylight, screen fill, rain/wetness context |
| generated_take_notes | no | observed failure evidence |
| reference_assets | no | role-labeled references only |

## Method

1. Build `lighting_source_map`.
2. Classify skin and material highlights.
3. Decide whether the failure is light/skin or belongs to story, UI, asset, or execution.
4. Emit a one-variable repair or retake verdict delta.

## Output Contract

Template: [[60_Examples/skill-template-library#TPL-DEOIL-RETAKE-QC|TPL-DEOIL-RETAKE-QC]]

```json
{
  "lighting_source_map": {},
  "photographic_realism_qc": "",
  "retake_verdict_delta": {},
  "route_away_if_not_light": "",
  "do_not_change": ["skill_patch_allowed = False"]
}
```

## Quality Criteria

- `quality_criteria`: source-motivated wetness and highlights are preserved.
- Floating light and unexplained gloss are removed or rerouted.
- Retake recommendation changes one variable.
- It keeps `skill_patch_allowed = False` until the project gate changes.

## Good Examples

- EX-DEOIL-001 in [[60_Examples/skill-example-library#EX-DEOIL-001|Skill Example Library]]
- [[30_Production_Frameworks/retake-qc-taxonomy|Retake QC Taxonomy]]

## Bad Examples

- EX-DEOIL-BAD-001 in [[60_Examples/skill-example-library#EX-DEOIL-BAD-001|Skill Example Library]]
- Negative-prompt masking for future-beat leakage, or removing rain or screen-light shine that is physically motivated.

## Source Notes

- [[20_Source_Registry/cinematography-core|Cinematography Core]]
- [[30_Production_Frameworks/film-craft-qc-checklist|Film Craft QC Checklist]]

## App Sync Notes

- `app_sync.expose_to_skill_router: false`
- `app_sync.requires_gate: true`
- Candidate QC route after independent light-boundary evidence and gate unlock.
