# Reference Role Boundary Matrix

tags: #reference-roles #asset-boundary #seedance

## Purpose

Prevent reference pollution by giving each reference asset one primary job and clear exclusions.

## Matrix

| asset type | controls | must_not_control |
| --- | --- | --- |
| identity image | face, age, hair, body type, wardrobe identity | scene, full action, final lighting, camera path |
| wardrobe image | garment shape, color, material, fit | face, body proportions, story state |
| pose image | body orientation, hand/limb silhouette, weight | identity, clothing detail, environment |
| prop image | prop geometry, material, scale, contact surfaces | actor face, full space, camera style |
| environment image | geography, entrances, exits, scale, material zones | identity, costume, action endpoint |
| style image | palette, grain, texture, graphic treatment | identity, story facts, exact camera movement |
| first frame | current clip start state | future action, later story result, full clip timing |
| last frame | current clip endpoint | canon before acceptance, mid-clip motion |
| video reference | motion, camera rhythm, timing, blocking | identity, logo, protected likeness, final style unless assigned |
| audio reference | tempo, rhythm, ambience, delivery tone | voice identity, song rights, likeness authorization |
| real-person likeness reference | authorization-verified identity constraints only | unlicensed celebrity face, voice clone, impersonation, or digital replica |
| Blender blockout | camera path, spatial layout, blocking, timing | final light, style, identity, text, canon state |
| production design board | set geography, material palette, prop continuity, costume continuity, graphic text zones | actor identity, protected logos, exact camera path, final lighting, story outcome |
| UI/text reference | exact screen content for post/reference only | actor identity, scene lighting, physical camera |

## Contract Shape

```json
{
  "asset_id": "",
  "asset_type": "",
  "rights_clearance_contract": {},
  "controls": [],
  "must_not_control": [],
  "authorization_state": "owned | licensed | public_domain | user_provided | unclear",
  "active_workflow": "T2V | I2V | V2V | R2V | FLF2V | edit | extend | post",
  "risk_notes": []
}
```

## Hard Rules

- Run [[30_Production_Frameworks/rights-clearance-reference-map|Rights Clearance Reference Map]] before assigning reference roles when the asset includes real-person likeness, voice, copyrighted design, logo, UI, song, public-domain/open-license claim, Creative Commons license, or AI-generated material.
- A reference can be layered only when the tradeoff is explicit.
- Real-person, voice, brand, logo, song, or protected IP references need authorization and surface support.
- For digital replica or protected-likeness questions, treat https://www.congress.gov/bill/119th-congress/senate-bill/1367 as a volatile policy-watch source, not legal clearance.
- Accepted previous footage controls actual opening state, not permanent design.
- Planned last frames are not canon until generated and accepted.

## Blender Motion Previs Query Anchors

When a query says Blender motion previs, camera path, timing, blocking, spatial layout, or reference video, route the reference-role check here after [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]].

Blender blockout may control `camera_path`, `timing`, `blocking`, and `spatial_layout`; it must_not_control `identity`, `final_style`, `final_light`, `text`, `canon_state`, or `story_outcome`.

## Local Owners

- `shengtu-director`: creates and labels asset/reference packages.
- `yu-seedance-director`: compiles reference role maps into current clip packages.
- `cinematic-director`: decides which references are needed.
- `cinematic-deoil`: diagnoses reference-caused gloss/light pollution.
