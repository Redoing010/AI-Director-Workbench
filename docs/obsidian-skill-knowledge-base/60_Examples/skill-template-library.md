# Skill Template Library

tags: #templates #output-contracts #app-sync #skills

status: template_library_v1

## Purpose

This note stores reviewed output templates for the four target Skill objects. It is the human-readable companion to [[50_Operations/skill-template-registry.json|Skill Template Registry]].

These templates are retrieval and formatting evidence only. They do not patch installed skills, do not enable runtime routing, and do not override the project gate:

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`

## Template Index

| id | owner skill | purpose |
| --- | --- | --- |
| TPL-CIN-SHOT-CONTRACT | cinematic-director | Project Diagnosis Card and shot-contract output |
| TPL-SEE-CURRENT-CLIP | yu-seedance-director | Seedance current clip and reference-role package |
| TPL-DEOIL-RETAKE-QC | cinematic-deoil | photographic realism QC and one-variable retake |
| TPL-DC-STORYBOARD-WORKSHOP | dc-master | director workshop and storyboard handoff |

## TPL-CIN-SHOT-CONTRACT

owner_skill: `cinematic-director`

Use when the task needs diagnosis before prompt writing, shot continuation, or downstream handoff.

```markdown
## Project Diagnosis Card

- project_type:
- current_material:
- blocker_layer:
- visible_change:
- dramatic_purpose:
- current_vs_future_boundary:

## Shot Existence Test

- why_this_shot_exists:
- what_the_audience_must_notice_change:
- if_missing_then:

## Shot Contract

- shot_id:
- duration:
- camera_contract:
- blocking_contract:
- performance_contract:
- light_contract:
- sound_policy:
- continuity_locks:
- reference_role_boundary:
- rights_clearance_boundary:

## Handoff

- handoff_to:
- required_inputs_for_next_skill:
- do_not_change:
  - skill_patch_allowed = False
  - runtime_router_enabled = false
```

## TPL-SEE-CURRENT-CLIP

owner_skill: `yu-seedance-director`

Use after an upstream shot contract is stable and the current unresolved Seedance clip needs prompt packaging, continuation, or retake preparation.

machine_field_anchor: `current_clip_contract`

```markdown
## Current Clip Contract

- clip_id:
- current_clip_scope:
- accepted_observed_end_state:
- one_main_action:
- primary_camera_movement:
- excluded_future_beats:

## Reference Role Map

| reference | controls | must_not_control |
| --- | --- | --- |
|  |  |  |

## Seedance Prompt Or Retake

- prompt_scope:
- prompt_body:
- negative_or_exclusion_rules:
- provider_fact_boundary:

## State Update Notes

- observed_end_state_to_record:
- canon_unchanged:
- continuation_start_state:
- do_not_change:
  - skill_patch_allowed = False
  - runtime_router_enabled = false
```

## TPL-DEOIL-RETAKE-QC

owner_skill: `cinematic-deoil`

Use when a generated take or prompt has oily skin, waxy skin, floating light, unexplained gloss, or a physically questionable highlight.

machine_field_anchor: `lighting_source_map`

```markdown
## Lighting Source Map

- motivated_sources:
- visible_practicals:
- daylight_or_screen_fill:
- wetness_context:
- missing_or_floating_sources:

## Photographic Realism QC

- motivated_highlights:
- unmotivated_gloss:
- skin_texture_state:
- material_highlight_state:
- keep:
- remove_or_reduce:

## Retake Verdict Delta

- verdict:
- one_variable_change:
- canon_unchanged:
- accepted_state_authority:

## Route Away If Needed

- not_a_light_or_skin_failure:
- correct_owner:
- do_not_change:
  - skill_patch_allowed = False
  - runtime_router_enabled = false
```

## TPL-DC-STORYBOARD-WORKSHOP

owner_skill: `dc-master`

Use when the user needs broad director workshop reasoning, scene rhythm, storyboard design, or long-form shot planning before app-readable OS routing.

machine_field_anchor: `director_treatment`

```markdown
## Director Treatment

- dramatic_question:
- scene_turn:
- emotional_public_action:
- visual_strategy:
- rhythm_strategy:

## Storyboard Table

| beat | shot purpose | visible action | camera | performance | continuity |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |

## Continuity Notes

- geography:
- screen_direction:
- prop_state:
- wardrobe_makeup_state:
- timing:

## Handoff

- handoff_to_cinematic_director:
- fields_to_preserve:
- fields_to_resolve_later:
- do_not_change:
  - skill_patch_allowed = False
  - runtime_router_enabled = false
```

## Machine Contract

The app-readable version of this library is generated at [[50_Operations/skill-template-registry.json|Skill Template Registry]]. The registry must stay synchronized with this note and must keep:

- one output_template for every target Skill object
- existing evidence paths only
- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
