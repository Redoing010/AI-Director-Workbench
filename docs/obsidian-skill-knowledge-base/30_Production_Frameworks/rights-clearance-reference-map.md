# Rights Clearance Reference Map

tags: #rights #reference-roles #clearance #provenance #skill-routing

## Purpose

Convert rights, authorization, provenance, and AI-generated-material checks into a reusable `rights_clearance_contract` before assets are assigned reference roles or compiled into prompts.

## Decision Chain

```text
asset_or_reference_request
-> provenance_record
-> rights_clearance_contract
-> reference_role_boundary
-> prompt_or_shot_contract
-> review_or_blocked_use
```

## Contract Shape

```json
{
  "rights_clearance_contract": {
    "provenance_record": {
      "source_url_or_path": "",
      "creator_or_rightsholder": "",
      "asset_origin": "",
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

## Routing Rules

| condition | action |
| --- | --- |
| source/provenance is missing | set `authorization_state: unclear`; block use as identity, voice, logo, artwork, song, or protected design |
| real-person likeness, voice, or digital replica is requested | require explicit permission and record `digital_replica_risk` |
| copyrighted or third-party work is used as reference | record `derivative_work_risk`; do not treat new output as cleared |
| Creative Commons asset is used | record license name, attribution, commercial-use, derivative, and ShareAlike terms |
| AI-generated output is claimed as ownable deliverable | record `human_authorship_claim` and `ai_generated_material_disclosure` |
| rightsholder, license, scope, territory, or expiration is unclear | keep use blocked or route to human/legal review |
| rights are cleared for narrow role only | pass only allowed controls to [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]] |

## Reference Role Boundary

| asset type | rights gate before role mapping |
| --- | --- |
| identity image | explicit identity/likeness authorization |
| voice or audio reference | voice authorization and music/sound recording rights check |
| logo, UI, brand, poster, artwork | rightsholder or licensed-use evidence |
| costume/prop/set reference | copyright, trademark, design, brand, and source provenance check |
| public-domain source | jurisdiction/date/source evidence; new additions remain separate |
| Creative Commons source | exact license terms and attribution record |
| AI-generated source | generator/source record and human authorship/disclosure boundary |
| user-provided asset | record user-provided status but do not infer clearance beyond the user's representation |

## Skill Handoffs

| target | handoff |
| --- | --- |
| `cinematic-director` | decide whether the shot can proceed without restricted references or needs a generic/original substitute |
| `shengtu-director` | create original replacement assets and label allowed controls |
| `yu-seedance-director` | compile only rights-cleared reference roles into current clip prompt |
| `cinematic-deoil` | flag style/likeness/reference contamination that masquerades as lighting or skin polish |
| `dc-master` | preserve rights caveats across storyboard and production package rows |

## Failure Modes

- A search-result image is treated as cleared because it is downloadable.
- A CC BY-NC asset enters a commercial pitch or paid client deliverable.
- A CC BY-ND image is animated, restyled, extended, or used as motion/reference transformation.
- A celebrity or private person is described indirectly to bypass likeness checks.
- A copyrighted costume, logo, song, poster, UI, or character is copied into a "reference role".
- AI-generated material is claimed as fully human-authored without a human contribution record.
