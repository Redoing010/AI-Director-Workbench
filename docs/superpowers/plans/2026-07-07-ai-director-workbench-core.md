# AI Director Workbench Core Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the core `ShotExecutionPackage` layer so AI Director Workbench produces director-grade shot execution packages before compiling model-specific prompts.

**Architecture:** Add a core-only layer above the existing `ShotProductionPackage -> PromptPackage -> GeneratedPrompt` path. New package types live in focused subfolders, a compiler produces `ModelPromptPackage` outputs from `ShotExecutionPackage`, and a compatibility adapter maps execution packages into the current `PromptPackage` surface without breaking API or UI behavior.

**Tech Stack:** TypeScript 5.7, Vitest 2.1, existing `@aidir/core` package, existing `PromptPackage` compiler, no new runtime dependency.

## Global Constraints

- Product name is `AI Director Workbench`.
- Chinese positioning is `AI 视频导演预演与镜头执行系统`.
- Primary deliverable is `ShotExecutionPackage`; prompt text is only a downstream output.
- Do not turn the product into a normal prompt generator.
- Do not make Skill the primary UI object.
- Do not make Obsidian the front-end surface.
- Do not enable `runtime_router_enabled`.
- Do not patch `/Users/yu/.codex/skills/*/SKILL.md`.
- Do not hard-code a local Obsidian path.
- Do not expand generated artifacts.
- Do not remove existing `ShotProductionPackage` or `PromptPackage`.
- Phase-one model prompt formats are exactly `general`, `seedance`, `runway`, `veo`, `kling`, and `custom`.
- Keep current MVP tests passing.

---

## File Structure

- Create `packages/core/src/director-intelligence/types.ts`: all twelve director analysis layer types and the layer key constant used by tests and UI mapping.
- Create `packages/core/src/model-adapters/types.ts`: phase-one model prompt formats, model capability profile contract, and `ModelPromptPackage`.
- Create `packages/core/src/review/types.ts`: review failure reason taxonomy and `ReviewResult`.
- Create `packages/core/src/execution-package/types.ts`: base production objects, `ShotExecutionPackage`, execution plan sections, lock and QA metadata, Knowledge/Skill trace objects.
- Create `packages/core/src/execution-package/fixtures.ts`: deterministic sample project/scene/beat/shot/execution package/model profiles for tests and future demos.
- Create `packages/core/src/execution-package/compiler.ts`: compiler from `ShotExecutionPackage` to `ModelPromptPackage[]`, with profile-driven warnings.
- Create `packages/core/src/execution-package/prompt-package-adapter.ts`: compatibility adapter into the existing `PromptPackage` compiler.
- Modify `packages/core/src/index.ts`: export the new public core surface.
- Test `packages/core/test/shot-execution-package.test.ts`: proves the execution package contains director-grade analysis, not generic prompt prose.
- Test `packages/core/test/model-prompt-package.test.ts`: proves model prompt compilation supports the six requested formats and reads profile capabilities.
- Test `packages/core/test/execution-package-adapter.test.ts`: proves compatibility with current `PromptPackage` behavior.

## Task 1: Core Director Types

**Files:**
- Create: `packages/core/src/director-intelligence/types.ts`
- Create: `packages/core/src/model-adapters/types.ts`
- Create: `packages/core/src/review/types.ts`
- Create: `packages/core/src/execution-package/types.ts`
- Modify: `packages/core/src/index.ts`
- Test: `packages/core/test/shot-execution-package.test.ts`

**Interfaces:**
- Produces: `Project`, `Scene`, `Beat`, `Shot`, `ShotExecutionPackage`, `DirectorIntelligence`, `directorIntelligenceLayerKeys`, `ModelPromptPackage`, `ModelPromptFormat`, `modelPromptFormats`, `DirectorModelProfile`, `ReviewResult`, `reviewFailureReasons`.
- Consumes: only TypeScript built-ins and existing package export pattern.

- [ ] **Step 1: Write the failing type and shape test**

Create `packages/core/test/shot-execution-package.test.ts` with this content:

