# Script Supervision Continuity Core

tags: #script-supervision #continuity #shot-contract #clip-state

checked: 2026-07-06

## Source Anchors

| source | URL or path | source status | local use |
| --- | --- | --- | --- |
| BVR Script Supervisor | https://www.regieverband.de/berufsbild/script-supervisor | professional directors-association craft profile | script supervision, continuity preparation, actor/action/text continuity, camera axis/eyeline responsibility, prop/costume/makeup continuity support, reporting, and director/camera advisory boundary |
| Editing Continuity Core | [[20_Source_Registry/editing-continuity-core|Editing Continuity Core]] | local source map | cut continuity, eyeline match, match on action, and edit handoff vocabulary |
| Production Design Core | [[20_Source_Registry/production-design-core|Production Design Core]] | local source map | prop, costume, set, material, and graphic-state continuity |

## Core Variables

| variable | prompt-safe meaning |
| --- | --- |
| `continuity_supervision_contract` | continuity checks that must be logged before a shot, preserved during generation, and compared after acceptance |
| `screen_direction_lock` | left/right movement, entrance/exit side, and camera-axis assumptions that must not flip without a deliberate exception |
| `eyeline_lock` | who or what a character is looking at, and which screen side carries that relationship |
| `action_text_continuity` | actor movement, gesture, spoken text, and beat order that must match across coverage |
| `prop_state_continuity` | object ownership, position, damage, readable side, hand contact, and endpoint state |
| `wardrobe_makeup_continuity` | costume, hair, makeup, dirt, blood, wetness, wear, and status marks that must remain coherent |
| `weather_sound_continuity` | weather, ambient sound source, music/source cue, and sync event continuity across adjacent clips |
| `accepted_state_authority` | which accepted take or human note is allowed to update canon and the next clip start |
| `continuity_exception` | a documented, intentional break such as a time jump, subjective disorientation, or deliberate axis violation |

## Contract Shape

```json
{
  "continuity_supervision_contract": {
    "scene_time_and_story_day": "",
    "screen_direction_lock": "",
    "eyeline_lock": "",
    "action_text_continuity": [],
    "prop_state_continuity": [],
    "wardrobe_makeup_continuity": [],
    "weather_sound_continuity": [],
    "accepted_state_authority": "planned_contract | observed_end_state | human_override",
    "continuity_exception": null
  }
}
```

## Prompt-Safe Translation Rules

- Convert generic "maintain continuity" into named locks for screen direction, eyeline, action order, prop state, wardrobe/makeup state, weather, and sound.
- Treat prop, costume, makeup, and set continuity as department-owned evidence; the shot contract can reference them, but should not invent department facts.
- For multi-clip AI video, update canon from `observed_end_state` only after a generated take is accepted.
- Use `continuity_exception` only when the story or edit deliberately breaks continuity; accidental drift stays a retake/QC failure.
- Keep script-supervision notes observational. Do not add hidden psychology, new backstory, future events, or unverified provider/runtime facts.

## Skill Ownership

| task | owner |
| --- | --- |
| decide whether continuity serves story, geography, and editability | `cinematic-director` |
| maintain storyboard-row continuity across long breakdowns | `dc-master` |
| carry accepted state into Seedance continuation prompts | `yu-seedance-director` |
| diagnose light/material continuity failures caused by source mismatch | `cinematic-deoil` |

## Patch Queue Signal

Future patches should add a compact `continuity_supervision_contract` to shot packages when a sequence depends on action/text continuity, eyeline, screen direction, prop state, wardrobe/makeup state, weather, sound, or accepted generated endings.
