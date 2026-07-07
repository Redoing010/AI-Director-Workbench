import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

type PrismaLikeRecord = Record<string, unknown>;
type PrismaLikeStoreName = 'shotExecutionPackage' | 'modelPromptPackage' | 'reviewResult' | 'skillInvocationTrace';

function createPrismaLikePhase2Client() {
  const stores: Record<PrismaLikeStoreName, PrismaLikeRecord[]> = {
    shotExecutionPackage: [],
    modelPromptPackage: [],
    reviewResult: [],
    skillInvocationTrace: []
  };

  const table = (name: PrismaLikeStoreName) => ({
    async create(input: { data: PrismaLikeRecord }) {
      stores[name].push(input.data);
      return input.data;
    },
    async findUnique(input: { where: { id: string } }) {
      return stores[name].find((record) => record.id === input.where.id) ?? null;
    },
    async findMany(input?: {
      where?: Record<string, unknown>;
      select?: { id?: boolean };
      orderBy?: { createdAt?: 'asc' | 'desc' };
      take?: number;
    }) {
      let records = [...stores[name]];

      if (input?.where) {
        records = records.filter((record) =>
          Object.entries(input.where ?? {}).every(([key, value]) => typeof value === 'undefined' || record[key] === value)
        );
      }

      if (input?.orderBy?.createdAt === 'desc') {
        records.sort((left, right) => Number(right.createdAt) - Number(left.createdAt));
      }

      if (input?.select?.id) {
        records = records.map((record) => ({ id: record.id }));
      }

      return typeof input?.take === 'number' ? records.slice(0, input.take) : records;
    }
  });

  return {
    stores,
    client: {
      shotExecutionPackage: table('shotExecutionPackage'),
      modelPromptPackage: table('modelPromptPackage'),
      reviewResult: table('reviewResult'),
      skillInvocationTrace: table('skillInvocationTrace')
    }
  };
}

describe('Phase 2 Prisma runtime mode', () => {
  it('uses Prisma repositories for execution package persistence when a Prisma client is supplied', async () => {
    const { client, stores } = createPrismaLikePhase2Client();
    const app = createServer({ prisma: client });

    const response = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/execution-packages',
      payload: {
        workspaceId: 'workspace_001',
        sourceShot: { shotId: 'shot_001' },
        directorIntelligence: { dramaticIntent: { shotFunction: 'pressure' } },
        executionNotes: ['镜头执行包进入 Prisma runtime。'],
        continuityNotes: ['保持左到右轴线。'],
        qaStatus: 'pending'
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      executionPackageId: 'execution_package_1',
      projectId: 'project_001',
      shotId: 'shot_001'
    });
    expect(stores.shotExecutionPackage).toHaveLength(1);
    expect(stores.shotExecutionPackage[0]).toMatchObject({
      id: 'execution_package_1',
      projectId: 'project_001',
      shotId: 'shot_001'
    });
  });
});
