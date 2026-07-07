import {
  analyzeCreativeInput,
  classifyCreativeInput,
  type CreativeIntakeAnalysis,
  type CreativeIntakeInput,
  type CreativePerformancePlan,
  type CreativeShotStoryboardPlan,
  type CreativeInputClassification
} from './creative-intake';
import {
  compilePromptPackage,
  compilePromptPackageFromCreativeIntake,
  runPromptPackageQa,
  type CompileIntakePromptPackageOptions,
  type CompilePromptPackageOptions,
  type PromptPackage
} from './prompt-package';
import type { QaReport, ShotProductionPackage } from './schemas';
import { evaluateSkillQuality, type SkillQualityEvaluation, type SkillQualityInput } from './skill-quality';
import { matchSkillsForCreativeInput, type SkillSearchInput } from './skill-search';

export const DirectorCoreServiceNames = [
  'ContentClassifier',
  'ScriptAnalyzer',
  'StoryboardAnalyzer',
  'PerformanceDirector',
  'BlockingAdvisor',
  'CameraAdvisor',
  'SkillSearchEngine',
  'SkillOptimizer',
  'PromptComposer',
  'PromptValidator',
  'VersionManager'
] as const;

export type DirectorCoreServiceName = (typeof DirectorCoreServiceNames)[number];

export type DirectorVersionSnapshot = {
  versionId: string;
  entityType: string;
  entityId: string;
  versionNumber: number;
  snapshot: unknown;
  reason: string;
  createdBy: string;
  createdAt: string;
};

export type DirectorCoreServices = {
  contentClassifier: {
    serviceName: 'ContentClassifier';
    classify: (text: string) => CreativeInputClassification;
  };
  scriptAnalyzer: {
    serviceName: 'ScriptAnalyzer';
    analyze: (input: CreativeIntakeInput) => CreativeIntakeAnalysis;
  };
  storyboardAnalyzer: {
    serviceName: 'StoryboardAnalyzer';
    analyze: (input: CreativeIntakeInput) => CreativeIntakeAnalysis;
  };
  performanceDirector: {
    serviceName: 'PerformanceDirector';
    plan: (analysis: CreativeIntakeAnalysis) => CreativePerformancePlan;
  };
  blockingAdvisor: {
    serviceName: 'BlockingAdvisor';
    advise: (analysis: CreativeIntakeAnalysis) => Pick<
      CreativePerformancePlan,
      'distanceShift' | 'movementPath' | 'cameraRelationship'
    >;
  };
  cameraAdvisor: {
    serviceName: 'CameraAdvisor';
    advise: (analysis: CreativeIntakeAnalysis) => CreativeShotStoryboardPlan;
  };
  skillSearchEngine: {
    serviceName: 'SkillSearchEngine';
    match: (input: SkillSearchInput) => ReturnType<typeof matchSkillsForCreativeInput>;
  };
  skillOptimizer: {
    serviceName: 'SkillOptimizer';
    evaluate: (input: SkillQualityInput) => SkillQualityEvaluation;
  };
  promptComposer: {
    serviceName: 'PromptComposer';
    composeShotPrompt: (pkg: ShotProductionPackage, options?: CompilePromptPackageOptions) => PromptPackage;
    composeIntakePrompt: (analysis: CreativeIntakeAnalysis, options?: CompileIntakePromptPackageOptions) => PromptPackage;
  };
  promptValidator: {
    serviceName: 'PromptValidator';
    validate: (promptPackage: PromptPackage) => QaReport;
  };
  versionManager: {
    serviceName: 'VersionManager';
    createVersion: (input: {
      entityType: string;
      entityId: string;
      snapshot: unknown;
      reason: string;
      createdBy: string;
    }) => DirectorVersionSnapshot;
    listVersions: (input: { entityType: string; entityId: string }) => DirectorVersionSnapshot[];
    restoreVersion: <T = unknown>(versionId: string) => T | null;
  };
};

export function createDirectorCoreServices(): DirectorCoreServices {
  const versionManager = createInMemoryDirectorVersionManager();

  return {
    contentClassifier: {
      serviceName: 'ContentClassifier',
      classify: classifyCreativeInput
    },
    scriptAnalyzer: {
      serviceName: 'ScriptAnalyzer',
      analyze: analyzeCreativeInput
    },
    storyboardAnalyzer: {
      serviceName: 'StoryboardAnalyzer',
      analyze: analyzeCreativeInput
    },
    performanceDirector: {
      serviceName: 'PerformanceDirector',
      plan: (analysis) => analysis.performancePlan
    },
    blockingAdvisor: {
      serviceName: 'BlockingAdvisor',
      advise: (analysis) => ({
        distanceShift: analysis.performancePlan.distanceShift,
        movementPath: analysis.performancePlan.movementPath,
        cameraRelationship: analysis.performancePlan.cameraRelationship
      })
    },
    cameraAdvisor: {
      serviceName: 'CameraAdvisor',
      advise: (analysis) => analysis.shotStoryboardPlan
    },
    skillSearchEngine: {
      serviceName: 'SkillSearchEngine',
      match: (input) => matchSkillsForCreativeInput(input)
    },
    skillOptimizer: {
      serviceName: 'SkillOptimizer',
      evaluate: evaluateSkillQuality
    },
    promptComposer: {
      serviceName: 'PromptComposer',
      composeShotPrompt: (pkg, options = {}) => compilePromptPackage(pkg, options),
      composeIntakePrompt: (analysis, options = {}) => compilePromptPackageFromCreativeIntake(analysis, options)
    },
    promptValidator: {
      serviceName: 'PromptValidator',
      validate: runPromptPackageQa
    },
    versionManager
  };
}

function createInMemoryDirectorVersionManager(): DirectorCoreServices['versionManager'] {
  const versions = new Map<string, DirectorVersionSnapshot>();
  const versionsByEntity = new Map<string, DirectorVersionSnapshot[]>();

  return {
    serviceName: 'VersionManager',
    createVersion(input) {
      const key = entityKey(input.entityType, input.entityId);
      const existingVersions = versionsByEntity.get(key) ?? [];
      const version: DirectorVersionSnapshot = {
        versionId: `version_${input.entityType}_${input.entityId}_${existingVersions.length + 1}`,
        entityType: input.entityType,
        entityId: input.entityId,
        versionNumber: existingVersions.length + 1,
        snapshot: input.snapshot,
        reason: input.reason,
        createdBy: input.createdBy,
        createdAt: new Date().toISOString()
      };

      versions.set(version.versionId, version);
      versionsByEntity.set(key, [...existingVersions, version]);

      return version;
    },
    listVersions(input) {
      return [...(versionsByEntity.get(entityKey(input.entityType, input.entityId)) ?? [])].sort(
        (left, right) => right.versionNumber - left.versionNumber
      );
    },
    restoreVersion<T = unknown>(versionId: string): T | null {
      const version = versions.get(versionId);
      return version ? (version.snapshot as T) : null;
    }
  };
}

function entityKey(entityType: string, entityId: string): string {
  return `${entityType}:${entityId}`;
}
