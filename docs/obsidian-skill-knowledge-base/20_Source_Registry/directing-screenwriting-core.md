# Directing Screenwriting Core

tags: #directing #screenwriting #script-analysis #shot-design

checked: 2026-07-06

## Source Anchors

| source | URL or path | source status | local use |
| --- | --- | --- | --- |
| DGA Craft | https://www.dga.org/Craft | professional organization craft source | directing craft, director Q&A, creative process, visual history, director-team awareness |
| Academy Nicholl Scoring Rubric | https://www.oscars.org/sites/oscars/files/2025-05/Nicholl_Scoring_Rubric_0.pdf?VersionId=aXuyjFCEk2BV.xAlWb9VJ2ubCenaKb82 | Academy screenplay evaluation rubric | story, voice, characters, craft, conflict, action causality, emotional connection, meaning |
| local dc-master continuity reference | `/Users/yu/.codex/skills/dc-master/references/hollywood-continuity.md` | installed local skill reference | continuity, axis, eyeline, action match |

## Core Variables

| variable | prompt-safe meaning |
| --- | --- |
| `script_analysis_contract` | source-scene facts that must be preserved before any shot design |
| `story_engine` | premise, conflict, pressure, stakes, and forward motion |
| `character_change` | what changes in desire, power, knowledge, emotion, or relationship |
| `director_intent` | the directorial reason for choosing a beat, shot, staging pattern, or omission |
| `scene_to_beat_to_shot` | the controlled split from script scene into beats and executable shot units |
| `shot_existence_test` | why this shot must exist as a separate unit |
| `dialogue_action_split` | what belongs to spoken text, visible behavior, subtext, or offscreen implication |
| `theme_meaning_signal` | what the scene is about beyond plot mechanics, without turning into exposition |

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
    "dialogue_action_split": {
      "spoken": [],
      "visible": [],
      "subtext": [],
      "must_not_explain": []
    },
    "theme_meaning_signal": ""
  }
}
```

## Translation Rules

- Do not start with shot style. Start with what the script is doing: story motion, character change, conflict, and meaning.
- Convert screenplay evaluation language into visible decisions: premise pressure, action causality, conflict propulsion, consistent voice/tone, and character-specific behavior.
- A shot exists only when it changes information, emotion, tension, power, evidence, geography, or continuity.
- Dialogue should not explain what staging, props, blocking, or reaction can show.
- Director-style references can inspire questions about process and intent, but must not become style imitation or protected look copying.

## Skill Ownership

| task | owner |
| --- | --- |
| diagnose story engine and shot existence | `cinematic-director` |
| run deep director workshop and storyboard rows | `dc-master` |
| preserve current clip scope after script breakdown | `yu-seedance-director` |
| flag lighting/material realism after staging choice | `cinematic-deoil` |

## Patch Queue Signal

Future patches should add a compact `script_analysis_contract` before any shot package generation when the input is a screenplay, story outline, or scene prose.
