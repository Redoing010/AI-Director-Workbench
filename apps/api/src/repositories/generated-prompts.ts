import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { GeneratedPrompt } from '@aidir/core';

export type GeneratedPromptRecord = GeneratedPrompt & {
  modelPromptPackageId?: string | null;
  finalPrompt?: string | null;
  negativePrompt?: string | null;
  promptStructure?: Record<string, unknown>;
  qualityWarnings?: string[];
  exportedAt?: string | null;
};
type GeneratedPromptRevisionFields = Pick<
  GeneratedPromptRecord,
  'versionSource' | 'editedFromPromptPackageId' | 'editedPromptFields' | 'editSummary'
>;
type CreateGeneratedPromptInput = Omit<
  GeneratedPromptRecord,
  'generatedPromptId' | 'createdAt' | keyof GeneratedPromptRevisionFields
> &
  Partial<GeneratedPromptRevisionFields>;

type MaybePromise<T> = T | Promise<T>;

export type GeneratedPromptRepository = {
  create(input: CreateGeneratedPromptInput): MaybePromise<GeneratedPromptRecord>;
  getById(id: string): MaybePromise<GeneratedPromptRecord | null>;
  list(input: { workspaceId: string; projectId: string }): MaybePromise<GeneratedPromptRecord[]>;
  listByShot(projectId: string, shotId: string): MaybePromise<GeneratedPromptRecord[]>;
  getLatestByShot(projectId: string, shotId: string): MaybePromise<GeneratedPromptRecord | null>;
};

function nextGeneratedPromptNumberFrom(prompts: Iterable<GeneratedPromptRecord>): number {
  let maxPromptNumber = 0;

  for (const prompt of prompts) {
    const match = /^generated_prompt_(\d+)$/.exec(prompt.generatedPromptId);

    if (match) {
      maxPromptNumber = Math.max(maxPromptNumber, Number(match[1]));
    }
  }

  return maxPromptNumber + 1;
}

function createGeneratedPromptRecord(input: CreateGeneratedPromptInput, generatedPromptId: string): GeneratedPromptRecord {
  return {
    generatedPromptId,
    createdAt: new Date().toISOString(),
    ...input,
    modelPromptPackageId: input.modelPromptPackageId ?? null,
    finalPrompt: input.finalPrompt ?? input.chinesePrompt,
    negativePrompt: input.negativePrompt ?? null,
    promptStructure: input.promptStructure ?? {},
    qualityWarnings: input.qualityWarnings ?? [],
    exportedAt: input.exportedAt ?? null,
    versionSource: input.versionSource ?? 'model_generated',
    editedFromPromptPackageId: input.editedFromPromptPackageId ?? null,
    editedPromptFields: input.editedPromptFields ?? [],
    editSummary: input.editSummary ?? []
  };
}

function listGeneratedPrompts(
  prompts: Map<string, GeneratedPromptRecord>,
  input: { workspaceId: string; projectId: string }
): GeneratedPromptRecord[] {
  return Array.from(prompts.values())
    .filter((prompt) => prompt.workspaceId === input.workspaceId && prompt.projectId === input.projectId)
    .reverse();
}

export class MemoryGeneratedPromptRepository implements GeneratedPromptRepository {
  private prompts = new Map<string, GeneratedPromptRecord>();
  private nextGeneratedPromptNumber = 1;

  create(input: CreateGeneratedPromptInput): GeneratedPromptRecord {
    const prompt = createGeneratedPromptRecord(input, `generated_prompt_${this.nextGeneratedPromptNumber++}`);
    this.prompts.set(prompt.generatedPromptId, prompt);
    return prompt;
  }

  getById(id: string): GeneratedPromptRecord | null {
    return this.prompts.get(id) ?? null;
  }

  list(input: { workspaceId: string; projectId: string }): GeneratedPromptRecord[] {
    return listGeneratedPrompts(this.prompts, input);
  }

  listByShot(projectId: string, shotId: string): GeneratedPromptRecord[] {
    return Array.from(this.prompts.values())
      .filter((prompt) => prompt.projectId === projectId && prompt.shotId === shotId)
      .reverse();
  }

