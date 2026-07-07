import { describe, expect, it } from 'vitest';
import {
  PrismaGeneratedPromptRepository,
  type GeneratedPromptRecord
} from '../src/repositories/generated-prompts';

type StoredGeneratedPrompt = Omit<GeneratedPromptRecord, 'generatedPromptId' | 'createdAt'> & {
  id: string;
  createdAt: Date;
  exportedAt: Date | null;
};

type FindManyArgs = {
  where?: Partial<Pick<StoredGeneratedPrompt, 'workspaceId' | 'projectId' | 'shotId'>>;
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
  take?: number;
};

function createGeneratedPromptDb(seed: StoredGeneratedPrompt[] = []) {
  const records = [...seed];

  return {
    records,
    client: {
      generatedPrompt: {
        create: async ({ data }: { data: StoredGeneratedPrompt }) => {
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

function generatedPromptInput(
  overrides: Partial<Omit<GeneratedPromptRecord, 'generatedPromptId' | 'createdAt'>> = {}
): Omit<GeneratedPromptRecord, 'generatedPromptId' | 'createdAt'> {
  return {
    workspaceId: 'workspace_001',
    projectId: 'project_001',
    shotId: 'shot_001',
    promptPackageId: 'prompt_package_001',
    modelPromptPackageId: 'model_prompt_package_1',
    generationRunId: 'run_001',
    providerId: 'mock',
    modelName: 'mock-director-v1',
    targetModelFamily: 'text_to_video_prompt_package',
    chinesePrompt: '【完整提示词｜shot_001】\n角色停在门口，先浅吸气再靠近门把手。',
    finalPrompt: '角色停在门口，先浅吸气再靠近门把手。',
    negativePrompt: '不要快速环绕，不要反转轴线',
    promptStructure: {
      subject: '门口角色',
      camera: '中景慢推'
    },
    qualityWarnings: ['保持门把手方向连续'],
    modelFormats: [
      {
        format: 'kling',
        label: 'Kling',
        prompt: '角色停在门口。',
        notes: ['单镜头']
      }
    ],
    skillIds: ['skill_actor_blocking'],
    lockedPromptFields: ['camera'],
    versionSource: 'model_generated',
    editedFromPromptPackageId: null,
    editedPromptFields: [],
    editSummary: [],
    qaStatus: 'pending',
    qaReportId: 'qa_prompt_001',
    qaSummary: [
      {
        ruleCode: 'continuity_warning',
        title: 'Continuity warning',
        result: 'warn',
        severity: 'medium'
      }
    ],
    deliveryStatus: 'draft',
    createdBy: 'user_001',
    exportedAt: null,
    ...overrides
  };
}

function storedPrompt(
  id: string,
  createdAt: string,
  overrides: Partial<StoredGeneratedPrompt> = {}
): StoredGeneratedPrompt {
  return {
    id,
    createdAt: new Date(createdAt),
    exportedAt: null,
    ...generatedPromptInput(overrides),
    ...overrides
  };
}

describe('PrismaGeneratedPromptRepository', () => {
  it('creates and reads final prompts with model package provenance and structured fields', async () => {
    const db = createGeneratedPromptDb();
    const repo = new PrismaGeneratedPromptRepository(db.client);

    const created = await repo.create(generatedPromptInput());

    expect(created).toMatchObject({
      generatedPromptId: 'generated_prompt_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      generationRunId: 'run_001',
      modelPromptPackageId: 'model_prompt_package_1',
      finalPrompt: '角色停在门口，先浅吸气再靠近门把手。',
      negativePrompt: '不要快速环绕，不要反转轴线',
      promptStructure: {
        subject: '门口角色',
        camera: '中景慢推'
      },
      qualityWarnings: ['保持门把手方向连续'],
      qaReportId: 'qa_prompt_001'
    });
    expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    await expect(repo.getById('generated_prompt_1')).resolves.toMatchObject({
      generatedPromptId: 'generated_prompt_1',
      modelPromptPackageId: 'model_prompt_package_1'
    });
  });

  it('lists prompts by shot newest first and returns latest prompt for a shot', async () => {
    const db = createGeneratedPromptDb([
      storedPrompt('generated_prompt_2', '2026-07-05T00:00:00.000Z'),
      storedPrompt('generated_prompt_10', '2026-07-06T00:00:00.000Z', {
        finalPrompt: '新版最终提示词'
      }),
      storedPrompt('generated_prompt_other', '2026-07-07T00:00:00.000Z', {
        projectId: 'project_other',
        shotId: 'shot_other'
      })
    ]);
    const repo = new PrismaGeneratedPromptRepository(db.client);

    const created = await repo.create(generatedPromptInput({ shotId: 'shot_002' }));
    const shotPrompts = await repo.listByShot('project_001', 'shot_001');
    const latest = await repo.getLatestByShot('project_001', 'shot_001');

    expect(created.generatedPromptId).toBe('generated_prompt_11');
    expect(shotPrompts.map((prompt) => prompt.generatedPromptId)).toEqual([
      'generated_prompt_10',
      'generated_prompt_2'
    ]);
    expect(latest).toMatchObject({
      generatedPromptId: 'generated_prompt_10',
      finalPrompt: '新版最终提示词'
    });
  });

  it('returns null for missing prompt lookups', async () => {
    const db = createGeneratedPromptDb();
    const repo = new PrismaGeneratedPromptRepository(db.client);

    await expect(repo.getById('missing_prompt')).resolves.toBeNull();
    await expect(repo.getLatestByShot('project_001', 'shot_001')).resolves.toBeNull();
  });
});
