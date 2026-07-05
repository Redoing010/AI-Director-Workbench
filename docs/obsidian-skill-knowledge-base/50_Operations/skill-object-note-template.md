# Skill Object Note Template

tags: #skill-object #app-sync #template

status: template_v1

## Purpose

Copy this note shape when turning an Obsidian entry into an app-readable `skill_object_v1`.

The frontmatter is machine-readable. The Markdown body is human-editable evidence, rationale, examples, and review context.

## Skill Object Extension

```yaml
---
id: "stable-skill-id"
name: "Human Skill Name"
title: "Human Skill Name"
type: "skill_object_v1"
version: "v1"
status: "draft | active | blocked | deprecated"
tags:
  - ai-director-os
  - skill-object
owner_skill:
  - "cinematic-director"
source_status: "local_project | mixed"
source_checked: "2026-07-06"
app_sync:
  parse: true
  expose_to_search: true
  expose_to_skill_router: false
  requires_gate: true
applicable_input:
  - screenplay_fragment
  - storyboard
  - generated_take_notes
priority: 50
applicable_scenarios:
  - "Describe the exact user/task signal that should route here."
input_requirements:
  required:
    - project_context
    - current_scene_or_shot
  optional:
    - reference_assets
    - prior_clip_state
analysis_method:
  - "Name the first diagnostic step."
  - "Name the second diagnostic step."
output_format:
  primary: markdown
  sections:
    - diagnosis
    - contract
    - handoff
prompt_template: "60_Examples/skill-template-library#TPL-CIN-SHOT-CONTRACT"
quality_criteria:
  - "Criterion that can be verified in output."
  - "Criterion that prevents a common failure."
good_examples:
  - "60_Examples/skill-example-library#EXAMPLE-ID"
bad_examples:
  - "60_Examples/skill-example-library#EXAMPLE-BAD-ID"
related_notes:
  - "50_Operations/obsidian-frontmatter-schema"
---
```

## Skill Markdown Body Template

```markdown
# Skill Name

## Purpose

One paragraph describing what the skill does and what it must not do.

## When To Use

- Concrete user/task signal.
- Concrete input state.
- Concrete blocker it resolves.

## Inputs

| input | required | notes |
| --- | --- | --- |
| project_context | yes | project, scene, or shot state |
| current_scene_or_shot | yes | source material to analyze |
| reference_assets | no | role-labeled assets only |

## Method

1. Diagnose the task state.
2. Apply the relevant production framework.
3. Emit the agreed output contract.

## Output Contract

```json
{
  "diagnosis": "",
  "contract": {},
  "handoff": "",
  "do_not_change": []
}
```

## Quality Criteria

- Output names the visible change or decision point.
- Output uses source-gated facts when platform/runtime details matter.
- Output separates identity, motion, style, sound, and endpoint references.

## Good Examples

- Link to reviewed good output in [[60_Examples/skill-example-library|Skill Example Library]].

## Bad Examples

- Link to rejected or anti-pattern output in [[60_Examples/skill-example-library|Skill Example Library]].

## Source Notes

- Link to source registry and framework notes.

## App Sync Notes

- Router exposure state.
- Gate requirements.
- Last validation command.
```

## Template Rules

- Keep `app_sync.expose_to_skill_router: false` until the current project gate approves routing or installed skill changes.
- Keep `requires_gate: true` for any note that could affect runtime behavior.
- Keep `prompt_template` pointing to a reviewed output template in `60_Examples/skill-template-library`.
- Keep `good_examples` and `bad_examples` pointing to reviewed entries in `60_Examples/skill-example-library`.
- Do not use this template to bypass `skill_patch_allowed = False`.
