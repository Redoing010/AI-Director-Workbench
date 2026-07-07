import {
  GeneratedPromptSchema,
  ModelProviderIdSchema,
  ShotProductionPackageSchema,
  attachPromptPackageQa,
  compilePromptPackage,
  sampleShotPackage
} from '@aidir/core';
import type {
  PromptModelFormat,
  PromptShotContext,
  PromptSkillContext,
  ShotProductionPackage,
  VideoPromptFields
} from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { GeneratedPromptRepository } from '../repositories/generated-prompts';
import type { GenerationRunRepository } from '../repositories/generation-runs';
import type { MemoryJobRepository } from '../repositories/jobs';
import type { ModelPromptPackageRecord } from '../repositories/model-prompt-packages';
import type { ModelProfileRepository } from '../repositories/model-profiles';
import type { ShotExecutionPackageRecord } from '../repositories/shot-execution-packages';
import type { ShotPackageRepository } from '../repositories/shot-packages';
import type { SkillRepository } from '../repositories/skills';
import type { Phase2PersistenceRepositories } from './phase2-persistence';
import { normalizeModelParameters } from '../services/model-parameters';
import { hashText } from '../services/package-generator';
import { createModelProvider, type ProviderOutput } from '../services/model-provider';

const ShotContextSchema = z.object({
  primarySubject: z.string().optional(),
  primaryAction: z.string().optional(),
  dramaticQuestion: z.string().optional(),
  scriptExcerpt: z.string().optional()
});

const ProjectMetadataSchema = z.object({
  projectType: z.string(),
  visualStyle: z.string(),
  targetPlatform: z.string(),
  videoDuration: z.string(),
  targetAudience: z.string(),
  defaultModel: z.string()
});

const PromptFieldValuesSchema = z.object({
  subject: z.string().optional(),
  character: z.string().optional(),
  action: z.string().optional(),
  performance: z.string().optional(),
  blocking: z.string().optional(),
  camera: z.string().optional(),
  shotType: z.string().optional(),
  lens: z.string().optional(),
  lighting: z.string().optional(),
  environment: z.string().optional(),
  mood: z.string().optional(),
  visualStyle: z.string().optional(),
  pace: z.string().optional(),
  continuity: z.string().optional(),
  negativePrompt: z.string().optional(),
  modelSpecificNotes: z.string().optional()
});

const CompilePromptPackageSchema = z.object({
  workspaceId: z.string().min(1),
  projectId: z.string().min(1),
  createdBy: z.string().min(1),
  providerId: ModelProviderIdSchema.default('mock'),
  modelName: z.string().default('mock-director-v1'),
  promptTemplateId: z.string().default('template_prompt_package_v1'),
  skillIds: z.array(z.string()).default([]),
  parameters: z.record(z.unknown()).default({}),
  inputSnapshotId: z.string().default('inline'),
  productionPackage: ShotProductionPackageSchema.optional(),
  shotContext: ShotContextSchema.optional(),
  targetFormats: z
    .array(z.enum(['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']))
    .default(['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom'])
});

const GenerateFinalPromptSchema = CompilePromptPackageSchema.extend({
  lockedPromptFields: GeneratedPromptSchema.shape.lockedPromptFields.default([]),
  lockedPromptFieldValues: PromptFieldValuesSchema.default({}),
  projectMetadata: ProjectMetadataSchema.optional()
});

type CompilePromptPackageInput = z.infer<typeof CompilePromptPackageSchema>;
type GenerateFinalPromptInput = z.infer<typeof GenerateFinalPromptSchema>;
type PromptCompileInput = CompilePromptPackageInput & {
  lockedPromptFields?: GenerateFinalPromptInput['lockedPromptFields'];
  lockedPromptFieldValues?: GenerateFinalPromptInput['lockedPromptFieldValues'];
  projectMetadata?: GenerateFinalPromptInput['projectMetadata'];
};

function normalizeShotContext(input: z.infer<typeof ShotContextSchema> | undefined): PromptShotContext | undefined {
  if (!input) {
    return undefined;
  }

  const context: PromptShotContext = {};

  if (input.primarySubject) {
    context.primarySubject = input.primarySubject;
  }

  if (input.primaryAction) {
    context.primaryAction = input.primaryAction;
  }

  if (input.dramaticQuestion) {
    context.dramaticQuestion = input.dramaticQuestion;
  }

  if (input.scriptExcerpt) {
    context.scriptExcerpt = input.scriptExcerpt;
  }

  return Object.keys(context).length > 0 ? context : undefined;
}

