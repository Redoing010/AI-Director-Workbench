# Cinematography Core

tags: #cinematography #film-language #camera-contract

checked: 2026-07-05

## Source Anchors

| source | URL or path | source status | local use |
| --- | --- | --- | --- |
| Yale Film Analysis Guide | https://filmanalysis.yale.edu/ | academic vocabulary source | shot scale, framing, focus, movement, exposure, contrast |
| American Society of Cinematographers | https://theasc.com/about/ | professional organization source | cinematography as art, craft, technical practice, and professional role |
| CineTechBench | https://arxiv.org/abs/2505.15145 | research paper, model benchmark | AI-video evaluation dimensions for camera language |
| local film-language taxonomy | `/Users/yu/.codex/skills/cinematic-director/references/film-language-taxonomy.md` | installed local skill reference | Chinese-first camera vocabulary and prompt-safe usage notes |

## Core Variables

Use cinematography as a decision system, not as style decoration.

| variable | prompt-safe meaning |
| --- | --- |
| `shot_scale` | how much body/space is visible and why |
| `angle_level` | camera height and power relation |
| `composition` | subject placement, negative space, foreground/midground/background |
| `camera_movement` | motivated motion with start, path, and endpoint |
| `lens_feel` | wide, normal, telephoto, compression, distortion, proximity |
| `focus_depth` | attention routing through depth of field or focus shift |
| `lighting_contrast` | source, direction, quality, contrast, exposure consequence |
| `color_palette` | story color, continuity color, accent color |
| `frame_boundary` | what is included, excluded, hidden, or revealed |

## AI-Video Implication

CineTechBench treats shot scale, shot angle, composition, camera movement, lighting, color, and focal length as distinct cinematographic dimensions. Local skills should therefore avoid a single generic `cinematic` flag and instead expose the subset needed for the current shot.

## Skill Ownership

| task | owner |
| --- | --- |
| choose camera grammar from dramatic purpose | `cinematic-director` |
| design long-form storyboard camera logic | `dc-master` |
| compile camera fields into current Seedance prompt | `yu-seedance-director` |
| diagnose fake lighting or exposure defects | `cinematic-deoil` |

## Patch Queue Signal

Future patch should add a short `cinematography_contract_gate` to `cinematic-director`: every nontrivial camera move needs dramatic justification, visible endpoint, and continuity consequence.
