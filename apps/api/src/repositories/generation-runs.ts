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
  inputHash: string;
  outputHash: string | null;
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled';
  tokenInput: number;
  tokenOutput: number;
  estimatedCost: number;
  latencyMs: number;
  createdBy: string;
};

export class MemoryGenerationRunRepository {
  private runs = new Map<string, GenerationRunRecord>();

  create(input: Omit<GenerationRunRecord, 'generationRunId'>): GenerationRunRecord {
    const run = { generationRunId: `run_${this.runs.size + 1}`, ...input };
    this.runs.set(run.generationRunId, run);
    return run;
  }

  find(generationRunId: string): GenerationRunRecord | null {
    return this.runs.get(generationRunId) ?? null;
  }
}
