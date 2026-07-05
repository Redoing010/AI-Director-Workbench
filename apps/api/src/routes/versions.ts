import { sampleShotPackage } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { createVersionSnapshot, restoreVersionSnapshot } from '../services/versioning';

export async function versionRoutes(app: FastifyInstance) {
  const version = createVersionSnapshot({
    entityType: 'package',
    entityId: sampleShotPackage.packageId,
    versionNumber: 1,
    snapshot: sampleShotPackage,
    reason: 'manual save',
    createdBy: 'user_001'
  });

  app.post('/api/versions', async () => {
    return version;
  });

  app.get('/api/:entityType/:entityId/versions', async (request) => {
    z.object({ entityType: z.string(), entityId: z.string() }).parse(request.params);
    return [version];
  });

  app.post('/api/versions/:versionId/restore', async () => {
    return restoreVersionSnapshot(version);
  });
}
