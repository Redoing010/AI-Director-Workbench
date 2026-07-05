# Skill Routing Playbook

tags: #routing #skills #agent-os

## Purpose

Choose the correct skill without turning every task into prompt writing.

## First Decision

```text
Is the blocker story/film language, assets, execution, QC, runtime, or state?
```

## Routing Table

| user/task signal | primary route | output |
| --- | --- | --- |
| raw script, story, broad scene idea | `Script To Shot Breakdown Map` then `cinematic-director` or `dc-master` | script analysis contract, diagnosis, beat map, shot contract |
| deep director workshop, Shanyin method, long storyboard | `dc-master` | director package, storyboard table |
| project type, shot existence, visible change, continuation split | `cinematic-director` | Project Diagnosis Card, shot-contract |
| character, prop, location, UI, first/last frame asset | `shengtu-director` | asset package, reference role map |
| rights, provenance, authorization, public-domain/CC license, real-person likeness, voice, logo, song, copyrighted design, or AI-generated material disclosure | `Rights Clearance Reference Map` then `Reference Role Boundary Matrix` | rights_clearance_contract |
| blocking and staging, actor path, movement cue, marks, occlusion, or camera/body coordination | `Blocking Performance Camera Map` then `cinematic-director` or `yu-seedance-director` | blocking_contract |
| Seedance prompt, current clip, continuation, retake | `yu-seedance-director` | current clip contract, prompt, clip-state |
| oily skin, fake glow, waxy face, unmotivated light | `cinematic-deoil` | photographic QC, one-variable light/skin repair |
| ACES, OCIO, LUT/CLF, HDR/SDR, show-look, output transform, archive, master, or color delivery | `Color Pipeline Delivery Map` then `cinematic-director` or `cinematic-deoil` | color_pipeline_contract |
| model ID, provider schema, upload limits, API status | `seedance-2-operator` | source-gated execution package |
| complex camera path, blocking, spatial motion | `Motion Previs Gate` then `yu-seedance-director` | previs_reference_contract |
| screen direction, eyeline, prop, costume, makeup, weather, sound, or accepted generated ending drift | `Continuity Tracking Map` then `cinematic-director` or `yu-seedance-director` | continuity_supervision_contract, retake_one_variable, accepted-state capsule |

## Common Misroutes

| misroute | correction |
| --- | --- |
| asking `yu-seedance-director` to invent story purpose | route upstream to `cinematic-director` |
| asking `cinematic-deoil` to hide story leak with negative prompts | route to `yu-seedance-director` future-beat quarantine |
| using Blender blockout as identity/style reference | apply `Motion Previs Gate` exclusions |
| treating ACES, OpenColorIO, LUT, HDR, or delivery terms as prompt magic | write `color_pipeline_contract` and keep compliance claims out of the prompt |
| assigning reference roles before checking rights/provenance | write `rights_clearance_contract` first and block unclear identity/voice/IP use |
| treating Seedance repo API notes as current provider truth | source-gate through active surface |
| using `dc-master` and `cinematic-director` as duplicate broad directors | keep `dc-master` as workshop, `cinematic-director` as OS router |
| treating a planned ending as the accepted continuation state | use `observed_end_state` and `accepted_state_authority` |
| using camera motion to hide unclear actor blocking | write `blocking_contract` first, then camera coordination |

## Minimal Handoff Packet

```json
{
  "project_id": "",
  "shot_id": "",
  "clip_id": "",
  "primary_blocker": "",
  "dramatic_purpose": "",
  "visible_change_required": "",
  "script_analysis_contract": {},
  "current_state_authority": "",
  "reference_roles": [],
  "rights_clearance_contract": {},
  "continuity_locks": {},
  "color_pipeline_contract": {},
  "handoff_to": "",
  "do_not_change": []
}
```