  getLatestByShot(projectId: string, shotId: string): GeneratedPromptRecord | null {
    return this.listByShot(projectId, shotId)[0] ?? null;
  }
}

export class FileGeneratedPromptRepository implements GeneratedPromptRepository {
  private readonly filePath: string;
  private prompts: Map<string, GeneratedPromptRecord>;
  private nextGeneratedPromptNumber: number;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'generated-prompts.json');
    this.prompts = this.loadPrompts();
    this.nextGeneratedPromptNumber = nextGeneratedPromptNumberFrom(this.prompts.values());
  }

  create(input: CreateGeneratedPromptInput): GeneratedPromptRecord {
    const prompt = createGeneratedPromptRecord(input, `generated_prompt_${this.nextGeneratedPromptNumber++}`);
    this.prompts.set(prompt.generatedPromptId, prompt);
    this.persist();
    return prompt;
  }

  getById(id: string): GeneratedPromptRecord | null {
    return this.prompts.get(id) ?? null;
  }

  list(input: { workspaceId: string; projectId: string }): GeneratedPromptRecord[] {
    return listGeneratedPrompts(this.prompts, input);
  }

  listByShot(projectId: string, shotId: string): GeneratedPromptRecord[] {
    return Array.from(this.prompts.values())
      .filter((prompt) => prompt.projectId === projectId && prompt.shotId === shotId)
      .reverse();
  }

  getLatestByShot(projectId: string, shotId: string): GeneratedPromptRecord | null {
    return this.listByShot(projectId, shotId)[0] ?? null;
  }

  private loadPrompts(): Map<string, GeneratedPromptRecord> {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as GeneratedPromptRecord[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((prompt) => [prompt.generatedPromptId, prompt]));
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(Array.from(this.prompts.values()), null, 2));
  }
}

type PrismaGeneratedPromptRecord = Omit<GeneratedPromptRecord, 'generatedPromptId' | 'createdAt' | 'exportedAt'> & {
  id: string;
  createdAt: Date;
  exportedAt: Date | null;
  modelFormats: unknown;
  skillIds: unknown;
  lockedPromptFields: unknown;
  editedPromptFields: unknown;
  editSummary: unknown;
  qaSummary: unknown;
  promptStructure: unknown;
  qualityWarnings: unknown;
};

type PrismaGeneratedPromptFindManyInput = {
  where?: {
    workspaceId?: string | undefined;
    projectId?: string | undefined;
    shotId?: string | undefined;
  };
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
  take?: number;
};

type PrismaGeneratedPromptClient = {
  generatedPrompt: {
    create(input: { data: Record<string, unknown> }): Promise<PrismaGeneratedPromptRecord>;
    findUnique(input: { where: { id: string } }): Promise<PrismaGeneratedPromptRecord | null>;
    findMany(
      input?: PrismaGeneratedPromptFindManyInput
    ): Promise<Array<PrismaGeneratedPromptRecord | { id: string }>>;
  };
};

function nextGeneratedPromptNumberFromIds(ids: Iterable<string>): number {
  let maxPromptNumber = 0;

  for (const id of ids) {
    const match = /^generated_prompt_(\d+)$/.exec(id);

    if (match) {
      maxPromptNumber = Math.max(maxPromptNumber, Number(match[1]));
    }
  }

  return maxPromptNumber + 1;
}

function coerceRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  return value as Record<string, unknown>;
}

function coerceArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function toGeneratedPromptRecord(record: PrismaGeneratedPromptRecord): GeneratedPromptRecord {
  return {
    generatedPromptId: record.id,
    workspaceId: record.workspaceId,
    projectId: record.projectId,
    shotId: record.shotId,
    promptPackageId: record.promptPackageId,
    modelPromptPackageId: record.modelPromptPackageId ?? null,
    generationRunId: record.generationRunId,
    providerId: record.providerId,
    modelName: record.modelName,
    targetModelFamily: record.targetModelFamily as GeneratedPromptRecord['targetModelFamily'],
    chinesePrompt: record.chinesePrompt,
    finalPrompt: record.finalPrompt ?? record.chinesePrompt,
    negativePrompt: record.negativePrompt ?? null,
    promptStructure: coerceRecord(record.promptStructure),
    qualityWarnings: coerceArray<string>(record.qualityWarnings),
    modelFormats: coerceArray(record.modelFormats) as GeneratedPromptRecord['modelFormats'],
    skillIds: coerceArray<string>(record.skillIds),
    lockedPromptFields: coerceArray(record.lockedPromptFields) as GeneratedPromptRecord['lockedPromptFields'],
    versionSource: record.versionSource as GeneratedPromptRecord['versionSource'],
    editedFromPromptPackageId: record.editedFromPromptPackageId ?? null,
    editedPromptFields: coerceArray(record.editedPromptFields) as GeneratedPromptRecord['editedPromptFields'],
    editSummary: coerceArray<string>(record.editSummary),
    qaStatus: record.qaStatus as GeneratedPromptRecord['qaStatus'],
    qaReportId: record.qaReportId ?? null,
    qaSummary: coerceArray(record.qaSummary) as GeneratedPromptRecord['qaSummary'],
    deliveryStatus: record.deliveryStatus as GeneratedPromptRecord['deliveryStatus'],
    createdBy: record.createdBy,
    createdAt: record.createdAt.toISOString(),
    exportedAt: record.exportedAt ? record.exportedAt.toISOString() : null
  };
}

function toPrismaCreateData(input: CreateGeneratedPromptInput, id: string): Record<string, unknown> {
  return {
    id,
    ...input,
    modelPromptPackageId: input.modelPromptPackageId ?? null,
    finalPrompt: input.finalPrompt ?? input.chinesePrompt,
    negativePrompt: input.negativePrompt ?? null,
    promptStructure: input.promptStructure ?? {},
    qualityWarnings: input.qualityWarnings ?? [],
    exportedAt: input.exportedAt ? new Date(input.exportedAt) : null,
    versionSource: input.versionSource ?? 'model_generated',
    editedFromPromptPackageId: input.editedFromPromptPackageId ?? null,
    editedPromptFields: input.editedPromptFields ?? [],
    editSummary: input.editSummary ?? [],
    createdAt: new Date()
  };
}

export class PrismaGeneratedPromptRepository implements GeneratedPromptRepository {
  constructor(private readonly db: PrismaGeneratedPromptClient) {}

  async create(input: CreateGeneratedPromptInput): Promise<GeneratedPromptRecord> {
    const id = await this.nextGeneratedPromptId();
    const stored = await this.db.generatedPrompt.create({
      data: toPrismaCreateData(input, id)
    });

    return toGeneratedPromptRecord(stored);
  }

  async getById(id: string): Promise<GeneratedPromptRecord | null> {
    const record = await this.db.generatedPrompt.findUnique({ where: { id } });
    return record ? toGeneratedPromptRecord(record) : null;
  }

  async list(input: { workspaceId: string; projectId: string }): Promise<GeneratedPromptRecord[]> {
    const records = (await this.db.generatedPrompt.findMany({
      where: {
        workspaceId: input.workspaceId,
        projectId: input.projectId
      },
      orderBy: { createdAt: 'desc' }
    })) as PrismaGeneratedPromptRecord[];

    return records.map(toGeneratedPromptRecord);
  }

  async listByShot(projectId: string, shotId: string): Promise<GeneratedPromptRecord[]> {
    const records = (await this.db.generatedPrompt.findMany({
      where: { projectId, shotId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaGeneratedPromptRecord[];

    return records.map(toGeneratedPromptRecord);
  }

  async getLatestByShot(projectId: string, shotId: string): Promise<GeneratedPromptRecord | null> {
    const records = (await this.db.generatedPrompt.findMany({
      where: { projectId, shotId },
      orderBy: { createdAt: 'desc' },
      take: 1
    })) as PrismaGeneratedPromptRecord[];
    const [record] = records;

    return record ? toGeneratedPromptRecord(record) : null;
  }

  private async nextGeneratedPromptId(): Promise<string> {
    const records = (await this.db.generatedPrompt.findMany({
      select: { id: true }
    })) as Array<{ id: string }>;
    return `generated_prompt_${nextGeneratedPromptNumberFromIds(records.map((record) => record.id))}`;
  }
}
