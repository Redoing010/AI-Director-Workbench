import { describe, expect, it } from 'vitest';
import {
  PrismaSkillInvocationTraceRepository,
  type SkillInvocationTraceRecord
} from '../src/repositories/skill-invocation-traces';

type StoredSkillInvocationTrace = Omit<
  SkillInvocationTraceRecord,
  'skillInvocationTraceId' | 'createdAt'
> & {
  id: string;
  createdAt: Date;
  matchedReasons: unknown;
};

type FindManyArgs = {
  where?: Partial<
    Pick<
      StoredSkillInvocationTrace,
      | 'workspaceId'
      | 'projectId'
      | 'shotId'
      | 'executionPackageId'
      | 'skillId'
      | 'invocationMode'
      | 'sourceType'
    >
  >;
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
  take?: number;
};

function createSkillInvocationTraceDb(seed: StoredSkillInvocationTrace[] = []) {
  const records = [...seed];

  return {
    records,
    client: {
      skillInvocationTrace: {
        create: async ({ data }: { data: StoredSkillInvocationTrace }) => {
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
            .filter((record) => !where.skillId || record.skillId === where.skillId)
            .filter((record) => !where.invocationMode || record.invocationMode === where.invocationMode)
            .filter((record) => !where.sourceType || record.sourceType === where.sourceType)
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

function skillInvocationTraceInput(
  overrides: Partial<Omit<SkillInvocationTraceRecord, 'skillInvocationTraceId' | 'createdAt'>> = {}
): Omit<SkillInvocationTraceRecord, 'skillInvocationTraceId' | 'createdAt'> {
  return {
    workspaceId: 'workspace_001',
    projectId: 'project_001',
    shotId: 'shot_001',
    executionPackageId: 'execution_package_1',
    skillId: 'cinematic-director',
    skillName: 'cinematic-director',
    skillVersion: '6.1.1',
    sourceType: 'obsidian_kb',
    sourcePath: 'docs/obsidian-skill-knowledge-base/10_Skills/cinematic-director-skill-object.md',
    invocationMode: 'dry_run',
    matchedReasons: ['镜头需要表演停顿判断', '镜头需要轴线连续性检查'],
    score: 0.82,
    ...overrides
  };
}

function storedTrace(
  id: string,
  createdAt: string,
  overrides: Partial<StoredSkillInvocationTrace> = {}
): StoredSkillInvocationTrace {
  return {
    id,
    createdAt: new Date(createdAt),
    ...skillInvocationTraceInput(overrides),
    ...overrides
  };
}

describe('PrismaSkillInvocationTraceRepository', () => {
  it('creates and reads skill invocation traces without enabling runtime routing', async () => {
    const db = createSkillInvocationTraceDb();
    const repo = new PrismaSkillInvocationTraceRepository(db.client);

    const created = await repo.create(skillInvocationTraceInput());

    expect(created).toMatchObject({
      skillInvocationTraceId: 'skill_invocation_trace_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      executionPackageId: 'execution_package_1',
      skillId: 'cinematic-director',
      skillName: 'cinematic-director',
      skillVersion: '6.1.1',
      sourceType: 'obsidian_kb',
      invocationMode: 'dry_run',
      matchedReasons: ['镜头需要表演停顿判断', '镜头需要轴线连续性检查'],
      score: 0.82
    });
    expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    await expect(repo.getById('skill_invocation_trace_1')).resolves.toMatchObject({
      skillInvocationTraceId: 'skill_invocation_trace_1',
      invocationMode: 'dry_run'
    });
  });

  it('lists traces by shot newest first', async () => {
    const db = createSkillInvocationTraceDb([
      storedTrace('skill_invocation_trace_2', '2026-07-05T00:00:00.000Z'),
      storedTrace('skill_invocation_trace_10', '2026-07-06T00:00:00.000Z', { skillId: 'dc-master' }),
      storedTrace('skill_invocation_trace_other', '2026-07-07T00:00:00.000Z', {
        projectId: 'project_other',
        shotId: 'shot_other'
      })
    ]);
    const repo = new PrismaSkillInvocationTraceRepository(db.client);

    const created = await repo.create(skillInvocationTraceInput({ skillId: 'cinematic-deoil' }));
    const listed = await repo.listByShot('project_001', 'shot_001');

    expect(created.skillInvocationTraceId).toBe('skill_invocation_trace_11');
    expect(listed.map((trace) => trace.skillInvocationTraceId)).toEqual([
      'skill_invocation_trace_11',
      'skill_invocation_trace_10',
      'skill_invocation_trace_2'
    ]);
  });

  it('lists dry-run traces for a shot', async () => {
    const db = createSkillInvocationTraceDb([
      storedTrace('skill_invocation_trace_2', '2026-07-05T00:00:00.000Z', { invocationMode: 'manual' }),
      storedTrace('skill_invocation_trace_10', '2026-07-06T00:00:00.000Z', { invocationMode: 'dry_run' }),
      storedTrace('skill_invocation_trace_11', '2026-07-07T00:00:00.000Z', { invocationMode: 'imported' })
    ]);
    const repo = new PrismaSkillInvocationTraceRepository(db.client);

    const dryRuns = await repo.listDryRunsByShot('project_001', 'shot_001');

    expect(dryRuns.map((trace) => trace.skillInvocationTraceId)).toEqual(['skill_invocation_trace_10']);
    expect(dryRuns.every((trace) => trace.invocationMode === 'dry_run')).toBe(true);
  });

  it('lists traces by skill id and imported mode', async () => {
    const db = createSkillInvocationTraceDb([
      storedTrace('skill_invocation_trace_2', '2026-07-05T00:00:00.000Z', {
        skillId: 'cinematic-director',
        invocationMode: 'manual'
      }),
      storedTrace('skill_invocation_trace_10', '2026-07-06T00:00:00.000Z', {
        skillId: 'cinematic-director',
        invocationMode: 'imported',
        matchedReasons: ['从 KB manifest 导入']
      }),
      storedTrace('skill_invocation_trace_11', '2026-07-07T00:00:00.000Z', {
        skillId: 'cinematic-deoil',
        invocationMode: 'dry_run'
      })
    ]);
    const repo = new PrismaSkillInvocationTraceRepository(db.client);

    const directorTraces = await repo.listBySkillId('cinematic-director');
    const imported = await repo.listImportedByShot('project_001', 'shot_001');

    expect(directorTraces.map((trace) => trace.skillInvocationTraceId)).toEqual([
      'skill_invocation_trace_10',
      'skill_invocation_trace_2'
    ]);
    expect(imported.map((trace) => trace.skillInvocationTraceId)).toEqual(['skill_invocation_trace_10']);
    expect(imported[0]?.matchedReasons).toEqual(['从 KB manifest 导入']);
  });

  it('returns null for missing traces', async () => {
    const db = createSkillInvocationTraceDb();
    const repo = new PrismaSkillInvocationTraceRepository(db.client);

    await expect(repo.getById('missing_trace')).resolves.toBeNull();
  });
});
