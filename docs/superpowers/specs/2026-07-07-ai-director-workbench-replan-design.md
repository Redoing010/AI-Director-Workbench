# AI Director Workbench Replan Design

created_on: 2026-07-07
status: stabilization-replan
scope: full product blueprint before new feature work

## 1. Decision

The project should not continue as a generic AI video prompt generator.

The project should be planned as:

```text
AI Director Workbench
AI 视频导演预演与镜头执行系统
```

One sentence:

```text
AI Director Workbench turns scripts, storyboards, scene descriptions, and existing prompts into director-grade Shot Execution Packages, then compiles those packages into model-specific, reviewable AI video production prompts.
```

The primary deliverable is:

```text
ShotExecutionPackage
```

Prompt text is a downstream output, not the product center.

## 2. Current State

Current branch:

```text
codex/skill
```

Current product code status from the stabilization audit:

- `packages/core`: clean
- `apps/api`: clean
- `apps/web`: clean
- tracked diff: none at replan start

Current architecture already contains useful foundations:

- MVP workspace and four-column director workbench UI
- `generation_run` provenance
- prompt history and generated prompt output
- QA, version, export, and final shot prompt flow
- Phase 2 `ShotExecutionPackage`, `ModelPromptPackage`, `ReviewResult`, and `SkillInvocationTrace` core/API pieces
- compatibility between the old `ShotProductionPackage -> PromptPackage` path and the new execution-package layer

The remaining repo risk is not product source code. The risk is the large untracked side tree:

- generated runtime outputs
- app-interface exports
- local operator/protocol scripts
- skill-upgrade candidates
- KB/status/current docs that may include valuable evidence but are not ready for product baseline

## 3. Product Boundary

### In Scope

The product owns:

- project intake
- script, scene, beat, and shot organization
- director analysis
- performance direction
- blocking and camera strategy
- mise-en-scene, continuity, and AI video feasibility
- model profile based prompt compilation
- generation run provenance
- review result and iteration diagnosis
- exportable shot execution handoff

### Out Of Scope For The Next Stabilization Phase

Do not do these before the baseline is clean:

- new UI redesign
- new feature pages
- live video generation
- Blender automation
- vector database
- payment or multi-user permissions
- installed skill patching
- runtime router enablement
- making Obsidian the front-end surface
- direct dependency on local Obsidian paths
- expansion of generated artifacts

## 4. Three Possible Routes

### Route A: Clean Baseline, Then Rebuild Around ShotExecutionPackage

Keep the current product code baseline, isolate non-product artifacts, write a new implementation roadmap, then continue only from the director execution-package core.

Pros:

- keeps working MVP behavior
- avoids losing Phase 2 persistence work
- makes review and rollback possible
- directly matches the requested director system

Cons:

- slower than jumping into new UI/code
- requires strict cleanup discipline first

Decision: choose Route A.

### Route B: Restart Product Architecture

Create a new app architecture from scratch around ShotExecutionPackage.

Pros:

- cleaner conceptual model

Cons:

- discards working MVP behavior
- increases risk while the repo is already noisy
- delays deployment and real-model validation

Decision: reject.

### Route C: Continue Cleanup Only

Only classify and clear the untracked files, without rewriting the roadmap.

Pros:

- safest for git hygiene

Cons:

- does not solve the product-direction problem
- leaves future work vulnerable to drifting back into prompt-generator behavior

Decision: reject as the main route, but include cleanup as Route A phase 0.

## 5. Target System Shape

The system is organized as a staged director workflow:

```text
Project
-> Scene
-> Beat
-> Shot
-> DirectorIntelligence
-> ShotExecutionPackage
-> ModelPromptPackage
-> GenerationRun
-> ReviewResult
-> Iteration
```

### Core Rule

Every generated prompt must be traceable back to:

- source input snapshot
- shot
- director analysis layers
- model profile
- skill/knowledge evidence if used
- generation run
- review result if available

If any generated text cannot be traced back, it is not product-grade output.

## 6. Core Objects

### Project

Represents the creative container and target production context.

Required direction:

- type and target platform
- aspect ratio
- target models
- visual style
- deployment and persistence context later, not in the creative core object

### Scene

Represents a dramatic unit, not only a location.

Required direction:

