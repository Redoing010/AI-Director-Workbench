# Production Design To Prompt Map

tags: #production-design #prompt-map #mise-en-scene #props #costume

## Purpose

Convert production design and costume decisions into executable shot fields without turning them into decorative style words.

## Decision Order

```text
dramatic_purpose
-> world_information_required
-> set_geography
-> material_palette
-> prop_state
-> costume_state
-> graphic_text_elements
-> background_world_logic
-> reference_board_boundary
-> endpoint_continuity
```

## Contract Shape

```json
{
  "mise_en_scene_contract": {
    "world_information_required": "",
    "set_geography": "",
    "material_palette": [],
    "prop_state": [],
    "costume_state": [],
    "graphic_text_elements": [],
    "background_world_logic": "",
    "reference_board_boundary": {
      "controls": [],
      "must_not_infer": []
    },
    "endpoint_continuity": ""
  }
}
```

## Bad To Better

Bad:

```text
great production design, detailed costume, cinematic props
```

Better:

```text
small clinic back room with one blocked rear exit, chipped green enamel cabinet at frame left, wet paper chart in the actor's right hand, nurse coat creased at the elbows with a dark cuff stain that must remain through the endpoint.
```

## Rules

- Every set detail must either reveal story information, support blocking, preserve continuity, or affect light/material behavior.
- `prop_state` must record ownership, contact, orientation, damage, readable text, and endpoint state when the prop matters.
- `costume_state` must record identity/status/era plus continuity changes such as dirt, wetness, blood, scorch, aging, or missing pieces.
- `graphic_text_elements` must be explicit when signs, UI, documents, insignia, or labels are part of evidence.
- `must_not_infer` must forbid protected logos, copied production designs, unauthorized uniforms/insignia, actor identity, camera path, final lighting, and story outcome unless separately assigned.
- Route design-board reference leakage through [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]].

## Skill Integration

| skill | use |
| --- | --- |
| `cinematic-director` | decide why the world detail exists and what it must reveal |
| `dc-master` | keep set, prop, costume, and material continuity across storyboard rows |
| `yu-seedance-director` | compress current-clip design state into concise prompt fields |
| `cinematic-deoil` | flag material, fabric, surface, wetness, or shine that breaks physical lighting |
