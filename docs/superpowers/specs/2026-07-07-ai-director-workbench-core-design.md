# AI Director Workbench Core Design

created_on: 2026-07-07
status: user-review-ready
scope: core-first compatible upgrade

## 1. Product Definition

Product name: AI Director Workbench

Chinese positioning: AI 视频导演预演与镜头执行系统

One sentence: AI Director Workbench turns scripts, storyboards, scene descriptions, and existing video prompts into director-grade Shot Execution Packages, then compiles those packages into model-specific, reviewable AI video prompts.

The primary deliverable is not a prompt. The primary deliverable is:

```text
ShotExecutionPackage
```

`ModelPromptPackage` and generated prompt history are downstream outputs. This keeps the product from becoming a generic prompt generator or a fake director chatbot.

## 2. Design Direction

Use a core-first compatible upgrade.

The current MVP already has:

- `ShotProductionPackage`
- `PromptPackage`
- `GeneratedPrompt`
- `GenerationRun`
- Shot Lab UI and final prompt delivery
- model format output for multiple prompt targets

These remain valid, but they are not enough to express director intelligence. The new core layer adds `ShotExecutionPackage` above the current prompt layer and uses compatibility adapters so existing API/UI behavior can keep running while the product center shifts.

Chosen flow:

```text
Project / Scene / Beat / Shot
-> DirectorIntelligence
-> ShotExecutionPackage
-> ModelPromptPackage
-> GeneratedPrompt / GenerationRun / ReviewResult
```

## 3. Explicit Non-Goals

This design does not:

- turn the product into a normal prompt generator
- make Skill the primary UI object
- make Obsidian the front-end surface
- enable `runtime_router_enabled`
- patch `/Users/yu/.codex/skills/*/SKILL.md`
- hard-code local Obsidian paths
- expand generated artifacts
- require live video generation
- require Blender automation in phase one
- remove existing `ShotProductionPackage` or `PromptPackage`

## 4. Recommended Approach

### Approach A: Replace Existing Package Types

Replace `ShotProductionPackage` and `PromptPackage` with the new execution package.

Trade-off: clean naming, but high regression risk. It would disrupt the API, UI, tests, prompt history, QA, and E2E flow that already work.

Decision: reject.

### Approach B: Add Director Fields to PromptPackage

Keep the existing prompt-centered object and append director analysis fields.

Trade-off: fastest short-term path, but it preserves the wrong product center. The system would still look like a prompt generator with extra commentary.

Decision: reject.

### Approach C: Add ShotExecutionPackage Above Existing Packages

Create `ShotExecutionPackage` as the director-grade source object. Compile it into `ModelPromptPackage`, then bridge into existing `PromptPackage`/`GeneratedPrompt` where needed.

Trade-off: slightly more type surface, but it preserves current MVP behavior while moving the architecture toward the requested product.

Decision: choose this approach.

## 5. Core Object Model

The core objects are:

- `Project`
- `Scene`
- `Beat`
- `Shot`
- `ShotExecutionPackage`
- `ModelPromptPackage`
- `GenerationRun`
- `ReviewResult`
- `KnowledgeSource`
- `SkillRule`
- `SkillInvocationTrace`

The implementation should add these under:

```text
packages/core/src/director-intelligence/types.ts
packages/core/src/execution-package/types.ts
packages/core/src/model-adapters/types.ts
packages/core/src/review/types.ts
```

The existing `packages/core/src/prompt-package.ts` remains the compatibility layer until the API and UI can fully consume execution packages.

## 6. Base Production Types

### Project

```ts
export type Project = {
  id: string;
  name: string;
  type: "short_drama" | "short_film" | "commercial" | "music_video" | "previs" | "other";
  targetPlatform?: string;
  aspectRatio?: "16:9" | "9:16" | "1:1" | "4:3" | "custom";
  visualStyle?: string;
  targetModels: string[];
  createdAt: string;
  updatedAt: string;
};
```

### Scene

`Scene` represents a dramatic unit, not just a location. It must carry the dramatic state entering and leaving the scene.

Required fields:

- `id`
- `projectId`
- `orderIndex`
- `heading`
- `summary`
- `location`
- `timeOfDay`
- `characters`
- `dramaticPurpose`
- `conflict`
- `emotionalStateIn`
- `emotionalStateOut`
- `informationRevealed`
- `continuityIn`
- `continuityOut`

### Beat

`Beat` is the smallest dramatic turn inside a scene.

Required fields:

