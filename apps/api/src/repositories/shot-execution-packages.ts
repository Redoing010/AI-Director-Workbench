import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type ShotExecutionPackageRecord = {
  executionPackageId: string;
  workspaceId: string;
  projectId: string;
  shotId: string;
  sourceShot: Record<string, unknown>;
  directorIntelligence: Record<string, unknown>;
  executionNotes: string[];
  continuityNotes: string[];
  qaStatus: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateShotExecutionPackageInput = Omit<
  ShotExecutionPackageRecord,
  'executionPackageId' | 'createdAt' | 'updatedAt'
>;

export type UpdateShotExecutionPackageInput = Partial<
  Pick<
    ShotExecutionPackageRecord,
    'sourceShot' | 'directorIntelligence' | 'executionNotes' | 'continuityNotes' | 'qaStatus'
  >
>;

export type ShotExecutionPackageRepository = {
  create(input: CreateShotExecutionPackageInput): Promise<ShotExecutionPackageRecord>;
  getById(id: string): Promise<ShotExecutionPackageRecord | null>;
  listByProject(projectId: string): Promise<ShotExecutionPackageRecord[]>;
  listByShot(projectId: string, shotId: string): Promise<ShotExecutionPackageRecord[]>;
  update(id: string, input: UpdateShotExecutionPackageInput): Promise<ShotExecutionPackageRecord>;
};

type PrismaShotExecutionPackageRecord = Omit<
  ShotExecutionPackageRecord,
  'executionPackageId' | 'createdAt' | 'updatedAt'
> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  sourceShot: unknown;
  directorIntelligence: unknown;
  executionNotes: unknown;
  continuityNotes: unknown;
};

type PrismaShotExecutionPackageFindManyInput = {
  where?: {
    workspaceId?: string | undefined;
    projectId?: string | undefined;
    shotId?: string | undefined;
  };
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
};

type PrismaShotExecutionPackageClient = {
  shotExecutionPackage: {
    create(input: { data: Record<string, unknown> }): Promise<PrismaShotExecutionPackageRecord>;
    findUnique(input: { where: { id: string } }): Promise<PrismaShotExecutionPackageRecord | null>;
    findMany(
      input?: PrismaShotExecutionPackageFindManyInput
    ): Promise<Array<PrismaShotExecutionPackageRecord | { id: string }>>;
    update(input: {
      where: { id: string };
      data: Record<string, unknown>;
    }): Promise<PrismaShotExecutionPackageRecord>;
  };
};

