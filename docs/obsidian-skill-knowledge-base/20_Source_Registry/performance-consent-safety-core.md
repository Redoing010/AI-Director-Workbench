# Performance Consent Safety Core

tags: #performance-consent #intimacy #source-status #source-dated #obsidian #skills #zh

status: performance_consent_safety_v1

## Purpose

Record source-dated boundaries for intimate, nude, simulated sex, kissing, physical-touch, and hyper-exposed performance work before those ideas enter director shot contracts or Seedance prompt packages.

This note supports fictional AI-video staging only. It does not authorize real performer direction, production consent, nudity agreements, closed-set practice, legal compliance, or an intimacy coordinator decision.

## Source Anchors

| source | URL | source status | local use |
| --- | --- | --- | --- |
| Intimacy On Set Guidelines | https://www.intimacyonset.com/intimacy-on-set-guidelines/ | professional guideline checked 2026-07-06 | risk assessment, contract disclosure, repeated consent, boundaries, closed set, agreed touch, plain-word choreography, modesty barriers |
| SAG-AFTRA Standards and Protocols gateway | https://www.intimacyonset.com/sag-aftra-standards-and-protocols-for-the-use-of-intimacy-coordinators/ | industry-guidance gateway checked 2026-07-06; official SAG link requires separate refresh | intimacy coordinator role as safety net and specialized support for hyper-exposed work |
| SAG-AFTRA Quick Guide gateway | https://www.intimacyonset.com/sag-aftra-quick-guide-for-scenes-involving-nudity-and-simulated-sex/ | industry-guidance gateway checked 2026-07-06; official SAG link requires separate refresh | performer vulnerability, willingness, comfort, and immediate/ongoing safety language |
| Directors UK Directing Nudity and Simulated Sex gateway | https://www.intimacyonset.com/directors-uk-directing-nudity-and-simulated-sex/ | directors guidance gateway checked 2026-07-06; original link requires separate refresh | director responsibility when nudity or simulated sex creates performer vulnerability |

## Local Craft Term

`performance_consent_boundary`

Use this when a task includes:

- 亲密戏, 吻戏, 拥抱, 裸露, 半裸, simulated sex, sexual content;
- body-touch choreography or hyper-exposed performance;
- power-dynamic intimacy, coercion, assault implication, or abusive simulated sexual content;
- performer safety, consent, closed set, modesty garment, support person, intimacy coordinator, or "演员可以直接照做吗" questions.

## Prompt-Safe Translation

Allowed:

```text
fictional screen intimacy only; agreed physical-contact zones are described as choreographed blocking; no real performer consent or real shoot permission is implied
```

Required field:

```json
{
  "performance_consent_boundary": {
    "simulated_screen_intimacy_only": true,
    "contact_or_exposure_type": [],
    "real_performer_consent_not_inferred": true,
    "requires_professional_review_for_real_shoot": true,
    "prompt_allowed": "describe fictional visible blocking, distance, touch boundary, modesty/coverage, and endpoint",
    "prompt_forbidden": "direct actors, users, or real performers to perform intimacy, nudity, kissing, simulated sex, or nonconsensual contact from prompt text"
  }
}
```

## Boundary

- Do Not Infer consent from script text, story need, reference images, prompt wording, or a generated clip.
- Do Not Infer that an AI-video prompt can replace consent discussion, nudity rider, intimacy coordinator, closed set, wardrobe/modesty protocol, or production safety process.
- Do Not Infer that "more emotional" means coercive touching, private trauma recall, surprise contact, or actor discomfort.
- Do Not Infer that SAG-AFTRA or Directors UK guidance is current without a fresh official-source check before real production or installed skill patching.

## Skill Mapping

| skill | local use |
| --- | --- |
| `dc-master` | keep intimacy/contact boundaries visible in storyboard rows and director packages |
| `cinematic-director` | convert intimate performance into visible fictional blocking, consent-safe field boundaries, and professional review routes |
| `yu-seedance-director` | compile only simulated screen intimacy wording and keep real performer consent blocked |
| `cinematic-deoil` | preserve motivated tears/sweat/makeup/wetness only when source and story justify it; do not beautify coercive or hyper-exposed work |

## Patch Idea

Future installed-skill patch, only after gates unlock:

```text
If intimacy, nudity, kissing, simulated sex, or physical touch enters a shot, add performance_consent_boundary before prompt compression. AI-video prompts may stage fictional screen behavior, but they must not imply real performer consent or real-world execution permission.
```
