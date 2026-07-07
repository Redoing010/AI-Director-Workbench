# Rights Provenance Authorization Core

tags: #rights #provenance #authorization #copyright #likeness

## Purpose

Record source-backed rights, provenance, authorization, and AI-generated-material boundaries for reference assets and generated outputs.

This note is not legal advice. It keeps the skill knowledge base from treating references, likenesses, voices, copyrighted works, CC-licensed media, or AI-generated material as usable merely because they are visually available.

## Source Set

| source | local use | do not infer |
| --- | --- | --- |
| US Copyright Office AI Initiative | current official hub for AI/copyright reports, registration guidance, digital replicas, copyrightability, and training-policy materials | no blanket legal clearance or global law conclusion |
| USCO AI Registration Guidance | human authorship, AI-generated-material disclosure, and registration claim boundary | no statement that generated material is copyrightable without human-authored contribution evidence |
| USCO AI Digital Replicas Report | policy source for realistic voice/appearance replicas and unauthorized digital replica harms | no claim that proposed federal rules are enacted law |
| USCO AI Copyrightability Report | policy source for copyrightability of generative-AI outputs | no substitution for case-specific legal review |
| USCO AI Training Report | policy source for training, licensing, RAG, outputs, and liability discussion | no provider-specific training-data clearance |
| USCO Derivative Works Circular 14 | derivative-work and compilation boundary for preexisting material and new additions | no permission to adapt copyrighted material without authorization |
| Creative Commons Licenses | open-license source for attribution, ShareAlike, NoDerivatives, NonCommercial, and permission-in-advance vocabulary | no assumption that any asset is CC-licensed without source proof |

## Contract Shape

```json
{
  "rights_clearance_contract": {
    "provenance_record": {
      "source_url_or_path": "",
      "creator_or_rightsholder": "",
      "asset_origin": "owned | licensed | public_domain | creative_commons | user_provided | ai_generated | unknown",
      "checked_on": "",
      "evidence_note": ""
    },
    "authorization_state": "cleared | restricted | unclear | blocked",
    "license_terms": {
      "license_name": "",
      "attribution_required": false,
      "commercial_use_allowed": null,
      "derivatives_allowed": null,
      "sharealike_required": false,
      "expiration_or_scope": ""
    },
    "human_authorship_claim": "",
    "ai_generated_material_disclosure": "",
    "digital_replica_risk": "",
    "derivative_work_risk": "",
    "public_domain_or_open_license_boundary": "",
    "blocked_uses": [],
    "review_note": "not legal advice"
  }
}
```

## Prompt-Safe Translation

| risk signal | required action |
| --- | --- |
| real person face, body, voice, or performer-like delivery | require `authorization_state`; route to digital replica review if unclear |
| celebrity, public figure, private person, or named performer | keep identity out unless authorization is explicit |
| copyrighted frame, costume, logo, artwork, prop, song, voice, or character | record provenance and blocked uses before reference mapping |
| CC BY, CC BY-SA, CC BY-NC, CC BY-ND, or CC BY-NC-ND | preserve attribution, commercial-use, derivative, and ShareAlike terms |
| AI-generated output intended for registration or sale | record human authorship contribution and AI-generated material disclosure |
| derivative or compilation workflow | separate preexisting material from new human-authored selection, arrangement, or additions |

## Hard Rules

- `authorization_state: unclear` must block identity, voice, brand, copyrighted artwork, protected costume, song, logo, and digital-replica use.
- Open-license language must be backed by the actual license source, not platform search filters alone.
- NoDerivatives means do not remix, adapt, restyle, animate, extend, or transform the work for generation unless a separate permission exists.
- NonCommercial means do not route the asset into commercial, client, brand, pitch, paid, or monetized output without separate clearance.
- AI-generated material disclosure is separate from reference-asset clearance.
- Human authorship claims must name the human contribution; a prompt alone is not enough evidence.
- Route all ambiguous reference assets through [[30_Production_Frameworks/rights-clearance-reference-map|Rights Clearance Reference Map]] before [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]].