function nextShotExecutionPackageNumberFromIds(ids: Iterable<string>): number {
  let maxPackageNumber = 0;

  for (const id of ids) {
    const match = /^execution_package_(\d+)$/.exec(id);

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

function toShotExecutionPackageRecord(record: PrismaShotExecutionPackageRecord): ShotExecutionPackageRecord {
  return {
    executionPackageId: record.id,
    workspaceId: record.workspaceId,
    projectId: record.projectId,
    shotId: record.shotId,
    sourceShot: coerceRecord(record.sourceShot),
    directorIntelligence: coerceRecord(record.directorIntelligence),
    executionNotes: coerceStringArray(record.executionNotes),
    continuityNotes: coerceStringArray(record.continuityNotes),
    qaStatus: record.qaStatus,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString()
  };
}

function toPrismaCreateData(input: CreateShotExecutionPackageInput, id: string): Record<string, unknown> {
  return {
    id,
    ...input,
    createdAt: new Date(),
    updatedAt: new Date()
  };
}

function toPrismaUpdateData(input: UpdateShotExecutionPackageInput): Record<string, unknown> {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
}

function sortShotExecutionPackagesByNewest(records: ShotExecutionPackageRecord[]): ShotExecutionPackageRecord[] {
  return [...records].sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
}

export class MemoryShotExecutionPackageRepository implements ShotExecutionPackageRepository {
  private readonly records: ShotExecutionPackageRecord[] = [];

  async create(input: CreateShotExecutionPackageInput): Promise<ShotExecutionPackageRecord> {
    const timestamp = new Date().toISOString();
    const record: ShotExecutionPackageRecord = {
      executionPackageId: `execution_package_${nextShotExecutionPackageNumberFromIds(
        this.records.map((item) => item.executionPackageId)
      )}`,
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    this.records.push(record);
    return record;
  }

  async getById(id: string): Promise<ShotExecutionPackageRecord | null> {
    return this.records.find((record) => record.executionPackageId === id) ?? null;
  }

  async listByProject(projectId: string): Promise<ShotExecutionPackageRecord[]> {
    return sortShotExecutionPackagesByNewest(this.records.filter((record) => record.projectId === projectId));
  }

  async listByShot(projectId: string, shotId: string): Promise<ShotExecutionPackageRecord[]> {
    return sortShotExecutionPackagesByNewest(
      this.records.filter((record) => record.projectId === projectId && record.shotId === shotId)
    );
  }

  async update(id: string, input: UpdateShotExecutionPackageInput): Promise<ShotExecutionPackageRecord> {
    const index = this.records.findIndex((record) => record.executionPackageId === id);

    if (index === -1) {
      throw new Error('shot_execution_package_not_found');
    }

    const updated: ShotExecutionPackageRecord = {
      ...this.records[index]!,
      ...input,
      updatedAt: new Date().toISOString()
    };
    this.records[index] = updated;
    return updated;
  }
}

export class FileShotExecutionPackageRepository implements ShotExecutionPackageRepository {
  private readonly filePath: string;
  private records: ShotExecutionPackageRecord[];

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'shot-execution-packages.json');
    this.records = this.loadRecords();
  }

  async create(input: CreateShotExecutionPackageInput): Promise<ShotExecutionPackageRecord> {
    const timestamp = new Date().toISOString();
    const record: ShotExecutionPackageRecord = {
      executionPackageId: `execution_package_${nextShotExecutionPackageNumberFromIds(
        this.records.map((item) => item.executionPackageId)
      )}`,
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    this.records.push(record);
    this.persist();
    return record;
  }

  async getById(id: string): Promise<ShotExecutionPackageRecord | null> {
    return this.records.find((record) => record.executionPackageId === id) ?? null;
  }

  async listByProject(projectId: string): Promise<ShotExecutionPackageRecord[]> {
    return sortShotExecutionPackagesByNewest(this.records.filter((record) => record.projectId === projectId));
  }

  async listByShot(projectId: string, shotId: string): Promise<ShotExecutionPackageRecord[]> {
    return sortShotExecutionPackagesByNewest(
      this.records.filter((record) => record.projectId === projectId && record.shotId === shotId)
    );
  }

  async update(id: string, input: UpdateShotExecutionPackageInput): Promise<ShotExecutionPackageRecord> {
    const index = this.records.findIndex((record) => record.executionPackageId === id);

    if (index === -1) {
      throw new Error('shot_execution_package_not_found');
    }

    const updated: ShotExecutionPackageRecord = {
      ...this.records[index]!,
      ...input,
      updatedAt: new Date().toISOString()
    };
    this.records[index] = updated;
    this.persist();
    return updated;
  }

  private loadRecords(): ShotExecutionPackageRecord[] {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return [];
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as ShotExecutionPackageRecord[];
    return Array.isArray(parsed) ? parsed : [];
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(this.records, null, 2));
  }
}

export class PrismaShotExecutionPackageRepository implements ShotExecutionPackageRepository {
  constructor(private readonly db: PrismaShotExecutionPackageClient) {}

  async create(input: CreateShotExecutionPackageInput): Promise<ShotExecutionPackageRecord> {
    const id = await this.nextShotExecutionPackageId();
    const stored = await this.db.shotExecutionPackage.create({
      data: toPrismaCreateData(input, id)
    });

    return toShotExecutionPackageRecord(stored);
  }

  async getById(id: string): Promise<ShotExecutionPackageRecord | null> {
    const record = await this.db.shotExecutionPackage.findUnique({ where: { id } });
    return record ? toShotExecutionPackageRecord(record) : null;
  }

  async listByProject(projectId: string): Promise<ShotExecutionPackageRecord[]> {
    const records = (await this.db.shotExecutionPackage.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaShotExecutionPackageRecord[];

    return records.map(toShotExecutionPackageRecord);
  }

  async listByShot(projectId: string, shotId: string): Promise<ShotExecutionPackageRecord[]> {
    const records = (await this.db.shotExecutionPackage.findMany({
      where: { projectId, shotId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaShotExecutionPackageRecord[];

    return records.map(toShotExecutionPackageRecord);
  }

  async update(id: string, input: UpdateShotExecutionPackageInput): Promise<ShotExecutionPackageRecord> {
    const stored = await this.db.shotExecutionPackage.update({
      where: { id },
      data: toPrismaUpdateData(input)
    });

    return toShotExecutionPackageRecord(stored);
  }

  private async nextShotExecutionPackageId(): Promise<string> {
    const records = (await this.db.shotExecutionPackage.findMany({
      select: { id: true }
    })) as Array<{ id: string }>;
    return `execution_package_${nextShotExecutionPackageNumberFromIds(records.map((record) => record.id))}`;
  }
}