function resolveEffectiveSkillIds(
  skills: SkillRepository | undefined,
  input: {
    workspaceId: string;
    projectId: string;
    shotId: string;
    skillIds: string[];
  }
): string[] {
  if (!skills) {
    return input.skillIds;
  }

  return [
    ...input.skillIds,
    ...skills
      .listBindings({
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        targetType: 'project',
        targetId: input.projectId
      })
      .map((binding) => binding.skillId),
    ...skills
      .listBindings({
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        targetType: 'shot',
        targetId: input.shotId
      })
      .map((binding) => binding.skillId)
  ].filter((skillId, index, skillIds) => skillIds.indexOf(skillId) === index);
}

function resolveSkillContextSnapshot(
  skills: SkillRepository | undefined,
  workspaceId: string,
  effectiveSkillIds: string[]
): PromptSkillContext[] {
  if (!skills) {
    return [];
  }

  return effectiveSkillIds
    .map((skillId) => skills.get(skillId))
    .filter((skill): skill is NonNullable<ReturnType<SkillRepository['get']>> =>
      Boolean(skill && skill.workspaceId === workspaceId && skill.status === 'active')
    )
    .map((skill) => ({
      skillId: skill.skillId,
      name: skill.name,
      category: skill.category,
      version: skill.version,
      description: skill.description,
      prompt: skill.prompt
    }));
}

function formatProjectContextSummary(projectMetadata: z.infer<typeof ProjectMetadataSchema>) {
  return [
    projectMetadata.projectType,
    projectMetadata.visualStyle,
    projectMetadata.targetPlatform,
    projectMetadata.videoDuration,
    projectMetadata.targetAudience,
    projectMetadata.defaultModel
  ]
    .filter(Boolean)
    .join(' · ');
}

function formatProjectPromptLines(projectMetadata: z.infer<typeof ProjectMetadataSchema>) {
  return [
    '【项目上下文】',
    `项目类型：${projectMetadata.projectType}`,
    `视觉风格：${projectMetadata.visualStyle}`,
    `目标平台：${projectMetadata.targetPlatform}`,
    `视频时长：${projectMetadata.videoDuration}`,
    `目标受众：${projectMetadata.targetAudience}`,
    `默认模型：${projectMetadata.defaultModel}`
  ];
}

const promptFieldLabels: Record<keyof VideoPromptFields, string> = {
  subject: 'Subject / 主体',
  character: 'Character / 角色',
  action: 'Action / 动作',
  performance: 'Performance / 表演方式',
  blocking: 'Blocking / 演员调度',
  camera: 'Camera / 摄影机运动',
  shotType: 'Shot Type / 景别',
  lens: 'Lens / 镜头语言',
  lighting: 'Lighting / 灯光',
  environment: 'Environment / 场景',
  mood: 'Mood / 情绪',
  visualStyle: 'Visual Style / 视觉风格',
  pace: 'Pace / 节奏',
  continuity: 'Continuity / 连贯性',
  negativePrompt: 'Negative Prompt / 避免项',
  modelSpecificNotes: 'Model-specific Notes / 模型适配说明'
};

function insertProjectContext(chinesePrompt: string, projectMetadata: z.infer<typeof ProjectMetadataSchema> | undefined) {
  if (!projectMetadata || chinesePrompt.includes('【项目上下文】')) {
    return chinesePrompt;
  }

  const [firstLine, ...remainingLines] = chinesePrompt.split('\n');
  return [firstLine, ...formatProjectPromptLines(projectMetadata), ...remainingLines].filter(Boolean).join('\n');
}

function replaceFieldLines(chinesePrompt: string, fields: VideoPromptFields) {
  const lines = chinesePrompt.split('\n');

  return lines
    .map((line) => {
      for (const [fieldKey, label] of Object.entries(promptFieldLabels) as Array<[keyof VideoPromptFields, string]>) {
        const prefix = `${label}：`;

        if (line.startsWith(prefix)) {
          return `${prefix}${fields[fieldKey]}`;
        }
      }

      return line;
    })
    .join('\n');
}

