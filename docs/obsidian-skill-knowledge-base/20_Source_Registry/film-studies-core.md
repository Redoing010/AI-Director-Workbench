# Film Studies Core

tags: #film-studies #cinematography #editing #sound #mise-en-scene

## Source Anchors

| source | URL | use |
| --- | --- | --- |
| Yale Film Analysis Guide | https://filmanalysis.yale.edu/ | canonical film vocabulary for mise-en-scene, cinematography, editing, sound, analysis |
| Yale Mise-en-scene Space | https://filmanalysis.yale.edu/mise-en-scene/ | deep/shallow space, frontality, offscreen space, decor, costume, acting, and staging-as-relationship vocabulary |
| local `film-language-taxonomy.md` | `/Users/yu/.codex/skills/cinematic-director/references/film-language-taxonomy.md` | Chinese film-language vocabulary |
| local `hollywood-continuity.md` | `/Users/yu/.codex/skills/dc-master/references/hollywood-continuity.md` | continuity, axis, eyeline, action match |

## Knowledge Blocks

### Mise-en-scene

Use for:

- decor;
- space;
- costume;
- actor blocking;
- lighting;
- composition.

Skill implication: do not write "cinematic" as a visual answer. Name what is placed before the camera and why.

### Blocking And Staging

Use for:

- deep or shallow spatial relation;
- foreground, midground, background, and offscreen pressure;
- actor path and movement cue;
- stage business;
- mark or anchor;
- camera-actor coordination.

Skill implication: `blocking_contract` should come before `camera_contract` when body movement, distance, or occlusion determines whether the shot can be read.

### Cinematography

Use for:

- shot scale;
- angle and level;
- lens feel and depth of field;
- exposure and contrast;
- camera movement;
- frame edge and subject placement.

Skill implication: `camera_contract` must be reasoned from the dramatic task.

### Editing

Use for:

- continuity;
- shot/reverse-shot;
- eyeline match;
- match on action;
- cross-cutting;
- duration and rhythm.

Skill implication: a generated clip still needs a clean endpoint and edit handoff.

### Sound

Use for:

- synchronous sound;
- direct sound;
- sound bridge;
- offscreen sound;
- voice-over;
- sound perspective.

Skill implication: if the user forbids music/ambience, final prompts must explicitly preserve only allowed synchronous sound.

## Mapping To Skills

| concept | skill owner |
| --- | --- |
| dramatic task -> shot size/camera/light | `cinematic-director` |
| blocking/staging -> actor path/camera relation | `cinematic-director`, `dc-master`, `yu-seedance-director` |
| continuity, axis, eyeline | `cinematic-director`, `dc-master` |
| light source and exposure realism | `cinematic-deoil` |
| clip endpoint and edit continuation | `yu-seedance-director` |

## Patch Idea

Add a short source note to `cinematic-director` and `cinematic-deoil` that the vault contains canonical film-language references, but do not embed long film-study excerpts in SKILL.md.
