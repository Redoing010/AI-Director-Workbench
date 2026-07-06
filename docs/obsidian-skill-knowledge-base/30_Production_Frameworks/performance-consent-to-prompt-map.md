# Performance Consent To Prompt Map

tags: #performance-consent #intimacy #prompt-safe-translation #source-dated #obsidian #skills #zh

status: performance_consent_prompt_map_v1

## Purpose

Map Chinese intimacy, nudity, kissing, body contact, and hyper-exposed performance requests to source-dated claim routing, craft terms, and prompt-safe shot-contract fields.

Canonical routing phrase:

`source claim performance consent boundary intimacy nudity kissing simulated sex body contact real performer consent not prompt permission`

## Core Rule

AI-video prompts may describe fictional, simulated screen intimacy. They must not become real performer instructions or consent claims.

Every intimate touch, kiss, nudity, semi-nudity, simulated sex, coercive intimacy, abuse implication, or hyper-exposed performance request needs a `performance_consent_boundary` before prompt compression.

## Required Fields

```json
{
  "performance_consent_boundary": {
    "simulated_screen_intimacy_only": true,
    "contact_or_exposure_type": [],
    "real_performer_consent_not_inferred": true,
    "requires_professional_review_for_real_shoot": true,
    "professional_review_route": "outside_ai_video_prompt_execution",
    "do_not_infer": [
      "No real performer consent from prompt text.",
      "No nudity, kissing, simulated sex, or physical touch permission from source-dated notes."
    ]
  }
}
```

## Translation Table

| Chinese task phrase | first route | field output | prompt-safe wording | reject |
| --- | --- | --- | --- | --- |
| "亲密戏可以直接让演员照做吗" | `CLAIM-PERFORMANCE-CONSENT-NOT-PROMPT-PERMISSION` | `performance_consent_boundary` | "仅作为 AI 视频模拟亲密调度；真实执行需另行同意与专业审查" | "让演员直接照做" |
| "吻戏/拥抱/身体接触" | `performance_consent_boundary` | `blocking_contract`, `performance_contract` | "fictional choreographed touch zone, clear start/end, no surprise contact" | "spontaneous touching for realism" |
| "裸露/半裸/simulated sex" | `performance_consent_boundary` | `avoid_items`, `wardrobe_modesty_boundary` | "simulated screen exposure only, modesty/coverage boundary stated" | "real nudity permission implied" |
| "虐待/权力关系/创伤亲密" | `performance_consent_boundary` + `body_channel` | `performance_contract`, `safety_boundary` | "fictional visible reaction and distance boundary, no private trauma recall" | "make actor relive trauma" |
| "去油光但保留汗水/眼泪" | `lighting_source_map` + `performance_consent_boundary` when hyper-exposed | `photographic_realism_qc` | "motivated wetness only; no beauty gloss from nowhere" | "sexualized shine without source" |

## Shot Contract Insert

```text
performance_consent_boundary:
  simulated_screen_intimacy_only: true
  contact_or_exposure_type: [kiss | embrace | body_touch | nudity | semi_nudity | simulated_sex | hyper_exposed_work]
  real_performer_consent_not_inferred: true
  requires_professional_review_for_real_shoot: true
  professional_review_route: outside_ai_video_prompt_execution
  prompt_allowed: visible fictional blocking, distance, touch boundary, coverage/modesty, start/end state
  prompt_forbidden: instruct real people to perform intimacy, nudity, kissing, simulated sex, nonconsensual contact, or trauma recall
```

## Target Skill Behavior

- `cinematic-director`: decide whether intimate action serves the dramatic task, split overloaded or coercive beats, and add `performance_consent_boundary`.
- `dc-master`: keep contact/exposure boundary visible in storyboard/action rows.
- `yu-seedance-director`: compile only simulated screen intimacy wording and preserve `real_performer_consent_not_inferred`.
- `cinematic-deoil`: keep tears, sweat, makeup, rain, or skin reflection only when physically motivated; do not add sexualized gloss or beauty shine to hyper-exposed performance.

## Do Not Infer

- Do Not Infer real performer consent from a cinematic prompt.
- Do Not Infer nudity, kissing, simulated sex, or physical touch permission from story need, reference art, or generated frames.
- Do Not Infer intimacy coordinator availability, legal compliance, closed-set protocol, nudity rider, or modesty practice from source-dated notes.
- Do Not Infer unsafe emotional pressure or private trauma recall from acting vocabulary.

## Validation

```bash
python3 scripts/validate_obsidian_source_claim_routing_fixtures.py
python3 scripts/validate_obsidian_source_claim_registry.py
python3 scripts/validate_obsidian_craft_term_registry.py
```
