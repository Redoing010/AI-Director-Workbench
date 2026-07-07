import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { GenerationRunRepository } from '../repositories/generation-runs';

const CreateGenerationRunSchema = z.object({
  workspaceId: z.string().min(1),
  projectId: z.string().min(1),
  executionPackageId: z.string().nullable().default(null),
  modelPromptPackageId: z.string().nullable().default(null),
  targetType: z.string().min(1),
  targetId: z.string().min(1),
  taskType: z.string().min(1),
  providerId: z.string().min(1),
  modelName: z.string().min(1),
  mode: z.string().default('mock'),
  promptTemplateId: z.string().min(1),
  inputSnapshotId: z.string().min(1),
  skillIds: z.array(z.string()).default([]),
  parameters: z.record(z.unknown()).default({}),
  requestPayload: z.record(z.unknown()).default({}),
  responsePayload: z.record(z.unknown()).nullable().default(null),
  inputHash: z.string().min(1),
  outputHash: z.string().nullable().default(null),
  status: z.enum(['pending', 'queued', 'running', 'succeeded', 'failed', 'cancelled', 'canceled']).default('pending'),
  errorCode: z.string().nullable().default(null),
  errorMessage: z.string().nullable().default(null),
  tokenInput: z.number().nonnegative().default(0),
  tokenOutput: z.number().nonnegative().default(0),
  estimatedCost: z.number().nonnegative().default(0),
  latencyMs: z.number().nonnegative().default(0),
  createdBy: z.string().min(1),
  startedAt: z.string().nullable().optional(),
  completedAt: z.string().nullable().optional()
});

export async function generationRunRoutes(app: FastifyInstance, repo: GenerationRunRepository) {
  app.post('/api/generation-runs', async (request, reply) => {
    const input = CreateGenerationRunSchema.parse(request.body);
    const run = await repo.create({
      ...input,
      startedAt: input.startedAt ?? null,
      completedAt: input.completedAt ?? null
    });

    return reply.code(201).send(run);
  });

  app.get('/api/generation-runs', async (request) => {
    const query = z
      .object({
        workspaceId: z.string().optional(),
        projectId: z.string().optional(),
        targetType: z.string().optional(),
        targetId: z.string().optional(),
        taskType: z.string().optional()
      })
      .parse(request.query);

    return await repo.list(query);
  });

  app.get('/api/projects/:projectId/generation-runs', async (request) => {
    const params = z.object({ projectId: z.string().min(1) }).parse(request.params);
    return await repo.listByProject(params.projectId);
  });

  app.get('/api/projects/:projectId/shots/:shotId/generation-runs', async (request) => {
    const params = z
      .object({
        projectId: z.string().min(1),
        shotId: z.string().min(1)
      })
      .parse(request.params);
    return await repo.listByShot(params.projectId, params.shotId);
  });

  app.get('/api/generation-runs/:generationRunId', async (request, reply) => {
    const params = z.object({ generationRunId: z.string() }).parse(request.params);
    const run = await repo.find(params.generationRunId);

    if (!run) {
      return reply.code(404).send({ error: 'generation_run_not_found' });
    }

    return run;
  });
}