function applyFinalPromptDeliveryContext(
  promptPackage: ReturnType<typeof compilePromptPackage>,
  input: PromptCompileInput
): ReturnType<typeof compilePromptPackage> {
  const fields: VideoPromptFields = { ...promptPackage.videoPromptFields };

  if (input.projectMetadata && !fields.modelSpecificNotes.includes('项目上下文：')) {
    fields.modelSpecificNotes = `${fields.modelSpecificNotes}；项目上下文：${formatProjectContextSummary(input.projectMetadata)}`;
  }

  for (const fieldKey of input.lockedPromptFields ?? []) {
    const lockedValue = input.lockedPromptFieldValues?.[fieldKey];

    if (lockedValue) {
      fields[fieldKey] = lockedValue;
    }
  }

  const chinesePrompt = replaceFieldLines(insertProjectContext(promptPackage.chinesePrompt, input.projectMetadata), fields);

  return {
    ...promptPackage,
    chinesePrompt,
    videoPromptFields: fields,
    negativePrompt: fields.negativePrompt
  };
}

type PromptQaReport = ReturnType<typeof attachPromptPackageQa>['qaReport'];

function summarizeQaReport(qaReport: PromptQaReport) {
  return qaReport.checks.map((check) => ({
    ruleCode: check.ruleCode,
    title: check.title,
    result: check.result,
    severity: check.severity
  }));
}

export async function promptPackageRoutes(
  app: FastifyInstance,
  jobs: MemoryJobRepository,
  generationRuns: GenerationRunRepository,
  shotPackages: ShotPackageRepository,
  generatedPrompts: GeneratedPromptRepository,
  skills?: SkillRepository,
  modelProfiles?: ModelProfileRepository,
  phase2Repositories?: Phase2PersistenceRepositories
) {
  app.post('/api/shots/:shotId/prompt-package', async (request, reply) => {
    const params = z.object({ shotId: z.string() }).parse(request.params);
    const input = CompilePromptPackageSchema.parse(request.body);
    const compiled = await compileShotPromptPackage({
      shotId: params.shotId,
      input,
      taskType: 'prompt_package',
      jobType: 'compile_prompt_package',
      jobs,
      generationRuns,
      shotPackages,
      skills,
      modelProfiles,
      phase2Repositories
    });

    return reply.code(201).send(compiled);
  });

  app.post('/api/shots/:shotId/final-prompt', async (request, reply) => {
    const params = z.object({ shotId: z.string() }).parse(request.params);
    const input = GenerateFinalPromptSchema.parse(request.body);
    const compiled = await compileShotPromptPackage({
      shotId: params.shotId,
      input,
      taskType: 'final_prompt',
      jobType: 'generate_final_prompt',
      jobs,
      generationRuns,
      shotPackages,
      skills,
      modelProfiles,
      phase2Repositories
    });
    const generatedPrompt = await generatedPrompts.create({
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      shotId: params.shotId,
      promptPackageId: compiled.promptPackage.promptPackageId,
      modelPromptPackageId: compiled.modelPromptPackage?.modelPromptPackageId ?? null,
      generationRunId: compiled.generationRunId,
      providerId: input.providerId,
      modelName: input.modelName,
      targetModelFamily: compiled.promptPackage.targetModelFamily,
      chinesePrompt: compiled.promptPackage.chinesePrompt,
      modelFormats: compiled.promptPackage.modelFormats,
      skillIds: compiled.skillIds,
      lockedPromptFields: input.lockedPromptFields,
      qaStatus: compiled.promptPackage.qaStatus,
      qaReportId: compiled.promptQaReport.qaReportId,
      qaSummary: summarizeQaReport(compiled.promptQaReport),
      deliveryStatus: compiled.promptPackage.qaStatus === 'passed' ? 'final' : 'draft',
      createdBy: input.createdBy
    });

    return reply.code(201).send({
      ...compiled,
      generatedPrompt
    });
  });
}

