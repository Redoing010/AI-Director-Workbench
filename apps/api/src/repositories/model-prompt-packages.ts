import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type ModelPromptPackageRecord = {
  modelPromptPackageId: string;
  workspaceId: string;
  projectId: string;
  shotId: string;
  executionPackageId: string;
  modelName: string;
  promptFields: Record<string, unknown>;
  finalPrompt: string;
  negativePrompt: string | null;
  modelNotes: string[];
  compilerVersion: string;
  qaWarnings: string[];
  createdAt: string;
  updatedAt: string;
};

export type CreateModelPromptPackageInput = Omit<
  ModelPromptPackageRecord,
  'modelPromptPackageId' | 'createdAt' | 'updatedAt'
>;

export type ModelPromptPackageRepository = {
  create(input: CreateModelPromptPackageInput): Promise<ModelPromptPackageRecord>;
  getById(id: string): Promise<ModelPromptPackageRecord | null>;
  listByShot(projectId: string, shotId: string): Promise<ModelPromptPackageRecord[]>;
  getLatestByShotAndModel(input: {
    projectId: string;
    shotId: string;
    modelName: string;
  }): Promise<ModelPromptPackageRecord | null>;
};

type PrismaModelPromptPackageRecord = Omit<
  ModelPromptPackageRecord,
  'modelPromptPackageId' | 'createdAt' | 'updatedAt'
> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  promptFields: unknown;
  modelNotes: unknown;
  qaWarnings: unknown;
};

type PrismaModelPromptPackageFindManyInput = {
  where?: {
    workspaceId?: string | undefined;
    projectId?: string | undefined;
    shotId?: string | undefined;
    executionPackageId?: string | undefined;
    modelName?: string | undefined;
  };
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
  take?: number;
};

type PrismaModelPromptPackageClient = {
  modelPromptPackage: {
    create(input: { data: Record<string, unknown> }): Promise<PrismaModelPromptPackageRecord>;
    findUnique(input: { where: { id: string } }): Promise<PrismaModelPromptPackageRecord | null>;
    findMany(
      input?: PrismaModelPromptPackageFindManyInput
    ): Promise<Array<PrismaModelPromptPackageRecord | { id: string }>>;
  };
};

function nextModelPromptPackageNumberFromIds(ids: Iterable<string>): number {
  let maxPackageNumber = 0;

  for (const id of ids) {
    const match = /^model_prompt_package_(\d+)$/.exec(id);

    if (match) {
      maxPackageNumber = Math.max(maxPackageNumber, Number(match[1]));
    }
  }

  return maxPackageNumber + 1;
}

function coerceRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  return value as Record<string, unknown>;
}

function coerceStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function toModelPromptPackageRecord(record: PrismaModelPromptPackageRecord): ModelPromptPackageRecord {
  return {
    modelPromptPackageId: record.id,
    workspaceId: record.workspaceId,
    projectId: record.projectId,
    shotId: record.shotId,
    executionPackageId: record.executionPackageId,
    modelName: record.modelName,
    promptFields: coerceRecord(record.promptFields),
    finalPrompt: record.finalPrompt,
    negativePrompt: record.negativePrompt,
    modelNotes: coerceStringArray(record.modelNotes),
    compilerVersion: record.compilerVersion,
    qaWarnings: coerceStringArray(record.qaWarnings),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString()
  };
}

function toPrismaCreateData(input: CreateModelPromptPackageInput, id: string): Record<string, unknown> {
  return {
    id,
    ...input,
    createdAt: new Date(),
    updatedAt: new Date()
  };
}

function sortModelPromptPackagesByNewest(records: ModelPromptPackageRecord[]): ModelPromptPackageRecord[] {
  return [...records].sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
}

export class MemoryModelPromptPackageRepository implements ModelPromptPackageRepository {
  private readonly records: ModelPromptPackageRecord[] = [];

