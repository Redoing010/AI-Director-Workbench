import { ModelProviderIdSchema } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryModelProfileRepository } from '../repositories/model-profiles';

const ListModelProfilesQuerySchema = z.object({
  providerId: ModelProviderIdSchema.optional(),
  enabled: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true'))
});

export async function modelProfileRoutes(app: FastifyInstance, repo: MemoryModelProfileRepository) {
  app.get('/api/model-profiles', async (request) => {
    const query = ListModelProfilesQuerySchema.parse(request.query);
    return repo.list(query);
  });
}
