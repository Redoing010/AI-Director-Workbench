import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryJobRepository } from '../repositories/jobs';

export async function jobRoutes(app: FastifyInstance, repo: MemoryJobRepository) {
  app.get('/api/jobs/:jobId', async (request, reply) => {
    const params = z.object({ jobId: z.string() }).parse(request.params);
    const job = repo.find(params.jobId);

    if (!job) {
      return reply.code(404).send({ error: 'job_not_found' });
    }

    return job;
  });
}
