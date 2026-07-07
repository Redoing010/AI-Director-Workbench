# Shot Contract Field Dictionary

tags: #shot-contract #schema #field-dictionary

## Purpose

Keep the four-skill system aligned around one production object instead of separate prompt templates.

## Core Fields

| field | owner | meaning |
| --- | --- | --- |
| `project_id` | system | stable project identifier |
| `project_type` | `cinematic-director` | routing category such as mythic epic or evidence-chain thriller |
| `shot_id` | `cinematic-director` | stable shot identifier |
| `beat_id` | `cinematic-director` | parent beat identifier |
| `clip_id` | `yu-seedance-director` | executable generation unit |
| `script_analysis_contract` | `cinematic-director`, `dc-master` | source-scene facts, story engine, character change, conflict, and director intent |
| `dramatic_purpose` | `cinematic-director` | why this shot exists |
| `visible_change_required` | `cinematic-director` | what the audience must see change |
| `incoming_state` | `cinematic-director` | narrative/visual start before generation |
| `outgoing_state` | `cinematic-director` | planned end state before generation |
| `observed_end_state` | `yu-seedance-director` | actual accepted generated ending |
| `subject_lock` | `cinematic-director`, `shengtu-director` | identity and wardrobe continuity |
| `space_lock` | `cinematic-director`, `shengtu-director` | geography, screen direction, entrances/exits |
| `action_contract` | `cinematic-director` | one main action, start, endpoint, density |
| `camera_contract` | `cinematic-director` | shot size, movement, height, lens feel, motivation |
| `composition_contract` | `cinematic-director` | subject placement and frame geography |
| `light_contract` | `cinematic-director`, `cinematic-deoil` | source, direction, contrast, exposure consequence |
| `color_pipeline_contract` | `cinematic-director`, `cinematic-deoil`, `dc-master` | prompt-safe color intent, show-look note, viewing-pipeline evidence, output-transform boundary, HDR/SDR caveat, archive/delivery boundary, and delivery QC evidence |
| `sound_contract` | `cinematic-director` | sync, silence, dialogue, ambience, music policy |
| `production_design_contract` | `cinematic-director`, `dc-master` | set geography, material palette, prop state, costume state, graphic text, and background world logic |
| `blocking_contract` | `cinematic-director`, `dc-master`, `yu-seedance-director` | staging depth, actor path, movement cue, marks/anchors, stage business, camera coordination, occlusion risk, and coverage priority |
| `continuity_supervision_contract` | `cinematic-director`, `dc-master`, `yu-seedance-director` | screen direction, eyeline, action/text, prop, wardrobe/makeup, weather/sound, accepted-state authority, and documented exceptions |
| `screen_direction_lock` | `cinematic-director`, `dc-master` | left/right movement, entrance/exit side, and camera-axis assumptions that must remain consistent |
| `eyeline_lock` | `cinematic-director`, `dc-master` | target and screen geography of a character's look |
| `performance_contract` | `cinematic-director` | objective, obstacle, playable action, body channel |
| `camera_actor_coordination` | `cinematic-director`, `yu-seedance-director` | whether camera reveals, follows, holds against, or reframes after body/object movement |
| `blender_previs_tool_boundary` | `cinematic-director`, `dc-master`, `yu-seedance-director` | official Blender camera/keyframe/API facts can support constructible previs evidence, but cannot prove Seedance provider capability, final output adherence, identity, style, light, or canon |
| `rights_clearance_contract` | `cinematic-director`, `shengtu-director`, `yu-seedance-director` | provenance record, authorization state, license terms, human-authorship claim, AI-generated-material disclosure, digital-replica risk, derivative-work risk, and blocked uses |
| `reference_roles` | `shengtu-director`, `yu-seedance-director` | controls and must_not_control per asset |
| `continuity_locks` | all | no-break constraints |
| `avoid_items` | all | model risks and forbidden leaks |
| `reserved_for_later` | `cinematic-director`, `yu-seedance-director` | future beats excluded from current clip |
| `retake_verdict` | `yu-seedance-director`, `cinematic-deoil` | generated-take review and repair decision |

## Minimal Current Clip Fields

```json
{
  "clip_id": "",
  "one_main_action": "",
  "one_primary_camera_movement": "",
  "clear_start_state": "",
  "clear_end_state": "",
  "reference_roles": [],
  "reserved_for_later": [],
  "hard_constraints": [],
  "continuity_capsule": "",
  "continuation_gate": {}
}
```

## Field Discipline

- Do not use planned `outgoing_state` as accepted `observed_end_state`.
- Do not put future exposition into `clear_end_state`.
- Do not let `avoid_items` become a substitute for action/asset clarity.
- Do not merge `shot_id` and `clip_id`; a shot may split into several clips.
- Do not let `camera_contract` substitute for `blocking_contract` when body/object movement is the readable event.
- Do not let planned continuity overwrite accepted generated state; continuity for the next clip must come from `observed_end_state` or a documented human override.
- Do not treat `color_pipeline_contract` as proof of ACES, OCIO, LUT, HDR, SDR, archive, or delivery compliance without external transform/metadata/QC evidence.
- Do not assign `reference_roles` before rights/provenance is known for real-person likeness, voice, brand, copyrighted designs, songs, logos, public-domain/open-license claims, or AI-generated material.
- Do not treat `blender_previs_tool_boundary` as proof that Seedance will follow a reference video or that local Blender/MCP automation exists.