type ProviderExecutionEvidence = {
  providerId: ProviderOutput['providerId'];
  modelName: string;
  adapterName: string;
  adapterProtocol: ProviderOutput['adapterProtocol'];
  executionMode: ProviderOutput['executionMode'];
  mode: ProviderOutput['mode'];
  status: ProviderOutput['status'];
  errorClass: ProviderOutput['errorClass'];
  safeMessage: string;
  retryable: boolean;
  usage: ProviderOutput['usage'];
  cost: ProviderOutput['cost'];
  apiKeyEnvVar: string | null;
  endpointUrl: string | null;
  responseId: string | null;
  warnings: string[];
};

type Phase2PromptChain = {
  executionPackage: ShotExecutionPackageRecord;
  modelPromptPackage: ModelPromptPackageRecord;
};

function providerExecutionFromOutput(output: ProviderOutput): ProviderExecutionEvidence {
  return {
    providerId: output.providerId,
    modelName: output.modelName,
    adapterName: output.adapterName,
    adapterProtocol: output.adapterProtocol,
    executionMode: output.executionMode,
    mode: output.mode,
    status: output.status,
    errorClass: output.errorClass,
    safeMessage: output.safeMessage,
    retryable: output.retryable,
    usage: output.usage,
    cost: output.cost,
    apiKeyEnvVar: output.apiKeyEnvVar,
    endpointUrl: output.endpointUrl,
    responseId: output.responseId,
    warnings: output.warnings
  };
}

function providerExecutionParameters(output: ProviderOutput): Record<string, unknown> {
  return {
    providerExecutionMode: output.executionMode,
    providerMode: output.mode,
    providerStatus: output.status,
    providerErrorClass: output.errorClass,
    providerSafeMessage: output.safeMessage,
    providerRetryable: output.retryable,
    providerUsage: output.usage,
    providerCost: output.cost,
    providerAdapterName: output.adapterName,
    providerAdapterProtocol: output.adapterProtocol,
    providerEndpointUrl: output.endpointUrl,
    providerResponseId: output.responseId,
    providerApiKeyEnvVar: output.apiKeyEnvVar,
    providerWarnings: output.warnings
  };
}

async function resolvePromptProviderOutput(input: {
  shotId: string;
  taskType: 'prompt_package' | 'final_prompt';
  requestInput: PromptCompileInput;
  sourcePackage: ReturnType<typeof ShotProductionPackageSchema.parse>;
  shotContext: PromptShotContext | undefined;
  skillContextSnapshot: PromptSkillContext[];
}): Promise<ProviderOutput> {
  const provider = createModelProvider({
    providerId: input.requestInput.providerId,
    modelName: input.requestInput.modelName
  });

  return provider.generate({
    taskType: input.taskType,
    providerId: input.requestInput.providerId,
    modelName: input.requestInput.modelName,
    parameters: input.requestInput.parameters,
    skillContexts: input.skillContextSnapshot,
    scriptExcerpt:
      input.shotContext?.scriptExcerpt ??
      input.sourcePackage.sections.directorAnalysis.content,
    shot: {
      shotId: input.shotId,
      primaryAction:
        input.shotContext?.primaryAction ??
        input.sourcePackage.sections.actorBlocking.content,
      dramaticQuestion:
        input.shotContext?.dramaticQuestion ??
        input.sourcePackage.sections.directorAnalysis.content
    }
  });
}

function summarizePhase2QaWarnings(qaReport: PromptQaReport): string[] {
  return qaReport.checks
    .filter((check) => check.result !== 'pass')
    .map((check) => `${check.title}: ${check.suggestion || check.evidence}`)
    .filter(Boolean);
}

