# Film Craft QC Checklist

tags: #qc #film-craft #skill-validation

## Purpose

Give future skill patches a single craft-level checklist before a prompt or shot package is treated as production-ready.

## Checklist

| layer | pass condition | route if failed |
| --- | --- | --- |
| story purpose | shot changes information, power, tension, emotion, evidence, or continuity | `cinematic-director` |
| script analysis | source facts, story engine, character change, conflict, and director intent are explicit before shot design | `cinematic-director`, `dc-master` |
| performance | emotion is converted to objective, obstacle, action, body channel, endpoint | `cinematic-director` |
| blocking and staging | actor path, movement cue, marks/anchors, staging depth, occlusion risk, and camera coordination are explicit | `cinematic-director`, `dc-master`, `yu-seedance-director` |
| action safety boundary | `action_safety_boundary`, `safety_boundary`, `simulated_action_only`, risk type, and real-performer instruction block are explicit for falls, fights, weapon-like props, long/successive takes, or hazardous action | [[30_Production_Frameworks/action-safety-to-prompt-map|Action Safety To Prompt Map]] |
| performance consent boundary | `performance_consent_boundary`, `simulated_screen_intimacy_only`, contact/exposure type, and real-performer consent block are explicit for intimacy, nudity, kissing, simulated sex, body contact, or hyper-exposed performance | [[30_Production_Frameworks/performance-consent-to-prompt-map|Performance Consent To Prompt Map]] |
| cinematography | camera has dramatic justification, path, and endpoint | `cinematic-director` |
| Blender official tooling boundary | `blender_previs_tool_boundary` separates official Blender camera/keyframe/API construction facts from Seedance provider capability, generated-output adherence, identity, style, light, and canon claims | [[30_Production_Frameworks/blender-previs-tooling-map|Blender Previs Tooling Map]] |
| composition | subject placement, negative space, and frame boundary are intentional | `cinematic-director` |
| lighting | every highlight and shadow has a source and exposure logic | `cinematic-deoil` |
| color pipeline | `color_pipeline_contract`, show-look, viewing pipeline evidence, output transform boundary, HDR/SDR caveat, and delivery QC evidence are separated from prompt wording | `cinematic-director`, `cinematic-deoil`, [[30_Production_Frameworks/color-pipeline-delivery-map|Color Pipeline Delivery Map]] |
| production design | set geography, prop state, costume continuity, material palette, and graphic text support story and continuity | `cinematic-director`, `dc-master` |
| script supervision continuity | screen direction, eyeline, action/text, prop state, wardrobe/makeup, weather/sound, and accepted-state authority are explicit | `cinematic-director`, `dc-master`, `yu-seedance-director` |
| reference roles | each reference has controls and must_not_control | `shengtu-director`, `yu-seedance-director` |
| rights and provenance | `rights_clearance_contract`, provenance record, authorization state, license terms, digital replica risk, derivative-work risk, and AI-generated material disclosure are explicit before reference use | [[30_Production_Frameworks/rights-clearance-reference-map|Rights Clearance Reference Map]], [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]] |
| clip density | one main action, one primary camera movement, one clear endpoint | `yu-seedance-director` |
| edit handoff | endpoint can cut or continue into the next clip | `yu-seedance-director` |
| sound | sync, offscreen, music, silence, and bridge rules are explicit | `cinematic-director`, `yu-seedance-director` |
| audio delivery | loudness, true peak, stems, and M&E claims are separated from prompt sound design and require measured audio | post/delivery layer |
| source facts | model/API/provider facts are dated and surface-specific | `seedance-2-operator` |

## Verdict Shape

```json
{
  "craft_qc_verdict": "pass | revise_contract | split_clip | route_to_qc | source_fact_gate",
  "failed_layers": [],
  "must_preserve": [],
  "minimal_repair": "",
  "do_not_change": []
}
```

## Rule

Do not use a passing prompt-lint check to claim full craft readiness. Craft readiness requires story, camera, performance, action safety boundary, performance consent boundary, reference, rights/provenance, continuity, sound, color pipeline, and source-fact gates to be covered for the task scope.
