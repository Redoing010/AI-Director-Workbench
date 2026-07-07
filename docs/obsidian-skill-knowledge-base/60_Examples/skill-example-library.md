# Skill Example Library

tags: #examples #anti-examples #app-sync #skills

status: example_library_v1

## Purpose

This note stores reviewed examples and anti-examples for the four target Skill objects. It is a human-readable companion to [[50_Operations/skill-example-registry.json|Skill Example Registry]].

The examples are retrieval evidence only. They do not patch installed skills, do not enable runtime routing, and do not override the project gate:

- `skill_patch_allowed = False`
- `runtime_router_enabled = false`

## Example Index

| id | type | owner skill | route |
| --- | --- | --- | --- |
| EX-CIN-001 | good_example | cinematic-director | [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]] |
| EX-CIN-BAD-001 | bad_example | cinematic-director | [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]] |
| EX-SEE-001 | good_example | yu-seedance-director | [[10_Skills/yu-seedance-director-skill-object|yu-seedance-director Skill Object]] |
| EX-SEE-BAD-001 | bad_example | yu-seedance-director | [[10_Skills/yu-seedance-director-skill-object|yu-seedance-director Skill Object]] |
| EX-DEOIL-001 | good_example | cinematic-deoil | [[10_Skills/cinematic-deoil-skill-object|cinematic-deoil Skill Object]] |
| EX-DEOIL-BAD-001 | bad_example | cinematic-deoil | [[10_Skills/cinematic-deoil-skill-object|cinematic-deoil Skill Object]] |
| EX-DC-001 | good_example | dc-master | [[10_Skills/dc-master-skill-object|dc-master Skill Object]] |
| EX-DC-BAD-001 | bad_example | dc-master | [[10_Skills/dc-master-skill-object|dc-master Skill Object]] |

## EX-CIN-001

type: good_example

owner_skill: `cinematic-director`

Use when the user asks for director-level analysis before a shot prompt or storyboard continuation. The output should begin with a Project Diagnosis Card, run shot existence and visible-change tests, then emit a shot contract and explicit handoff.

Expected route: [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]]

Evidence:

- [[30_Production_Frameworks/ai-video-os-protocol-map|AI Video OS Protocol Map]]
- [[30_Production_Frameworks/skill-routing-playbook|Skill Routing Playbook]]
- [[30_Production_Frameworks/shot-contract-field-dictionary|Shot Contract Field Dictionary]]

## EX-CIN-BAD-001

type: bad_example

owner_skill: `cinematic-director`

Reject prompt-first output that skips the Project Diagnosis Card, shot existence test, or current/future beat boundary.

Corrective route: restore diagnostic gates in [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]], then hand off to Seedance only after a shot contract exists.

Anti-pattern: direct model prompt output before diagnostic gates.

## EX-SEE-001

type: good_example

owner_skill: `yu-seedance-director`

Use when a stable shot contract must become a Seedance-ready current clip package, continuation, or retake. The output should isolate current clip scope, separate reference roles, and preserve accepted observed end state.

Expected route: [[10_Skills/yu-seedance-director-skill-object|yu-seedance-director Skill Object]]

Evidence:

- [[20_Source_Registry/seedance-reference-index|Seedance Reference Index]]
- [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]]
- [[30_Production_Frameworks/retake-qc-taxonomy|Retake QC Taxonomy]]

## EX-SEE-BAD-001

type: bad_example

owner_skill: `yu-seedance-director`

Reject packages that mix future beats into the current unresolved clip, treat GitHub examples as official provider runtime truth, or let Blender blockout control identity and final style.

Corrective route: quarantine future beats, source-gate provider facts, and narrow every reference role through [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]] and [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]].

Anti-pattern: using external repo examples as official provider runtime truth.

## EX-DEOIL-001

type: good_example

owner_skill: `cinematic-deoil`

Use when a generated take has oily shine, waxy skin, floating glow, or unexplained rim light. The output should build a lighting_source_map, classify motivated and unmotivated highlights, and propose a one-variable retake delta.

Expected route: [[10_Skills/cinematic-deoil-skill-object|cinematic-deoil Skill Object]]

Evidence:

- [[20_Source_Registry/cinematography-core|Cinematography Core]]
- [[30_Production_Frameworks/film-craft-qc-checklist|Film Craft QC Checklist]]
- [[30_Production_Frameworks/retake-qc-taxonomy|Retake QC Taxonomy]]

## EX-DEOIL-BAD-001

type: bad_example

owner_skill: `cinematic-deoil`

Reject fixes that remove all wetness, tears, makeup gloss, screen fill, rain shine, or sweat without checking whether the highlight is physically motivated.

Corrective route: preserve motivated wetness, remove only unmotivated gloss, and route away if the failure is not light or skin texture.

Anti-pattern: generic beauty-glow masking instead of source-motivated lighting diagnosis.

## EX-DC-001

type: good_example

owner_skill: `dc-master`

Use when the user asks for a deep director treatment, story rhythm, storyboard table, or long-form shot design before machine-readable OS routing is required. The output should preserve scene rhythm and then hand off structured production fields to cinematic-director.

Expected route: [[10_Skills/dc-master-skill-object|dc-master Skill Object]]

Evidence:

- [[20_Source_Registry/directing-screenwriting-core|Directing Screenwriting Core]]
- [[30_Production_Frameworks/script-to-shot-breakdown-map|Script To Shot Breakdown Map]]
- [[30_Production_Frameworks/ai-video-os-protocol-map|AI Video OS Protocol Map]]

## EX-DC-BAD-001

type: bad_example

owner_skill: `dc-master`

Reject prompt-only storyboard output that skips dramatic rhythm, continuity anchors, or the handoff boundary to cinematic-director.

Corrective route: restore director treatment, storyboard table, continuity notes, and explicit handoff fields.

Anti-pattern: generic prompt-only output without storyboard rhythm.

## Machine Contract

The app-readable version of this library is generated at [[50_Operations/skill-example-registry.json|Skill Example Registry]]. The registry must stay synchronized with this note and must keep:

- one good_example and one bad_example for every target Skill object
- existing evidence paths only
- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
