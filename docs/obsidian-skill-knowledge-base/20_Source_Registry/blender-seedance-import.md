# Blender + Seedance Import

tags: #blender #seedance #previs #motion-reference

## Local Cache

- path: `external-sources/awesome-blender-seedance-workflow-usecases`
- commit: `11afd4e945fef3a0b368d9c5b5d3756f8f7217c7`
- upstream: https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases
- checked: 2026-07-05

## High-Value Files

| file | import use |
| --- | --- |
| `README.md` | human-readable case taxonomy and quick workflow |
| `blender-seedance-usecase-curated.json` | structured 25-case evidence set |
| `data/primary-use-case-posts.json` | source post details |
| `docs/usecase-originality-audit.md` | curation/originality guard |
| `media/*.mp4` | local visual examples for inspection |

## Case Categories

| category | local framework use |
| --- | --- |
| camera-control | trigger `Motion Previs Gate` when camera path must be exact |
| character-action | use Blender for blocking, poses, timing, and spatial choreography |
| agentic-mcp | future automation path through Blender MCP |
| reference-prompt | clarify what reference video controls and what prompt must still supply |
| production-pipeline | map toolchain boundaries |
| limitations | define when Blender reference reduces dynamism or still needs iteration |

## Stable Lessons To Import

- Blender blockouts can direct camera timing, speed, handheld shake, and spatial layout.
- A start frame can carry look/composition while a Blender reference video carries motion/camera.
- A single reference video can control motion while the generated world/style varies.
- Multi-character and tactical scenes benefit from pose and blocking previs before video generation.
- Prompt-only failure can be repaired with reference control, but reference videos still need prompt reinforcement.

## Do Not Import Blindly

- Blender reference must not control character identity unless explicitly assigned.
- Blender reference must not overwrite final style, final lighting, or story outcome.
- Community X/Twitter examples are workflow evidence, not official API documentation.
- Official Blender camera/keyframe/API documentation only supports constructible previs evidence; see [[20_Source_Registry/blender-official-tooling-core|Blender Official Tooling Core]].
- Media examples are not canon for local projects.

## Local Owner

The local owner is [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]], with handoff to:

- `cinematic-director` for deciding whether previs is needed;
- `shengtu-director` for first-frame/style/asset references;
- `yu-seedance-director` for reference role map and Seedance prompt package;
- future Blender automation layer for `.blend` or viewport export.
