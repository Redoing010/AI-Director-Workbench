# dc-master

tags: #skill #director #storyboard #legacy-core

## Source

- installed skill: `/Users/yu/.codex/skills/dc-master/SKILL.md`
- primary references:
  - `/Users/yu/.codex/skills/dc-master/references/core-methodology.md`
  - `/Users/yu/.codex/skills/dc-master/references/shot-design.md`
  - `/Users/yu/.codex/skills/dc-master/references/hollywood-continuity.md`
  - `/Users/yu/.codex/skills/dc-master/references/storyboard-ai-video-workflow.md`

## Current Role

`dc-master` is the legacy broad director-preproduction skill. It turns scripts, story outlines, references, or revision requests into director treatments, visual bibles, rhythm plans, shot lists, storyboard tables, continuity checks, keyframe prompts, and AI-video prompts.

## Strong Capabilities

- Shanyin-style narrative purpose analysis.
- Six-dimension director tone selection.
- Rhythm planning through beat and shot groups.
- Script audiovisual polishing.
- Shot table generation with continuity and AI-video feasibility checks.
- Practical insistence on visible, shootable action rather than psychological prose.

## Gap Against AI Director OS

`dc-master` is strong as a director workshop, but weaker as an OS component:

- It does not consistently emit `Project Diagnosis Card`.
- It does not treat `shot-contract` as the central machine-readable handoff.
- It lacks explicit `clip-state`, `observed_end_state`, and `retake-verdict` boundaries.
- It can overlap with `cinematic-director`; the OS needs a clear split.

## Recommended Boundary

Use `dc-master` as:

- deep director methodology and storyboard workshop;
- long-form scene rhythm and shot-design reference;
- optional upstream analysis layer when the user explicitly invokes it.

Use `cinematic-director` as the main OS router and shot-contract owner.

## Patch Ideas

Do not patch now. Queue only:

1. Add a short `AI Director OS compatibility` section.
2. State that `dc-master` should hand off structured production work to `cinematic-director` when the workspace contains the AI Director OS protocol.
3. Preserve Shanyin methodology; do not collapse it into a prompt compiler.

## Evidence Need

Before patching, run an independent call where a long-form script fragment must become a `Project Diagnosis Card` plus storyboard table, then verify whether `dc-master` routes correctly instead of writing a generic prompt package.