```ts
import { describe, expect, it } from 'vitest';
import {
  directorIntelligenceLayerKeys,
  modelPromptFormats,
  reviewFailureReasons,
  type Project,
  type ShotExecutionPackage
} from '../src';

const now = '2026-07-07T00:00:00.000Z';

describe('ShotExecutionPackage core model', () => {
  it('exports the requested Project shape', () => {
    const project: Project = {
      id: 'project_001',
      name: 'ALIVE',
      type: 'short_film',
      targetPlatform: 'web',
      aspectRatio: '16:9',
      visualStyle: '冷静克制的现实主义',
      targetModels: ['seedance', 'kling'],
      createdAt: now,
      updatedAt: now
    };

    expect(project.type).toBe('short_film');
    expect(project.targetModels).toEqual(['seedance', 'kling']);
  });

  it('defines all twelve director intelligence layers', () => {
    expect(directorIntelligenceLayerKeys).toEqual([
      'dramaticIntent',
      'characterObjectives',
      'emotionalArc',
      'subtext',
      'performanceDirection',
      'blockingPlan',
      'cameraStrategy',
      'miseEnScene',
      'continuityPlan',
      'aiVideoFeasibility',
      'modelAdaptationPlan',
      'reviewAndIterationPlan'
    ]);
  });

  it('supports the six phase-one model prompt formats', () => {
    expect(modelPromptFormats).toEqual(['general', 'seedance', 'runway', 'veo', 'kling', 'custom']);
  });

  it('keeps review failure reasons explicit for retake iteration', () => {
    expect(reviewFailureReasons).toContain('character_instability');
    expect(reviewFailureReasons).toContain('wrong_performance');
    expect(reviewFailureReasons).toContain('model_noncompliance');
    expect(reviewFailureReasons).toContain('audio_visual_mismatch');
  });

  it('accepts a full director-grade execution package object', () => {
    const pkg: ShotExecutionPackage = {
      packageId: 'sep_001',
      projectId: 'project_001',
      sceneId: 'scene_001',
      beatId: 'beat_001',
      shotId: 'shot_001',
      inputSnapshotId: 'snapshot_001',
      version: 1,
      status: 'draft',
      createdFromRunId: 'run_001',
      updatedFromRunId: 'run_001',
      sourceRefs: [{ sourceType: 'script_document', sourceId: 'script_001', startOffset: 0, endOffset: 120 }],
      directorIntelligence: {
        dramaticIntent: {
          scenePurpose: '逼出角色是否愿意越过门槛的选择。',
          plotMovement: '从回避推进到必须行动。',
          relationshipChange: '角色从被空间压迫转为主动面对门后的人。',
          audienceInformation: '观众需要看见角色其实知道门后有危险。',
          shotFunction: 'pressure',
          conflictSource: '显性目标是开门，隐藏阻碍是害怕暴露真实动机。',
          whyThisShot: '用停顿把选择变成可见行动。',
          executionConsequence: '镜头必须保留手停在门把手前的半秒迟疑。'
        },
        characterObjectives: [
          {
            characterId: 'char_hero',
            visibleGoal: '打开门。',
            hiddenGoal: '确认对方是否已经发现自己说谎。',
            obstacle: '门后的人掌握更多信息。',
            informationGap: '角色不知道对方是否听见了刚才的电话。',
            tactic: '试探',
            truthStatus: 'concealing',
            behavioralEvidence: '不直接开门，先听门后的呼吸声。',
            dialogueAlignment: '没有对白，避免暴露目标。',
            externalizedAction: '手停住、视线下压、肩膀收紧。'
          }
        ],
        emotionalArc: {
          emotionIn: '克制的警觉',
          turningPoint: '手碰到门把手前听见门后轻响。',
          pressureBuild: '呼吸变浅，手指收紧但没有开门。',
          emotionOut: '压住恐惧后的决定',
          shotInternalRhythm: '靠近、停住、吸气、抬眼。',
          riskOfJump: '不能从平静直接跳到爆发。',
          requiredBridge: '加入半秒沉默和一次浅吸气。',
          visibleBehavior: '眼神先避开门缝，再重新锁定门把手。'
        },
        subtext: [
          {
            spokenLayer: '无台词。',
            trueIntention: '我知道你在里面，但我还不能暴露。',
            controlMove: '用沉默拖延对方反应。',
            concealment: '隐藏自己已经害怕。',
            silenceBeats: ['听见门后声响后停半秒'],
            playAgainstLine: '没有台词时用动作反着演，表面镇定、身体紧张。',
            reactionShotPriority: '优先停在角色听见声音后的反应。'
          }
        ],
        performanceDirection: [
          {
            characterId: 'char_hero',
            eyeLine: '眼神先落在门把手，再短暂看向门缝。',
            breath: '靠近时屏息，听见声音后浅吸一口气。',
            pause: '手指触碰门把手前停半秒。',
            speechRate: '无台词。',
            volume: '无台词。',
            bodyTension: '肩膀收紧但不要耸肩。',
            microActions: ['右手指节轻微发白', '下颌肌肉轻绷'],
            faceControl: '不要皱眉，用眼神回避体现压力。',
            hands: '右手悬在门把手前，不要立刻握实。',
            weightShift: '重心从后脚慢慢压到前脚。',
            distanceToPartner: '门把手距离角色手掌约十厘米。',
            suppressionOrRelease: '压抑',
            innerOuterGap: '内心恐惧，外表维持冷静。'
          }
        ],
        blockingPlan: {
          startPositions: ['角色在走廊左前景，门在右中景。'],
          movementPaths: ['角色沿左到右方向接近门。'],
          distanceChanges: ['角色与门的距离从两米缩短到十厘米。'],
          approachRetreat: '角色靠近门，但身体在最后一刻停止。',
          spacePower: '门占据画面右侧主动位置，角色被压在左侧。',
          frameEntriesExits: ['角色不出画，门始终在画面内。'],
          turnsAndStops: ['到门前停住，不转身。'],
          relationshipFunction: '空间距离缩短体现角色被迫面对真相。',
          executionNotes: ['不要增加第二个人入画。'],
          cameraConflictRisks: ['如果环绕角色会破坏门的方向连续性。']
        },
        cameraStrategy: {
          shotSizeReason: '中景保留手、门把手和上半身紧张。',
          cameraPositionReason: '平视让观众和角色共同等待。',
          movementDecision: 'slow_push_in',
          subjectiveOrObjective: 'objective',
          lensLogic: '35mm 等效视角，保留走廊空间压迫。',
          compositionPriority: '门把手和角色手的间距是视觉重点。',
          motionEmotionSync: '推进速度跟随角色呼吸变慢。',
          complexityRisk: '低',
          aiVideoExecutionRisk: '单一慢推可执行。',
          simplificationRule: '禁止同时加入环绕、变焦和手持晃动。'
        },
        miseEnScene: {
          subjectHierarchy: ['手与门把手', '角色眼神', '走廊阴影'],
          propFunction: ['门把手代表选择门槛。'],
          spaceFunction: '狭窄走廊压缩角色退路。',
          lightFunction: '门缝漏光提供动机光源。',
          colorFunction: '冷白走廊与暖色门缝形成信息差。',
          backgroundControl: '背景保持干净，不加入额外人物或装饰。',
          costumeAndMakeupNotes: '服装保持上一镜头一致，不增加汗光。',
          visualOverloadRisks: ['道具过多会削弱门把手重点。'],
          whatToEmphasize: ['门把手前停住的手'],
          whatToSuppress: ['无关墙面装饰']
        },
        continuityPlan: {
          characterContinuity: ['发型和外套延续上一镜头。'],
          wardrobeContinuity: ['深色外套领口保持半开。'],
          propContinuity: ['门把手在画面右侧。'],
          spatialDirection: '角色始终左到右接近门。',
          eyelineContinuity: '视线目标为门缝和门把手。',
          actionContinuity: ['上一镜头结束时角色已站在走廊入口。'],
          emotionContinuity: '从克制警觉延续到压住恐惧。',
          lightingContinuity: '走廊冷光与门缝暖光不变。',
          axisStatus: 'clear',
          previousNextRelations: ['下一镜头可切门内反应，但不能反转轴线。'],
          riskFlags: ['反打时需要保持门在相同银幕方向。']
        },
        aiVideoFeasibility: {
          complexityScore: 2,
          actionComplexity: '单人、单一动作。',
          cameraComplexity: '单一慢推。',
          characterCountRisk: 'low',
          identityStabilityRisk: 'low',
          environmentCrowding: 'low',
          referenceAssetNeed: '需要角色定妆参考和走廊空间参考。',
          promptConflictRisk: 'low',
          styleOverloadRisk: 'low',
          splitRecommendation: { shouldSplit: false, reason: '动作简单且情绪转折可在一个镜头内完成。' },
          firstLastFrameNeed: { required: false, reason: '无需复杂位置终态。' },
          referenceImageNeed: { required: true, reason: '角色外观和走廊方向需要稳定。' },
          simplerExecution: '保持单人、单一慢推、单一动作。'
        },
        modelAdaptationPlan: {
          targetModelIds: ['seedance'],
          modelProfilesUsed: ['profile_seedance'],
          capabilityAssumptions: ['模型支持文本到视频基础运镜描述。'],
          parameterPolicy: '只传 profile 支持的参数。',
          unsupportedFeatures: ['复杂环绕运动'],
          modelSpecificWarnings: ['如果不支持参考图，需要强化文字中的服装连续性。'],
          formatOutputs: ['seedance']
        },
        reviewAndIterationPlan: {
          expectedFailureModes: ['wrong_camera', 'wrong_performance'],
          reviewChecklist: ['手是否停在门把手前', '轴线是否保持', '光源是否来自门缝'],
          retakeDecisionRules: ['如果角色直接开门，下一版强化停顿和手部动作。'],
          revisionLevers: ['降低动作数量', '缩短镜头运动描述', '加强连续性约束'],
          nextVersionStrategy: '先修正表演动作，再调整运镜强度。'
        }
      },
      executionPlan: {
        performance: { decision: '克制表演', reason: '恐惧不能外露', executionSteps: ['停半秒', '浅吸气'], constraints: ['不爆发'], risks: ['演成普通害怕'], lockedFields: ['performanceDirection'] },
        blocking: { decision: '门前停住', reason: '让选择可见', executionSteps: ['左到右接近门'], constraints: ['不出画'], risks: ['空间方向反转'], lockedFields: ['blockingPlan'] },
        camera: { decision: '平视慢推', reason: '压迫但不炫技', executionSteps: ['单一慢推'], constraints: ['不环绕'], risks: ['运动过复杂'], lockedFields: ['cameraStrategy'] },
        lighting: { decision: '门缝暖光', reason: '光源有动机', executionSteps: ['保留走廊冷光'], constraints: ['无无来源轮廓光'], risks: ['脸部油亮'], lockedFields: ['miseEnScene.lightFunction'] },
        sound: { decision: '同期声', reason: '放大沉默', executionSteps: ['保留呼吸'], constraints: ['不加音乐'], risks: ['情绪被配乐替代'], lockedFields: ['sound'] },
        editing: { decision: '镜头内完成', reason: '停顿不能被剪掉', executionSteps: ['保持完整动作'], constraints: ['不快切'], risks: ['情绪跳跃'], lockedFields: ['emotionalArc'] },
        blenderPreviz: { decision: '走廊门前阻挡', reason: '验证轴线', executionSteps: ['门在右侧'], constraints: ['米制比例'], risks: ['空间过宽'], lockedFields: ['spatialDirection'] },
        aiVideoConstraints: { decision: '单人单动作', reason: '提高模型可执行性', executionSteps: ['减少风格词'], constraints: ['不增加剧情'], risks: ['模型自行开门'], lockedFields: ['aiVideoFeasibility'] }
      },
      modelAdaptation: { targetFormats: ['seedance'], primaryFormat: 'seedance', notes: ['按 profile 能力输出。'] },
      reviewPlan: { requiredChecks: ['表演', '轴线', '光源'], blockingFailureReasons: ['wrong_performance', 'wrong_camera'], nextRunPolicy: '失败后只修改一个变量。' },
      locks: [{ fieldPath: 'directorIntelligence.cameraStrategy.movementDecision', reason: '防止复杂运镜', lockedBy: 'system', lockedAt: now }],
      qa: { status: 'pending', warnings: [], blockers: [], score: 90 },
      createdAt: now,
      updatedAt: now
    };

    expect(pkg.directorIntelligence.performanceDirection[0]?.breath).toContain('浅吸');
    expect(pkg.directorIntelligence.cameraStrategy.simplificationRule).toContain('禁止');
    expect(pkg.executionPlan.aiVideoConstraints.constraints).toContain('不增加剧情');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
pnpm test packages/core/test/shot-execution-package.test.ts
```

Expected: FAIL because `directorIntelligenceLayerKeys`, `modelPromptFormats`, `reviewFailureReasons`, `Project`, and `ShotExecutionPackage` are not exported.

