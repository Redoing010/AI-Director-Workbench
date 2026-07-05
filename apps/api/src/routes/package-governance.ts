import { sampleShotPackage } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { addFieldLock, regenerateUnlockedSection } from '../services/locks';

const LockSchema = z.object({
  fieldPath: z.string(),
  reason: z.string()
});

const RegenerateSectionSchema = z.object({
  content: z.string().min(1)
});

export async function packageGovernanceRoutes(app: FastifyInstance) {
  app.post('/api/packages/:packageId/locks', async (request) => {
    const body = LockSchema.parse(request.body);
    return addFieldLock(sampleShotPackage, body.fieldPath, body.reason);
  });

  app.delete('/api/packages/:packageId/locks/:fieldPath', async () => {
    return sampleShotPackage;
  });

  app.post('/api/packages/:packageId/sections/:sectionKey/regenerate', async (request) => {
    const params = z
      .object({
        sectionKey: z.enum([
          'directorAnalysis',
          'actorBlocking',
          'staging',
          'cameraPlan',
          'lightingPlan',
          'soundPlan',
          'axisPlan'
        ])
      })
      .parse(request.params);
    const body = RegenerateSectionSchema.parse(request.body);

    return regenerateUnlockedSection(sampleShotPackage, params.sectionKey, body.content);
  });
}
