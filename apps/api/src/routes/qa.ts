import { sampleShotPackage } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { runPackageQa } from '../services/qa';

export async function qaRoutes(app: FastifyInstance) {
  app.post('/api/shots/:shotId/qa', async () => {
    return runPackageQa(sampleShotPackage);
  });
}
