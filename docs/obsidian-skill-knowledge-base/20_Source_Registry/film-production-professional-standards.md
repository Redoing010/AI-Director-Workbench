# Film Production Professional Standards

tags: #film-production #professional-standards #delivery #qc

## Local Source

- external reference: `external-sources/seedance-2.0/references/pro-filmmaking-standards.md`
- supporting local protocol: `docs/superpowers/specs/2026-07-05-ai-director-os-development-manual-design.md`
- policy watch: https://www.congress.gov/bill/119th-congress/senate-bill/1367 (`NO FAKES Act of 2025`, checked 2026-07-06)
- AI/copyright hub: https://www.copyright.gov/ai/ (`US Copyright Office AI Initiative`, checked 2026-07-06)
- AI registration guidance: https://www.copyright.gov/ai/ai_policy_guidance.pdf (`USCO AI Registration Guidance`, checked 2026-07-06)
- derivative-work reference: https://www.copyright.gov/circs/circ14.pdf (`USCO Derivative Works Circular 14`, checked 2026-07-06)
- open-license reference: https://creativecommons.org/cc-licenses/ (`Creative Commons Licenses`, checked 2026-07-06)
- color management reference: https://docs.acescentral.com/ (`ACES Documentation`, checked 2026-07-06)
- standards reference: https://www.smpte.org/standards/aces-standards (`SMPTE ACES Standards Suite`, checked 2026-07-06)
- metadata reference: https://docs.acescentral.com/amf/specification/ (`ACES Metadata File`, checked 2026-07-06)
- transform reference: https://docs.acescentral.com/clf/introduction/ (`Common LUT Format`, checked 2026-07-06)
- output-transform reference: https://docs.acescentral.com/system-components/output-transforms/technical-details/rendering-overview/ (`ACES Output Transform Structure`, checked 2026-07-06)
- pipeline tooling reference: https://opencolorio.org/ (`OpenColorIO`, checked 2026-07-06)
- audio delivery reference: https://tech.ebu.ch/publications/r128/ (`EBU R 128`, checked 2026-07-06)
- action safety reference: https://www.csatf.org/production-affairs-safety/safety-bulletins/ (`Contract Services Safety Bulletins`, checked 2026-07-06)

## Production Spine

```text
brief
-> pre-production
-> generation plan
-> review loop
-> post plan
-> delivery/QC
```

## Role Output Matrix

| role | AI Director OS artifact |
| --- | --- |
| director | treatment, scene beat, performance intent, shot endpoint, review note |
| DP / cinematographer | shot contract, lens feel, camera support, movement, blocking, lighting continuity |
| editor | select plan, cut point, handles, continuity handoff, textless needs |
| producer / agency | client brief, approval gate, rights map, risk log, variant plan |
| colorist | color intent, show-look note, HDR/SDR caveat, product-color check |
| sound team | dialogue, ambience, SFX, music, stems, M&E, loudness target |
| localization | subtitle, SDH, forced narrative, dubbing guide, cultural notes |
| delivery/QC | frame rate, aspect ratio, crop, color, loudness, captions, metadata, naming |

## Action Safety Boundary

- Contract Services Safety Bulletins are source-dated production safety guidance for areas such as stunts, specialized activities, weapon-like props, and long/successive takes.
- They are not legal advice, not a complete regulation set, and not a substitute for stunt coordinator, safety officer, production safety review, permits, performer consent, or applicable regulations.
- AI-video prompts may design `simulated_action_only` screen action, but must not become real performer instructions.
- Professional packages should carry `action_safety_boundary` / `safety_boundary` whenever a fall, fight, impact, weapon-like prop, vehicle, fire, water, animal, rig, or long/successive take enters the workflow.
- Route detailed action-risk translation through [[30_Production_Frameworks/action-safety-to-prompt-map|Action Safety To Prompt Map]].

## Performance Consent Boundary

- Intimacy, nudity, kissing, simulated sex, body contact, and hyper-exposed performance require a `performance_consent_boundary` before prompt compression.
- AI-video prompts may stage fictional screen intimacy, but must not become real performer instructions, nudity agreements, closed-set approval, intimacy coordinator approval, or real-world consent claims.
- Route detailed intimacy/contact translation through [[30_Production_Frameworks/performance-consent-to-prompt-map|Performance Consent To Prompt Map]].

## Color Management Boundary

- ACES is a professional color management and interchange reference, not a text-prompt magic word.
- Prompt work may record color intent, show-look notes, motivated exposure choices, HDR/SDR caveats, product-color sensitivity, and archive/delivery separation.
- Professional packages should use `color_pipeline_contract` when ACES, AMF, CLF/LUT, output transforms, OpenColorIO, HDR/SDR, archive, or delivery QC is mentioned.
- Delivery claims require a real pipeline with transforms, metadata, mastering target, viewing environment, and QC evidence.
- `color_pipeline_boundary` belongs in the shot package when color continuity or client/product color matters, but it must stay separate from provider/model capability claims.
- Route detailed color pipeline handoff through [[30_Production_Frameworks/color-pipeline-delivery-map|Color Pipeline Delivery Map]].

## Audio Delivery Boundary

- EBU R 128 is an audio loudness recommendation, not a prompt-generation guarantee.
- Prompt work may record sound role, sync-only policy, silence policy, dialogue/source constraints, and intended delivery audio notes.
- Delivery claims for LUFS, loudness range, true peak, stems, M&E, or final mix compliance require measured audio and platform-specific QC evidence.

## Skill Implications

- `cinematic-director` must return production objects before final prompt when the request is professional production, film, commercial, or client workflow.
- `yu-seedance-director` compiles only the current generation prompt, not the delivery package.
- `cinematic-deoil` can flag picture/QC failures but does not certify delivery.
- `dc-master` should preserve show-look and color-continuity notes across storyboard rows without claiming ACES delivery compliance.
- `dc-master`, `cinematic-director`, and `yu-seedance-director` must preserve action safety boundary language when compiling simulated high-risk action.
- `dc-master`, `cinematic-director`, `cinematic-deoil`, and `yu-seedance-director` must preserve performance consent boundary language when compiling intimacy, nudity, kissing, simulated sex, body contact, or hyper-exposed performance.
- Future system layers should separate prompt QC from delivery QC.

## AI Likeness Boundary

- Real-person face, voice, body performance, or celebrity resemblance requires an explicit rights/authorization state before prompt compilation.
- Digital replica policy sources are tracked as volatile legal-policy evidence only; they are not legal advice or proof of clearance.
- If authorization is unclear, route the asset through [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]] and keep identity, voice, and protected likeness out of generated outputs.
- Professional packages should carry `rights_clearance_contract` whenever a reference asset, public-domain/open-license claim, AI-generated material disclosure, derivative-work risk, digital replica, voice, logo, brand, character, song, or likeness enters the workflow.
- Route detailed rights and provenance checks through [[30_Production_Frameworks/rights-clearance-reference-map|Rights Clearance Reference Map]] before assigning reference roles.

## Out Of Scope For Current MVP

The current project MVP remains text-first and shot-by-shot. It does not directly generate images/videos or certify delivery. This note is for future skill and product expansion.
