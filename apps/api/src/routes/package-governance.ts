import { sampleShotPackage } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { ShotPackageRepository } from '../repositories/shot-packages';
import type { VersionRepository } from '../repositories/versions';
import { addFieldLock, regenerateUnlockedSection } from '../services/locks';
import { runPackageQa } from '../services/qa';

const LockSchema = z.object({
  fieldPath: z.string(),
  reason: z.string()
});

const RegenerateSectionSchema = z.object({
  content: z.string().min(1)
});

const GovernShotPackageSchema = z.object({
  workspaceId: z.string().min(1),
  projectId: z.string().min(1),
  createdBy: z.string().min(1),
  reason: z.string().min(1),
  generationRunId: z.string().nullable().optional()
});

export async function packageGovernanceRoutes(
  app: FastifyInstance,
  shotPackages: ShotPackageRepository,
  versions: VersionRepository
) {
  app.post('/api/packages/:packageId/locks', async (request, reply) => {
    const params = z.object({ packageId: z.string().min(1) }).parse(request.params);
    const body = LockSchema.parse(request.body);
    const currentPackage = shotPackages.findByPackageId(params.packageId);

    if (!currentPackage) {
      return sampleShotPackage.packageId === params.packageId
        ? addFieldLock(sampleShotPackage, body.fieldPath, body.reason)
        : reply.code(404).send({ error: 'shot_package_not_found' });
    }

    return shotPackages.upsert(currentPackage.key, addFieldLock(currentPackage.package, body.fieldPath, body.reason));
  });

  app.delete('/api/packages/:packageId/locks/:fieldPath', async (request) => {
    const params = z.object({ packageId: z.string().min(1), fieldPath: z.string().min(1) }).parse(request.params);
    const currentPackage = shotPackages.findByPackageId(params.packageId);

    if (!currentPackage) {
      return sampleShotPackage;
    }

    const currentLockedFields = ((currentPackage.package as { lockedFields?: string[] }).lockedFields ?? []).filter(
      (fieldPath) => fieldPath !== params.fieldPath
    );

    return shotPackages.upsert(currentPackage.key, {
      ...currentPackage.package,
      lockedFields: currentLockedFields
    } as typeof currentPackage.package);
  });

  app.post('/api/packages/:packageId/sections/:sectionKey/regenerate', async (request, reply) => {
    const params = z
      .object({
        packageId: z.string().min(1),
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
    const currentPackage = shotPackages.findByPackageId(params.packageId);

    if (!currentPackage) {
      return sampleShotPackage.packageId === params.packageId
        ? regenerateUnlockedSection(sampleShotPackage, params.sectionKey, body.content)
        : reply.code(404).send({ error: 'shot_package_not_found' });
    }

    return shotPackages.upsert(
      currentPackage.key,
      regenerateUnlockedSection(currentPackage.package, params.sectionKey, body.content)
    );
  });

  app.post('/api/shots/:shotId/governance', async (request, reply) => {
    if (!shotPackages) {
      return reply.code(500).send({ error: 'shot_package_repository_not_configured' });
    }

    const params = z.object({ shotId: z.string() }).parse(request.params);
    const body = GovernShotPackageSchema.parse(request.body);
    const currentPackage = shotPackages.findLatest({
      workspaceId: body.workspaceId,
      projectId: body.projectId,
      shotId: params.shotId
    });

    if (!currentPackage) {
      return reply.code(404).send({ error: 'shot_package_not_found' });
    }

    const qaReport = runPackageQa(currentPackage);
    const nextPackage = shotPackages.upsert(
      {
        workspaceId: body.workspaceId,
        projectId: body.projectId,
        shotId: params.shotId
      },
      {
        ...currentPackage,
        qaReportId: qaReport.qaReportId,
        status: qaReport.status === 'passed' ? 'reviewed' : 'draft',
        updatedFromRunId: body.generationRunId ?? currentPackage.updatedFromRunId
      }
    );
    const version = versions.create({
      entityType: 'package',
      entityId: nextPackage.packageId,
      snapshot: nextPackage,
      reason: body.reason,
      createdBy: body.createdBy
    });

    return reply.code(201).send({
      qaReport,
      version,
      package: nextPackage
    });
  });
}