async function createFinalPromptPhase2Chain(input: {
  repositories: Phase2PersistenceRepositories;
  requestInput: PromptCompileInput;
  shotId: string;
  sourcePackage: ShotProductionPackage;
  promptPackage: ReturnType<typeof attachPromptPackageQa>['promptPackage'];
  promptQaReport: PromptQaReport;
  shotContext: PromptShotContext | undefined;
}): Promise<Phase2PromptChain> {
  const { repositories, requestInput, shotId, sourcePackage, promptPackage, promptQaReport, shotContext } = input;
  const executionPackage = await repositories.shotExecutionPackages.create({
    workspaceId: requestInput.workspaceId,
    projectId: requestInput.projectId,
    shotId,
    sourceShot: {
      shotId,
      primarySubject: shotContext?.primarySubject ?? null,
      primaryAction: shotContext?.primaryAction ?? sourcePackage.sections.actorBlocking.content,
      dramaticQuestion: shotContext?.dramaticQuestion ?? sourcePackage.sections.directorAnalysis.content,
      scriptExcerpt: shotContext?.scriptExcerpt ?? null,
      promptPackageId: promptPackage.promptPackageId
    },
    directorIntelligence: {
      directorAnalysis: sourcePackage.sections.directorAnalysis.content,
      actorBlocking: sourcePackage.sections.actorBlocking.content,
      staging: sourcePackage.sections.staging.content,
      cameraPlan: sourcePackage.sections.cameraPlan.content,
      lightingPlan: sourcePackage.sections.lightingPlan.content,
      soundPlan: sourcePackage.sections.soundPlan.content,
      axisPlan: sourcePackage.sections.axisPlan.content
    },
    executionNotes: [
      sourcePackage.sections.actorBlocking.content,
      sourcePackage.sections.staging.content,
      sourcePackage.sections.cameraPlan.content
    ],
    continuityNotes: [
      sourcePackage.sections.axisPlan.content,
      promptPackage.videoPromptFields.continuity
    ].filter(Boolean),
    qaStatus: promptPackage.qaStatus
  });
  const modelPromptPackage = await repositories.modelPromptPackages.create({
    workspaceId: requestInput.workspaceId,
    projectId: requestInput.projectId,
    shotId,
    executionPackageId: executionPackage.executionPackageId,
    modelName: requestInput.modelName,
    promptFields: promptPackage.videoPromptFields,
    finalPrompt: promptPackage.chinesePrompt,
    negativePrompt: promptPackage.videoPromptFields.negativePrompt,
    modelNotes: [promptPackage.videoPromptFields.modelSpecificNotes].filter(Boolean),
    compilerVersion: 'prompt-package-v1',
    qaWarnings: summarizePhase2QaWarnings(promptQaReport)
  });

  return { executionPackage, modelPromptPackage };
}

