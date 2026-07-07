# cinematic-director

tags: #skill #director #shot-contract #film-language

## Source

- installed skill: `/Users/yu/.codex/skills/cinematic-director/SKILL.md`
- workspace upgrade copy: `skill-upgrades/cinematic-director/SKILL.md`
- key workspace docs:
  - `docs/ai-video-creative-base-protocol-v1.md`
  - `docs/project-film-language-routing-v1.md`
  - `director-matrices/film-language-decision-matrix.v1.json`
  - `schemas/shot-contract.schema.json`

## Current Role

`cinematic-director` is the upstream director layer. It diagnoses project type, blocker layer, dramatic purpose, visible change, film language, performance, continuity, and the next best handoff before any model prompt is written.

## Strong Capabilities

- `Project Diagnosis Card` entry discipline.
- `shot_existence_test` and `visible_change_required`.
- Shot contract generation.
- Film-language decision matrix routing.
- Continuation beat gate: accepted `observed_end_state` overrides planned endings.
- Skill routing to asset, execution, or QC layers.

## Current Gaps

From the local gap analysis:

- Some protocol markers still need human director review.
- It needs evidence that independent calls will self-apply `Project Diagnosis Card`, beat split, and future-beat quarantine without main-agent prompting.
- It can still be pressured by the user into direct prompt output before all gates are locked.

## Optimization Direction

Make it the stable OS router:

```text
raw idea / script / storyboard / generated-take note
-> Project Diagnosis Card
-> Story / Intent
-> Director / Film Language
-> Shot Contract
-> Handoff
```

It should not own:

- production asset design: `shengtu-director`
- Seedance compilation and state: `yu-seedance-director`
- light/skin realism QC: `cinematic-deoil`
- runtime/API execution: `seedance-2-operator`

## Patch Queue

Blocked by gate. Proposed minimal patch only:

1. Add a short `Obsidian Knowledge Base Anchor` pointing to this vault after it is accepted.
2. Strengthen `performance_microbeat_gate` with acting-objective vocabulary from [[20_Source_Registry/performance-acting-core|Performance Acting Core]].
3. Add `Motion Previs Gate` as an optional handoff when a shot has complex camera path, fragile spatial blocking, or repeated prompt-only failure.

## Validation Need

- `REG-001`: human decision.
- `REG-009`: human decision.
- A future independent test should confirm it chooses split/continuation correctly for a 5-second clip with future UI leakage risk.
