import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryGenerationRunRepository } from '../repositories/generation-runs';
import type { MemoryJobRepository } from '../repositories/jobs';
import { generateShotPackage } from '../services/package-generator';

const GeneratePackageSchema = z.object({
  workspaceId: z.string(),
  projectId: z.string(),
  createdBy: z.string(),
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
  generationRuns: MemoryGenerationRunRepository
) {
  app.post('/api/shots/:shotId/generate-package', async (request, reply) => {
    const params = z.object({ shotId: z.string() }).parse(request.params);
    const input = GeneratePackageSchema.parse(request.body);
    const generated = await generateShotPackage({
      taskType: 'shot_package',
      scriptExcerpt: input.scriptExcerpt,
      shot: { ...input.shot, shotId: params.shotId }
    });

    const run = generationRuns.create({
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      targetType: 'shot',
      targetId: params.shotId,
      taskType: 'shot_package',
      providerId: 'mock',
      modelName: 'mock-director-v1',
      promptTemplateId: 'shot-package-v1',
      inputSnapshotId: 'inline',
      inputHash: generated.inputHash,
      outputHash: generated.outputHash,
      status: 'queued',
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
      status: 'queued',
      progress: 0,
      targetType: 'shot',
      targetId: params.shotId,
      generationRunId: run.generationRunId
    });

    return reply.code(202).send({
      jobId: job.jobId,
      status: job.status,
      generationRunId: run.generationRunId,
      inputHash: generated.inputHash,
      outputHash: generated.outputHash
    });
  });
}
