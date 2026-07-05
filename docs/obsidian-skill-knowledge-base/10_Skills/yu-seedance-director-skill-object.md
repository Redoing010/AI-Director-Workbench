---
id: "yu-seedance-director-skill-object"
name: "yu-seedance-director"
title: "yu-seedance-director Skill Object"
type: "skill_object_v1"
version: "v1"
status: "blocked"
tags:
  - ai-director-os
  - seedance
  - clip-state
  - retake
owner_skill:
  - "yu-seedance-director"
source_status: "mixed"
source_checked: "2026-07-06"
app_sync:
  parse: true
  expose_to_search: true
  expose_to_skill_router: false
  requires_gate: true
applicable_input:
  - shot_contract
  - reference_role_map
  - generated_take_notes
  - continuation_request
priority: 70
applicable_scenarios:
  - "Use when an upstream shot contract must become a current unresolved Seedance clip package, continuation, or retake."
input_requirements:
  required:
    - shot_contract
    - current_clip_state
  optional:
    - reference_assets
    - observed_end_state
    - source_refresh_log
analysis_method:
  - "Confirm current clip scope and accepted state."
  - "Separate reference roles and transfer exclusions."
  - "Compile current prompt, continuation, or one-variable retake without provider/API guessing."
output_format:
  primary: markdown
  sections:
    - current_clip_contract
    - reference_role_map
    - seedance_prompt_or_retake
    - state_update_notes
prompt_template: "60_Examples/skill-template-library#TPL-SEE-CURRENT-CLIP"
quality_criteria:
  - "Only the current clip is compiled."
  - "Accepted observed end state controls continuation."
  - "Provider/runtime facts remain source-gated."
good_examples:
  - "60_Examples/skill-example-library#EX-SEE-001"
bad_examples:
  - "60_Examples/skill-example-library#EX-SEE-BAD-001"
related_notes:
  - "10_Skills/yu-seedance-director"
  - "20_Source_Registry/seedance-reference-index"
---

# yu-seedance-director Skill Object

## Purpose

Represent `yu-seedance-director` as the app-readable Seedance execution-planning object for current clip compilation, reference-role maps, continuation, generated-take review, and one-variable retakes.

This note does not patch `/Users/yu/.codex/skills/yu-seedance-director/SKILL.md`.

## When To Use

- An upstream `shot_contract` is stable and needs Seedance-ready current clip packaging.
- A generated take needs retake diagnosis.
- A continuation must start from accepted `observed_end_state`.
- Blender previs controls camera path, timing, blocking, or spatial layout only.

## Inputs

| input | required | notes |
| --- | --- | --- |
| shot_contract | yes | stable upstream director contract |
| current_clip_state | yes | current unresolved clip only |
| reference_assets | no | role-separated assets |
| observed_end_state | no | accepted generated state only |
| source_refresh_log | no | volatile provider facts must be current |

## Method

1. Confirm the current clip boundary.
2. Apply [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]].
3. Compile prompt, continuation, or retake package.
4. Route provider/API facts through source-gated operator checks.

## Output Contract

Template: [[60_Examples/skill-template-library#TPL-SEE-CURRENT-CLIP|TPL-SEE-CURRENT-CLIP]]

```json
{
  "current_clip_contract": {},
  "reference_role_map": [],
  "seedance_prompt_or_retake": "",
  "state_update_notes": {},
  "do_not_change": ["skill_patch_allowed = False"]
}
```

## Quality Criteria

- `quality_criteria`: one main action and one primary camera movement stay dominant.
- Reference assets never control identity, style, or state outside their assigned role.
- Model IDs, prices, upload limits, policies, and regions are not guessed.
- It keeps `skill_patch_allowed = False` until the project gate changes.

## Good Examples

- EX-SEE-001 in [[60_Examples/skill-example-library#EX-SEE-001|Skill Example Library]]
- [[20_Source_Registry/seedance-reference-index|Seedance Reference Index]]

## Bad Examples

- EX-SEE-BAD-001 in [[60_Examples/skill-example-library#EX-SEE-BAD-001|Skill Example Library]]
- Compiling future beats into the current clip, treating GitHub examples as official provider API truth, or letting Blender blockout control identity or final style.

## Source Notes

- [[20_Source_Registry/seedance-2.0-import|Seedance 2.0 Import]]
- [[20_Source_Registry/blender-case-index|Blender Case Index]]
- [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]]

## App Sync Notes

- `app_sync.expose_to_skill_router: false`
- `app_sync.requires_gate: true`
- Candidate execution-planning route after `REG-011` and gate unlock.