- [ ] **Step 3: Add minimal public types**

Create `packages/core/src/director-intelligence/types.ts` with all twelve named layer interfaces and this exported key constant:

```ts
export const directorIntelligenceLayerKeys = [
  'dramaticIntent',
  'characterObjectives',
  'emotionalArc',
  'subtext',
  'performanceDirection',
  'blockingPlan',
  'cameraStrategy',
  'miseEnScene',
  'continuityPlan',
  'aiVideoFeasibility',
  'modelAdaptationPlan',
  'reviewAndIterationPlan'
] as const;
```

The file must define and export:

```ts
export type DirectorIntelligenceLayerKey = (typeof directorIntelligenceLayerKeys)[number];
export type ShotFunction = 'setup' | 'pressure' | 'reversal' | 'release' | 'suspense' | 'action_progression' | 'emotional_pause' | 'reveal' | 'transition';
export type CharacterTruthStatus = 'truthful' | 'lying' | 'concealing' | 'testing' | 'avoiding' | 'pressuring' | 'reconciling' | 'counterattacking';
export type DramaticIntent = { scenePurpose: string; plotMovement: string; relationshipChange: string; audienceInformation: string; shotFunction: ShotFunction | string; conflictSource: string; whyThisShot: string; executionConsequence: string; };
export type CharacterObjective = { characterId: string; visibleGoal: string; hiddenGoal: string; obstacle: string; informationGap: string; tactic: string; truthStatus: CharacterTruthStatus | string; behavioralEvidence: string; dialogueAlignment: string; externalizedAction: string; };
export type EmotionalArc = { emotionIn: string; turningPoint: string; pressureBuild: string; emotionOut: string; shotInternalRhythm: string; riskOfJump: string; requiredBridge: string; visibleBehavior: string; };
export type SubtextAnalysis = { spokenLayer: string; trueIntention: string; controlMove: string; concealment: string; silenceBeats: string[]; playAgainstLine: string; reactionShotPriority: string; };
export type PerformanceDirection = { characterId: string; eyeLine: string; breath: string; pause: string; speechRate: string; volume: string; bodyTension: string; microActions: string[]; faceControl: string; hands: string; weightShift: string; distanceToPartner: string; suppressionOrRelease: 'suppression' | 'release' | 'mixed' | string; innerOuterGap: string; };
export type BlockingPlan = { startPositions: string[]; movementPaths: string[]; distanceChanges: string[]; approachRetreat: string; spacePower: string; frameEntriesExits: string[]; turnsAndStops: string[]; relationshipFunction: string; executionNotes: string[]; cameraConflictRisks: string[]; };
export type CameraStrategy = { shotSizeReason: string; cameraPositionReason: string; movementDecision: string; subjectiveOrObjective: 'subjective' | 'objective' | 'mixed' | string; lensLogic: string; compositionPriority: string; motionEmotionSync: string; complexityRisk: string; aiVideoExecutionRisk: string; simplificationRule: string; };
export type MiseEnScene = { subjectHierarchy: string[]; propFunction: string[]; spaceFunction: string; lightFunction: string; colorFunction: string; backgroundControl: string; costumeAndMakeupNotes: string; visualOverloadRisks: string[]; whatToEmphasize: string[]; whatToSuppress: string[]; };
export type ContinuityPlan = { characterContinuity: string[]; wardrobeContinuity: string[]; propContinuity: string[]; spatialDirection: string; eyelineContinuity: string; actionContinuity: string[]; emotionContinuity: string; lightingContinuity: string; axisStatus: 'clear' | 'risk' | 'broken' | string; previousNextRelations: string[]; riskFlags: string[]; };
export type SplitRecommendation = { shouldSplit: boolean; reason: string; suggestedShotCount?: number; };
export type AssetNeed = { required: boolean; reason: string; };
export type AIVideoFeasibility = { complexityScore: number; actionComplexity: string; cameraComplexity: string; characterCountRisk: 'low' | 'medium' | 'high' | string; identityStabilityRisk: 'low' | 'medium' | 'high' | string; environmentCrowding: 'low' | 'medium' | 'high' | string; referenceAssetNeed: string; promptConflictRisk: 'low' | 'medium' | 'high' | string; styleOverloadRisk: 'low' | 'medium' | 'high' | string; splitRecommendation: SplitRecommendation; firstLastFrameNeed: AssetNeed; referenceImageNeed: AssetNeed; simplerExecution: string; };
export type ModelAdaptationPlan = { targetModelIds: string[]; modelProfilesUsed: string[]; capabilityAssumptions: string[]; parameterPolicy: string; unsupportedFeatures: string[]; modelSpecificWarnings: string[]; formatOutputs: string[]; };
export type ReviewAndIterationPlan = { expectedFailureModes: string[]; reviewChecklist: string[]; retakeDecisionRules: string[]; revisionLevers: string[]; nextVersionStrategy: string; };
export type DirectorIntelligence = { dramaticIntent: DramaticIntent; characterObjectives: CharacterObjective[]; emotionalArc: EmotionalArc; subtext: SubtextAnalysis[]; performanceDirection: PerformanceDirection[]; blockingPlan: BlockingPlan; cameraStrategy: CameraStrategy; miseEnScene: MiseEnScene; continuityPlan: ContinuityPlan; aiVideoFeasibility: AIVideoFeasibility; modelAdaptationPlan: ModelAdaptationPlan; reviewAndIterationPlan: ReviewAndIterationPlan; };
```

Create `packages/core/src/model-adapters/types.ts` with:

```ts
export const modelPromptFormats = ['general', 'seedance', 'runway', 'veo', 'kling', 'custom'] as const;
export type ModelPromptFormat = (typeof modelPromptFormats)[number];
export type ModelCapability = 'text_to_video' | 'image_reference' | 'first_last_frame' | 'motion_control' | 'negative_prompt' | 'camera_control' | 'character_consistency';
export type ModelParameterSchema = Record<string, { type: 'string' | 'number' | 'boolean'; min?: number; max?: number; allowedValues?: string[]; description: string; }>;
export type DirectorModelProfile = { modelProfileId: string; providerId: string; modelName: string; displayName: string; supportedFormats: ModelPromptFormat[]; supportedCapabilities: ModelCapability[]; unsupportedCapabilities: ModelCapability[]; parameterSchema: ModelParameterSchema; defaultParameters: Record<string, string | number | boolean>; promptLimits: { maxCharacters?: number; maxTokens?: number; notes: string[]; }; referenceSupport: { supported: boolean; maxImages?: number; notes: string[]; }; firstLastFrameSupport: { supported: boolean; notes: string[]; }; motionControlSupport: { supported: boolean; notes: string[]; }; negativePromptSupport: { supported: boolean; notes: string[]; }; notes: string[]; };
export type ModelPromptPackage = { modelPromptPackageId: string; shotExecutionPackageId: string; targetModelId: string; format: ModelPromptFormat; promptText: string; negativePrompt: string | null; structuredFields: Record<string, string | string[]>; continuityConstraints: string[]; cameraConstraints: string[]; performanceConstraints: string[]; modelSpecificNotes: string[]; unsupportedFeatureWarnings: string[]; sourceSectionRefs: string[]; createdFromRunId: string | null; };
```

Create `packages/core/src/review/types.ts` with:

```ts
export const reviewFailureReasons = [
  'character_instability',
  'wrong_action',
  'wrong_performance',
  'wrong_camera',
  'wrong_composition',
  'wrong_scene',
  'wrong_lighting',
  'overloaded_style',
  'prompt_conflict',
  'model_noncompliance',
  'missing_reference_asset',
  'motion_artifact',
  'audio_visual_mismatch'
] as const;
export type ReviewFailureReason = (typeof reviewFailureReasons)[number];
export type ReviewResult = { reviewResultId: string; shotExecutionPackageId: string; modelPromptPackageId: string; generationRunId: string; reviewedBy: 'user' | 'system' | 'qa' | string; status: 'pass' | 'needs_revision' | 'blocked'; observedFailures: string[]; successfulElements: string[]; failureReasons: ReviewFailureReason[]; revisionInstructions: string[]; nextPromptPatch: Record<string, string | string[]>; nextExecutionPackagePatch: Record<string, unknown>; createdAt: string; };
```

Create `packages/core/src/execution-package/types.ts` with:

