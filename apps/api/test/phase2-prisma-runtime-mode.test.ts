import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

type PrismaLikeRecord = Record<string, unknown>;
type PrismaLikeStoreName =
  | 'shotExecutionPackage'
  | 'modelPromptPackage'
  | 'generationRun'
  | 'generatedPrompt'
  | 'reviewResult'
  | 'skillInvocationTrace';

function createPrismaLikePhase2Client() {
  const stores: Record<PrismaLikeStoreName, PrismaLikeRecord[]> = {
    shotExecutionPackage: [],
    modelPromptPackage: [],
    generationRun: [],
    generatedPrompt: [],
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
    },
    async update(input: { where: { id: string }; data: PrismaLikeRecord }) {
      const index = stores[name].findIndex((record) => record.id === input.where.id);

      if (index === -1) {
        throw new Error('record_not_found');
      }

      const updated = { ...stores[name][index], ...input.data };
      stores[name][index] = updated;
      return updated;
    }
  });

  return {
    stores,
    client: {
      shotExecutionPackage: table('shotExecutionPackage'),
      modelPromptPackage: table('modelPromptPackage'),
      generationRun: table('generationRun'),
      generatedPrompt: table('generatedPrompt'),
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

  it('uses Prisma repositories for generation run and generated prompt persistence when a Prisma client is supplied', async () => {
    const { client, stores } = createPrismaLikePhase2Client();
    const app = createServer({ prisma: client });

    const runResponse = await app.inject({
      method: 'POST',
      url: '/api/generation-runs',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        targetType: 'shot',
        targetId: 'shot_001',
        taskType: 'final_prompt',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        promptTemplateId: 'template_prompt_package_v1',
        inputSnapshotId: 'snapshot_001',
        skillIds: ['skill_camera_axis'],
        parameters: { temperature: 0.3 },
        inputHash: 'input_hash_001',
        outputHash: 'output_hash_001',
        status: 'succeeded',
        tokenInput: 120,
        tokenOutput: 240,
        estimatedCost: 0,
        latencyMs: 30,
        createdBy: 'user_001'
      }
    });

    expect(runResponse.statusCode).toBe(201);
    expect(runResponse.json()).toMatchObject({
      generationRunId: 'run_1',
      projectId: 'project_001',
      targetType: 'shot',
      targetId: 'shot_001'
    });
    expect(stores.generationRun).toHaveLength(1);
    expect(stores.generationRun[0]).toMatchObject({
      id: 'run_1',
      projectId: 'project_001',
      taskType: 'final_prompt'
    });

    const promptResponse = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/generated-prompts',
      payload: {
        workspaceId: 'workspace_001',
        shotId: 'shot_001',
        promptPackageId: 'prompt_package_001',
        modelPromptPackageId: 'model_prompt_package_1',
        generationRunId: 'run_1',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        targetModelFamily: 'text_to_video_prompt_package',
        chinesePrompt: '【完整提示词｜shot_001】角色停在门口，先浅吸气再靠近门把手。',
        modelFormats: [],
        skillIds: ['skill_camera_axis'],
        lockedPromptFields: [],
        qaStatus: 'pending',
        qaReportId: 'qa_prompt_001',
        qaSummary: [],
        createdBy: 'user_001'
      }
    });

    expect(promptResponse.statusCode).toBe(201);
    expect(promptResponse.json()).toMatchObject({
      generatedPromptId: 'generated_prompt_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      generationRunId: 'run_1',
      modelPromptPackageId: 'model_prompt_package_1'
    });
    expect(stores.generatedPrompt).toHaveLength(1);
    expect(stores.generatedPrompt[0]).toMatchObject({
      id: 'generated_prompt_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      generationRunId: 'run_1'
    });
  });
});
