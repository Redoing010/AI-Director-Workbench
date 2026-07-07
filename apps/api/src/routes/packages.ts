import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ModelProviderIdSchema, type PromptSkillContext, type ShotProductionPackage } from '@aidir/core';
import type { GenerationRunRepository } from '../repositories/generation-runs';
import type { MemoryJobRepository } from '../repositories/jobs';
import type { ModelProfileRepository } from '../repositories/model-profiles';
import type { ShotPackageRepository } from '../repositories/shot-packages';
import type { SkillRepository } from '../repositories/skills';
import { normalizeModelParameters } from '../services/model-parameters';
import { generateShotPackage } from '../services/package-generator';

const GeneratePackageSchema = z.object({
  workspaceId: z.string(),
  projectId: z.string(),
  createdBy: z.string(),
  providerId: ModelProviderIdSchema.default('mock'),
  modelName: z.string().default('mock-director-v1'),
  skillIds: z.array(z.string()).default([]),
  parameters: z.record(z.unknown()).default({}),
  inputSnapshotId: z.string().default('inline'),
  scriptExcerpt: z.string(),
  shot: z.object({
    shotId: z.string(),
    primaryAction: z.string(),
    dramaticQuestion: z.string()
  })
});

export async function packageRoutes(
  app: FastifyInstance,
  jobs: MemoryJobRepository,
  generationRuns: GenerationRunRepository,
  shotPackages: ShotPackageRepository,
  skills?: SkillRepository,
  modelProfiles?: ModelProfileRepository
) {
  app.post('/api/shots/:shotId/generate-package', async (request, reply) => {
    const params = z.object({ shotId: z.string() }).parse(request.params);
    const input = GeneratePackageSchema.parse(request.body);
    const effectiveSkillIds = resolveEffectiveSkillIds(skills, {
      ...input,
      shotId: params.shotId
    });
    const skillContextSnapshot = resolveSkillContextSnapshot(skills, input.workspaceId, effectiveSkillIds);
    const modelParameters = normalizeModelParameters(modelProfiles, {
      providerId: input.providerId,
      modelName: input.modelName,
      taskType: 'shot_package',
      parameters: input.parameters
    });
    const generated = await generateShotPackage({
      taskType: 'shot_package',
      providerId: input.providerId,
      modelName: input.modelName,
      parameters: modelParameters.effectiveParameters,
      skillContexts: skillContextSnapshot,
      scriptExcerpt: input.scriptExcerpt,
      shot: { ...input.shot, shotId: params.shotId }
    });

    const run = await generationRuns.create({
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      targetType: 'shot',
      targetId: params.shotId,
      taskType: 'shot_package',
      providerId: input.providerId,
      modelName: input.modelName,
      promptTemplateId: 'shot-package-v1',
      inputSnapshotId: input.inputSnapshotId,
      skillIds: effectiveSkillIds,
      parameters: {
        ...modelParameters.passthroughParameters,
        ...modelParameters.effectiveParameters,
        modelProfile: modelParameters.modelProfile,
        providerExecutionMode: generated.providerExecution.executionMode,
        providerMode: generated.providerExecution.mode,
        providerStatus: generated.providerExecution.status,
        providerErrorClass: generated.providerExecution.errorClass,
        providerSafeMessage: generated.providerExecution.safeMessage,
        providerRetryable: generated.providerExecution.retryable,
        providerUsage: generated.providerExecution.usage,
        providerCost: generated.providerExecution.cost,
        providerAdapterName: generated.providerExecution.adapterName,
        providerAdapterProtocol: generated.providerExecution.adapterProtocol,
        providerEndpointUrl: generated.providerExecution.endpointUrl,
        providerResponseId: generated.providerExecution.responseId,
        skillContextSnapshot
      },
      inputHash: generated.inputHash,
      outputHash: generated.outputHash,
      status: 'succeeded',
      tokenInput: generated.providerOutput.tokenInput,
      tokenOutput: generated.providerOutput.tokenOutput,
      estimatedCost: 0,
      latencyMs: 0,
      createdBy: input.createdBy
    });

    const job = jobs.create({
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      type: 'generate_package',
      status: 'succeeded',
      progress: 100,
      targetType: 'shot',
      targetId: params.shotId,
      generationRunId: run.generationRunId
    });
    const withRun = <TSection extends ShotProductionPackage['sections']['directorAnalysis']>(
      section: TSection
    ): TSection => ({
      ...section,
      createdFromRunId: run.generationRunId
    });
    const packageWithRun: ShotProductionPackage = {
      ...generated.package,
      createdFromRunId: run.generationRunId,
      updatedFromRunId: run.generationRunId,
      sections: {
        directorAnalysis: withRun(generated.package.sections.directorAnalysis),
        actorBlocking: withRun(generated.package.sections.actorBlocking),
        staging: withRun(generated.package.sections.staging),
        cameraPlan: withRun(generated.package.sections.cameraPlan),
        lightingPlan: withRun(generated.package.sections.lightingPlan),
        soundPlan: withRun(generated.package.sections.soundPlan),
        axisPlan: withRun(generated.package.sections.axisPlan)
      }
    };
    const storedPackage = shotPackages.upsert(
      {
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        shotId: params.shotId
      },
      packageWithRun
    );

    return reply.code(202).send({
      jobId: job.jobId,
      status: job.status,
      generationRunId: run.generationRunId,
      inputHash: generated.inputHash,
      outputHash: generated.outputHash,
      providerExecution: generated.providerExecution,
      package: storedPackage
    });
  });

  app.get('/api/shots/:shotId/package', async (request, reply) => {
    const params = z.object({ shotId: z.string() }).parse(request.params);
    const query = z
      .object({
        workspaceId: z.string().min(1),
        projectId: z.string().min(1)
      })
      .parse(request.query);
    const pkg = shotPackages.findLatest({
      workspaceId: query.workspaceId,
      projectId: query.projectId,
      shotId: params.shotId
    });

    if (!pkg) {
      return reply.code(404).send({ error: 'shot_package_not_found' });
    }

    return pkg;
  });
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
