# Blocking Performance Camera Map

tags: #blocking #performance #camera #staging #shot-contract

## Purpose

Bridge acting, continuity, production design, and cinematography by making actor/object movement explicit before camera movement is compiled.

## Decision Chain

```text
dramatic_purpose
-> visible_change_required
-> blocking_contract
-> performance_contract
-> continuity_supervision_contract
-> camera_contract
-> edit_handoff
```

## Contract Shape

```json
{
  "blocking_contract": {
    "staging_depth_plan": "foreground | midground | background | offscreen | shallow_space | deep_space",
    "actor_path": [
      {
        "subject": "",
        "start_mark": "",
        "movement_cue": "",
        "path": "",
        "stop_mark": "",
        "endpoint_orientation": ""
      }
    ],
    "stage_business": [],
    "mark_or_anchor": [],
    "camera_actor_coordination": "",
    "occlusion_risk": [],
    "coverage_priority": "",
    "blocking_exception": null
  }
}
```

## Blocking Registers

| register | required question |
| --- | --- |
| staging depth | Which foreground/midground/background/offscreen relation carries story information? |
| actor path | Where does the subject start, what triggers movement, and where does the body stop? |
| stage business | What object/body action keeps the beat alive without adding a new event? |
| mark/anchor | Which door, table edge, chair, prop, screen side, or light pool stabilizes continuity? |
| camera coordination | Does the camera reveal, follow, hold against, or reframe after the actor moves? |
| occlusion | What required face, hand, prop, text, wound, or eyeline target might be hidden? |
| coverage priority | If the frame cannot show everything, what must stay readable? |

## Routing Rules

| condition | action |
| --- | --- |
| actor/object movement defines the shot | require `blocking_contract` before `camera_contract` |
| camera move has no body/object trigger | revise `camera_actor_coordination` or remove the move |
| group movement splits, merges, surrounds, chases, or reforms | define `coverage_priority`; use [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]] if text is not enough |
| blocking affects eyeline, screen direction, prop state, or accepted endpoint | update [[30_Production_Frameworks/continuity-tracking-map|Continuity Tracking Map]] |
| blocking hides story evidence | add `occlusion_risk` and choose a simpler path or clearer coverage |
| generated take changes body endpoint | update `observed_end_state`; do not reuse planned blocking as canon |

## Skill Handoffs

| source layer | target skill | handoff |
| --- | --- | --- |
| script/story analysis | `cinematic-director` | decide why bodies move and what relation must be visible |
| storyboard table | `dc-master` | preserve marks, entrances/exits, spatial relations, and group movement across rows |
| current clip prompt | `yu-seedance-director` | compress to one actor path, one camera relationship, and one endpoint |
| realism/QC | `cinematic-deoil` | flag impossible pose/camera/light geometry before hiding it with beauty light |

## Failure Modes

- A camera move happens without a motivated actor/object trigger.
- A character crosses screen direction without a documented continuity reason.
- A required prop, hand contact, wound, face, text, or eyeline target is occluded.
- Group movement becomes untrackable because no coverage priority was set.
- Stage business adds a new plot event instead of supporting the existing beat.
- Planned blocking overwrites the actual accepted generated endpoint.
