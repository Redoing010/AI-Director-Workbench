# Performance Acting Core

tags: #acting #performance #blocking #subtext

## Source Anchors

| source | URL | source status | use |
| --- | --- | --- | --- |
| Lee Strasberg Theatre and Film Institute, Method Acting | https://strasberg.edu/about/what-is-method-acting/ | institute source checked 2026-07-05 | given circumstances, inner life, personal/imaginative logic, subtextual objectives |
| Yale Film Analysis Guide, Acting under mise-en-scene | https://filmanalysis.yale.edu/ | academic vocabulary source checked 2026-07-05 | acting as visible film element: placement, movement, type, gesture, screen behavior |
| Neighborhood Playhouse, Meisner Technique | https://www.neighborhoodplayhouse.org/ | institute source checked 2026-07-06 | truthful response, repetition, listening, partner-triggered behavior |
| Atlantic Acting School, Practical Aesthetics | https://atlanticactingschool.org/ | institute source checked 2026-07-06 | action-based script analysis, physical/analytical tools, learn-by-doing training |
| MICHA, Michael Chekhov Technique | https://www.michaelchekhov.org/ | organization source checked 2026-07-06 | psycho-physical acting, movement and imagination, inner life to outer event |
| Intimacy On Set Guidelines | https://www.intimacyonset.com/intimacy-on-set-guidelines/ | professional guideline checked 2026-07-06 | intimacy, nudity, kissing, simulated sex, and physical-touch boundaries for fictional screen behavior |
| Stanislavski system overview | https://en.wikipedia.org/wiki/Stanislavski%27s_system | secondary overview; replace with primary text excerpt later if needed | objectives, tasks, given circumstances, through-line, obstacles |
| Given circumstances overview | https://en.wikipedia.org/wiki/Given_circumstances | secondary overview; replace with primary text excerpt later if needed | time/place/personal situation as conditions for action |
| Meisner technique overview | https://en.wikipedia.org/wiki/Meisner_technique | secondary background; replaced locally by Neighborhood Playhouse institute source | response to the other actor, listening, repetition, spontaneous behavior |
| Stella Adler overview | https://en.wikipedia.org/wiki/Stella_Adler | secondary overview; official studio page was bot-protected on 2026-07-05 | imagination, social world, text analysis, external circumstances |
| Practical Aesthetics overview | https://en.wikipedia.org/wiki/Practical_aesthetics | secondary background; replaced locally by Atlantic Acting School source | action-based script analysis and playable objective |
| Michael Chekhov overview | https://en.wikipedia.org/wiki/Michael_Chekhov | secondary background; replaced locally by MICHA organization source | psychological gesture, psychophysical impulse, atmosphere |

## AI Director Translation

Do not ask video models to "act sad" or "perform deeply." Convert acting into visible behavior:

```text
given circumstances
-> objective
-> obstacle
-> playable action
-> relationship pressure
-> breath / gaze / hands / shoulders / weight / distance
-> clear visible change
```

## Performance Microbeat Fields

| field | meaning |
| --- | --- |
| `given_circumstances` | visible/situational conditions shaping the action |
| `objective` | what the character wants now |
| `obstacle` | what blocks the objective |
| `playable_action` | action verb that can be physically expressed |
| `subtext` | what is not said but visible through behavior |
| `reaction_trigger` | the precise stimulus that changes performance |
| `body_channel` | gaze, breath, hand, shoulder, chest, weight, distance |
| `endpoint_behavior` | visible final behavior that proves the turn happened |

## Technique Translation Matrix

| acting lineage | useful concept | AI Director translation |
| --- | --- | --- |
| Stanislavski-family systems | given circumstances, objective, obstacle | require a situational cause before performance behavior |
| Strasberg / Method | inner life, imaginative/private logic | never ask for private trauma; create fictional memory pressure visible as breath, gaze, hesitation, touch, or silence |
| Meisner | truthful response to the other actor | anchor the turn to an observable trigger from partner, object, sound, or space |
| Stella Adler | imagination and external world | strengthen social context, profession, class, ritual, public/private behavior |
| Practical Aesthetics | playable action | convert psychology into an action verb and a physically testable task |
| Michael Chekhov | psychological gesture | give the actor one body impulse or gesture that can be reduced into subtle screen behavior |

## Technique Boundary

Do not prompt private trauma, real performer memory, or actor self-harm processes. For AI video, acting systems are used only as a translation scaffold for fictional circumstances and visible screen behavior.

When intimacy, nudity, kissing, simulated sex, or body contact appears, add [[20_Source_Registry/performance-consent-safety-core|Performance Consent Safety Core]] and `performance_consent_boundary` before prompt compression. Do not infer real performer consent from an AI-video prompt.

## Mapping To Skills

| concept | skill owner |
| --- | --- |
| performance design in shot contract | `cinematic-director` |
| storyboard-level action/reaction | `dc-master` |
| reference pose or expression assets | `shengtu-director` |
| compressed prompt behavior | `yu-seedance-director` |

## Patch Idea

Add a compact `performance_microbeat_gate` to `cinematic-director`:

```text
Do not name an emotion only. Convert it into objective, obstacle, action, and visible body channel.
```

This can improve acting specificity without bloating prompts.
