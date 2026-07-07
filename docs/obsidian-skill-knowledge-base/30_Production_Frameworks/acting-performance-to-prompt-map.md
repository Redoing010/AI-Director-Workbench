# Acting Performance To Prompt Map

tags: #acting #performance #prompt-compiler #shot-contract

## Purpose

Convert acting theory into visible, model-executable behavior for shot contracts and Seedance prompt packages.

## Translation Chain

```text
given circumstances
-> objective
-> obstacle
-> playable action
-> blocking_contract
-> reaction trigger
-> body channel
-> visible endpoint
```

## Performance Channels

| body channel | useful for | prompt wording |
| --- | --- | --- |
| gaze | discovery, avoidance, decision | eyes move from object to person, then hold |
| breath | fear, relief, restraint | breath catches, then releases slowly |
| hands | evidence, hesitation, guilt | fingers stop moving on the object |
| shoulders | burden, surrender, defense | shoulders lower after hearing the line |
| weight | decision, imbalance, threat | weight shifts back, one step stops short |
| distance | power, intimacy, refusal | leaves one chair of distance, does not cross |
| silence | realization, refusal, grief | no dialogue, only the small object sound |

## Acting Technique Translation

| source logic | prompt-safe transformation |
| --- | --- |
| given circumstances | visible situational pressure before the action starts |
| objective | what the character tries to get in this shot |
| obstacle | what prevents the objective from resolving immediately |
| subtext | what the body hides, avoids, delays, or contradicts |
| listening/reaction | partner/object/sound trigger followed by a body change |
| psychological gesture | one reduced physical impulse, not theatrical overacting |
| playable action | one action verb that can be filmed |

## Source-Backed Translation Rules

| source lineage | local rule |
| --- | --- |
| Neighborhood Playhouse / Meisner | translate repetition into partner-triggered behavioral variation, not repeated prompt wording |
| Atlantic Acting School / Practical Aesthetics | phrase performance as action-based script analysis: what the character tries to do, what blocks it, and what physical attempt proves it |
| MICHA / Michael Chekhov | reduce psycho-physical gesture into one motivated body impulse that can be photographed |

## Professional Boundary

Performance prompting should describe fictional, observable behavior only. It should not instruct a real actor or model subject to use personal trauma, invasive emotional recall, or unsafe physical strain.

If the behavior involves intimacy, nudity, kissing, simulated sex, body contact, or hyper-exposed performance, route through [[30_Production_Frameworks/performance-consent-to-prompt-map|Performance Consent To Prompt Map]] and add `performance_consent_boundary`.

## Shot Contract Fields

```json
{
  "performance_contract": {
    "given_circumstances": "",
    "objective": "",
    "obstacle": "",
    "playable_action": "",
    "blocking_contract": {},
    "reaction_trigger": "",
    "body_channel": "",
    "microbeats": [],
    "endpoint_behavior": ""
  }
}
```

## Bad To Better

Bad:

```text
She acts very sad, cinematic and emotional.
```

Better:

```text
She keeps the letter folded in both hands; after hearing the offscreen chair scrape, her fingers stop tightening, her eyes lower to the blank back of the paper, and she exhales once without speaking.
```

## Skill Integration

- `cinematic-director`: choose the performance channel because it proves the dramatic turn.
- `dc-master`: use action-reaction structure in storyboard rows.
- `yu-seedance-director`: compress performance into one executable current-clip behavior.
- `cinematic-deoil`: ensure performance readability is not destroyed by fake beauty light or waxy skin.
- Route actor paths, marks, and camera coordination through [[30_Production_Frameworks/blocking-performance-camera-map|Blocking Performance Camera Map]] when body movement defines the shot.
- Route intimacy, nudity, kissing, simulated sex, and body contact through [[30_Production_Frameworks/performance-consent-to-prompt-map|Performance Consent To Prompt Map]] before prompt compression.

## Rule

Never let an emotion word be the final instruction. It must be translated into a visible action and endpoint.
