import { sampleShotPackage } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { exportPackageJson, exportPackageMarkdown } from '../services/export';

export async function exportRoutes(app: FastifyInstance) {
  app.post('/api/shots/:shotId/package/export', async (request, reply) => {
    const body = request.body as { format?: 'markdown' | 'json' };

    if (body.format === 'json') {
      return reply.type('application/json').send(exportPackageJson(sampleShotPackage));
    }

    return reply.type('text/markdown').send(exportPackageMarkdown(sampleShotPackage));
  });
}
