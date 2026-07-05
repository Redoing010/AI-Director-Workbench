# Blocking Staging Core

tags: #blocking #staging #performance #camera #space

checked: 2026-07-06

## Source Anchors

| source | URL or path | source status | local use |
| --- | --- | --- | --- |
| Yale Mise-en-scene Space | https://filmanalysis.yale.edu/mise-en-scene/ | academic vocabulary source | staging depth, deep/shallow space, frontality, offscreen space, decor, costume, acting, and space as relationship |
| Multi-Robot Planning for Filming Groups of Moving Actors | https://arxiv.org/abs/2404.03103 | research planning paper | moving-actor groups, split/merge/reform behavior, coverage, view planning, and occlusion-risk thinking |
| Before the Shutter | https://arxiv.org/abs/2605.30318 | research planning paper | pre-capture coordination of subject pose, camera configuration, lighting, scene affordances, and physical feasibility |
| Continuity Tracking Map | [[30_Production_Frameworks/continuity-tracking-map|Continuity Tracking Map]] | local framework | accepted-state, screen-direction, eyeline, and movement continuity |
| Motion Previs Gate | [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]] | local framework | when blocking requires Blender/reference-video evidence instead of text-only prompt compression |

## Core Variables

| variable | prompt-safe meaning |
| --- | --- |
| `blocking_contract` | actor/object movement, marks, spatial relation, and camera coordination needed before the shot can be compressed |
| `staging_depth_plan` | foreground, midground, background, offscreen, or shallow/deep-space placement that carries story information |
| `actor_path` | start mark, path, obstacle, stop mark, and endpoint body orientation |
| `movement_cue` | visible or audible trigger that starts the move, turn, stop, cross, sit, reach, or retreat |
| `stage_business` | small object or body action that keeps performance active without adding a new plot event |
| `mark_or_anchor` | stable physical or screen-space anchor used to preserve continuity and camera framing |
| `camera_actor_coordination` | how actor movement and camera movement depend on each other |
| `occlusion_risk` | body, prop, set, or camera path conflict that can hide required story evidence |
| `coverage_priority` | which person, object, or spatial relation must remain readable if everything cannot be visible |

## Contract Shape

```json
{
  "blocking_contract": {
    "staging_depth_plan": "",
    "actor_path": [],
    "movement_cue": "",
    "stage_business": [],
    "mark_or_anchor": [],
    "camera_actor_coordination": "",
    "occlusion_risk": [],
    "coverage_priority": "",
    "blocking_exception": null
  }
}
```

## Prompt-Safe Translation Rules

- Convert "good blocking" into start mark, actor path, movement cue, stop mark, body orientation, and endpoint relation.
- Use space as story information: distance, depth, offscreen presence, frontality, and exclusion must describe power, threat, intimacy, or evidence.
- Do not let camera movement replace actor blocking. The camera follows, reveals, reframes, or opposes a body/object move that already has a reason.
- Keep group movement simple in current-clip prompts. If actors split, merge, encircle, cross, or reform, define `coverage_priority` and route complex motion through previs.
- Preserve `occlusion_risk` explicitly when a hand/object, face, evidence prop, wound, readable text, or eyeline target must stay visible.
- Treat research papers as planning analogies only; they do not prove provider capability or replace director judgment.

## Skill Ownership

| task | owner |
| --- | --- |
| decide why bodies move in the space | `cinematic-director` |
| carry blocking marks across storyboard rows | `dc-master` |
| compress the current clip into one clear actor path and camera relationship | `yu-seedance-director` |
| diagnose fake light, skin, or material artifacts created by impossible blocking/lighting geometry | `cinematic-deoil` |

## Patch Queue Signal

Future patches should add `blocking_contract` before `camera_contract` when actor path, spatial distance, group movement, offscreen presence, or occlusion risk determines whether the shot can be generated and cut.
