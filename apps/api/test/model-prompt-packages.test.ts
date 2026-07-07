import { describe, expect, it } from 'vitest';
import {
  PrismaModelPromptPackageRepository,
  type ModelPromptPackageRecord
} from '../src/repositories/model-prompt-packages';

type StoredModelPromptPackage = Omit<ModelPromptPackageRecord, 'modelPromptPackageId' | 'createdAt' | 'updatedAt'> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

type FindManyArgs = {
  where?: Partial<
    Pick<StoredModelPromptPackage, 'workspaceId' | 'projectId' | 'shotId' | 'modelName' | 'executionPackageId'>
  >;
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
  take?: number;
};

function createModelPromptPackageDb(seed: StoredModelPromptPackage[] = []) {
  const records = [...seed];

  return {
    records,
    client: {
      modelPromptPackage: {
        create: async ({ data }: { data: StoredModelPromptPackage }) => {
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
            .filter((record) => !where.modelName || record.modelName === where.modelName)
            .filter((record) => !where.executionPackageId || record.executionPackageId === where.executionPackageId)
            .sort((left, right) =>
              args.orderBy?.createdAt === 'desc'
                ? right.createdAt.getTime() - left.createdAt.getTime()
                : left.createdAt.getTime() - right.createdAt.getTime()
            );
          const selected = typeof args.take === 'number' ? filtered.slice(0, args.take) : filtered;

          if (args.select?.id) {
            return selected.map((record) => ({ id: record.id }));
          }

          return selected;
        }
      }
    }
  };
}

function modelPromptPackageInput(
  overrides: Partial<Omit<ModelPromptPackageRecord, 'modelPromptPackageId' | 'createdAt' | 'updatedAt'>> = {}
): Omit<ModelPromptPackageRecord, 'modelPromptPackageId' | 'createdAt' | 'updatedAt'> {
  return {
    workspaceId: 'workspace_001',
    projectId: 'project_001',
    shotId: 'shot_001',
    executionPackageId: 'execution_package_1',
    modelName: 'seedance',
    promptFields: {
      subject: '门口停住的角色',
      camera: '中景，缓慢推进',
      performance: '先浅吸气，再压低声音'
    },
    finalPrompt: '中景，角色停在门口，先浅吸气再靠近门把手。',
    negativePrompt: '不要快速环绕，不要反转轴线',
    modelNotes: ['Seedance 版本保持单一运动'],
    compilerVersion: 'shot-execution-package-v1',
    qaWarnings: ['需要保持门把手位置连续'],
    ...overrides
  };
}

function storedPackage(
  id: string,
  createdAt: string,
  overrides: Partial<StoredModelPromptPackage> = {}
): StoredModelPromptPackage {
  return {
    id,
    createdAt: new Date(createdAt),
    updatedAt: new Date(createdAt),
    ...modelPromptPackageInput(overrides),
    ...overrides
  };
}

describe('PrismaModelPromptPackageRepository', () => {
  it('creates and reads model prompt packages with compiler metadata and QA warnings', async () => {
    const db = createModelPromptPackageDb();
    const repo = new PrismaModelPromptPackageRepository(db.client);

    const created = await repo.create(modelPromptPackageInput());

    expect(created).toMatchObject({
      modelPromptPackageId: 'model_prompt_package_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      executionPackageId: 'execution_package_1',
      modelName: 'seedance',
      finalPrompt: '中景，角色停在门口，先浅吸气再靠近门把手。',
      negativePrompt: '不要快速环绕，不要反转轴线',
      compilerVersion: 'shot-execution-package-v1',
      qaWarnings: ['需要保持门把手位置连续']
    });
    expect(created.promptFields).toMatchObject({
      camera: '中景，缓慢推进',
      performance: '先浅吸气，再压低声音'
    });
    expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    await expect(repo.getById('model_prompt_package_1')).resolves.toMatchObject({
      modelPromptPackageId: 'model_prompt_package_1',
      modelName: 'seedance'
    });
  });

  it('lists packages by shot newest first', async () => {
    const db = createModelPromptPackageDb([
      storedPackage('model_prompt_package_2', '2026-07-05T00:00:00.000Z'),
      storedPackage('model_prompt_package_10', '2026-07-06T00:00:00.000Z'),
      storedPackage('model_prompt_package_other', '2026-07-07T00:00:00.000Z', {
        projectId: 'project_other',
        shotId: 'shot_other'
      })
    ]);
    const repo = new PrismaModelPromptPackageRepository(db.client);

    const created = await repo.create(modelPromptPackageInput({ modelName: 'kling' }));
    const listed = await repo.listByShot('project_001', 'shot_001');

    expect(created.modelPromptPackageId).toBe('model_prompt_package_11');
    expect(listed.map((pkg) => pkg.modelPromptPackageId)).toEqual([
      'model_prompt_package_11',
      'model_prompt_package_10',
      'model_prompt_package_2'
    ]);
  });

  it('returns the latest package for a shot and model', async () => {
    const db = createModelPromptPackageDb([
      storedPackage('model_prompt_package_2', '2026-07-05T00:00:00.000Z', { modelName: 'seedance' }),
      storedPackage('model_prompt_package_10', '2026-07-06T00:00:00.000Z', {
        modelName: 'seedance',
        finalPrompt: '新版 Seedance 提示词'
      }),
      storedPackage('model_prompt_package_kling', '2026-07-07T00:00:00.000Z', { modelName: 'kling' })
    ]);
    const repo = new PrismaModelPromptPackageRepository(db.client);

    const latest = await repo.getLatestByShotAndModel({
      projectId: 'project_001',
      shotId: 'shot_001',
      modelName: 'seedance'
    });

    expect(latest).toMatchObject({
      modelPromptPackageId: 'model_prompt_package_10',
      finalPrompt: '新版 Seedance 提示词'
    });
  });

  it('returns null for missing packages', async () => {
    const db = createModelPromptPackageDb();
    const repo = new PrismaModelPromptPackageRepository(db.client);

    await expect(repo.getById('missing_package')).resolves.toBeNull();
    await expect(
      repo.getLatestByShotAndModel({
        projectId: 'project_001',
        shotId: 'shot_001',
        modelName: 'seedance'
      })
    ).resolves.toBeNull();
  });
});
