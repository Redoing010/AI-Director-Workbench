import { sampleShotPackage } from '@aidir/core';
import type { PromptPackage, ShotProductionPackage } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { ShotPackageRepository } from '../repositories/shot-packages';
import {
  exportFinalPromptJson,
  exportFinalPromptMarkdown,
  exportPackageJson,
  exportPackageMarkdown
} from '../services/export';

const ExportPackageSchema = z.object({
  workspaceId: z.string().min(1).optional(),
  projectId: z.string().min(1).optional(),
  format: z.enum(['markdown', 'json']).default('markdown'),
  package: z
    .custom<ShotProductionPackage>(
      (value) =>
        typeof value === 'object' &&
        value !== null &&
        'packageId' in value &&
        'shotId' in value &&
        'sections' in value
    )
    .optional()
});

const ExportPromptPackageSchema = z.object({
  format: z.enum(['markdown', 'json']).default('markdown'),
  promptPackage: z.custom<PromptPackage>(
    (value) =>
      typeof value === 'object' &&
      value !== null &&
      'promptPackageId' in value &&
      'chinesePrompt' in value &&
      'videoPromptFields' in value &&
      'blenderPreviz' in value
  )
});

export async function exportRoutes(app: FastifyInstance, shotPackages?: ShotPackageRepository) {
  app.post('/api/shots/:shotId/prompt-package/export', async (request, reply) => {
    const body = ExportPromptPackageSchema.parse(request.body ?? {});

    if (body.format === 'json') {
      return reply.type('application/json').send(exportFinalPromptJson(body.promptPackage));
    }

    return reply.type('text/markdown').send(exportFinalPromptMarkdown(body.promptPackage));
  });

  app.post('/api/shots/:shotId/package/export', async (request, reply) => {
    const params = z.object({ shotId: z.string().min(1) }).parse(request.params);
    const body = ExportPackageSchema.parse(request.body ?? {});
    const currentPackage =
      body.workspaceId && body.projectId && shotPackages
        ? shotPackages.findLatest({
            workspaceId: body.workspaceId,
            projectId: body.projectId,
            shotId: params.shotId
          }) ?? (body.package?.shotId === params.shotId ? body.package : null)
        : sampleShotPackage;

    if (!currentPackage) {
      return reply.code(404).send({ error: 'shot_package_not_found' });
    }

    if (body.format === 'json') {
      return reply.type('application/json').send(exportPackageJson(currentPackage));
    }

    return reply.type('text/markdown').send(exportPackageMarkdown(currentPackage));
  });
}
