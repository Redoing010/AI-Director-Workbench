import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { ModelPromptPackageRepository } from '../repositories/model-prompt-packages';
import type { ReviewResultRepository } from '../repositories/review-results';
import type { ShotExecutionPackageRepository } from '../repositories/shot-execution-packages';
import type { SkillInvocationTraceRepository } from '../repositories/skill-invocation-traces';

export type Phase2PersistenceRepositories = {
  shotExecutionPackages: ShotExecutionPackageRepository;
  modelPromptPackages: ModelPromptPackageRepository;
  reviewResults: ReviewResultRepository;
  skillInvocationTraces: SkillInvocationTraceRepository;
};

const ShotParamsSchema = z.object({
  projectId: z.string().min(1),
  shotId: z.string().min(1)
});

const JsonRecordSchema = z.record(z.unknown());

const CreateShotExecutionPackageSchema = z.object({
  workspaceId: z.string().min(1),
  sourceShot: JsonRecordSchema.default({}),
  directorIntelligence: JsonRecordSchema.default({}),
  executionNotes: z.array(z.string()).default([]),
  continuityNotes: z.array(z.string()).default([]),
  qaStatus: z.string().min(1).default('pending')
});

const CreateModelPromptPackageSchema = z.object({
  workspaceId: z.string().min(1),
  executionPackageId: z.string().min(1),
  modelName: z.string().min(1),
  promptFields: JsonRecordSchema.default({}),
  finalPrompt: z.string().min(1),
  negativePrompt: z.string().nullable().default(null),
  modelNotes: z.array(z.string()).default([]),
  compilerVersion: z.string().min(1).default('shot-execution-package-v1'),
  qaWarnings: z.array(z.string()).default([])
});

const ReviewFindingSchema = z.union([z.string(), JsonRecordSchema]);

const CreateReviewResultSchema = z.object({
  workspaceId: z.string().min(1),
  executionPackageId: z.string().min(1),
  modelPromptPackageId: z.string().min(1).nullable().default(null),
  resultType: z.string().min(1),
  severity: z.string().min(1),
  passed: z.boolean(),
  findings: z.array(ReviewFindingSchema).default([]),
  recommendations: z.array(z.string()).default([])
});

const CreateReviewResultAliasSchema = CreateReviewResultSchema.extend({
  projectId: z.string().min(1),
  shotId: z.string().min(1)
});

const CreateSkillInvocationTraceSchema = z.object({
  workspaceId: z.string().min(1),
  executionPackageId: z.string().min(1).nullable().default(null),
  skillId: z.string().min(1),
  skillName: z.string().min(1),
  skillVersion: z.string().min(1),
  sourceType: z.string().min(1),
  sourcePath: z.string().nullable().default(null),
  invocationMode: z.string().min(1),
  matchedReasons: z.array(z.string()).default([]),
  score: z.number()
});

const CreateSkillInvocationTraceAliasSchema = CreateSkillInvocationTraceSchema.extend({
  projectId: z.string().min(1),
  shotId: z.string().min(1)
});

export async function phase2PersistenceRoutes(app: FastifyInstance, repositories: Phase2PersistenceRepositories) {
  app.post('/api/projects/:projectId/shots/:shotId/execution-packages', async (request, reply) => {
    const params = ShotParamsSchema.parse(request.params);
    const input = CreateShotExecutionPackageSchema.parse(request.body);
    const record = await repositories.shotExecutionPackages.create({
      ...input,
      projectId: params.projectId,
      shotId: params.shotId
    });

    return reply.code(201).send(record);
  });

  app.get('/api/projects/:projectId/shots/:shotId/execution-packages', async (request) => {
    const params = ShotParamsSchema.parse(request.params);
    return await repositories.shotExecutionPackages.listByShot(params.projectId, params.shotId);
  });

  app.get('/api/execution-packages/:executionPackageId', async (request, reply) => {
    const params = z.object({ executionPackageId: z.string().min(1) }).parse(request.params);
    const executionPackage = await repositories.shotExecutionPackages.getById(params.executionPackageId);

    if (!executionPackage) {
      return reply.code(404).send({ error: 'execution_package_not_found' });
    }

    return executionPackage;
  });

  app.post('/api/projects/:projectId/shots/:shotId/model-prompt-packages', async (request, reply) => {
    const params = ShotParamsSchema.parse(request.params);
    const input = CreateModelPromptPackageSchema.parse(request.body);
    const record = await repositories.modelPromptPackages.create({
      ...input,
      projectId: params.projectId,
      shotId: params.shotId
    });

    return reply.code(201).send(record);
  });

  app.get('/api/projects/:projectId/shots/:shotId/model-prompt-packages', async (request) => {
    const params = ShotParamsSchema.parse(request.params);
    return await repositories.modelPromptPackages.listByShot(params.projectId, params.shotId);
  });

  app.post('/api/projects/:projectId/shots/:shotId/review-results', async (request, reply) => {
    const params = ShotParamsSchema.parse(request.params);
    const input = CreateReviewResultSchema.parse(request.body);
    const record = await repositories.reviewResults.create({
      ...input,
      projectId: params.projectId,
      shotId: params.shotId
    });

    return reply.code(201).send(record);
  });

  app.post('/api/review-results', async (request, reply) => {
    const input = CreateReviewResultAliasSchema.parse(request.body);
    const record = await repositories.reviewResults.create(input);

    return reply.code(201).send(record);
  });

  app.get('/api/projects/:projectId/shots/:shotId/review-results', async (request) => {
    const params = ShotParamsSchema.parse(request.params);
    return await repositories.reviewResults.listByShot({
      projectId: params.projectId,
      shotId: params.shotId
    });
  });

  app.get('/api/projects/:projectId/shots/:shotId/review-results/failing', async (request) => {
    const params = ShotParamsSchema.parse(request.params);
    return await repositories.reviewResults.listFailingByShot(params.projectId, params.shotId);
  });

  app.post('/api/projects/:projectId/shots/:shotId/skill-invocation-traces', async (request, reply) => {
    const params = ShotParamsSchema.parse(request.params);
    const input = CreateSkillInvocationTraceSchema.parse(request.body);
    const record = await repositories.skillInvocationTraces.create({
      ...input,
      projectId: params.projectId,
      shotId: params.shotId
    });

    return reply.code(201).send(record);
  });

  app.post('/api/skill-invocation-traces', async (request, reply) => {
    const input = CreateSkillInvocationTraceAliasSchema.parse(request.body);
    const record = await repositories.skillInvocationTraces.create(input);

    return reply.code(201).send(record);
  });

  app.get('/api/projects/:projectId/shots/:shotId/skill-invocation-traces', async (request) => {
    const params = ShotParamsSchema.parse(request.params);
    return await repositories.skillInvocationTraces.listByShot(params.projectId, params.shotId);
  });

  app.get('/api/projects/:projectId/shots/:shotId/skill-invocation-traces/dry-runs', async (request) => {
    const params = ShotParamsSchema.parse(request.params);
    return await repositories.skillInvocationTraces.listDryRunsByShot(params.projectId, params.shotId);
  });
}