async function compileShotPromptPackage(input: {
  shotId: string;
  input: PromptCompileInput;
  taskType: 'prompt_package' | 'final_prompt';
  jobType: 'compile_prompt_package' | 'generate_final_prompt';
  jobs: MemoryJobRepository;
  generationRuns: GenerationRunRepository;
  shotPackages: ShotPackageRepository;
  skills: SkillRepository | undefined;
  modelProfiles: ModelProfileRepository | undefined;
  phase2Repositories?: Phase2PersistenceRepositories | undefined;
}) {
  const { shotId, taskType, jobType, jobs, generationRuns, shotPackages, skills, modelProfiles, phase2Repositories } = input;
  const requestInput = input.input;
  const modelParameters = normalizeModelParameters(modelProfiles, {
    providerId: requestInput.providerId,
    modelName: requestInput.modelName,
    taskType,
    parameters: requestInput.parameters
  });
  const persistedPackage = shotPackages.findLatest({
    workspaceId: requestInput.workspaceId,
    projectId: requestInput.projectId,
    shotId
  });
  const sourcePackage = requestInput.productionPackage
    ? { ...requestInput.productionPackage, shotId }
    : persistedPackage ?? { ...sampleShotPackage, shotId };
  const shotContext = normalizeShotContext(requestInput.shotContext);
  const effectiveSkillIds = resolveEffectiveSkillIds(skills, {
    ...requestInput,
    shotId
  });
  const skillContextSnapshot = resolveSkillContextSnapshot(skills, requestInput.workspaceId, effectiveSkillIds);
  const compiledPromptPackage = compilePromptPackage(sourcePackage, {
    targetModelName: requestInput.modelName,
    seedHint: `snapshot:${requestInput.inputSnapshotId}`,
    targetFormats: requestInput.targetFormats as PromptModelFormat[],
    skillContexts: skillContextSnapshot,
    ...(shotContext ? { shotContext } : {})
  });
  const promptPackageWithDeliveryContext =
    taskType === 'final_prompt'
      ? applyFinalPromptDeliveryContext(compiledPromptPackage, requestInput)
      : compiledPromptPackage;
  const { promptPackage, qaReport: promptQaReport } = attachPromptPackageQa(promptPackageWithDeliveryContext);
  const providerOutput = await resolvePromptProviderOutput({
    shotId,
    taskType,
    requestInput: {
      ...requestInput,
      parameters: modelParameters.effectiveParameters
    },
    sourcePackage,
    shotContext,
    skillContextSnapshot
  });
  const providerExecution = providerExecutionFromOutput(providerOutput);
  const inputHash = hashText(
    JSON.stringify({
      shotId,
      inputSnapshotId: requestInput.inputSnapshotId,
      providerId: requestInput.providerId,
      modelName: requestInput.modelName,
      promptTemplateId: requestInput.promptTemplateId,
      skillIds: effectiveSkillIds,
      parameters: modelParameters.modelProfile.requestedParameters,
      effectiveModelParameters: modelParameters.effectiveParameters,
      modelProfile: modelParameters.modelProfile,
      lockedPromptFields: requestInput.lockedPromptFields ?? [],
      lockedPromptFieldValues: requestInput.lockedPromptFieldValues ?? {},
      projectMetadata: requestInput.projectMetadata,
      targetFormats: requestInput.targetFormats,
      shotContext,
      skillContextSnapshot,
      productionPackage: sourcePackage
    })
  );
  const outputHash = hashText(JSON.stringify(promptPackage));
  const phase2Chain =
    taskType === 'final_prompt' && phase2Repositories
      ? await createFinalPromptPhase2Chain({
          repositories: phase2Repositories,
          requestInput,
          shotId,
          sourcePackage,
          promptPackage,
          promptQaReport,
          shotContext
        })
      : null;

  const run = await generationRuns.create({
    workspaceId: requestInput.workspaceId,
    projectId: requestInput.projectId,
    executionPackageId: phase2Chain?.executionPackage.executionPackageId ?? null,
    modelPromptPackageId: phase2Chain?.modelPromptPackage.modelPromptPackageId ?? null,
    targetType: 'shot',
    targetId: shotId,
    taskType,
    providerId: requestInput.providerId,
    modelName: requestInput.modelName,
    promptTemplateId: requestInput.promptTemplateId,
    inputSnapshotId: requestInput.inputSnapshotId,
    skillIds: effectiveSkillIds,
    parameters: {
      ...modelParameters.passthroughParameters,
      ...modelParameters.effectiveParameters,
      modelProfile: modelParameters.modelProfile,
      ...providerExecutionParameters(providerOutput),
      ...(requestInput.lockedPromptFields ? { lockedPromptFields: requestInput.lockedPromptFields } : {}),
      ...(requestInput.lockedPromptFieldValues ? { lockedPromptFieldValues: requestInput.lockedPromptFieldValues } : {}),
      ...(requestInput.projectMetadata ? { projectMetadata: requestInput.projectMetadata } : {}),
      skillContextSnapshot
    },
    inputHash,
    outputHash,
    status: 'succeeded',
    tokenInput: providerOutput.tokenInput,
    tokenOutput: providerOutput.tokenOutput,
    estimatedCost: 0,
    latencyMs: 0,
    createdBy: requestInput.createdBy
  });

  const job = jobs.create({
    workspaceId: requestInput.workspaceId,
    projectId: requestInput.projectId,
    type: jobType,
    status: 'succeeded',
    progress: 100,
    targetType: 'shot',
    targetId: shotId,
    generationRunId: run.generationRunId
  });

  if (taskType === 'final_prompt') {
    shotPackages.upsert(
      {
        workspaceId: requestInput.workspaceId,
        projectId: requestInput.projectId,
        shotId
      },
      {
        ...sourcePackage,
        shotId,
        promptPackageId: promptPackage.promptPackageId,
        updatedFromRunId: run.generationRunId
      }
    );
  }

  return {
    promptPackage,
    promptQaReport,
    generationRunId: run.generationRunId,
    jobId: job.jobId,
    inputHash,
    outputHash,
    providerExecution,
    executionPackage: phase2Chain?.executionPackage ?? null,
    modelPromptPackage: phase2Chain?.modelPromptPackage ?? null,
    skillIds: effectiveSkillIds
  };
}
