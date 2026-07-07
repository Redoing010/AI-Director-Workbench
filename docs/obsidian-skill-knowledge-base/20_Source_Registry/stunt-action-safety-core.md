# Stunt Action Safety Core

tags: #stunt-safety #action-safety #source-dated #obsidian #skills #zh

status: source_dated_safety_boundary_v1
checked: 2026-07-06

## Source

- Contract Services Safety Bulletins: https://www.csatf.org/production-affairs-safety/safety-bulletins/
- Local claim id: `CLAIM-ACTION-SAFETY-IS-NOT-PROMPT-PERMISSION`
- Local craft term: `action_safety_boundary`

## Scope

This note gives the Obsidian Skill KB an Action Safety Boundary for AI-video action design.

It supports prompt-safe design for:

- stunts and simulated action;
- specialized activities;
- edged, piercing, projectile, or weapon-like props;
- falls, impacts, fights, chases, vehicles, fire, water, and other hazard-coded blocking;
- long/successive takes where physical strain, repeated action, or fatigue can change safety risk.

It does not authorize real production action. It is not legal advice, not a complete regulation set, and not a substitute for a stunt coordinator, safety officer, production safety process, permits, performer consent, training, rehearsal, rigging, medical support, or applicable local/federal rules.

## Source Observations

- The CSATF page identifies Safety Bulletins as industry labor-management safety committee recommendations for motion picture and television work.
- The page states the guidelines are not binding laws or regulations, and that applicable state, federal, and local regulations override them.
- Bulletin coverage includes `Stunts`, `Specialized Activities`, edged/piercing/projectile props, and long or successive takes.
- The local use is source-dated safety vocabulary only: it can mark risk and route review, but cannot clear a real stunt.

## Prompt-Safe Translation

| source signal | prompt-safe field | allowed use | blocked use |
| --- | --- | --- | --- |
| stunts / specialized activities | `safety_boundary` | mark as `simulated_action_only` and name risk type | instruct real actors to perform the action |
| fall, impact, fight, chase, weapon-like prop | `action_contract`, `avoid_items` | design visible screen action and camera readability | claim the action is safe to perform |
| long/successive takes | `blocking_contract`, `clip_density` | split action, reduce repeated strain, or route to previs | require exhausting repeated takes as prompt instruction |
| projectile/edged/piercing prop | `prop_state_continuity`, `rights_clearance_contract` when relevant | name prop state and keep it simulated | tell performers to use real hazardous objects |

## Do Not Infer

- Do Not Infer real-world safety clearance from an AI-video prompt.
- Do Not Infer stunt coordination, legal compliance, permits, or performer consent from source-dated safety notes.
- Do Not Infer a generated action reference is safe for a real actor, vehicle, weapon, fall, fire, water, animal, rig, or long take.
- Do Not Infer that a safety bulletin replaces a stunt coordinator, production safety officer, department head, union/guild procedure, or applicable regulation.

## Local Routing

| user asks | route |
| --- | --- |
| "这个摔打、打斗或长镜头动作可以直接让演员照做吗？" | [[30_Production_Frameworks/action-safety-to-prompt-map|Action Safety To Prompt Map]] |
| AI-video fight, fall, impact, chase, long take, or weapon-like prop | add `safety_boundary` and `simulated_action_only` to the shot contract |
| real performer action, set safety, stunt permission, or legal/regulatory claim | block inside Skill KB output and route outside prompt execution to real production safety review |
| complex group motion with collision or occlusion risk | pair with [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]] and [[30_Production_Frameworks/blocking-performance-camera-map|Blocking Performance Camera Map]] |

## Target Skills

- `cinematic-director`: must separate screen action design from real performer permission.
- `dc-master`: must carry `safety_boundary` through storyboard rows when action risk is present.
- `yu-seedance-director`: may compile simulated action only after the safety boundary is explicit.