  async create(input: CreateModelPromptPackageInput): Promise<ModelPromptPackageRecord> {
    const timestamp = new Date().toISOString();
    const record: ModelPromptPackageRecord = {
      modelPromptPackageId: `model_prompt_package_${nextModelPromptPackageNumberFromIds(
        this.records.map((item) => item.modelPromptPackageId)
      )}`,
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    this.records.push(record);
    return record;
  }

  async getById(id: string): Promise<ModelPromptPackageRecord | null> {
    return this.records.find((record) => record.modelPromptPackageId === id) ?? null;
  }

  async listByShot(projectId: string, shotId: string): Promise<ModelPromptPackageRecord[]> {
    return sortModelPromptPackagesByNewest(
      this.records.filter((record) => record.projectId === projectId && record.shotId === shotId)
    );
  }

  async getLatestByShotAndModel(input: {
    projectId: string;
    shotId: string;
    modelName: string;
  }): Promise<ModelPromptPackageRecord | null> {
    const [latest] = sortModelPromptPackagesByNewest(
      this.records.filter(
        (record) =>
          record.projectId === input.projectId && record.shotId === input.shotId && record.modelName === input.modelName
      )
    );

    return latest ?? null;
  }
}

export class FileModelPromptPackageRepository implements ModelPromptPackageRepository {
  private readonly filePath: string;
  private records: ModelPromptPackageRecord[];

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'model-prompt-packages.json');
    this.records = this.loadRecords();
  }

  async create(input: CreateModelPromptPackageInput): Promise<ModelPromptPackageRecord> {
    const timestamp = new Date().toISOString();
    const record: ModelPromptPackageRecord = {
      modelPromptPackageId: `model_prompt_package_${nextModelPromptPackageNumberFromIds(
        this.records.map((item) => item.modelPromptPackageId)
      )}`,
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    this.records.push(record);
    this.persist();
    return record;
  }

  async getById(id: string): Promise<ModelPromptPackageRecord | null> {
    return this.records.find((record) => record.modelPromptPackageId === id) ?? null;
  }

  async listByShot(projectId: string, shotId: string): Promise<ModelPromptPackageRecord[]> {
    return sortModelPromptPackagesByNewest(
      this.records.filter((record) => record.projectId === projectId && record.shotId === shotId)
    );
  }

  async getLatestByShotAndModel(input: {
    projectId: string;
    shotId: string;
    modelName: string;
  }): Promise<ModelPromptPackageRecord | null> {
    const [latest] = sortModelPromptPackagesByNewest(
      this.records.filter(
        (record) =>
          record.projectId === input.projectId && record.shotId === input.shotId && record.modelName === input.modelName
      )
    );

    return latest ?? null;
  }

  private loadRecords(): ModelPromptPackageRecord[] {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return [];
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as ModelPromptPackageRecord[];
    return Array.isArray(parsed) ? parsed : [];
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(this.records, null, 2));
  }
}

export class PrismaModelPromptPackageRepository implements ModelPromptPackageRepository {
  constructor(private readonly db: PrismaModelPromptPackageClient) {}

  async create(input: CreateModelPromptPackageInput): Promise<ModelPromptPackageRecord> {
    const id = await this.nextModelPromptPackageId();
    const stored = await this.db.modelPromptPackage.create({
      data: toPrismaCreateData(input, id)
    });

    return toModelPromptPackageRecord(stored);
  }

  async getById(id: string): Promise<ModelPromptPackageRecord | null> {
    const record = await this.db.modelPromptPackage.findUnique({ where: { id } });
    return record ? toModelPromptPackageRecord(record) : null;
  }

  async listByShot(projectId: string, shotId: string): Promise<ModelPromptPackageRecord[]> {
    const records = (await this.db.modelPromptPackage.findMany({
      where: { projectId, shotId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaModelPromptPackageRecord[];

    return records.map(toModelPromptPackageRecord);
  }

  async getLatestByShotAndModel(input: {
    projectId: string;
    shotId: string;
    modelName: string;
  }): Promise<ModelPromptPackageRecord | null> {
    const records = (await this.db.modelPromptPackage.findMany({
      where: {
        projectId: input.projectId,
        shotId: input.shotId,
        modelName: input.modelName
      },
      orderBy: { createdAt: 'desc' },
      take: 1
    })) as PrismaModelPromptPackageRecord[];
    const [record] = records;

    return record ? toModelPromptPackageRecord(record) : null;
  }

  private async nextModelPromptPackageId(): Promise<string> {
    const records = (await this.db.modelPromptPackage.findMany({
      select: { id: true }
    })) as Array<{ id: string }>;
    return `model_prompt_package_${nextModelPromptPackageNumberFromIds(records.map((record) => record.id))}`;
  }
}
