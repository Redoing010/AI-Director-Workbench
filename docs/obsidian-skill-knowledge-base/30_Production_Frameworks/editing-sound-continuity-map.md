# Editing Sound Continuity Map

tags: #editing #sound #continuity #clip-state

## Purpose

Keep generated clips editable by defining both visual and sound handoff rules.

## Clip Handoff Chain

```text
incoming_state
-> start_frame
-> one_main_action
-> clear_end_state
-> observed_end_state_after_acceptance
-> edit_handoff
-> next_clip_start
```

## Edit Handoff Shape

```json
{
  "edit_handoff": {
    "cut_point": "",
    "match_type": "action | eyeline | graphic | sound_bridge | hard_cut | elliptical",
    "screen_direction": "",
    "eyeline_target": "",
    "prop_state": "",
    "sound_bridge": null,
    "next_clip_dependency": ""
  }
}
```

## Sound Contract Shape

```json
{
  "sound_contract": {
    "sync_only_sound_policy": false,
    "allowed_sources": [],
    "forbidden_sources": [],
    "onscreen_sync_events": [],
    "offscreen_sources": [],
    "dialogue_policy": "",
    "music_policy": "",
    "silence_policy": "",
    "delivery_audio_boundary": {
      "loudness_reference": "",
      "measured_audio_required": true,
      "platform_delivery_target": ""
    }
  }
}
```

## Routing Rules

| condition | action |
| --- | --- |
| sequence or multi-clip work | require `edit_handoff` |
| user says sync sound only | set `sync_only_sound_policy = true` and forbid music/generic ambience |
| cut depends on object state | lock prop state in both previous endpoint and next start |
| cut depends on gaze | require eyeline target and screen side |
| generated take changes ending | use `observed_end_state`, not planned `outgoing_state` |
| continuity depends on screen direction, eyeline, prop, wardrobe, makeup, weather, or accepted generated state | route through [[30_Production_Frameworks/continuity-tracking-map|Continuity Tracking Map]] |
| delivery audio, LUFS, true peak, stems, or M&E is requested | set `delivery_audio_boundary`; do not claim compliance without measured audio |

## Failure Modes

- The clip ends with a beautiful frame that cannot cut to the next shot.
- The prompt leaks future story in dialogue or audio.
- Offscreen sound creates a new implied object or character.
- A sound bridge is used without source logic.
- `observed_end_state` is overwritten by a planned but ungenerated ending.
