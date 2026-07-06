import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type GenerationRunRecord = {
  generationRunId: string;
  workspaceId: string;
  projectId: string;
  targetType: string;
  targetId: string;
  taskType: string;
  providerId: string;
  modelName: string;
  promptTemplateId: string;
  inputSnapshotId: string;
  skillIds: string[];
  parameters: Record<string, unknown>;
  inputHash: string;
  outputHash: string | null;
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled';
  tokenInput: number;
  tokenOutput: number;
  estimatedCost: number;
  latencyMs: number;
  createdBy: string;
};

type MaybePromise<T> = T | Promise<T>;

export type GenerationRunRepository = {
  create(input: Omit<GenerationRunRecord, 'generationRunId'>): MaybePromise<GenerationRunRecord>;
  find(generationRunId: string): MaybePromise<GenerationRunRecord | null>;
  list(input: {
    workspaceId?: string | undefined;
    projectId?: string | undefined;
    targetType?: string | undefined;
    targetId?: string | undefined;
    taskType?: string | undefined;
  }): MaybePromise<GenerationRunRecord[]>;
};

type CreateGenerationRunInput = Parameters<GenerationRunRepository['create']>[0];

function nextGenerationRunNumberFrom(runs: Iterable<GenerationRunRecord>): number {
  return nextGenerationRunNumberFromIds(Array.from(runs, (run) => run.generationRunId));
}

function nextGenerationRunNumberFromIds(ids: Iterable<string>): number {
  let maxRunNumber = 0;

  for (const id of ids) {
    const match = /^run_(\d+)$/.exec(id);

    if (match) {
      maxRunNumber = Math.max(maxRunNumber, Number(match[1]));
    }
  }

  return maxRunNumber + 1;
}

function createGenerationRunRecord(input: CreateGenerationRunInput, generationRunId: string): GenerationRunRecord {
  return {
    generationRunId,
    ...input
  };
}

function listGenerationRuns(
  runs: Map<string, GenerationRunRecord>,
  input: Parameters<GenerationRunRepository['list']>[0]
): GenerationRunRecord[] {
  return Array.from(runs.values())
    .filter((run) => !input.workspaceId || run.workspaceId === input.workspaceId)
    .filter((run) => !input.projectId || run.projectId === input.projectId)
    .filter((run) => !input.targetType || run.targetType === input.targetType)
    .filter((run) => !input.targetId || run.targetId === input.targetId)
    .filter((run) => !input.taskType || run.taskType === input.taskType)
    .reverse();
}

export class MemoryGenerationRunRepository implements GenerationRunRepository {
  private runs = new Map<string, GenerationRunRecord>();
  private nextRunNumber = 1;

  create(input: CreateGenerationRunInput): GenerationRunRecord {
    const run = createGenerationRunRecord(input, `run_${this.nextRunNumber++}`);
    this.runs.set(run.generationRunId, run);
    return run;
  }

  find(generationRunId: string): GenerationRunRecord | null {
    return this.runs.get(generationRunId) ?? null;
  }

  list(input: Parameters<GenerationRunRepository['list']>[0]): GenerationRunRecord[] {
    return listGenerationRuns(this.runs, input);
  }
}

export class FileGenerationRunRepository implements GenerationRunRepository {
  private readonly filePath: string;
  private runs: Map<string, GenerationRunRecord>;
  private nextRunNumber: number;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'generation-runs.json');
    this.runs = this.loadRuns();
    this.nextRunNumber = nextGenerationRunNumberFrom(this.runs.values());
  }

  create(input: CreateGenerationRunInput): GenerationRunRecord {
    const run = createGenerationRunRecord(input, `run_${this.nextRunNumber++}`);
    this.runs.set(run.generationRunId, run);
    this.persist();
    return run;
  }

  find(generationRunId: string): GenerationRunRecord | null {
    return this.runs.get(generationRunId) ?? null;
  }

  list(input: Parameters<GenerationRunRepository['list']>[0]): GenerationRunRecord[] {
    return listGenerationRuns(this.runs, input);
  }

  private loadRuns(): Map<string, GenerationRunRecord> {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as GenerationRunRecord[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((run) => [run.generationRunId, run]));
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(Array.from(this.runs.values()), null, 2));
  }
}

