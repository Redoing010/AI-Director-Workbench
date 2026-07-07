import { analyzeCreativeInput, classifyCreativeInput, matchSkillsForCreativeInput, ModelProviderIdSchema } from '@aidir/core';
import type { CreativeSkillContext, PromptSkillContext } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { AnalysisResultRepository } from '../repositories/analysis-results';
import type { GenerationRunRepository } from '../repositories/generation-runs';
import type { ModelProfileRepository } from '../repositories/model-profiles';
import type { SkillRepository } from '../repositories/skills';
import { normalizeModelParameters } from '../services/model-parameters';
import { createModelProvider } from '../services/model-provider';
import { hashText } from '../services/package-generator';

const AnalyzeIntakeSchema = z.object({
  workspaceId: z.string().min(1).default('workspace_demo'),
  projectId: z.string().min(1).default('project_demo'),
  createdBy: z.string().min(1).default('user_demo'),
  providerId: ModelProviderIdSchema.default('mock'),
  modelName: z.string().min(1).default('mock-director-v1'),
  skillIds: z.array(z.string().min(1)).default([]),
  parameters: z.record(z.unknown()).default({}),
  inputSnapshotId: z.string().min(1).optional(),
  text: z.string().min(1),
  targetModel: z.string().min(1).default('通用视频模型')
});

export async function intakeRoutes(
  app: FastifyInstance,
  generationRuns: GenerationRunRepository,
  analysisResults: AnalysisResultRepository,
  skills?: SkillRepository,
  modelProfiles?: ModelProfileRepository
) {
  app.post('/api/intake/analyze', async (request, reply) => {
    const startedAt = Date.now();
    const input = AnalyzeIntakeSchema.parse(request.body);
    const classification = classifyCreativeInput(input.text);
    const skillContextSnapshot = resolveSkillContextSnapshot(skills, {
      workspaceId: input.workspaceId,
      skillIds: input.skillIds,
      text: input.text,
      inputKind: classification.inputKind
    });
    const analysis = analyzeCreativeInput({
      text: input.text,
      targetModel: input.targetModel,
      skillContexts: skillContextSnapshot
    });
    const inputSnapshotId = input.inputSnapshotId ?? `intake_${hashText(input.text).slice(0, 12)}`;
    const modelParameters = normalizeModelParameters(modelProfiles, {
      providerId: input.providerId,
      modelName: input.modelName,
      taskType: 'creative_intake_analysis',
      parameters: input.parameters
    });
    const providerOutput = await createModelProvider({
      providerId: input.providerId,
      modelName: input.modelName
    }).generate({
      taskType: 'creative_intake_analysis',
      providerId: input.providerId,
      modelName: input.modelName,
      parameters: modelParameters.effectiveParameters,
      skillContexts: toPromptSkillContexts(skillContextSnapshot),
      scriptExcerpt: input.text,
      shot: {
        shotId: inputSnapshotId,
        primaryAction: input.text.slice(0, 120),
        dramaticQuestion: '系统能否把输入内容转化为结构化导演分析和稳定视频提示词？'
      }
    });
    const providerExecution = {
      providerId: providerOutput.providerId,
      modelName: providerOutput.modelName,
      adapterName: providerOutput.adapterName,
      adapterProtocol: providerOutput.adapterProtocol,
      executionMode: providerOutput.executionMode,
      mode: providerOutput.mode,
      status: providerOutput.status,
      errorClass: providerOutput.errorClass,
      safeMessage: providerOutput.safeMessage,
      retryable: providerOutput.retryable,
      usage: providerOutput.usage,
      cost: providerOutput.cost,
      apiKeyEnvVar: providerOutput.apiKeyEnvVar,
      endpointUrl: providerOutput.endpointUrl,
      responseId: providerOutput.responseId,
      warnings: providerOutput.warnings
    };
    const runInput = {
      text: input.text,
      targetModel: input.targetModel,
      providerId: input.providerId,
      modelName: input.modelName,
      inputSnapshotId,
      parameters: modelParameters.modelProfile.requestedParameters,
      effectiveModelParameters: modelParameters.effectiveParameters,
      modelProfile: modelParameters.modelProfile,
      providerExecution,
      skillContextSnapshot
    };
    const appliedSkillIds =
      input.skillIds.length > 0 ? input.skillIds : analysis.skillMatches.map((skill) => skill.skillId);
    const run = await generationRuns.create({
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      targetType: 'creative_intake',
      targetId: inputSnapshotId,
      taskType: 'creative_intake_analysis',
      providerId: input.providerId,
      modelName: input.modelName,
      promptTemplateId: 'creative-intake-analysis-v1',
      inputSnapshotId,
      skillIds: appliedSkillIds,
      parameters: {
        ...modelParameters.passthroughParameters,
        ...modelParameters.effectiveParameters,
        modelProfile: modelParameters.modelProfile,
        providerExecutionMode: providerExecution.executionMode,
        providerMode: providerExecution.mode,
        providerStatus: providerExecution.status,
        providerErrorClass: providerExecution.errorClass,
        providerSafeMessage: providerExecution.safeMessage,
        providerRetryable: providerExecution.retryable,
        providerUsage: providerExecution.usage,
        providerCost: providerExecution.cost,
        providerAdapterName: providerExecution.adapterName,
        providerAdapterProtocol: providerExecution.adapterProtocol,
        providerApiKeyEnvVar: providerExecution.apiKeyEnvVar,
        providerEndpointUrl: providerExecution.endpointUrl,
        providerResponseId: providerExecution.responseId,
        providerWarnings: providerExecution.warnings,
        skillContextSnapshot
      },
      inputHash: hashText(JSON.stringify(runInput)),
      outputHash: hashText(JSON.stringify(analysis)),
      status: 'succeeded',
      tokenInput: input.text.length,
      tokenOutput: analysis.copyReadyPrompt.length,
      estimatedCost: 0,
      latencyMs: Date.now() - startedAt,
      createdBy: input.createdBy
    });
    const analysisResult = analysisResults.create({
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      inputSnapshotId,
      generationRunId: run.generationRunId,
      providerId: input.providerId,
      modelName: input.modelName,
      inputKind: analysis.inputKind,
      summary: analysis.structure.storyPremise,
      structure: analysis.structure,
      strengths: analysis.diagnosis.strengths,
      problems: analysis.diagnosis.problems,
      risks: analysis.diagnosis.risks,
      missingInfo: analysis.diagnosis.missingInfo,
      priorityFixes: analysis.diagnosis.priorityFixes,
      suggestions: analysis.diagnosis.suggestions,
      professionalAdvice: analysis.professionalAdvice,
      performancePlan: analysis.performancePlan,
      shotStoryboardPlan: analysis.shotStoryboardPlan,
      skillIds: appliedSkillIds,
      skillMatches: analysis.skillMatches,
      copyReadyPrompt: analysis.copyReadyPrompt,
      createdBy: input.createdBy
    });

    return reply.code(200).send({
      ...analysis,
      generationRun: run,
      analysisResult,
      providerExecution
    });
  });
}

