---
id: "dc-master-skill-object"
name: "dc-master"
title: "dc-master Skill Object"
type: "skill_object_v1"
version: "v1"
status: "blocked"
tags:
  - ai-director-os
  - director-workshop
  - storyboard
owner_skill:
  - "dc-master"
source_status: "local_project"
source_checked: "2026-07-06"
app_sync:
  parse: true
  expose_to_search: true
  expose_to_skill_router: false
  requires_gate: true
applicable_input:
  - screenplay_fragment
  - story_outline
  - storyboard_revision
priority: 30
applicable_scenarios:
  - "Use for deep director workshop, scene rhythm, storyboard tables, and long-form shot-design reasoning."
input_requirements:
  required:
    - project_context
    - source_script_or_story
  optional:
    - visual_reference_notes
    - continuity_constraints
analysis_method:
  - "Diagnose dramatic purpose and scene rhythm."
  - "Translate story beats into storyboard and shot-design decisions."
  - "Hand off machine-readable production structure to cinematic-director when OS routing is required."
output_format:
  primary: markdown
  sections:
    - director_treatment
    - storyboard_table
    - continuity_notes
    - handoff
prompt_template: "60_Examples/skill-template-library#TPL-DC-STORYBOARD-WORKSHOP"
quality_criteria:
  - "Visible action is shootable, not abstract psychology."
  - "Long-form rhythm and continuity are explicit."
  - "AI Director OS work routes structured handoff to cinematic-director."
good_examples:
  - "60_Examples/skill-example-library#EX-DC-001"
bad_examples:
  - "60_Examples/skill-example-library#EX-DC-BAD-001"
related_notes:
  - "10_Skills/dc-master"
  - "30_Production_Frameworks/ai-video-os-protocol-map"
---

# dc-master Skill Object

## Purpose

Represent `dc-master` as an app-readable, gated Obsidian Skill object while preserving its role as a director-workshop and storyboard methodology layer.

This note does not patch `/Users/yu/.codex/skills/dc-master/SKILL.md`.

## When To Use

- The user asks for deep director analysis, story rhythm, storyboard design, or long-form shot planning.
- The source material is still upstream of a strict shot-contract package.
- The task benefits from broad director methodology before OS routing.

## Inputs

| input | required | notes |
| --- | --- | --- |
| project_context | yes | project goal, scene, tone, constraints |
| source_script_or_story | yes | screenplay fragment, story outline, or revision request |
| visual_reference_notes | no | only if source-labeled |
| continuity_constraints | no | geography, page order, prior state, timing |

## Method

1. Identify the dramatic purpose and visible scene change.
2. Build rhythm and storyboard logic.
3. Preserve continuity anchors.
4. Hand off structured production work to [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]] when the AI Director OS needs `Project Diagnosis Card` or shot-contract output.

## Output Contract

Template: [[60_Examples/skill-template-library#TPL-DC-STORYBOARD-WORKSHOP|TPL-DC-STORYBOARD-WORKSHOP]]

```json
{
  "director_treatment": "",
  "storyboard_table": [],
  "continuity_notes": [],
  "handoff": "cinematic-director when machine-readable OS routing is required",
  "do_not_change": ["skill_patch_allowed = False"]
}
```

## Quality Criteria

- `quality_criteria`: visible, shootable action replaces abstract emotional prose.
- Long-form rhythm and shot ordering are explicit.
- The output does not duplicate `cinematic-director` as the OS router.
- It keeps `skill_patch_allowed = False` until the project gate changes.

## Good Examples

- EX-DC-001 in [[60_Examples/skill-example-library#EX-DC-001|Skill Example Library]]

## Bad Examples

- EX-DC-BAD-001 in [[60_Examples/skill-example-library#EX-DC-BAD-001|Skill Example Library]]
- Prompt-only output with no scene rhythm, storyboard tables that ignore continuity locks, or treating this note as installed-skill behavior.

## Source Notes

- [[10_Skills/dc-master|dc-master]]
- [[30_Production_Frameworks/ai-video-os-protocol-map|AI Video OS Protocol Map]]
- [[40_Patch_Queue/skill-patch-queue|Skill Patch Queue]]

## App Sync Notes

- `app_sync.expose_to_skill_router: false`
- `app_sync.requires_gate: true`
- Enable routing only after the installed skill patch gate is explicitly unlocked.
