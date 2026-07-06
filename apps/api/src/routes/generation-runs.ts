import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { GenerationRunRepository } from '../repositories/generation-runs';

export async function generationRunRoutes(app: FastifyInstance, repo: GenerationRunRepository) {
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

  app.get('/api/generation-runs/:generationRunId', async (request, reply) => {
    const params = z.object({ generationRunId: z.string() }).parse(request.params);
    const run = await repo.find(params.generationRunId);

    if (!run) {
      return reply.code(404).send({ error: 'generation_run_not_found' });
    }

    return run;
  });
}