- `id`
- `sceneId`
- `orderIndex`
- `summary`
- `characterFocus`
- `action`
- `revelation`
- `powerShift`
- `emotionIn`
- `emotionOut`
- `tensionLevel`

### Shot

`Shot` is the camera-executable unit.

Required fields:

- `id`
- `sceneId`
- `beatId`
- `orderIndex`
- `label`
- `scriptExcerpt`
- `primaryAction`
- `dramaticQuestion`
- `shotSize`
- `shotAngle`
- `movementType`
- `estimatedDurationSec`
- `screenDirection`
- `eyelineTarget`
- `continuityGroupId`

## 7. ShotExecutionPackage

`ShotExecutionPackage` is the core product object. It expresses what the shot must do, how it should be staged, how it should be performed, how it should be filmed, what can go wrong, and how it should be adapted for AI video models.

Required top-level fields:

- `packageId`
- `projectId`
- `sceneId`
- `beatId`
- `shotId`
- `inputSnapshotId`
- `version`
- `status`
- `createdFromRunId`
- `updatedFromRunId`
- `sourceRefs`
- `directorIntelligence`
- `executionPlan`
- `modelAdaptation`
- `reviewPlan`
- `locks`
- `qa`
- `createdAt`
- `updatedAt`

`status` values:

```ts
"draft" | "generated" | "reviewed" | "approved" | "locked"
```

## 8. Director Intelligence: 12 Required Layers

`directorIntelligence` must contain these twelve sections. Each section must output specific evidence, decisions, and execution consequences.

### 8.1 Dramatic Intent

Purpose: explain why the scene and shot exist.

Fields:

- `scenePurpose`
- `plotMovement`
- `relationshipChange`
- `audienceInformation`
- `shotFunction`
- `conflictSource`
- `whyThisShot`
- `executionConsequence`

### 8.2 Character Objectives

Purpose: make character behavior actable and shootable.

Fields:

- `characterId`
- `visibleGoal`
- `hiddenGoal`
- `obstacle`
- `informationGap`
- `tactic`
- `truthStatus`
- `behavioralEvidence`
- `dialogueAlignment`
- `externalizedAction`

### 8.3 Emotional Arc

Purpose: prevent vague emotion labels and make emotion visible.

Fields:

- `emotionIn`
- `turningPoint`
- `pressureBuild`
- `emotionOut`
- `shotInternalRhythm`
- `riskOfJump`
- `requiredBridge`
- `visibleBehavior`

### 8.4 Subtext

Purpose: separate spoken dialogue from real intention.

Fields:

- `spokenLayer`
- `trueIntention`
- `controlMove`
- `concealment`
- `silenceBeats`
- `playAgainstLine`
- `reactionShotPriority`

### 8.5 Performance Direction

Purpose: produce actor-level instructions.

Fields:

- `eyeLine`
- `breath`
- `pause`
- `speechRate`
- `volume`
- `bodyTension`
- `microActions`
- `faceControl`
- `hands`
- `weightShift`
- `distanceToPartner`
- `suppressionOrRelease`
- `innerOuterGap`

### 8.6 Blocking Plan

Purpose: map relationship change into space.

Fields:

- `startPositions`
- `movementPaths`
- `distanceChanges`
- `approachRetreat`
- `spacePower`
- `frameEntriesExits`
- `turnsAndStops`
- `relationshipFunction`
- `executionNotes`
- `cameraConflictRisks`

### 8.7 Camera Strategy

Purpose: choose camera behavior because of dramatic function, not style words.

Fields:

- `shotSizeReason`
- `cameraPositionReason`
- `movementDecision`
- `subjectiveOrObjective`
- `lensLogic`
- `compositionPriority`
- `motionEmotionSync`
- `complexityRisk`
- `aiVideoExecutionRisk`
- `simplificationRule`

### 8.8 Mise-en-scene

Purpose: align actors, props, space, light, color, wardrobe, and background with story.

Fields:

- `subjectHierarchy`
- `propFunction`
- `spaceFunction`
- `lightFunction`
- `colorFunction`
- `backgroundControl`
- `costumeAndMakeupNotes`
- `visualOverloadRisks`
- `whatToEmphasize`
- `whatToSuppress`

### 8.9 Continuity Plan

Purpose: protect multi-shot consistency and AI video stability.

Fields:

- `characterContinuity`
- `wardrobeContinuity`
- `propContinuity`
- `spatialDirection`
- `eyelineContinuity`
- `actionContinuity`
- `emotionContinuity`
- `lightingContinuity`
- `axisStatus`
- `previousNextRelations`
- `riskFlags`

### 8.10 AI Video Feasibility

