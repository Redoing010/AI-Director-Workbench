# Script To Shot Breakdown Map

tags: #script-analysis #shot-breakdown #directing #prompt-map

## Purpose

Convert source script material into beat and shot decisions without losing story causality, character change, or directorial intent.

## Decision Order

```text
source_scene_facts
-> story_engine
-> character_change
-> conflict_pressure
-> director_intent
-> scene_to_beat_to_shot
-> shot_existence_test
-> visible_change_required
-> dialogue_action_split
-> shot_contract
```

## Contract Shape

```json
{
  "script_analysis_contract": {
    "source_scene_facts": [],
    "story_engine": "",
    "character_change": "",
    "conflict_pressure": "",
    "director_intent": "",
    "scene_to_beat_to_shot": [],
    "shot_existence_test": "",
    "visible_change_required": "",
    "dialogue_action_split": {
      "spoken": [],
      "visible": [],
      "subtext": [],
      "must_not_infer": []
    }
  }
}
```

## Bad To Better

Bad:

```text
Turn this scene into cinematic shots.
```

Better:

```text
The scene turns when she realizes the witness saw the envelope; split before and after that recognition. Shot 01 exists to show false control, shot 02 exists to show evidence transfer, and shot 03 exists to isolate the lie in her reaction.
```

## Rules

- Preserve source-scene facts before adding visual invention.
- Every beat split must name what changed.
- Every shot must pass `shot_existence_test`.
- `visible_change_required` must be observable in frame, behavior, sound, or edit handoff.
- Keep theme and meaning in choices, not in explanatory dialogue.
- `must_not_infer` should block future plot, unearned character psychology, unauthorized style imitation, and provider/API facts.

## Skill Integration

| skill | use |
| --- | --- |
| `cinematic-director` | primary owner for diagnosis, beat split, shot existence, and shot contracts |
| `dc-master` | deep workshop owner for long-form storyboard tables and continuity systems |
| `yu-seedance-director` | downstream owner for current clip scope and prompt compression |
| `cinematic-deoil` | downstream owner for physical-light QC after staging and design choices exist |
