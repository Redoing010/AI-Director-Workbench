import { describe, expect, it } from 'vitest';
import {
  PrismaShotExecutionPackageRepository,
  type ShotExecutionPackageRecord
} from '../src/repositories/shot-execution-packages';

type StoredShotExecutionPackage = Omit<
  ShotExecutionPackageRecord,
  'executionPackageId' | 'createdAt' | 'updatedAt'
> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

type FindManyArgs = {
  where?: Partial<Pick<StoredShotExecutionPackage, 'workspaceId' | 'projectId' | 'shotId'>>;
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
};

function createShotExecutionPackageDb(seed: StoredShotExecutionPackage[] = []) {
  const records = [...seed];

  return {
    records,
    client: {
      shotExecutionPackage: {
        create: async ({ data }: { data: StoredShotExecutionPackage }) => {
          records.push(data);
          return data;
        },
        findUnique: async ({ where }: { where: { id: string } }) =>
          records.find((record) => record.id === where.id) ?? null,
        findMany: async (args: FindManyArgs = {}) => {
          const where = args.where ?? {};
          const filtered = records
            .filter((record) => !where.workspaceId || record.workspaceId === where.workspaceId)
            .filter((record) => !where.projectId || record.projectId === where.projectId)
            .filter((record) => !where.shotId || record.shotId === where.shotId)
            .sort((left, right) =>
              args.orderBy?.createdAt === 'desc'
                ? right.createdAt.getTime() - left.createdAt.getTime()
                : left.createdAt.getTime() - right.createdAt.getTime()
            );

          if (args.select?.id) {
            return filtered.map((record) => ({ id: record.id }));
          }

          return filtered;
        },
        update: async ({ where, data }: { where: { id: string }; data: Partial<StoredShotExecutionPackage> }) => {
          const index = records.findIndex((record) => record.id === where.id);

          if (index === -1) {
            throw new Error('record_not_found');
          }

          const updated = {
            ...records[index]!,
            ...data,
            updatedAt: new Date('2026-07-07T10:00:00.000Z')
          };
          records[index] = updated;
          return updated;
        }
      }
    }
  };
}

function shotExecutionPackageInput(
  overrides: Partial<Omit<ShotExecutionPackageRecord, 'executionPackageId' | 'createdAt' | 'updatedAt'>> = {}
): Omit<ShotExecutionPackageRecord, 'executionPackageId' | 'createdAt' | 'updatedAt'> {
  return {
    workspaceId: 'workspace_001',
    projectId: 'project_001',
    shotId: 'shot_001',
    sourceShot: {
      shotId: 'shot_001',
      primaryAction: '角色停在门口，没有立刻进入房间'
    },
    directorIntelligence: {
      dramaticIntent: {
        shotFunction: 'pressure',
        conflictSource: '人物想进入房间，但害怕面对里面的人'
      }
    },
    executionNotes: ['先停顿半秒，再让手靠近门把手'],
    continuityNotes: ['保持左到右银幕方向', '门把手位于画面右侧'],
    qaStatus: 'pending',
    ...overrides
  };
}

function storedPackage(
  id: string,
  createdAt: string,
  overrides: Partial<StoredShotExecutionPackage> = {}
): StoredShotExecutionPackage {
  return {
    id,
    createdAt: new Date(createdAt),
    updatedAt: new Date(createdAt),
    ...shotExecutionPackageInput(overrides),
    ...overrides
  };
}

describe('PrismaShotExecutionPackageRepository', () => {
  it('creates and reads shot execution packages with JSON director intelligence fields', async () => {
    const db = createShotExecutionPackageDb();
    const repo = new PrismaShotExecutionPackageRepository(db.client);

    const created = await repo.create(shotExecutionPackageInput());

    expect(created).toMatchObject({
      executionPackageId: 'execution_package_1',
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      shotId: 'shot_001',
      qaStatus: 'pending',
      executionNotes: ['先停顿半秒，再让手靠近门把手'],
      continuityNotes: ['保持左到右银幕方向', '门把手位于画面右侧']
    });
    expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(db.records[0]).toMatchObject({
      id: 'execution_package_1',
      sourceShot: {
        shotId: 'shot_001'
      },
      directorIntelligence: {
        dramaticIntent: {
          shotFunction: 'pressure'
        }
      }
    });

    await expect(repo.getById('execution_package_1')).resolves.toMatchObject({
      executionPackageId: 'execution_package_1',
      shotId: 'shot_001'
    });
  });

  it('lists packages by project and shot newest first', async () => {
    const db = createShotExecutionPackageDb([
      storedPackage('execution_package_2', '2026-07-05T00:00:00.000Z'),
      storedPackage('execution_package_10', '2026-07-06T00:00:00.000Z'),
      storedPackage('execution_package_other', '2026-07-07T00:00:00.000Z', {
        projectId: 'project_other',
        shotId: 'shot_other'
      })
    ]);
    const repo = new PrismaShotExecutionPackageRepository(db.client);

    const created = await repo.create(shotExecutionPackageInput({ shotId: 'shot_002' }));
    const projectPackages = await repo.listByProject('project_001');
    const shotPackages = await repo.listByShot('project_001', 'shot_001');

    expect(created.executionPackageId).toBe('execution_package_11');
    expect(projectPackages.map((pkg) => pkg.executionPackageId)).toEqual([
      'execution_package_11',
      'execution_package_10',
      'execution_package_2'
    ]);
    expect(shotPackages.map((pkg) => pkg.executionPackageId)).toEqual([
      'execution_package_10',
      'execution_package_2'
    ]);
  });

  it('updates execution notes and qa status without losing continuity notes', async () => {
    const db = createShotExecutionPackageDb([
      storedPackage('execution_package_1', '2026-07-05T00:00:00.000Z')
    ]);
    const repo = new PrismaShotExecutionPackageRepository(db.client);

    const updated = await repo.update('execution_package_1', {
      executionNotes: ['把演员停顿延长到一秒'],
      qaStatus: 'warning'
    });

    expect(updated).toMatchObject({
      executionPackageId: 'execution_package_1',
      executionNotes: ['把演员停顿延长到一秒'],
      continuityNotes: ['保持左到右银幕方向', '门把手位于画面右侧'],
      qaStatus: 'warning',
      updatedAt: '2026-07-07T10:00:00.000Z'
    });
  });

  it('returns null for missing packages', async () => {
    const db = createShotExecutionPackageDb();
    const repo = new PrismaShotExecutionPackageRepository(db.client);

    await expect(repo.getById('missing_package')).resolves.toBeNull();
  });
});