Purpose: decide whether a shot can be generated reliably.

Fields:

- `complexityScore`
- `actionComplexity`
- `cameraComplexity`
- `characterCountRisk`
- `identityStabilityRisk`
- `environmentCrowding`
- `referenceAssetNeed`
- `promptConflictRisk`
- `styleOverloadRisk`
- `splitRecommendation`
- `firstLastFrameNeed`
- `referenceImageNeed`
- `simplerExecution`

### 8.11 Model Adaptation Plan

Purpose: compile one execution package into multiple model-specific prompt outputs without hard-coding model capabilities.

Fields:

- `targetModelIds`
- `modelProfilesUsed`
- `capabilityAssumptions`
- `parameterPolicy`
- `unsupportedFeatures`
- `modelSpecificWarnings`
- `formatOutputs`

### 8.12 Review and Iteration Plan

Purpose: make generation results reviewable and iteratable.

Fields:

- `expectedFailureModes`
- `reviewChecklist`
- `retakeDecisionRules`
- `revisionLevers`
- `nextVersionStrategy`

## 9. Execution Plan

`executionPlan` is the concrete shooting and AI-execution section.

Required sections:

- `performance`
- `blocking`
- `camera`
- `lighting`
- `sound`
- `editing`
- `blenderPreviz`
- `aiVideoConstraints`

Each section must include:

- `decision`
- `reason`
- `executionSteps`
- `constraints`
- `risks`
- `lockedFields`

This keeps the package practical: every director decision has a reason, an execution instruction, and a risk.

## 10. ModelPromptPackage

`ModelPromptPackage` is compiled from `ShotExecutionPackage`.

It is not allowed to invent new story content that does not exist in the execution package.

Required fields:

- `modelPromptPackageId`
- `shotExecutionPackageId`
- `targetModelId`
- `format`
- `promptText`
- `negativePrompt`
- `structuredFields`
- `continuityConstraints`
- `cameraConstraints`
- `performanceConstraints`
- `modelSpecificNotes`
- `unsupportedFeatureWarnings`
- `sourceSectionRefs`
- `createdFromRunId`

Phase-one formats:

```ts
"general" | "seedance" | "runway" | "veo" | "kling" | "custom"
```

Compatibility note: existing formats such as `sora`, `pika`, or `midjourney_video` can remain in `PromptPackage`, but the new phase-one execution package compiler must satisfy the requested six formats above.

## 11. ModelProfile Contract

Model behavior must come from `ModelProfile`, not from hard-coded assumptions.

Required model profile fields:

- `modelProfileId`
- `providerId`
- `modelName`
- `displayName`
- `supportedFormats`
- `supportedCapabilities`
- `unsupportedCapabilities`
- `parameterSchema`
- `defaultParameters`
- `promptLimits`
- `referenceSupport`
- `firstLastFrameSupport`
- `motionControlSupport`
- `negativePromptSupport`
- `notes`

The compiler must read this profile before generating a model prompt package. If a requested camera move, reference mode, or parameter is not supported, it must emit a warning rather than silently using it.

## 12. ReviewResult

`ReviewResult` records what happened after a model generation attempt or manual review.

Required fields:

- `reviewResultId`
- `shotExecutionPackageId`
- `modelPromptPackageId`
- `generationRunId`
- `reviewedBy`
- `status`
- `observedFailures`
- `successfulElements`
- `failureReasons`
- `revisionInstructions`
- `nextPromptPatch`
- `nextExecutionPackagePatch`
- `createdAt`

Failure reasons must include at least:

- character instability
- wrong action
- wrong performance
- wrong camera
- wrong composition
- wrong scene
- wrong lighting
- overloaded style
- prompt conflict
- model noncompliance
- missing reference asset
- motion artifact
- audio visual mismatch

## 13. KnowledgeSource, SkillRule, SkillInvocationTrace

These objects move Skill behind the scenes.

`KnowledgeSource` represents evidence or reusable knowledge. It may come from curated docs, project notes, imported Markdown, or future external sources. It must not hard-code a local Obsidian path.

`SkillRule` is a typed rule used by the director intelligence layer. It is not the UI center.

`SkillInvocationTrace` records which rules influenced which package fields.

Required trace fields:

- `traceId`
- `skillRuleId`
- `knowledgeSourceId`
- `targetPackageId`
- `targetSectionPath`
- `reason`
- `inputExcerpt`
- `outputEffect`
- `confidence`
- `createdAt`

## 14. Compatibility With Current MVP

Existing flow:

```text
ShotProductionPackage -> PromptPackage -> GeneratedPrompt
```