- dramatic purpose
- conflict
- emotional in/out state
- information revealed
- continuity in/out

### Beat

Represents the smallest dramatic turn inside a scene.

Required direction:

- character focus
- action
- revelation
- power shift
- tension level

### Shot

Represents the camera-executable unit.

Required direction:

- shot purpose
- shot size
- duration
- camera placement
- movement
- continuity relation

### DirectorIntelligence

This is the actual director-thinking layer. It must keep the 12 layers explicit:

1. dramatic intent
2. character objective
3. emotional arc
4. subtext
5. performance direction
6. blocking
7. camera strategy
8. mise-en-scene
9. continuity
10. AI video feasibility
11. model adaptation
12. review and iteration

The system must not collapse these into generic prose.

### ShotExecutionPackage

The central product artifact.

It should contain:

- source refs
- director intelligence
- execution plan
- continuity anchors
- model constraints
- locked fields
- QA status
- version metadata
- provenance run IDs

### ModelPromptPackage

Model-specific compiled output from the execution package.

Phase-one formats:

- `general`
- `seedance`
- `runway`
- `veo`
- `kling`
- `custom`

Model behavior must come from `ModelProfile`, not hardcoded assumptions.

### GenerationRun

The provenance object.

It must record:

- provider
- model
- parameters
- skill IDs
- input snapshot
- output hashes
- status
- error class
- usage/cost/latency when live mode exists

### ReviewResult

Records production failure and retake reasoning.

It must support:

- character instability
- wrong action
- wrong performance
- camera mismatch
- composition mismatch
- scene mismatch
- lighting mismatch
- style overload
- prompt conflict
- model noncompliance
- missing reference
- motion artifact
- audio visual mismatch

## 7. Application Information Architecture

The UI should keep the four-column workbench, but the content priority changes.

### Column 1: Global Entry

Purpose: navigate the product, not expose internals.

Entries:

- new project
- recent
- projects
- director knowledge
- settings

### Column 2: Project Structure

Purpose: navigate production hierarchy.

Entries:

- director production
- script
- scenes
- beats
- shots
- characters
- locations
- props
- assets

### Column 3: Main Work Area

Default surface: director production.

Primary sections:

- script evidence
- director analysis
- performance direction
- blocking
- camera and light
- continuity
- AI video feasibility
- model compilation
- final prompt package
- review and iteration

### Column 4: Governance

Purpose: provenance, model controls, QA, and state.

Contains:

- current shot status
- locked fields
- skill/knowledge bindings
- model profile selector
- generation runs
- prompt versions
- review results
- export actions

## 8. API Boundary

The next API plan should consolidate around these resources:

```text
GET    /api/projects
GET    /api/projects/:projectId
GET    /api/projects/:projectId/scenes
GET    /api/projects/:projectId/shots
POST   /api/projects/:projectId/shots/:shotId/execution-packages
GET    /api/projects/:projectId/shots/:shotId/execution-packages
GET    /api/execution-packages/:executionPackageId
POST   /api/execution-packages/:executionPackageId/model-prompt-packages
GET    /api/projects/:projectId/shots/:shotId/model-prompt-packages
POST   /api/model-prompt-packages/:modelPromptPackageId/generation-runs
POST   /api/projects/:projectId/shots/:shotId/review-results
GET    /api/projects/:projectId/shots/:shotId/review-results
```

Existing prompt-package and generated-prompt endpoints remain compatibility endpoints until the UI fully consumes execution packages.

## 9. Persistence Boundary

Priority persistence order:

1. `Project`
2. `Scene`
3. `Beat`
4. `Shot`
5. `ShotExecutionPackage`
6. `ModelPromptPackage`
7. `GenerationRun`
8. `GeneratedPrompt`
9. `PromptHistory`
10. `ReviewResult`
11. `SkillInvocationTrace`
12. `ModelProfile`
13. `PromptTemplate`
14. `AuditLog`

The most important guarantee is reproducibility:

```text
same input snapshot + same execution package + same model profile + same parameters
=> comparable generation run
```

## 10. Knowledge And Skill Boundary

The app can use knowledge and skill metadata, but Skill is not the product center.

Allowed in the next phase:

- read-only import of KB manifest
- source evidence display
- dry-run matching
- skill binding metadata
- skill invocation trace recording