```ts
import type { DirectorIntelligence } from '../director-intelligence/types';
import type { ModelPromptFormat } from '../model-adapters/types';
import type { ReviewFailureReason } from '../review/types';

export type Project = { id: string; name: string; type: 'short_drama' | 'short_film' | 'commercial' | 'music_video' | 'previs' | 'other'; targetPlatform?: string; aspectRatio?: '16:9' | '9:16' | '1:1' | '4:3' | 'custom'; visualStyle?: string; targetModels: string[]; createdAt: string; updatedAt: string; };
export type Scene = { id: string; projectId: string; orderIndex: number; heading: string; summary: string; location: string; timeOfDay: string; characters: string[]; dramaticPurpose: string; conflict: string; emotionalStateIn: string; emotionalStateOut: string; informationRevealed: string[]; continuityIn: string[]; continuityOut: string[]; };
export type Beat = { id: string; sceneId: string; orderIndex: number; summary: string; characterFocus: string[]; action: string; revelation: string; powerShift: string; emotionIn: string; emotionOut: string; tensionLevel: number; };
export type Shot = { id: string; sceneId: string; beatId: string; orderIndex: number; label: string; scriptExcerpt: string; primaryAction: string; dramaticQuestion: string; shotSize: string; shotAngle: string; movementType: string; estimatedDurationSec: number; screenDirection: string; eyelineTarget: string; continuityGroupId: string | null; };
export type PackageSourceRef = { sourceType: 'script_document' | 'storyboard' | 'scene_description' | 'video_prompt' | 'knowledge_source' | string; sourceId: string; startOffset?: number; endOffset?: number; path?: string; };
export type ExecutionPlanSection = { decision: string; reason: string; executionSteps: string[]; constraints: string[]; risks: string[]; lockedFields: string[]; };
export type ExecutionPlan = { performance: ExecutionPlanSection; blocking: ExecutionPlanSection; camera: ExecutionPlanSection; lighting: ExecutionPlanSection; sound: ExecutionPlanSection; editing: ExecutionPlanSection; blenderPreviz: ExecutionPlanSection; aiVideoConstraints: ExecutionPlanSection; };
export type PackageLock = { fieldPath: string; reason: string; lockedBy: string; lockedAt: string; };
export type PackageQaSummary = { status: 'pending' | 'passed' | 'warning' | 'failed'; warnings: string[]; blockers: string[]; score: number; };
export type ShotExecutionPackage = { packageId: string; projectId: string; sceneId: string; beatId: string; shotId: string; inputSnapshotId: string; version: number; status: 'draft' | 'generated' | 'reviewed' | 'approved' | 'locked'; createdFromRunId: string | null; updatedFromRunId: string | null; sourceRefs: PackageSourceRef[]; directorIntelligence: DirectorIntelligence; executionPlan: ExecutionPlan; modelAdaptation: { targetFormats: ModelPromptFormat[]; primaryFormat: ModelPromptFormat; notes: string[]; }; reviewPlan: { requiredChecks: string[]; blockingFailureReasons: ReviewFailureReason[]; nextRunPolicy: string; }; locks: PackageLock[]; qa: PackageQaSummary; createdAt: string; updatedAt: string; };
export type KnowledgeSource = { knowledgeSourceId: string; title: string; sourceType: 'curated_doc' | 'project_note' | 'imported_markdown' | 'external_reference' | string; uri?: string; evidencePath?: string; tags: string[]; createdAt: string; updatedAt: string; };
export type SkillRule = { skillRuleId: string; name: string; category: string; priority: number; conditions: string[]; guidance: string[]; knowledgeSourceIds: string[]; enabled: boolean; };
export type SkillInvocationTrace = { traceId: string; skillRuleId: string; knowledgeSourceId: string; targetPackageId: string; targetSectionPath: string; reason: string; inputExcerpt: string; outputEffect: string; confidence: number; createdAt: string; };
```

Modify `packages/core/src/index.ts` by adding these exports at the end:

```ts
export * from './director-intelligence/types';
export * from './execution-package/types';
export * from './model-adapters/types';
export * from './review/types';
```

- [ ] **Step 4: Run the focused test and core build**

Run:

```bash
pnpm test packages/core/test/shot-execution-package.test.ts
pnpm --filter @aidir/core build
```

Expected: test PASS, core build PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/core/src/director-intelligence/types.ts packages/core/src/model-adapters/types.ts packages/core/src/review/types.ts packages/core/src/execution-package/types.ts packages/core/src/index.ts packages/core/test/shot-execution-package.test.ts
git commit -m "Add shot execution package core types"
```

## Task 2: Execution Package Fixtures and QA Guards

**Files:**
- Create: `packages/core/src/execution-package/fixtures.ts`
- Create: `packages/core/src/execution-package/guards.ts`
- Modify: `packages/core/src/index.ts`
- Modify: `packages/core/test/shot-execution-package.test.ts`

**Interfaces:**
- Consumes: `ShotExecutionPackage`, `DirectorModelProfile`, `directorIntelligenceLayerKeys`.
- Produces: `sampleDirectorProject`, `sampleDirectorScene`, `sampleDirectorBeat`, `sampleDirectorShot`, `sampleShotExecutionPackage`, `sampleDirectorModelProfiles`, `findMissingDirectorIntelligenceLayers`, `hasConcretePerformanceDirection`, `findCameraConflictWarnings`.

- [ ] **Step 1: Add failing fixture and guard assertions**

Append these tests to `packages/core/test/shot-execution-package.test.ts`:

```ts
import {
  findCameraConflictWarnings,
  findMissingDirectorIntelligenceLayers,
  hasConcretePerformanceDirection,
  sampleShotExecutionPackage
} from '../src';

