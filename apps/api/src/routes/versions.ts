import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { VersionRepository } from '../repositories/versions';
import { restoreVersionSnapshot } from '../services/versioning';

const CreateVersionSchema = z.object({
  entityType: z.string().min(1),
  entityId: z.string().min(1),
  snapshot: z.any(),
  reason: z.string().min(1),
  createdBy: z.string().min(1)
});

export async function versionRoutes(app: FastifyInstance, versions: VersionRepository) {
  app.post('/api/versions', async (request, reply) => {
    const input = CreateVersionSchema.parse(request.body);
    const version = versions.create({
      entityType: input.entityType,
      entityId: input.entityId,
      snapshot: input.snapshot,
      reason: input.reason,
      createdBy: input.createdBy
    });

    return reply.code(201).send(version);
  });

  app.get('/api/:entityType/:entityId/versions', async (request) => {
    const params = z.object({ entityType: z.string().min(1), entityId: z.string().min(1) }).parse(request.params);
    return versions.list(params);
  });

  app.post('/api/versions/:versionId/restore', async (request, reply) => {
    const params = z.object({ versionId: z.string().min(1) }).parse(request.params);
    const version = versions.find(params.versionId);

    if (!version) {
      return reply.code(404).send({ error: 'version_not_found' });
    }

    return restoreVersionSnapshot(version);
  });
}
