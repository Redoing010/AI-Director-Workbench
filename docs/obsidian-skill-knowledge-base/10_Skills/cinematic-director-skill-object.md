---
id: "cinematic-director-skill-object"
name: "cinematic-director"
title: "cinematic-director Skill Object"
type: "skill_object_v1"
version: "v1"
status: "blocked"
tags:
  - ai-director-os
  - shot-contract
  - film-language
owner_skill:
  - "cinematic-director"
source_status: "local_project"
source_checked: "2026-07-06"
app_sync:
  parse: true
  expose_to_search: true
  expose_to_skill_router: false
  requires_gate: true
applicable_input:
  - raw_scene_idea
  - screenplay_fragment
  - storyboard
  - generated_take_notes
  - acting_performance_microbeat
priority: 80
applicable_scenarios:
  - "Use when the blocker is project type, visible change, shot existence, continuation split, film language, or next handoff."
  - "Use when acting performance must become objective, obstacle, playable action, body channel, and visible endpoint before prompt writing."
input_requirements:
  required:
    - project_context
    - current_scene_or_shot
  optional:
    - accepted_observed_end_state
    - reference_assets
analysis_method:
  - "Create a Project Diagnosis Card."
  - "Run shot existence and visible-change tests."
  - "Translate performance microbeats into objective, obstacle, playable action, body channel, and visible endpoint."
  - "Route to asset, execution, QC, or runtime skill by blocker layer."
output_format:
  primary: markdown
  sections:
    - project_diagnosis_card
    - shot_contract
    - handoff
prompt_template: "60_Examples/skill-template-library#TPL-CIN-SHOT-CONTRACT"
quality_criteria:
  - "Every shot or clip has one visible change or decision point."
  - "Acting direction stays playable and visible instead of private or abstract psychology."
  - "Future beats are quarantined from current clip prompts."
  - "The next skill handoff is explicit."
good_examples:
  - "60_Examples/skill-example-library#EX-CIN-001"
bad_examples:
  - "60_Examples/skill-example-library#EX-CIN-BAD-001"
related_notes:
  - "10_Skills/cinematic-director"
  - "30_Production_Frameworks/skill-routing-playbook"
---

# cinematic-director Skill Object

## Purpose

Represent `cinematic-director` as the app-readable upstream AI Director OS router, while keeping runtime routing disabled until gate approval.

This note does not patch `/Users/yu/.codex/skills/cinematic-director/SKILL.md`.

## When To Use

- The user provides a raw idea, script fragment, storyboard, or generated-take note.
- The work needs diagnosis before prompt writing.
- The next step might be asset design, Seedance compilation, QC, or runtime/provider checking.

## Inputs

| input | required | notes |
| --- | --- | --- |
| project_context | yes | project type, intended output, current gate |
| current_scene_or_shot | yes | material to diagnose |
| accepted_observed_end_state | no | authoritative only after accepted generation |
| reference_assets | no | must have role labels |

## Method

1. Build `Project Diagnosis Card`.
2. Identify blocker layer and visible change.
3. Create or refine shot-contract fields.
4. Route via [[30_Production_Frameworks/skill-routing-playbook|Skill Routing Playbook]].

## Output Contract

Template: [[60_Examples/skill-template-library#TPL-CIN-SHOT-CONTRACT|TPL-CIN-SHOT-CONTRACT]]

```json
{
  "project_diagnosis_card": {},
  "shot_contract": {},
  "handoff_to": "",
  "do_not_change": ["skill_patch_allowed = False"]
}
```

## Quality Criteria

- `quality_criteria`: diagnostic gates happen before prompt writing.
- The handoff does not duplicate `yu-seedance-director`, `cinematic-deoil`, or runtime operators.
- Accepted observed state overrides planned endings.
- It keeps `skill_patch_allowed = False` until the project gate changes.

## Good Examples

- EX-CIN-001 in [[60_Examples/skill-example-library#EX-CIN-001|Skill Example Library]]
- [[30_Production_Frameworks/ai-video-os-protocol-map|AI Video OS Protocol Map]]

## Bad Examples

- EX-CIN-BAD-001 in [[60_Examples/skill-example-library#EX-CIN-BAD-001|Skill Example Library]]
- Writing a Seedance prompt before the shot-contract exists, or allowing future UI or story events into the current clip.

## Source Notes

- [[10_Skills/cinematic-director|cinematic-director]]
- [[30_Production_Frameworks/acting-performance-to-prompt-map|Acting Performance To Prompt Map]]
- [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]]

## App Sync Notes

- `app_sync.expose_to_skill_router: false`
- `app_sync.requires_gate: true`
- Candidate router after independent evidence and gate unlock.