describe('ShotExecutionPackage fixtures and guards', () => {
  it('ships a sample package with no missing director layers', () => {
    expect(findMissingDirectorIntelligenceLayers(sampleShotExecutionPackage)).toEqual([]);
  });

  it('requires concrete actor direction instead of plain emotion labels', () => {
    expect(hasConcretePerformanceDirection(sampleShotExecutionPackage)).toBe(true);
    expect(sampleShotExecutionPackage.directorIntelligence.performanceDirection[0]?.breath).toContain('浅吸');
    expect(sampleShotExecutionPackage.directorIntelligence.performanceDirection[0]?.hands).toContain('门把手');
  });

  it('flags conflicting camera movement stacks', () => {
    const warnings = findCameraConflictWarnings({
      ...sampleShotExecutionPackage,
      directorIntelligence: {
        ...sampleShotExecutionPackage.directorIntelligence,
        cameraStrategy: {
          ...sampleShotExecutionPackage.directorIntelligence.cameraStrategy,
          movementDecision: '快速推进 + 环绕 + 手持 + 变焦 + 低角度'
        }
      }
    });

    expect(warnings).toEqual(['camera movement stack contains more than one primary move']);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
pnpm test packages/core/test/shot-execution-package.test.ts
```

Expected: FAIL because fixture and guard exports do not exist.

- [ ] **Step 3: Add fixtures**

Create `packages/core/src/execution-package/fixtures.ts` by moving the full valid object from Task 1 into an exported `sampleShotExecutionPackage`, then add these companion exports:

```ts
import type { Beat, Project, Scene, Shot, ShotExecutionPackage } from './types';
import type { DirectorModelProfile } from '../model-adapters/types';

const now = '2026-07-07T00:00:00.000Z';

export const sampleDirectorProject: Project = { id: 'project_001', name: 'ALIVE', type: 'short_film', targetPlatform: 'web', aspectRatio: '16:9', visualStyle: '冷静克制的现实主义', targetModels: ['seedance', 'kling'], createdAt: now, updatedAt: now };
export const sampleDirectorScene: Scene = { id: 'scene_001', projectId: 'project_001', orderIndex: 1, heading: 'INT. 走廊 - 夜', summary: '角色停在门前，决定是否进入。', location: '走廊', timeOfDay: 'night', characters: ['char_hero'], dramaticPurpose: '逼出角色面对真相。', conflict: '开门会暴露隐藏目标。', emotionalStateIn: '克制警觉', emotionalStateOut: '压住恐惧后的决定', informationRevealed: ['角色知道门后有危险'], continuityIn: ['角色从走廊入口进入'], continuityOut: ['角色停在门把手前'] };
export const sampleDirectorBeat: Beat = { id: 'beat_001', sceneId: 'scene_001', orderIndex: 1, summary: '手停在门把手前。', characterFocus: ['char_hero'], action: '靠近门后停住。', revelation: '角色并不确定门后的人是否发现自己。', powerShift: '空间从角色控制转向门后未知者控制。', emotionIn: '警觉', emotionOut: '决定', tensionLevel: 7 };
export const sampleDirectorShot: Shot = { id: 'shot_001', sceneId: 'scene_001', beatId: 'beat_001', orderIndex: 1, label: '1A', scriptExcerpt: '她停在门前，手悬在门把手上方。', primaryAction: '手在门把手前停住。', dramaticQuestion: '她会不会开门？', shotSize: 'MS', shotAngle: 'eye_level', movementType: 'slow_push_in', estimatedDurationSec: 8, screenDirection: 'left_to_right', eyelineTarget: 'door_gap', continuityGroupId: 'corridor_axis_001' };
export const sampleDirectorModelProfiles: DirectorModelProfile[] = [
  { modelProfileId: 'profile_general', providerId: 'mock', modelName: 'general-director', displayName: 'General Director', supportedFormats: ['general', 'custom'], supportedCapabilities: ['text_to_video', 'negative_prompt', 'camera_control'], unsupportedCapabilities: ['first_last_frame'], parameterSchema: { temperature: { type: 'number', min: 0, max: 1, description: '采样温度' } }, defaultParameters: { temperature: 0.25 }, promptLimits: { maxCharacters: 4000, notes: ['保持一个主要动作。'] }, referenceSupport: { supported: true, maxImages: 2, notes: ['支持角色和空间参考。'] }, firstLastFrameSupport: { supported: false, notes: ['不假设首尾帧能力。'] }, motionControlSupport: { supported: true, notes: ['只使用单一运动。'] }, negativePromptSupport: { supported: true, notes: ['支持负面约束。'] }, notes: ['通用文本到视频配置。'] },
  { modelProfileId: 'profile_seedance', providerId: 'seedance', modelName: 'seedance-director', displayName: 'Seedance Director', supportedFormats: ['seedance'], supportedCapabilities: ['text_to_video', 'image_reference', 'negative_prompt', 'camera_control', 'character_consistency'], unsupportedCapabilities: [], parameterSchema: { durationSec: { type: 'number', min: 3, max: 10, description: '镜头时长秒数' } }, defaultParameters: { durationSec: 8 }, promptLimits: { maxCharacters: 3000, notes: ['压缩为可执行镜头描述。'] }, referenceSupport: { supported: true, maxImages: 4, notes: ['角色与空间参考分离。'] }, firstLastFrameSupport: { supported: true, notes: ['按项目配置决定是否启用。'] }, motionControlSupport: { supported: true, notes: ['优先单一慢推。'] }, negativePromptSupport: { supported: true, notes: ['支持约束项。'] }, notes: ['Seedance phase-one profile。'] }
];

export const sampleShotExecutionPackage: ShotExecutionPackage = {
  packageId: 'sep_001',
  projectId: sampleDirectorProject.id,
  sceneId: sampleDirectorScene.id,
  beatId: sampleDirectorBeat.id,
  shotId: sampleDirectorShot.id,
  inputSnapshotId: 'snapshot_001',
  version: 1,
  status: 'draft',
  createdFromRunId: 'run_001',
  updatedFromRunId: 'run_001',
  sourceRefs: [{ sourceType: 'script_document', sourceId: 'script_001', startOffset: 0, endOffset: 120 }],
  directorIntelligence: {
    dramaticIntent: { scenePurpose: '逼出角色是否愿意越过门槛的选择。', plotMovement: '从回避推进到必须行动。', relationshipChange: '角色从被空间压迫转为主动面对门后的人。', audienceInformation: '观众需要看见角色其实知道门后有危险。', shotFunction: 'pressure', conflictSource: '显性目标是开门，隐藏阻碍是害怕暴露真实动机。', whyThisShot: '用停顿把选择变成可见行动。', executionConsequence: '镜头必须保留手停在门把手前的半秒迟疑。' },
    characterObjectives: [{ characterId: 'char_hero', visibleGoal: '打开门。', hiddenGoal: '确认对方是否已经发现自己说谎。', obstacle: '门后的人掌握更多信息。', informationGap: '角色不知道对方是否听见了刚才的电话。', tactic: '试探', truthStatus: 'concealing', behavioralEvidence: '不直接开门，先听门后的呼吸声。', dialogueAlignment: '没有对白，避免暴露目标。', externalizedAction: '手停住、视线下压、肩膀收紧。' }],
    emotionalArc: { emotionIn: '克制的警觉', turningPoint: '手碰到门把手前听见门后轻响。', pressureBuild: '呼吸变浅，手指收紧但没有开门。', emotionOut: '压住恐惧后的决定', shotInternalRhythm: '靠近、停住、吸气、抬眼。', riskOfJump: '不能从平静直接跳到爆发。', requiredBridge: '加入半秒沉默和一次浅吸气。', visibleBehavior: '眼神先避开门缝，再重新锁定门把手。' },
    subtext: [{ spokenLayer: '无台词。', trueIntention: '我知道你在里面，但我还不能暴露。', controlMove: '用沉默拖延对方反应。', concealment: '隐藏自己已经害怕。', silenceBeats: ['听见门后声响后停半秒'], playAgainstLine: '没有台词时用动作反着演，表面镇定、身体紧张。', reactionShotPriority: '优先停在角色听见声音后的反应。' }],
    performanceDirection: [{ characterId: 'char_hero', eyeLine: '眼神先落在门把手，再短暂看向门缝。', breath: '靠近时屏息，听见声音后浅吸一口气。', pause: '手指触碰门把手前停半秒。', speechRate: '无台词。', volume: '无台词。', bodyTension: '肩膀收紧但不要耸肩。', microActions: ['右手指节轻微发白', '下颌肌肉轻绷'], faceControl: '不要皱眉，用眼神回避体现压力。', hands: '右手悬在门把手前，不要立刻握实。', weightShift: '重心从后脚慢慢压到前脚。', distanceToPartner: '门把手距离角色手掌约十厘米。', suppressionOrRelease: 'suppression', innerOuterGap: '内心恐惧，外表维持冷静。' }],
    blockingPlan: { startPositions: ['角色在走廊左前景，门在右中景。'], movementPaths: ['角色沿左到右方向接近门。'], distanceChanges: ['角色与门的距离从两米缩短到十厘米。'], approachRetreat: '角色靠近门，但身体在最后一刻停止。', spacePower: '门占据画面右侧主动位置，角色被压在左侧。', frameEntriesExits: ['角色不出画，门始终在画面内。'], turnsAndStops: ['到门前停住，不转身。'], relationshipFunction: '空间距离缩短体现角色被迫面对真相。', executionNotes: ['不要增加第二个人入画。'], cameraConflictRisks: ['如果环绕角色会破坏门的方向连续性。'] },
    cameraStrategy: { shotSizeReason: '中景保留手、门把手和上半身紧张。', cameraPositionReason: '平视让观众和角色共同等待。', movementDecision: 'slow_push_in', subjectiveOrObjective: 'objective', lensLogic: '35mm 等效视角，保留走廊空间压迫。', compositionPriority: '门把手和角色手的间距是视觉重点。', motionEmotionSync: '推进速度跟随角色呼吸变慢。', complexityRisk: '低', aiVideoExecutionRisk: '单一慢推可执行。', simplificationRule: '禁止同时加入环绕、变焦和手持晃动。' },
    miseEnScene: { subjectHierarchy: ['手与门把手', '角色眼神', '走廊阴影'], propFunction: ['门把手代表选择门槛。'], spaceFunction: '狭窄走廊压缩角色退路。', lightFunction: '门缝漏光提供动机光源。', colorFunction: '冷白走廊与暖色门缝形成信息差。', backgroundControl: '背景保持干净，不加入额外人物或装饰。', costumeAndMakeupNotes: '服装保持上一镜头一致，不增加汗光。', visualOverloadRisks: ['道具过多会削弱门把手重点。'], whatToEmphasize: ['门把手前停住的手'], whatToSuppress: ['无关墙面装饰'] },
    continuityPlan: { characterContinuity: ['发型和外套延续上一镜头。'], wardrobeContinuity: ['深色外套领口保持半开。'], propContinuity: ['门把手在画面右侧。'], spatialDirection: '角色始终左到右接近门。', eyelineContinuity: '视线目标为门缝和门把手。', actionContinuity: ['上一镜头结束时角色已站在走廊入口。'], emotionContinuity: '从克制警觉延续到压住恐惧。', lightingContinuity: '走廊冷光与门缝暖光不变。', axisStatus: 'clear', previousNextRelations: ['下一镜头可切门内反应，但不能反转轴线。'], riskFlags: ['反打时需要保持门在相同银幕方向。'] },
    aiVideoFeasibility: { complexityScore: 2, actionComplexity: '单人、单一动作。', cameraComplexity: '单一慢推。', characterCountRisk: 'low', identityStabilityRisk: 'low', environmentCrowding: 'low', referenceAssetNeed: '需要角色定妆参考和走廊空间参考。', promptConflictRisk: 'low', styleOverloadRisk: 'low', splitRecommendation: { shouldSplit: false, reason: '动作简单且情绪转折可在一个镜头内完成。' }, firstLastFrameNeed: { required: false, reason: '无需复杂位置终态。' }, referenceImageNeed: { required: true, reason: '角色外观和走廊方向需要稳定。' }, simplerExecution: '保持单人、单一慢推、单一动作。' },
    modelAdaptationPlan: { targetModelIds: ['profile_seedance'], modelProfilesUsed: ['profile_seedance'], capabilityAssumptions: ['模型支持文本到视频基础运镜描述。'], parameterPolicy: '只传 profile 支持的参数。', unsupportedFeatures: ['复杂环绕运动'], modelSpecificWarnings: ['如果不支持参考图，需要强化文字中的服装连续性。'], formatOutputs: ['seedance'] },
    reviewAndIterationPlan: { expectedFailureModes: ['wrong_camera', 'wrong_performance'], reviewChecklist: ['手是否停在门把手前', '轴线是否保持', '光源是否来自门缝'], retakeDecisionRules: ['如果角色直接开门，下一版强化停顿和手部动作。'], revisionLevers: ['降低动作数量', '缩短镜头运动描述', '加强连续性约束'], nextVersionStrategy: '先修正表演动作，再调整运镜强度。' }
  },
  executionPlan: {
    performance: { decision: '克制表演', reason: '恐惧不能外露', executionSteps: ['停半秒', '浅吸气'], constraints: ['不爆发'], risks: ['演成普通害怕'], lockedFields: ['performanceDirection'] },
    blocking: { decision: '门前停住', reason: '让选择可见', executionSteps: ['左到右接近门'], constraints: ['不出画'], risks: ['空间方向反转'], lockedFields: ['blockingPlan'] },
    camera: { decision: '平视慢推', reason: '压迫但不炫技', executionSteps: ['单一慢推'], constraints: ['不环绕'], risks: ['运动过复杂'], lockedFields: ['cameraStrategy'] },
    lighting: { decision: '门缝暖光', reason: '光源有动机', executionSteps: ['保留走廊冷光'], constraints: ['无无来源轮廓光'], risks: ['脸部油亮'], lockedFields: ['miseEnScene.lightFunction'] },
    sound: { decision: '同期声', reason: '放大沉默', executionSteps: ['保留呼吸'], constraints: ['不加音乐'], risks: ['情绪被配乐替代'], lockedFields: ['sound'] },
    editing: { decision: '镜头内完成', reason: '停顿不能被剪掉', executionSteps: ['保持完整动作'], constraints: ['不快切'], risks: ['情绪跳跃'], lockedFields: ['emotionalArc'] },
    blenderPreviz: { decision: '走廊门前阻挡', reason: '验证轴线', executionSteps: ['门在右侧'], constraints: ['米制比例'], risks: ['空间过宽'], lockedFields: ['spatialDirection'] },
    aiVideoConstraints: { decision: '单人单动作', reason: '提高模型可执行性', executionSteps: ['减少风格词'], constraints: ['不增加剧情'], risks: ['模型自行开门'], lockedFields: ['aiVideoFeasibility'] }
  },
  modelAdaptation: { targetFormats: ['general', 'seedance', 'runway', 'veo', 'kling', 'custom'], primaryFormat: 'seedance', notes: ['按 profile 能力输出。'] },
  reviewPlan: { requiredChecks: ['表演', '轴线', '光源'], blockingFailureReasons: ['wrong_performance', 'wrong_camera'], nextRunPolicy: '失败后只修改一个变量。' },
  locks: [{ fieldPath: 'directorIntelligence.cameraStrategy.movementDecision', reason: '防止复杂运镜', lockedBy: 'system', lockedAt: now }],
  qa: { status: 'pending', warnings: [], blockers: [], score: 90 },
  createdAt: now,
  updatedAt: now
};
```

- [ ] **Step 4: Add guards**

Create `packages/core/src/execution-package/guards.ts`:

```ts
import { directorIntelligenceLayerKeys } from '../director-intelligence/types';
import type { ShotExecutionPackage } from './types';

export function findMissingDirectorIntelligenceLayers(pkg: ShotExecutionPackage): string[] {
  return directorIntelligenceLayerKeys.filter((key) => pkg.directorIntelligence[key] === undefined);
}

export function hasConcretePerformanceDirection(pkg: ShotExecutionPackage): boolean {
  return pkg.directorIntelligence.performanceDirection.some((direction) => {
    const concreteSignals = [
      direction.eyeLine,
      direction.breath,
      direction.pause,
      direction.hands,
      direction.weightShift,
      direction.innerOuterGap,
      ...direction.microActions
    ].join(' ');

    return /眼神|呼吸|吸气|停|手|指|肩|下颌|重心|距离|门把手/.test(concreteSignals);
  });
}

export function findCameraConflictWarnings(pkg: ShotExecutionPackage): string[] {
  const movement = pkg.directorIntelligence.cameraStrategy.movementDecision;
  const moveCount = ['推进', '推', '拉', '环绕', '手持', '变焦', '摇', '移', '跟'].filter((token) =>
    movement.includes(token)
  ).length;

  return moveCount > 1 ? ['camera movement stack contains more than one primary move'] : [];
}
```

Modify `packages/core/src/index.ts`:

```ts
export * from './execution-package/fixtures';
export * from './execution-package/guards';
```

- [ ] **Step 5: Run tests and build**

Run:

```bash
pnpm test packages/core/test/shot-execution-package.test.ts
pnpm --filter @aidir/core build
```

Expected: test PASS, core build PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/core/src/execution-package/fixtures.ts packages/core/src/execution-package/guards.ts packages/core/src/index.ts packages/core/test/shot-execution-package.test.ts
git commit -m "Add execution package fixtures and guards"
```

## Task 3: Model Prompt Package Compiler

**Files:**
- Create: `packages/core/src/execution-package/compiler.ts`
- Modify: `packages/core/src/index.ts`
- Test: `packages/core/test/model-prompt-package.test.ts`

**Interfaces:**
- Consumes: `ShotExecutionPackage`, `DirectorModelProfile`, `ModelPromptFormat`.
- Produces: `compileModelPromptPackages(input: CompileModelPromptPackagesInput): ModelPromptPackage[]`.

- [ ] **Step 1: Write failing compiler tests**

Create `packages/core/test/model-prompt-package.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import {
  compileModelPromptPackages,
  modelPromptFormats,
  sampleDirectorModelProfiles,
  sampleShotExecutionPackage
} from '../src';

describe('ModelPromptPackage compiler', () => {
  it('compiles the six phase-one formats from one execution package', () => {
    const packages = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: sampleDirectorModelProfiles,
      requestedFormats: [...modelPromptFormats],
      createdFromRunId: 'run_compile_001'
    });

    expect(packages.map((pkg) => pkg.format)).toEqual(['general', 'seedance', 'runway', 'veo', 'kling', 'custom']);
    expect(packages.every((pkg) => pkg.shotExecutionPackageId === sampleShotExecutionPackage.packageId)).toBe(true);
    expect(packages[0]?.createdFromRunId).toBe('run_compile_001');
  });

  it('builds prompt text from execution-package decisions, not new story events', () => {
    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: sampleDirectorModelProfiles,
      requestedFormats: ['seedance']
    });

    expect(compiled?.promptText).toContain('手指触碰门把手前停半秒');
    expect(compiled?.promptText).toContain('平视慢推');
    expect(compiled?.promptText).toContain('门缝暖光');
    expect(compiled?.promptText).not.toContain('爆炸');
    expect(compiled?.promptText).not.toContain('追车');
  });

  it('emits warnings from model profile capability gaps', () => {
    const profileWithoutReference = {
      ...sampleDirectorModelProfiles[0]!,
      modelProfileId: 'profile_no_reference',
      supportedFormats: ['seedance' as const],
      referenceSupport: { supported: false, notes: ['当前 profile 不支持参考图。'] },
      firstLastFrameSupport: { supported: false, notes: ['当前 profile 不支持首尾帧。'] },
      motionControlSupport: { supported: false, notes: ['当前 profile 不支持运动控制。'] },
      negativePromptSupport: { supported: false, notes: ['当前 profile 不支持负面提示词。'] }
    };

    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: [profileWithoutReference],
      requestedFormats: ['seedance']
    });

    expect(compiled?.unsupportedFeatureWarnings).toContain('profile_no_reference does not support reference images required by the execution package');
    expect(compiled?.unsupportedFeatureWarnings).toContain('profile_no_reference does not support motion control requested by camera strategy');
    expect(compiled?.negativePrompt).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
pnpm test packages/core/test/model-prompt-package.test.ts
```

Expected: FAIL because `compileModelPromptPackages` does not exist.

- [ ] **Step 3: Implement the compiler**

Create `packages/core/src/execution-package/compiler.ts`:

```ts
import { modelPromptFormats, type DirectorModelProfile, type ModelPromptFormat, type ModelPromptPackage } from '../model-adapters/types';
import type { ShotExecutionPackage } from './types';

export type CompileModelPromptPackagesInput = {
  executionPackage: ShotExecutionPackage;
  modelProfiles: DirectorModelProfile[];
  requestedFormats?: ModelPromptFormat[];
  createdFromRunId?: string | null;
};

export function compileModelPromptPackages(input: CompileModelPromptPackagesInput): ModelPromptPackage[] {
  const requestedFormats = input.requestedFormats ?? input.executionPackage.modelAdaptation.targetFormats;

  return requestedFormats.map((format) => {
    const profile = findProfileForFormat(input.modelProfiles, format);
    const warnings = profile ? capabilityWarnings(input.executionPackage, profile) : [`no model profile supports ${format}`];

    return {
      modelPromptPackageId: `model_prompt_${input.executionPackage.packageId}_${format}`,
      shotExecutionPackageId: input.executionPackage.packageId,
      targetModelId: profile?.modelProfileId ?? `missing_profile_${format}`,
      format,
      promptText: renderPromptText(input.executionPackage, format, profile),
      negativePrompt: profile?.negativePromptSupport.supported === false ? null : renderNegativePrompt(input.executionPackage),
      structuredFields: renderStructuredFields(input.executionPackage),
      continuityConstraints: input.executionPackage.directorIntelligence.continuityPlan.riskFlags,
      cameraConstraints: [
        input.executionPackage.directorIntelligence.cameraStrategy.simplificationRule,
        ...input.executionPackage.executionPlan.camera.constraints
      ],
      performanceConstraints: input.executionPackage.directorIntelligence.performanceDirection.flatMap((direction) => [
        direction.breath,
        direction.hands,
        direction.weightShift,
        direction.innerOuterGap
      ]),
      modelSpecificNotes: profile?.notes ?? [`${format} uses fallback generic profile notes`],
      unsupportedFeatureWarnings: warnings,
      sourceSectionRefs: [
        'directorIntelligence.dramaticIntent',
        'directorIntelligence.performanceDirection',
        'directorIntelligence.blockingPlan',
        'directorIntelligence.cameraStrategy',
        'directorIntelligence.continuityPlan',
        'directorIntelligence.aiVideoFeasibility'
      ],
      createdFromRunId: input.createdFromRunId ?? input.executionPackage.updatedFromRunId
    };
  });
}

function findProfileForFormat(profiles: DirectorModelProfile[], format: ModelPromptFormat): DirectorModelProfile | null {
  return profiles.find((profile) => profile.supportedFormats.includes(format)) ?? profiles.find((profile) => profile.supportedFormats.includes('general')) ?? null;
}

function capabilityWarnings(pkg: ShotExecutionPackage, profile: DirectorModelProfile): string[] {
  const warnings: string[] = [];

  if (pkg.directorIntelligence.aiVideoFeasibility.referenceImageNeed.required && !profile.referenceSupport.supported) {
    warnings.push(`${profile.modelProfileId} does not support reference images required by the execution package`);
  }

  if (pkg.directorIntelligence.aiVideoFeasibility.firstLastFrameNeed.required && !profile.firstLastFrameSupport.supported) {
    warnings.push(`${profile.modelProfileId} does not support first/last frame control required by the execution package`);
  }

  if (pkg.directorIntelligence.cameraStrategy.movementDecision !== 'static' && !profile.motionControlSupport.supported) {
    warnings.push(`${profile.modelProfileId} does not support motion control requested by camera strategy`);
  }

  return warnings;
}

function renderPromptText(pkg: ShotExecutionPackage, format: ModelPromptFormat, profile: DirectorModelProfile | null): string {
  const performance = pkg.directorIntelligence.performanceDirection
    .map((direction) => `${direction.characterId}: ${direction.eyeLine} ${direction.breath} ${direction.hands} ${direction.weightShift}`)
    .join('；');

  return [
    `模型格式：${format}`,
    `目标模型：${profile?.displayName ?? '未配置 profile'}`,
    `戏剧意图：${pkg.directorIntelligence.dramaticIntent.scenePurpose} ${pkg.directorIntelligence.dramaticIntent.executionConsequence}`,
    `人物目标：${pkg.directorIntelligence.characterObjectives.map((objective) => `${objective.characterId} 显性目标 ${objective.visibleGoal} 隐藏目标 ${objective.hiddenGoal} 外化动作 ${objective.externalizedAction}`).join('；')}`,
    `表演：${performance}`,
    `调度：${pkg.executionPlan.blocking.decision}，${pkg.directorIntelligence.blockingPlan.relationshipFunction}`,
    `摄影机：${pkg.executionPlan.camera.decision}，${pkg.directorIntelligence.cameraStrategy.shotSizeReason}，${pkg.directorIntelligence.cameraStrategy.simplificationRule}`,
    `光影：${pkg.executionPlan.lighting.decision}，${pkg.directorIntelligence.miseEnScene.lightFunction}`,
    `连续性：${pkg.directorIntelligence.continuityPlan.spatialDirection}，${pkg.directorIntelligence.continuityPlan.axisStatus}`,
    `AI约束：${pkg.directorIntelligence.aiVideoFeasibility.simplerExecution}`
  ].join('\n');
}

function renderNegativePrompt(pkg: ShotExecutionPackage): string {
  return [
    '禁止新增剧情事件',
    '禁止额外角色入画',
    ...pkg.executionPlan.camera.constraints,
    ...pkg.executionPlan.aiVideoConstraints.constraints
  ].join('；');
}

function renderStructuredFields(pkg: ShotExecutionPackage): Record<string, string | string[]> {
  return {
    dramatic_intent: pkg.directorIntelligence.dramaticIntent.scenePurpose,
    shot_function: pkg.directorIntelligence.dramaticIntent.shotFunction,
    performance: pkg.directorIntelligence.performanceDirection.map((direction) => direction.innerOuterGap),
    camera: pkg.executionPlan.camera.decision,
    lighting: pkg.executionPlan.lighting.decision,
    continuity: pkg.directorIntelligence.continuityPlan.riskFlags,
    ai_feasibility: pkg.directorIntelligence.aiVideoFeasibility.simplerExecution
  };
}

export { modelPromptFormats };
```

Modify `packages/core/src/index.ts`:

```ts
export * from './execution-package/compiler';
```

- [ ] **Step 4: Run compiler tests and build**

Run:

```bash
pnpm test packages/core/test/model-prompt-package.test.ts packages/core/test/shot-execution-package.test.ts
pnpm --filter @aidir/core build
```

Expected: tests PASS, core build PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/core/src/execution-package/compiler.ts packages/core/src/index.ts packages/core/test/model-prompt-package.test.ts
git commit -m "Compile execution packages into model prompts"
```

## Task 4: PromptPackage Compatibility Adapter

**Files:**
- Create: `packages/core/src/execution-package/prompt-package-adapter.ts`
- Modify: `packages/core/src/index.ts`
- Test: `packages/core/test/execution-package-adapter.test.ts`

**Interfaces:**
- Consumes: `ShotExecutionPackage`, existing `compilePromptPackage`.
- Produces: `compilePromptPackageFromExecutionPackage(pkg, options?)`.

- [ ] **Step 1: Write failing adapter test**

Create `packages/core/test/execution-package-adapter.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { compilePromptPackageFromExecutionPackage, sampleShotExecutionPackage } from '../src';

describe('execution package PromptPackage adapter', () => {
  it('bridges director execution packages into the existing prompt package surface', () => {
    const promptPackage = compilePromptPackageFromExecutionPackage(sampleShotExecutionPackage, {
      targetModelName: 'seedance-director',
      targetFormats: ['general', 'kling', 'custom']
    });

    expect(promptPackage.shotId).toBe(sampleShotExecutionPackage.shotId);
    expect(promptPackage.videoPromptFields.performance).toContain('浅吸');
    expect(promptPackage.videoPromptFields.blocking).toContain('门前停住');
    expect(promptPackage.videoPromptFields.camera).toContain('平视慢推');
    expect(promptPackage.continuityConstraints.join(' ')).toContain('左到右');
    expect(promptPackage.modelFormats.map((format) => format.format)).toEqual(['general', 'kling', 'custom']);
  });

  it('preserves current PromptPackage QA behavior', () => {
    const promptPackage = compilePromptPackageFromExecutionPackage(sampleShotExecutionPackage);

    expect(promptPackage.forbiddenElements).toContain('禁止额外剧情信息');
    expect(promptPackage.actorConstraints.join(' ')).toContain('表演');
    expect(promptPackage.adapterVersion).toBe('shot-execution-package-v1');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
pnpm test packages/core/test/execution-package-adapter.test.ts
```

Expected: FAIL because `compilePromptPackageFromExecutionPackage` does not exist.

- [ ] **Step 3: Implement adapter**

Create `packages/core/src/execution-package/prompt-package-adapter.ts`:

```ts
import { compilePromptPackage, type CompilePromptPackageOptions, type PromptPackage } from '../prompt-package';
import type { ShotProductionPackage } from '../schemas';
import type { ShotExecutionPackage } from './types';

export function compilePromptPackageFromExecutionPackage(
  pkg: ShotExecutionPackage,
  options: CompilePromptPackageOptions = {}
): PromptPackage {
  return compilePromptPackage(toShotProductionPackage(pkg), {
    ...options,
    adapterVersion: options.adapterVersion ?? 'shot-execution-package-v1',
    shotContext: {
      primaryAction: pkg.directorIntelligence.characterObjectives[0]?.externalizedAction,
      primarySubject: pkg.directorIntelligence.characterObjectives[0]?.characterId,
      dramaticQuestion: pkg.directorIntelligence.dramaticIntent.whyThisShot,
      scriptExcerpt: pkg.directorIntelligence.dramaticIntent.scenePurpose
    }
  });
}

function toShotProductionPackage(pkg: ShotExecutionPackage): ShotProductionPackage {
  const updatedAt = pkg.updatedAt;
  const sourceRefs = pkg.sourceRefs.map((ref) => ({
    sourceType: ref.sourceType,
    sourceId: ref.sourceId,
    startOffset: ref.startOffset ?? 0,
    endOffset: ref.endOffset ?? 0
  }));

  const section = (content: string): ShotProductionPackage['sections']['directorAnalysis'] => ({
    content,
    status: 'generated',
    sourceRefs,
    createdFromRunId: pkg.updatedFromRunId ?? pkg.createdFromRunId ?? 'run_unknown',
    updatedBy: null,
    updatedAt
  });

  return {
    packageId: `production_${pkg.packageId}`,
    shotId: pkg.shotId,
    sections: {
      directorAnalysis: section([
        pkg.directorIntelligence.dramaticIntent.scenePurpose,
        pkg.directorIntelligence.dramaticIntent.conflictSource,
        pkg.directorIntelligence.dramaticIntent.executionConsequence
      ].join('\n')),
      actorBlocking: section([
        ...pkg.directorIntelligence.performanceDirection.map((direction) =>
          `${direction.characterId}: ${direction.breath} ${direction.hands} ${direction.weightShift} ${direction.innerOuterGap}`
        ),
        pkg.executionPlan.performance.decision
      ].join('\n')),
      staging: section([
        pkg.executionPlan.blocking.decision,
        pkg.directorIntelligence.blockingPlan.relationshipFunction,
        ...pkg.directorIntelligence.blockingPlan.executionNotes
      ].join('\n')),
      cameraPlan: section([
        pkg.executionPlan.camera.decision,
        pkg.directorIntelligence.cameraStrategy.shotSizeReason,
        pkg.directorIntelligence.cameraStrategy.simplificationRule
      ].join('\n')),
      lightingPlan: section([
        pkg.executionPlan.lighting.decision,
        pkg.directorIntelligence.miseEnScene.lightFunction,
        ...pkg.executionPlan.lighting.constraints
      ].join('\n')),
      soundPlan: section([
        pkg.executionPlan.sound.decision,
        ...pkg.executionPlan.sound.executionSteps
      ].join('\n')),
      axisPlan: section([
        pkg.directorIntelligence.continuityPlan.spatialDirection,
        pkg.directorIntelligence.continuityPlan.eyelineContinuity,
        ...pkg.directorIntelligence.continuityPlan.riskFlags
      ].join('\n'))
    },
    blenderPrevizId: null,
    promptPackageId: null,
    qaReportId: null,
    completenessScore: pkg.qa.score,
    status: 'generated',
    createdFromRunId: pkg.createdFromRunId ?? 'run_unknown',
    updatedFromRunId: pkg.updatedFromRunId ?? pkg.createdFromRunId ?? 'run_unknown'
  };
}
```

Modify `packages/core/src/index.ts`:

```ts
export * from './execution-package/prompt-package-adapter';
```

- [ ] **Step 4: Run adapter and regression tests**

Run:

```bash
pnpm test packages/core/test/execution-package-adapter.test.ts packages/core/test/prompt-package.test.ts packages/core/test/exporters.test.ts
pnpm --filter @aidir/core build
```

Expected: tests PASS, core build PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/core/src/execution-package/prompt-package-adapter.ts packages/core/src/index.ts packages/core/test/execution-package-adapter.test.ts
git commit -m "Bridge execution packages to prompt packages"
```

## Task 5: Full Core Verification

**Files:**
- No source files created.
- Verify the complete core package and current MVP compatibility.

**Interfaces:**
- Consumes: all outputs from Tasks 1-4.
- Produces: verified local baseline for the next API/Prisma/UI plan.

- [ ] **Step 1: Run focused core tests**

Run:

```bash
pnpm test packages/core/test/shot-execution-package.test.ts packages/core/test/model-prompt-package.test.ts packages/core/test/execution-package-adapter.test.ts packages/core/test/prompt-package.test.ts packages/core/test/exporters.test.ts packages/core/test/schemas.test.ts
```

Expected: PASS.

- [ ] **Step 2: Run core build**

Run:

```bash
pnpm --filter @aidir/core build
```

Expected: PASS.

- [ ] **Step 3: Run full repo checks**

Run:

```bash
pnpm test
pnpm typecheck
```

Expected: PASS.

- [ ] **Step 4: Audit forbidden changes**

Run:

```bash
git status --short
rg -n "runtime_router_enabled|/Users/yu/.codex/skills|obsidian-skill-knowledge-base" packages/core/src packages/core/test
```

Expected:
- `git status --short` shows only intentional core files plus pre-existing unrelated untracked docs.
- `rg` prints no matches inside `packages/core/src` or `packages/core/test`.

- [ ] **Step 5: Commit verification note only if source changed during fixes**

If Step 1-4 required fixes, commit the exact fixed files:

```bash
git add packages/core/src packages/core/test
git commit -m "Stabilize execution package core"
```

If Step 1-4 required no fixes, do not create an empty commit.

## Self-Review

Spec coverage:
- Product definition and non-goals are enforced in Global Constraints.
- `Project`, `Scene`, `Beat`, `Shot`, `ShotExecutionPackage`, `ModelPromptPackage`, `ReviewResult`, `KnowledgeSource`, `SkillRule`, and `SkillInvocationTrace` are covered in Task 1.
- All twelve director intelligence layers are covered in Task 1 and verified in Tasks 1-2.
- Concrete performance direction, camera conflict warnings, and shot splitting fields are covered in Tasks 1-2.
- Six phase-one model formats and profile-driven warnings are covered in Task 3.
- Compatibility with existing `PromptPackage` is covered in Task 4.
- MVP regression commands are covered in Task 5.

Type consistency:
- `DirectorModelProfile` is deliberately named to avoid colliding with the existing exported `ModelProfile` from `packages/core/src/schemas.ts`.
- `ModelPromptFormat` is limited to the six requested phase-one formats.
- The compatibility adapter uses the existing `CompilePromptPackageOptions` and existing `PromptPackage` output type.

Execution boundary:
- This plan does not create API routes, Prisma models, UI pages, runtime router behavior, installed skill patches, generated artifacts, or local Obsidian path assumptions.
