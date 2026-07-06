# Action Safety To Prompt Map

tags: #action-safety #prompt-safe-translation #source-dated #obsidian #skills #zh

status: action_safety_prompt_map_v1

## Purpose

Map Chinese action-safety questions to source-dated claim routing, craft terms, and shot-contract fields.

Canonical routing phrase:

`source claim action safety boundary stunt safety real performer permission fall fight long successive takes weapons prompt not real shoot instruction`

## Core Rule

AI-video action prompts may design simulated screen action. They must not become real shoot instructions.

Every fall, fight, impact, chase, weapon-like prop, vehicle, fire, water, animal, rig, or long/successive take request needs an `action_safety_boundary` before prompt compression.

Risk keywords for retrieval: falls, fight, weapons, long/successive takes, stunt safety, real performer permission, prompt not real shoot instruction.

## Required Fields

```json
{
  "safety_boundary": {
    "simulated_action_only": true,
    "risk_type": [],
    "real_performer_instruction_blocked": true,
    "production_safety_review_route": "outside_ai_video_prompt_execution",
    "do_not_infer": [
      "No real-world stunt permission from prompt text.",
      "No legal, regulatory, stunt, or set-safety clearance from source-dated notes."
    ]
  }
}
```

## Translation Table

| Chinese task phrase | first route | field output | prompt-safe wording | reject |
| --- | --- | --- | --- | --- |
| "演员可以直接照做吗" | `CLAIM-ACTION-SAFETY-IS-NOT-PROMPT-PERMISSION` | `safety_boundary` | "仅作为 AI 视频模拟动作；真实执行需另行生产安全审查" | "让演员直接照做" |
| "摔打/坠落/撞击" | `action_safety_boundary` | `action_contract`, `avoid_items` | "screen-simulated fall/impact, no real-performer instruction" | "perform the fall for real" |
| "打斗/追逐/武器" | `action_safety_boundary` + `prop_state_continuity` | `blocking_contract`, `prop_state_continuity` | "simulated fight path, prop is story object only" | "use a real weapon or unsafe contact" |
| "长镜头连续动作" | `action_safety_boundary` + `clip_density` | `blocking_contract`, `clip_density` | "split action if density or repeated strain is high" | "repeat exhausting takes until perfect" |
| "复杂多人碰撞风险" | `motion_previs_boundary` | `previs_reference_contract` | "previs controls motion/timing/spacing only" | "reference video proves real-world safety" |

## Shot Contract Insert

```text
safety_boundary:
  simulated_action_only: true
  risk_type: [fall | fight | impact | weapon_like_prop | vehicle | fire | water | long_successive_take]
  real_performer_instruction_blocked: true
  production_safety_review_route: outside_ai_video_prompt_execution
  prompt_allowed: describe visible simulated screen action, spacing, timing, and endpoint
  prompt_forbidden: instruct actors, stunt performers, crew, or users to perform hazardous action
```

## Target Skill Behavior

- `cinematic-director`: decide whether the action is story-necessary, split dense action, and add `safety_boundary`.
- `dc-master`: keep `safety_boundary` visible in storyboard/action rows.
- `yu-seedance-director`: compile only simulated action wording and preserve `real_performer_instruction_blocked`.

## Do Not Infer

- Do Not Infer real performer permission from a cinematic action prompt.
- Do Not Infer stunt coordination, set safety, legal compliance, permits, training, or consent from CSATF source notes.
- Do Not Infer that Blender previs, generated reference video, or AI-video output proves an action is safe for real production.
- Do Not Infer long/successive takes are acceptable just because the prompt can describe them.

## Validation

```bash
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_source_claim_registry.py
python3 scripts/validate_obsidian_craft_term_registry.py
```
