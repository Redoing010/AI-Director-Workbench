# Production Design Core

tags: #production-design #mise-en-scene #costume #props #continuity

checked: 2026-07-06

## Source Anchors

| source | URL or path | source status | local use |
| --- | --- | --- | --- |
| Yale Film Analysis Guide | https://filmanalysis.yale.edu/ | academic vocabulary source | mise-en-scene, setting, props, costume, color, figure behavior |
| Art Directors Guild | https://adg.org/ | professional organization source | production design, art direction, set design, model making, illustration, visual research/reference, physical and digital set elements |
| Costume Designers Guild | https://costumedesignersguild.com/what-is-costume-design/ | professional organization source | costume as visual storytelling, identity, era, status, emotional state, continuity, research, fitting, and character transformation |

## Core Variables

| variable | prompt-safe meaning |
| --- | --- |
| `production_design_contract` | the set, costume, prop, material, graphic, and continuity decisions needed for the shot |
| `set_geography` | entrances, exits, levels, obstacles, usable surfaces, and subject-to-space relationship |
| `material_palette` | surfaces and textures that change light, contact, age, and world logic |
| `prop_continuity` | object identity, position, hand contact, damage, ownership, and endpoint state |
| `costume_continuity` | garment identity, fit, wear, damage, dirt, wetness, rank/status signal, and change over time |
| `graphic_text_elements` | signs, labels, screens, documents, insignia, and diegetic readable design |
| `background_world_logic` | extras, clutter, tools, dressing, and environmental evidence that support the story without stealing focus |
| `reference_board_boundary` | what a design board controls and what it must not control |

## Contract Shape

```json
{
  "production_design_contract": {
    "set_geography": "",
    "entrances_exits": [],
    "material_palette": [],
    "prop_continuity": [],
    "costume_continuity": [],
    "graphic_text_elements": [],
    "background_world_logic": "",
    "reference_board_boundary": {
      "controls": [],
      "must_not_infer": []
    }
  }
}
```

## Prompt-Safe Translation Rules

- Convert "beautiful art direction" into specific set geography, material zones, prop states, costume states, and graphic-text rules.
- Costume notes must answer who the character is in this moment: identity, work, status, era, emotional mask, weather/contact state, and continuity.
- Prop notes must lock contact surfaces, hand ownership, damage, orientation, readable text, and endpoint state.
- Production design boards control space, materials, props, costumes, and graphic details only when explicitly assigned.
- Do not let a production design board control actor identity, protected logos, final camera path, final lighting, story outcome, or generated canon.

## Skill Ownership

| task | owner |
| --- | --- |
| decide what the world must communicate | `cinematic-director` |
| preserve world/design continuity across storyboard rows | `dc-master` |
| compress design state into current clip prompts | `yu-seedance-director` |
| diagnose material/light/skin conflicts caused by design references | `cinematic-deoil` |

## Patch Queue Signal

Future patches should add a compact `production_design_contract` field to shot packages when set geography, props, costume, material continuity, or graphic text can affect generation quality.
