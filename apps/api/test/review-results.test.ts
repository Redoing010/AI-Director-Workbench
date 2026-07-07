import { describe, expect, it } from 'vitest';
import {
  PrismaReviewResultRepository,
  type ReviewResultRecord
} from '../src/repositories/review-results';

type StoredReviewResult = Omit<ReviewResultRecord, 'reviewResultId' | 'createdAt'> & {
  id: string;
  createdAt: Date;
  findings: unknown;
  recommendations: unknown;
};

type FindManyArgs = {
  where?: Partial<
    Pick<
      StoredReviewResult,
      'workspaceId' | 'projectId' | 'shotId' | 'executionPackageId' | 'modelPromptPackageId' | 'passed' | 'severity'
    >
  >;
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
  take?: number;
};

function createReviewResultDb(seed: StoredReviewResult[] = []) {
  const records = [...seed];

  return {
    records,
    client: {
      reviewResult: {
        create: async ({ data }: { data: StoredReviewResult }) => {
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
            .filter((record) => !where.executionPackageId || record.executionPackageId === where.executionPackageId)
            .filter(
              (record) => !where.modelPromptPackageId || record.modelPromptPackageId === where.modelPromptPackageId
            )
            .filter((record) => typeof where.passed !== 'boolean' || record.passed === where.passed)
            .filter((record) => !where.severity || record.severity === where.severity)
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

function reviewResultInput(
  overrides: Partial<Omit<ReviewResultRecord, 'reviewResultId' | 'createdAt'>> = {}
): Omit<ReviewResultRecord, 'reviewResultId' | 'createdAt'> {
  return {
    workspaceId: 'workspace_001',
    projectId: 'project_001',
    shotId: 'shot_001',
    executionPackageId: 'execution_package_1',
    modelPromptPackageId: 'model_prompt_package_1',
    resultType: 'director_qa',
    severity: 'medium',
    passed: false,
    findings: [
      {
        code: 'wrong_performance',
        message: '角色立刻爆发，缺少半秒压抑停顿。'
      }
    ],
    recommendations: ['下一版保留机位，只调整表演停顿和呼吸。'],
    ...overrides
  };
}

function storedReviewResult(
  id: string,
  createdAt: string,
  overrides: Partial<StoredReviewResult> = {}
): StoredReviewResult {
  return {
    id,
    createdAt: new Date(createdAt),
    ...reviewResultInput(overrides),
    ...overrides
  };
}

describe('PrismaReviewResultRepository', () => {
  it('creates and reads review results with findings and recommendations', async () => {
    const db = createReviewResultDb();
    const repo = new PrismaReviewResultRepository(db.client);

    const created = await repo.create(reviewResultInput());

    expect(created).toMatchObject({
      reviewResultId: 'review_result_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      executionPackageId: 'execution_package_1',
      modelPromptPackageId: 'model_prompt_package_1',
      resultType: 'director_qa',
      severity: 'medium',
      passed: false,
      recommendations: ['下一版保留机位，只调整表演停顿和呼吸。']
    });
    expect(created.findings).toEqual([
      {
        code: 'wrong_performance',
        message: '角色立刻爆发，缺少半秒压抑停顿。'
      }
    ]);
    expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    await expect(repo.getById('review_result_1')).resolves.toMatchObject({
      reviewResultId: 'review_result_1',
      resultType: 'director_qa'
    });
  });

  it('lists review results by shot newest first', async () => {
    const db = createReviewResultDb([
      storedReviewResult('review_result_2', '2026-07-05T00:00:00.000Z'),
      storedReviewResult('review_result_10', '2026-07-06T00:00:00.000Z', { passed: true }),
      storedReviewResult('review_result_other', '2026-07-07T00:00:00.000Z', {
        projectId: 'project_other',
        shotId: 'shot_other'
      })
    ]);
    const repo = new PrismaReviewResultRepository(db.client);

    const created = await repo.create(reviewResultInput({ severity: 'high' }));
    const listed = await repo.listByShot({
      projectId: 'project_001',
      shotId: 'shot_001'
    });

    expect(created.reviewResultId).toBe('review_result_11');
    expect(listed.map((result) => result.reviewResultId)).toEqual([
      'review_result_11',
      'review_result_10',
      'review_result_2'
    ]);
  });

  it('lists failing review results for a shot', async () => {
    const db = createReviewResultDb([
      storedReviewResult('review_result_2', '2026-07-05T00:00:00.000Z', { passed: false }),
      storedReviewResult('review_result_10', '2026-07-06T00:00:00.000Z', { passed: true }),
      storedReviewResult('review_result_11', '2026-07-07T00:00:00.000Z', {
        passed: false,
        severity: 'high'
      })
    ]);
    const repo = new PrismaReviewResultRepository(db.client);

    const failing = await repo.listByShot({
      projectId: 'project_001',
      shotId: 'shot_001',
      passed: false
    });

    expect(failing.map((result) => result.reviewResultId)).toEqual(['review_result_11', 'review_result_2']);
    expect(failing.every((result) => result.passed === false)).toBe(true);
  });

  it('lists review results by model prompt package and shot filters', async () => {
    const db = createReviewResultDb([
      storedReviewResult('review_result_2', '2026-07-05T00:00:00.000Z', {
        modelPromptPackageId: 'model_prompt_package_1',
        severity: 'low',
        passed: true
      }),
      storedReviewResult('review_result_10', '2026-07-06T00:00:00.000Z', {
        modelPromptPackageId: 'model_prompt_package_2',
        severity: 'high',
        passed: false
      }),
      storedReviewResult('review_result_11', '2026-07-07T00:00:00.000Z', {
        modelPromptPackageId: 'model_prompt_package_2',
        severity: 'medium',
        passed: false
      })
    ]);
    const repo = new PrismaReviewResultRepository(db.client);

    const byModelPromptPackage = await repo.listByModelPromptPackage('model_prompt_package_2');
    const highFailures = await repo.listByShot({
      projectId: 'project_001',
      shotId: 'shot_001',
      severity: 'high',
      passed: false
    });

    expect(byModelPromptPackage.map((result) => result.reviewResultId)).toEqual([
      'review_result_11',
      'review_result_10'
    ]);
    expect(highFailures.map((result) => result.reviewResultId)).toEqual(['review_result_10']);
  });

  it('returns null for missing review results', async () => {
    const db = createReviewResultDb();
    const repo = new PrismaReviewResultRepository(db.client);

    await expect(repo.getById('missing_review_result')).resolves.toBeNull();
  });
});