New compatible flow:

```text
ShotExecutionPackage
-> ModelPromptPackage
-> PromptPackage compatibility adapter
-> GeneratedPrompt
```

Phase one should not remove current API or UI behavior. It should add the execution package layer and tests first.

Compatibility adapter responsibilities:

- map `directorIntelligence.dramaticIntent` to prompt dramatic purpose fields
- map `performanceDirection` and `blockingPlan` to prompt performance/blocking fields
- map `cameraStrategy` to camera and lens fields
- map `continuityPlan` to continuity and negative constraints
- map `aiVideoFeasibility` to model-specific warnings
- keep `generation_run` provenance intact

## 15. Proposed Core File Layout

```text
packages/core/src/director-intelligence/types.ts
packages/core/src/execution-package/types.ts
packages/core/src/model-adapters/types.ts
packages/core/src/review/types.ts
packages/core/src/execution-package/compiler.ts
packages/core/src/execution-package/fixtures.ts
packages/core/test/shot-execution-package.test.ts
packages/core/test/model-prompt-package.test.ts
```

Only the first four type files are required by the initial objective. Compiler and fixtures are included because tests need executable proof.

## 16. API and Persistence Direction

Phase one can remain core-only, but the API path should eventually expose:

```text
POST /api/shots/:shotId/execution-package
GET /api/shots/:shotId/execution-package
POST /api/shots/:shotId/model-prompt-package
POST /api/review-results
```

Persistence should later add Prisma models for:

- `ShotExecutionPackage`
- `ModelPromptPackage`
- `ReviewResult`
- `KnowledgeSource`
- `SkillRule`
- `SkillInvocationTrace`

This does not replace the current `GenerationRun` work. Every package compile and review should still produce or reference a `generation_run`.

## 17. UI Direction

The main UI remains the director workbench, not a Skill library and not an Obsidian front end.

Shot Lab should eventually show:

- left: project structure
- center: current shot execution package
- right: governance, model profile, generation run, QA, review history

The center panel should prioritize:

1. dramatic intent
2. character objective and emotional arc
3. performance and blocking
4. camera, mise-en-scene, continuity
5. AI feasibility and model prompt packages
6. review and iteration

## 18. Error Handling and Guardrails

The system must reject or flag:

- empty dramatic intent
- performance direction with only abstract emotion words
- camera movement stacks that conflict with each other
- model prompts that add story events not present in the execution package
- unsupported model parameters
- missing continuity constraints
- prompt fields that contradict execution package fields
- over-complex shots that should be split

Warnings are acceptable for draft packages. Blocking failures should prevent final approval.

## 19. Testing Plan

Core tests must prove:

- `ShotExecutionPackage` contains all twelve director intelligence layers.
- performance guidance includes concrete actor instructions, not just emotion labels.
- camera strategy rejects or flags conflicting camera moves.
- AI video feasibility can recommend shot splitting.
- model prompt compilation supports `general`, `seedance`, `runway`, `veo`, `kling`, and `custom`.
- model prompt compilation reads model capabilities from `ModelProfile`.
- review results can record failure reasons and propose next-version changes.
- existing `PromptPackage` tests still pass.

Suggested commands:

```bash
pnpm test packages/core/test/shot-execution-package.test.ts packages/core/test/model-prompt-package.test.ts
pnpm --filter @aidir/core build
pnpm test
pnpm typecheck
```

## 20. Acceptance Criteria

The first implementation phase is complete when:

- the new core type files exist
- `Project` matches the requested shape
- `ShotExecutionPackage` is exported from `@aidir/core`
- `ShotExecutionPackage` includes all twelve director intelligence layers
- `ModelPromptPackage` supports the six requested model formats
- `ReviewResult` supports the listed failure categories
- tests prove the package is more than a prompt generator
- current MVP prompt/package tests still pass
- no runtime router is enabled
- no installed skills are patched
- no local Obsidian path is hard-coded
- generated artifacts are not expanded

## 21. Rollout Plan

Step 1: add core type files and fixtures.

Step 2: add compiler from `ShotExecutionPackage` to `ModelPromptPackage`.

Step 3: add compatibility adapter from `ShotExecutionPackage` to existing `PromptPackage`.

Step 4: add API repository and Prisma models after core tests are stable.

Step 5: update Shot Lab UI to show execution package sections as the primary work surface.

Step 6: add review result capture and retake suggestion flow.

## 22. User Review Gate

This spec is ready for user review. Implementation should not start until the user confirms that this is the desired core-first upgrade path.
