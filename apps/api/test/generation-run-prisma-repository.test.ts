import { describe, expect, it } from 'vitest';
import { PrismaGenerationRunRepository, type GenerationRunRecord } from '../src/repositories/generation-runs';

type StoredGenerationRun = Omit<GenerationRunRecord, 'generationRunId'> & {
  id: string;
  createdAt: Date;
  completedAt: Date | null;
  errorCode: string | null;
  errorMessage: string | null;
};

type FindManyArgs = {
  where?: Partial<Pick<StoredGenerationRun, 'workspaceId' | 'projectId' | 'targetType' | 'targetId' | 'taskType'>>;
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
};

function createGenerationRunDb(seed: StoredGenerationRun[] = []) {
  const records = [...seed];

  return {
    records,
    client: {
      generationRun: {
        create: async ({ data }: { data: StoredGenerationRun }) => {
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
            .filter((record) => !where.targetType || record.targetType === where.targetType)
            .filter((record) => !where.targetId || record.targetId === where.targetId)
            .filter((record) => !where.taskType || record.taskType === where.taskType)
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
        update: async ({ where, data }: { where: { id: string }; data: Partial<StoredGenerationRun> }) => {
          const index = records.findIndex((record) => record.id === where.id);

          if (index === -1) {
            throw new Error('record_not_found');
          }

          const updated = {
            ...records[index]!,
            ...data
          };
          records[index] = updated;
          return updated;
        }
      }
    }
  };
}

function generationRunInput(
  overrides: Partial<Omit<GenerationRunRecord, 'generationRunId'>> = {}
): Omit<GenerationRunRecord, 'generationRunId'> {
  return {
    workspaceId: 'workspace_001',
    projectId: 'project_001',
    targetType: 'shot',
    targetId: 'shot_001',
    taskType: 'final_prompt',
    providerId: 'deepseek',
    modelName: 'deepseek-v3',
    promptTemplateId: 'prompt-package-v1',
    inputSnapshotId: 'snapshot_001',
    skillIds: ['skill_camera_axis'],
    parameters: { temperature: 0.3, sourceGenerationRunId: 'run_source' },
    inputHash: 'input_hash',
    outputHash: 'output_hash',
    status: 'succeeded',
    tokenInput: 120,
    tokenOutput: 240,
    estimatedCost: 0.02,
    latencyMs: 320,
    createdBy: 'user_001',
    ...overrides
  };
}

function storedRun(id: string, createdAt: string, overrides: Partial<StoredGenerationRun> = {}): StoredGenerationRun {
  return {
    id,
    createdAt: new Date(createdAt),
    completedAt: null,
    errorCode: null,
    errorMessage: null,
    ...generationRunInput(overrides),
    ...overrides
  };
}

describe('PrismaGenerationRunRepository', () => {
  it('creates and reads generation runs using the existing API record shape', async () => {
    const db = createGenerationRunDb();
    const repo = new PrismaGenerationRunRepository(db.client);

    const created = await repo.create(generationRunInput());

    expect(created).toMatchObject({
      generationRunId: 'run_1',
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      providerId: 'deepseek',
      modelName: 'deepseek-v3',
      skillIds: ['skill_camera_axis'],
      parameters: { temperature: 0.3, sourceGenerationRunId: 'run_source' }
    });
    expect(db.records[0]).toMatchObject({
      id: 'run_1',
      promptTemplateId: 'prompt-package-v1',
      inputSnapshotId: 'snapshot_001',
      status: 'succeeded'
    });

    await expect(repo.find('run_1')).resolves.toMatchObject({
      generationRunId: 'run_1',
      targetType: 'shot',
      targetId: 'shot_001',
      taskType: 'final_prompt'
    });
  });

  it('continues run numbering and lists filtered runs newest first', async () => {
    const db = createGenerationRunDb([
      storedRun('run_2', '2026-07-05T00:00:00.000Z'),
      storedRun('run_10', '2026-07-06T00:00:00.000Z'),
      storedRun('run_other_project', '2026-07-07T00:00:00.000Z', { projectId: 'project_other' })
    ]);
    const repo = new PrismaGenerationRunRepository(db.client);

    const created = await repo.create(generationRunInput({ targetId: 'shot_002' }));
    const listed = await repo.list({ workspaceId: 'workspace_001', projectId: 'project_001', targetType: 'shot' });

    expect(created.generationRunId).toBe('run_11');
    expect(listed.map((run) => run.generationRunId)).toEqual(['run_11', 'run_10', 'run_2']);
  });

  it('tracks Phase 2 package links and lifecycle transitions', async () => {
    const db = createGenerationRunDb();
    const repo = new PrismaGenerationRunRepository(db.client);

    const created = await repo.create(
      generationRunInput({
        executionPackageId: 'execution_package_1',
        modelPromptPackageId: 'model_prompt_package_1',
        mode: 'mock',
        status: 'pending',
        requestPayload: {
          shotId: 'shot_001',
          promptKind: 'final_prompt'
        },
        responsePayload: {}
      })
    );

    expect(created).toMatchObject({
      generationRunId: 'run_1',
      executionPackageId: 'execution_package_1',
      modelPromptPackageId: 'model_prompt_package_1',
      mode: 'mock',
      status: 'pending',
      requestPayload: {
        shotId: 'shot_001',
        promptKind: 'final_prompt'
      }
    });

    const running = await repo.markRunning(created.generationRunId);

    expect(running.status).toBe('running');
    expect(running.startedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    const succeeded = await repo.markSucceeded(created.generationRunId, {
      providerResponseId: 'response_001'
    });

    expect(succeeded).toMatchObject({
      status: 'succeeded',
      responsePayload: {
        providerResponseId: 'response_001'
      }
    });
    expect(succeeded.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    const projectRuns = await repo.listByProject('project_001');
    const shotRuns = await repo.listByShot('project_001', 'shot_001');

    expect(projectRuns.map((run) => run.generationRunId)).toEqual(['run_1']);
    expect(shotRuns.map((run) => run.generationRunId)).toEqual(['run_1']);
  });

  it('marks failed runs with classified error and fallback response payload', async () => {
    const db = createGenerationRunDb([storedRun('run_1', '2026-07-05T00:00:00.000Z', { status: 'running' })]);
    const repo = new PrismaGenerationRunRepository(db.client);

    const failed = await repo.markFailed('run_1', {
      code: 'provider_timeout',
      message: 'Provider timed out',
      responsePayload: {
        fallbackUsed: true
      }
    });

    expect(failed).toMatchObject({
      generationRunId: 'run_1',
      status: 'failed',
      errorCode: 'provider_timeout',
      errorMessage: 'Provider timed out',
      responsePayload: {
        fallbackUsed: true
      }
    });
    expect(failed.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
