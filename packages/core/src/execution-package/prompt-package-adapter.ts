import {
  compilePromptPackage,
  type CompilePromptPackageOptions,
  type PromptModelFormat,
  type PromptPackage
} from '../prompt-package';
import type { ModelPromptFormat } from '../model-adapters/types';
import type { ShotProductionPackage } from '../schemas';
import type { ShotExecutionPackage } from './types';

export function compilePromptPackageFromExecutionPackage(
  pkg: ShotExecutionPackage,
  options: CompilePromptPackageOptions = {}
): PromptPackage {
  const derivedShotContext: CompilePromptPackageOptions['shotContext'] = {};

  const primaryObjective = pkg.directorIntelligence.characterObjectives[0];
  if (primaryObjective?.externalizedAction) {
    derivedShotContext.primaryAction = primaryObjective.externalizedAction;
  }
  if (primaryObjective?.characterId) {
    derivedShotContext.primarySubject = primaryObjective.characterId;
  }
  if (pkg.directorIntelligence.dramaticIntent.whyThisShot) {
    derivedShotContext.dramaticQuestion = pkg.directorIntelligence.dramaticIntent.whyThisShot;
  }
  if (pkg.directorIntelligence.dramaticIntent.scenePurpose) {
    derivedShotContext.scriptExcerpt = pkg.directorIntelligence.dramaticIntent.scenePurpose;
  }

  const shotContext = { ...derivedShotContext, ...options.shotContext };

  return compilePromptPackage(toShotProductionPackage(pkg), {
    ...options,
    adapterVersion: options.adapterVersion ?? 'shot-execution-package-v1',
    targetFormats: options.targetFormats ?? resolveDefaultTargetFormats(pkg),
    shotContext
  });
}

function resolveDefaultTargetFormats(pkg: ShotExecutionPackage): PromptModelFormat[] {
  const resolved: PromptModelFormat[] = [];
  const seen = new Set<PromptModelFormat>();

  for (const format of pkg.modelAdaptation.targetFormats) {
    const mapped = mapExecutionModelFormatToPromptFormat(format);
    if (!mapped || seen.has(mapped)) {
      continue;
    }
    seen.add(mapped);
    resolved.push(mapped);
  }

  return resolved.length ? resolved : ['general', 'custom'];
}

function mapExecutionModelFormatToPromptFormat(format: ModelPromptFormat): PromptModelFormat | null {
  switch (format) {
    case 'general':
    case 'runway':
    case 'kling':
    case 'custom':
      return format;
    case 'seedance':
    case 'veo':
    default:
      return null;
  }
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
        ...pkg.directorIntelligence.performanceDirection.map(
          (direction) =>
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