Not allowed:

- patch `/Users/yu/.codex/skills/*/SKILL.md`
- enable `runtime_router_enabled`
- make Obsidian the app UI
- hardcode local vault paths
- let skill routing override the product workflow

## 11. Cleanup Boundary

Cleanup is part of the replan because the current untracked tree can hide product risk.

Rules:

- do not delete without backup and explicit confirmation
- do not move KB or docs content that may be human-authored without review
- do not submit generated runtime outputs as source
- do not submit installed-skill patch candidates as baseline product code
- do not mix cleanup commits with product commits

The detailed cleanup plan lives in:

```text
docs/cleanup/quarantine-plan-2026-07-07.md
```

## 12. Development Phases

### Phase 0: Stabilization And Quarantine

Goal: make the repo reviewable.

Tasks:

1. keep product code frozen
2. commit this replan document
3. classify untracked files
4. create backup snapshots before any move/delete
5. quarantine generated/local artifacts
6. leave human-authored KB/docs for review

Exit criteria:

- product dirs remain clean
- no runtime router change
- no installed skill patch
- no generated artifact expansion
- cleanup plan reviewed

### Phase 1: Product Blueprint Alignment

Goal: align implementation plan to the new center.

Tasks:

1. reconcile old MVP plan with ShotExecutionPackage plan
2. define page-by-page UI scope
3. define endpoint-by-endpoint API scope
4. define Prisma persistence scope
5. define model-provider live-mode gate

Exit criteria:

- one master implementation plan exists
- every task maps to ShotExecutionPackage or provenance
- no generic prompt-generator task remains as product center

### Phase 2: Execution Package Runtime Closure

Goal: make the execution package the normal runtime object.

Tasks:

1. route UI creation through execution packages
2. compile model prompt packages from execution packages
3. record generation runs from model prompt packages
4. connect review results to execution packages
5. retain compatibility endpoints

Exit criteria:

- current shot final prompt is downstream of execution package
- prompt history remains intact
- QA remains intact
- exports include execution-package provenance

### Phase 3: Prisma/RDS Verification

Goal: make runtime state durable.

Tasks:

1. verify Prisma repositories for Phase 2 objects
2. run migration against real PostgreSQL/RDS-compatible database
3. verify history, review, and generation run persistence
4. verify rollback and seed/demo data

Exit criteria:

- demo flow survives API restart
- generated prompt history survives restart
- execution package and review result survive restart

### Phase 4: Live Optional Model Providers

Goal: support real providers without removing mock mode.

Tasks:

1. standardize provider contract
2. add live-mode feature flag
3. add OpenAI and DeepSeek adapters behind config
4. add timeout, retry, fallback, error class, and secret masking
5. write smoke tests that do not require real keys by default

Exit criteria:

- mock mode still works
- missing key fails clearly
- bad key does not crash the server
- generation run records provider errors

### Phase 5: Deployment Acceptance

Goal: prove the system runs from a clean environment.

Tasks:

1. docker compose clean boot
2. health checks
3. Prisma migration
4. demo project flow
5. prompt export
6. logs and rollback note

Exit criteria:

- deploy checklist is executable
- Aliyun requirements are explicit
- release bundle can be reviewed

## 13. Test Strategy

Planning-only validation:

- Markdown files exist
- product source dirs remain unchanged
- no forbidden paths are edited

Implementation validation later:

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/core build
pnpm --filter @aidir/api build
pnpm --filter @aidir/web build
pnpm --filter @aidir/web e2e
```

Focused suites later:

- core execution package tests
- API persistence route tests
- web final prompt and execution-package tests
- provider adapter tests
- deployment smoke tests

## 14. Success Definition

This replan succeeds when:

- the product direction is no longer prompt-generator centered
- `ShotExecutionPackage` is the central artifact
- cleanup has a safe quarantine path
- generated/local artifacts are not mixed with product source
- new implementation work can be planned from one master blueprint

It does not claim production completion.

## 15. Immediate Next Step

After this document is reviewed, create an implementation plan that starts with:

1. cleanup backup snapshots
2. non-destructive quarantine of generated/local artifacts
3. master task map from Phase 0 to Phase 5
4. only then resume product implementation
