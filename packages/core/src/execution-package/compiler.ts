import {
  modelPromptFormats,
  type DirectorModelProfile,
  type ModelPromptFormat,
  type ModelPromptPackage,
  type PromptLanguage
} from '../model-adapters/types';
import type { ShotExecutionPackage } from './types';

export type CompileModelPromptPackagesInput = {
  executionPackage: ShotExecutionPackage;
  modelProfiles: DirectorModelProfile[];
  requestedFormats?: ModelPromptFormat[];
  createdFromRunId?: string | null;
  language?: PromptLanguage;
};

export function compileModelPromptPackages(input: CompileModelPromptPackagesInput): ModelPromptPackage[] {
  const requestedFormats = input.requestedFormats ?? input.executionPackage.modelAdaptation.targetFormats;
  const language = input.language ?? 'zh-CN';

  return requestedFormats.map((format) => {
    const resolvedProfile = findProfileForFormat(input.modelProfiles, format);
    const profile = resolvedProfile.profile;
    const warnings = profile
      ? [
          ...capabilityWarnings(input.executionPackage, profile, language),
          ...(resolvedProfile.usedGeneralFallback && format !== 'general'
            ? [fallbackWarning(profile.modelProfileId, format, language)]
            : [])
        ]
      : [missingProfileWarning(format, language)];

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

function findProfileForFormat(
  profiles: DirectorModelProfile[],
  format: ModelPromptFormat
): { profile: DirectorModelProfile | null; usedGeneralFallback: boolean } {
  const exactMatch = profiles.find((profile) => profile.supportedFormats.includes(format));
  if (exactMatch) {
    return { profile: exactMatch, usedGeneralFallback: false };
  }

  const generalFallback = profiles.find((profile) => profile.supportedFormats.includes('general')) ?? null;
  return { profile: generalFallback, usedGeneralFallback: generalFallback !== null };
}

function missingProfileWarning(format: ModelPromptFormat, language: PromptLanguage): string {
  return language === 'zh-CN' ? `没有 model profile 支持 ${format}。` : `no model profile supports ${format}`;
}

function fallbackWarning(profileId: string, format: ModelPromptFormat, language: PromptLanguage): string {
  return language === 'zh-CN'
    ? `${profileId} 不直接支持 ${format}，已使用 general 通用 profile 作为回退。`
    : `${profileId} does not directly support ${format}; using general fallback profile`;
}

function capabilityWarnings(pkg: ShotExecutionPackage, profile: DirectorModelProfile, language: PromptLanguage): string[] {
  const warnings: string[] = [];

  if (pkg.directorIntelligence.aiVideoFeasibility.referenceImageNeed.required && !profile.referenceSupport.supported) {
    warnings.push(
      language === 'zh-CN'
        ? `${profile.modelProfileId} 不支持镜头执行包要求的参考图。`
        : `${profile.modelProfileId} does not support reference images required by the execution package`
    );
  }

  if (pkg.directorIntelligence.aiVideoFeasibility.firstLastFrameNeed.required && !profile.firstLastFrameSupport.supported) {
    warnings.push(
      language === 'zh-CN'
        ? `${profile.modelProfileId} 不支持镜头执行包要求的首尾帧控制。`
        : `${profile.modelProfileId} does not support first/last frame control required by the execution package`
    );
  }

  if (pkg.directorIntelligence.cameraStrategy.movementDecision !== 'static' && !profile.motionControlSupport.supported) {
    warnings.push(
      language === 'zh-CN'
        ? `${profile.modelProfileId} 不支持摄影策略要求的运动控制。`
        : `${profile.modelProfileId} does not support motion control requested by camera strategy`
    );
  }

  return warnings;
}

function renderPromptText(pkg: ShotExecutionPackage, format: ModelPromptFormat, profile: DirectorModelProfile | null): string {
  const performance = pkg.directorIntelligence.performanceDirection
    .map(
      (direction) =>
        `${direction.characterId}: ${direction.eyeLine} ${direction.breath} ${direction.pause} ${direction.hands} ${direction.weightShift}`
    )
    .join('；');

  return [
    `模型格式：${format}`,
    `目标模型：${profile?.displayName ?? '未配置 profile'}`,
    `戏剧意图：${pkg.directorIntelligence.dramaticIntent.scenePurpose} ${pkg.directorIntelligence.dramaticIntent.executionConsequence}`,
    `人物目标：${pkg.directorIntelligence.characterObjectives
      .map(
        (objective) =>
          `${objective.characterId} 显性目标 ${objective.visibleGoal} 隐藏目标 ${objective.hiddenGoal} 外化动作 ${objective.externalizedAction}`
      )
      .join('；')}`,
    `表演：${performance}`,
    `调度：${pkg.executionPlan.blocking.decision}，${pkg.directorIntelligence.blockingPlan.relationshipFunction}`,
    `摄影机：${pkg.executionPlan.camera.decision}，${pkg.directorIntelligence.cameraStrategy.shotSizeReason}，${pkg.directorIntelligence.cameraStrategy.simplificationRule}`,
    `光影：${pkg.executionPlan.lighting.decision}，${pkg.directorIntelligence.miseEnScene.lightFunction}`,
    `连续性：${pkg.directorIntelligence.continuityPlan.spatialDirection}，${pkg.directorIntelligence.continuityPlan.axisStatus}`,
    `AI约束：${pkg.directorIntelligence.aiVideoFeasibility.simplerExecution}`
  ].join('\n');
}

function renderNegativePrompt(pkg: ShotExecutionPackage): string {
  return ['禁止新增剧情事件', '禁止额外角色入画', ...pkg.executionPlan.camera.constraints, ...pkg.executionPlan.aiVideoConstraints.constraints].join(
    '；'
  );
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
