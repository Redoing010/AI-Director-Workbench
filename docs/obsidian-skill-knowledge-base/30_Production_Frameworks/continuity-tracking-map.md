# Continuity Tracking Map

tags: #continuity #script-supervision #clip-state #retake

## Purpose

Turn script-supervision continuity into a reusable AI-video state contract, so storyboard rows and generated clips can be checked against the same continuity locks.

## Continuity Handoff Chain

```text
script_scene_facts
-> continuity_supervision_contract
-> planned_start_state
-> generated_take
-> observed_end_state
-> accepted_state_authority
-> next_clip_start
```

## Contract Shape

```json
{
  "continuity_supervision_contract": {
    "screen_direction_lock": "",
    "eyeline_lock": "",
    "movement_cue": "",
    "action_text_continuity": [],
    "prop_state_continuity": [],
    "wardrobe_makeup_continuity": [],
    "weather_sound_continuity": [],
    "time_of_day_continuity": "",
    "accepted_state_authority": "planned_contract | observed_end_state | human_override",
    "continuity_exception": null
  }
}
```

## Continuity Register

| register | required question |
| --- | --- |
| screen direction | Which side does the subject enter, exit, face, or move toward? |
| eyeline | What object/person is being looked at, and where is it in screen geography? |
| movement cue | What visible or audible trigger starts the body/object move? |
| action/text | Which gesture, line, interruption, or beat order must match across coverage? |
| prop state | Who owns/touches the object, where is it, what side faces camera, and what changed? |
| wardrobe/makeup | What costume, hair, makeup, dirt, wetness, wound, or status mark must persist? |
| weather/sound | What weather, ambient source, sync event, or music/source cue must remain coherent? |
| accepted state | Which generated ending is canon for the next clip? |
| exception | Is any break intentional, documented, and story-motivated? |

## Routing Rules

| condition | action |
| --- | --- |
| sequence crosses a cut, continuation, or retake | require `continuity_supervision_contract` |
| camera axis or gaze geography may flip | lock `screen_direction_lock` and `eyeline_lock` before prompt compression |
| actor path, mark, or movement cue determines continuity | link to [[30_Production_Frameworks/blocking-performance-camera-map|Blocking Performance Camera Map]] |
| prop, costume, hair, makeup, weather, or sound carries story evidence | lock state in both start and accepted end |
| generated take changes the endpoint | update `observed_end_state`; do not update canon until accepted |
| intentional discontinuity is requested | require `continuity_exception` with story/edit reason |
| continuity failure appears after generation | route to `retake_one_variable` unless story logic requires `rewrite_shot_contract` |

## Skill Handoffs

| source layer | target skill | handoff |
| --- | --- | --- |
| script supervision source note | `cinematic-director` | decide required locks before shot design |
| storyboard table | `dc-master` | carry locks across rows and panels |
| current clip contract | `yu-seedance-director` | compress locks into Seedance prompt and accepted-state capsule |
| retake/QC | `yu-seedance-director`, `cinematic-deoil` | isolate the one failed continuity variable |

## Failure Modes

- Screen direction reverses and the cut implies a new geography.
- Eyeline target drifts, so shot/reverse-shot no longer reads as the same exchange.
- A prop changes hand, position, damage, readable side, or endpoint without story cause.
- Wardrobe, makeup, wound, dirt, wetness, or weather resets between adjacent clips.
- Planned `outgoing_state` overwrites the actual accepted `observed_end_state`.
- A deliberate discontinuity is used without naming the story or edit reason.