function toPromptSkillContexts(skillContexts: CreativeSkillContext[]): PromptSkillContext[] {
  return skillContexts.map((skill) => ({
    skillId: skill.skillId,
    name: skill.name,
    category: skill.category,
    version: skill.version,
    description: skill.description,
    prompt: skill.prompt
  }));
}

function resolveSkillContextSnapshot(
  skills: SkillRepository | undefined,
  input: {
    workspaceId: string;
    skillIds: string[];
    text: string;
    inputKind: ReturnType<typeof classifyCreativeInput>['inputKind'];
  }
): CreativeSkillContext[] {
  if (!skills) {
    return [];
  }

  const resolvedSkillIds =
    input.skillIds.length > 0
      ? input.skillIds
      : matchSkillsForCreativeInput({
          inputKind: input.inputKind,
          text: input.text,
          skills: skills.list({ workspaceId: input.workspaceId, status: 'active' })
        }).map((skill) => skill.skillId);

  return resolvedSkillIds
    .map((skillId) => skills.get(skillId))
    .filter((skill): skill is NonNullable<ReturnType<SkillRepository['get']>> =>
      Boolean(skill && skill.workspaceId === input.workspaceId && skill.status === 'active')
    )
    .map((skill) => ({
      skillId: skill.skillId,
      name: skill.name,
      category: skill.category,
      version: skill.version,
      description: skill.description,
      prompt: skill.prompt,
      applicableScenes: skill.applicableScenes,
      inputRequirements: skill.inputRequirements,
      analysisMethods: skill.analysisMethods,
      outputFormats: skill.outputFormats,
      promptTemplate: skill.promptTemplate,
      qualityStandards: skill.qualityStandards,
      negativeExamples: skill.negativeExamples
    }));
}