type PrismaGenerationRunRecord = Omit<GenerationRunRecord, 'generationRunId'> & {
  id: string;
  createdAt: Date;
  completedAt: Date | null;
  errorCode: string | null;
  errorMessage: string | null;
  skillIds: unknown;
  parameters: unknown;
};

type PrismaGenerationRunFindManyInput = {
  where?: {
    workspaceId?: string | undefined;
    projectId?: string | undefined;
    targetType?: string | undefined;
    targetId?: string | undefined;
    taskType?: string | undefined;
  };
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
};

type PrismaGenerationRunClient = {
  generationRun: {
    create(input: { data: Record<string, unknown> }): Promise<PrismaGenerationRunRecord>;
    findUnique(input: { where: { id: string } }): Promise<PrismaGenerationRunRecord | null>;
    findMany(input?: PrismaGenerationRunFindManyInput): Promise<Array<PrismaGenerationRunRecord | { id: string }>>;
  };
};

function coerceStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function coerceRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  return value as Record<string, unknown>;
}

function toGenerationRunRecord(record: PrismaGenerationRunRecord): GenerationRunRecord {
  return {
    generationRunId: record.id,
    workspaceId: record.workspaceId,
    projectId: record.projectId,
    targetType: record.targetType,
    targetId: record.targetId,
    taskType: record.taskType,
    providerId: record.providerId,
    modelName: record.modelName,
    promptTemplateId: record.promptTemplateId,
    inputSnapshotId: record.inputSnapshotId,
    skillIds: coerceStringArray(record.skillIds),
    parameters: coerceRecord(record.parameters),
    inputHash: record.inputHash,
    outputHash: record.outputHash,
    status: record.status,
    tokenInput: record.tokenInput,
    tokenOutput: record.tokenOutput,
    estimatedCost: record.estimatedCost,
    latencyMs: record.latencyMs,
    createdBy: record.createdBy
  };
}

function toPrismaGenerationRunData(record: GenerationRunRecord): Record<string, unknown> {
  const { generationRunId, ...data } = record;

  return {
    id: generationRunId,
    ...data,
    completedAt: null,
    errorCode: null,
    errorMessage: null,
    createdAt: new Date()
  };
}

function generationRunWhere(input: Parameters<GenerationRunRepository['list']>[0]) {
  return {
    ...(input.workspaceId ? { workspaceId: input.workspaceId } : {}),
    ...(input.projectId ? { projectId: input.projectId } : {}),
    ...(input.targetType ? { targetType: input.targetType } : {}),
    ...(input.targetId ? { targetId: input.targetId } : {}),
    ...(input.taskType ? { taskType: input.taskType } : {})
  };
}

export class PrismaGenerationRunRepository implements GenerationRunRepository {
  constructor(private readonly db: PrismaGenerationRunClient) {}

  async create(input: CreateGenerationRunInput): Promise<GenerationRunRecord> {
    const id = await this.nextGenerationRunId();
    const record = createGenerationRunRecord(input, id);
    const stored = await this.db.generationRun.create({
      data: toPrismaGenerationRunData(record)
    });

    return toGenerationRunRecord(stored);
  }

  async find(generationRunId: string): Promise<GenerationRunRecord | null> {
    const record = await this.db.generationRun.findUnique({ where: { id: generationRunId } });
    return record ? toGenerationRunRecord(record) : null;
  }

  async list(input: Parameters<GenerationRunRepository['list']>[0]): Promise<GenerationRunRecord[]> {
    const records = (await this.db.generationRun.findMany({
      where: generationRunWhere(input),
      orderBy: { createdAt: 'desc' }
    })) as PrismaGenerationRunRecord[];

    return records.map(toGenerationRunRecord);
  }

  private async nextGenerationRunId(): Promise<string> {
    const records = (await this.db.generationRun.findMany({ select: { id: true } })) as Array<{ id: string }>;
    return `run_${nextGenerationRunNumberFromIds(records.map((record) => record.id))}`;
  }
}
