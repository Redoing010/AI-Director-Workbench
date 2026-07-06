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

export type GenerationRunRepository = {
  create(input: Omit<GenerationRunRecord, 'generationRunId'>): GenerationRunRecord;
  find(generationRunId: string): GenerationRunRecord | null;
  list(input: {
    workspaceId?: string | undefined;
    projectId?: string | undefined;
    targetType?: string | undefined;
    targetId?: string | undefined;
    taskType?: string | undefined;
  }): GenerationRunRecord[];
};

type CreateGenerationRunInput = Parameters<GenerationRunRepository['create']>[0];

function nextGenerationRunNumberFrom(runs: Iterable<GenerationRunRecord>): number {
  let maxRunNumber = 0;

  for (const run of runs) {
    const match = /^run_(\d+)$/.exec(run.generationRunId);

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
