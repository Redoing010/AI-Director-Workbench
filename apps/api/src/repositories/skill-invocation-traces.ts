import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type SkillInvocationMode = 'manual' | 'dry_run' | 'imported' | string;

export type SkillInvocationTraceRecord = {
  skillInvocationTraceId: string;
  workspaceId: string;
  projectId: string;
  shotId: string;
  executionPackageId: string | null;
  skillId: string;
  skillName: string;
  skillVersion: string;
  sourceType: string;
  sourcePath: string | null;
  invocationMode: SkillInvocationMode;
  matchedReasons: string[];
  score: number;
  createdAt: string;
};

export type CreateSkillInvocationTraceInput = Omit<
  SkillInvocationTraceRecord,
  'skillInvocationTraceId' | 'createdAt'
>;

export type SkillInvocationTraceRepository = {
  create(input: CreateSkillInvocationTraceInput): Promise<SkillInvocationTraceRecord>;
  getById(id: string): Promise<SkillInvocationTraceRecord | null>;
  listByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]>;
  listBySkillId(skillId: string): Promise<SkillInvocationTraceRecord[]>;
  listByExecutionPackage(executionPackageId: string): Promise<SkillInvocationTraceRecord[]>;
  listDryRunsByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]>;
  listImportedByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]>;
};

type PrismaSkillInvocationTraceRecord = Omit<
  SkillInvocationTraceRecord,
  'skillInvocationTraceId' | 'createdAt' | 'matchedReasons'
> & {
  id: string;
  matchedReasons: unknown;
  createdAt: Date;
};

type PrismaSkillInvocationTraceFindManyInput = {
  where?: {
    workspaceId?: string | undefined;
    projectId?: string | undefined;
    shotId?: string | undefined;
    executionPackageId?: string | undefined;
    skillId?: string | undefined;
    invocationMode?: string | undefined;
    sourceType?: string | undefined;
  };
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
  take?: number;
};

type PrismaSkillInvocationTraceClient = {
  skillInvocationTrace: {
    create(input: { data: Record<string, unknown> }): Promise<PrismaSkillInvocationTraceRecord>;
    findUnique(input: { where: { id: string } }): Promise<PrismaSkillInvocationTraceRecord | null>;
    findMany(
      input?: PrismaSkillInvocationTraceFindManyInput
    ): Promise<Array<PrismaSkillInvocationTraceRecord | { id: string }>>;
  };
};

function nextSkillInvocationTraceNumberFromIds(ids: Iterable<string>): number {
  let maxTraceNumber = 0;

  for (const id of ids) {
    const match = /^skill_invocation_trace_(\d+)$/.exec(id);

    if (match) {
      maxTraceNumber = Math.max(maxTraceNumber, Number(match[1]));
    }
  }

  return maxTraceNumber + 1;
}

function coerceStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function toSkillInvocationTraceRecord(record: PrismaSkillInvocationTraceRecord): SkillInvocationTraceRecord {
  return {
    skillInvocationTraceId: record.id,
    workspaceId: record.workspaceId,
    projectId: record.projectId,
    shotId: record.shotId,
    executionPackageId: record.executionPackageId,
    skillId: record.skillId,
    skillName: record.skillName,
    skillVersion: record.skillVersion,
    sourceType: record.sourceType,
    sourcePath: record.sourcePath,
    invocationMode: record.invocationMode,
    matchedReasons: coerceStringArray(record.matchedReasons),
    score: record.score,
    createdAt: record.createdAt.toISOString()
  };
}

function toPrismaCreateData(input: CreateSkillInvocationTraceInput, id: string): Record<string, unknown> {
  return {
    id,
    ...input,
    createdAt: new Date()
  };
}

function sortSkillInvocationTracesByNewest(records: SkillInvocationTraceRecord[]): SkillInvocationTraceRecord[] {
  return [...records].sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
}

export class MemorySkillInvocationTraceRepository implements SkillInvocationTraceRepository {
  private readonly records: SkillInvocationTraceRecord[] = [];

  async create(input: CreateSkillInvocationTraceInput): Promise<SkillInvocationTraceRecord> {
    const record: SkillInvocationTraceRecord = {
      skillInvocationTraceId: `skill_invocation_trace_${nextSkillInvocationTraceNumberFromIds(
        this.records.map((item) => item.skillInvocationTraceId)
      )}`,
      ...input,
      createdAt: new Date().toISOString()
    };
    this.records.push(record);
    return record;
  }

  async getById(id: string): Promise<SkillInvocationTraceRecord | null> {
    return this.records.find((record) => record.skillInvocationTraceId === id) ?? null;
  }

  async listByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(
      this.records.filter((record) => record.projectId === projectId && record.shotId === shotId)
    );
  }

  async listBySkillId(skillId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(this.records.filter((record) => record.skillId === skillId));
  }

  async listByExecutionPackage(executionPackageId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(
      this.records.filter((record) => record.executionPackageId === executionPackageId)
    );
  }

  async listDryRunsByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(
      this.records.filter(
        (record) => record.projectId === projectId && record.shotId === shotId && record.invocationMode === 'dry_run'
      )
    );
  }

  async listImportedByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(
      this.records.filter(
        (record) => record.projectId === projectId && record.shotId === shotId && record.invocationMode === 'imported'
      )
    );
  }
}

export class FileSkillInvocationTraceRepository implements SkillInvocationTraceRepository {
  private readonly filePath: string;
  private records: SkillInvocationTraceRecord[];

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'skill-invocation-traces.json');
    this.records = this.loadRecords();
  }

  async create(input: CreateSkillInvocationTraceInput): Promise<SkillInvocationTraceRecord> {
    const record: SkillInvocationTraceRecord = {
      skillInvocationTraceId: `skill_invocation_trace_${nextSkillInvocationTraceNumberFromIds(
        this.records.map((item) => item.skillInvocationTraceId)
      )}`,
      ...input,
      createdAt: new Date().toISOString()
    };
    this.records.push(record);
    this.persist();
    return record;
  }

  async getById(id: string): Promise<SkillInvocationTraceRecord | null> {
    return this.records.find((record) => record.skillInvocationTraceId === id) ?? null;
  }

  async listByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(
      this.records.filter((record) => record.projectId === projectId && record.shotId === shotId)
    );
  }

  async listBySkillId(skillId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(this.records.filter((record) => record.skillId === skillId));
  }

  async listByExecutionPackage(executionPackageId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(
      this.records.filter((record) => record.executionPackageId === executionPackageId)
    );
  }

  async listDryRunsByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(
      this.records.filter(
        (record) => record.projectId === projectId && record.shotId === shotId && record.invocationMode === 'dry_run'
      )
    );
  }

  async listImportedByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    return sortSkillInvocationTracesByNewest(
      this.records.filter(
        (record) => record.projectId === projectId && record.shotId === shotId && record.invocationMode === 'imported'
      )
    );
  }

  private loadRecords(): SkillInvocationTraceRecord[] {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return [];
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as SkillInvocationTraceRecord[];
    return Array.isArray(parsed) ? parsed : [];
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(this.records, null, 2));
  }
}

export class PrismaSkillInvocationTraceRepository implements SkillInvocationTraceRepository {
  constructor(private readonly db: PrismaSkillInvocationTraceClient) {}

  async create(input: CreateSkillInvocationTraceInput): Promise<SkillInvocationTraceRecord> {
    const id = await this.nextSkillInvocationTraceId();
    const stored = await this.db.skillInvocationTrace.create({
      data: toPrismaCreateData(input, id)
    });

    return toSkillInvocationTraceRecord(stored);
  }

  async getById(id: string): Promise<SkillInvocationTraceRecord | null> {
    const record = await this.db.skillInvocationTrace.findUnique({ where: { id } });
    return record ? toSkillInvocationTraceRecord(record) : null;
  }

  async listByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    const records = (await this.db.skillInvocationTrace.findMany({
      where: { projectId, shotId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaSkillInvocationTraceRecord[];

    return records.map(toSkillInvocationTraceRecord);
  }

  async listBySkillId(skillId: string): Promise<SkillInvocationTraceRecord[]> {
    const records = (await this.db.skillInvocationTrace.findMany({
      where: { skillId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaSkillInvocationTraceRecord[];

    return records.map(toSkillInvocationTraceRecord);
  }

  async listByExecutionPackage(executionPackageId: string): Promise<SkillInvocationTraceRecord[]> {
    const records = (await this.db.skillInvocationTrace.findMany({
      where: { executionPackageId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaSkillInvocationTraceRecord[];

    return records.map(toSkillInvocationTraceRecord);
  }

  async listDryRunsByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    const records = (await this.db.skillInvocationTrace.findMany({
      where: { projectId, shotId, invocationMode: 'dry_run' },
      orderBy: { createdAt: 'desc' }
    })) as PrismaSkillInvocationTraceRecord[];

    return records.map(toSkillInvocationTraceRecord);
  }

  async listImportedByShot(projectId: string, shotId: string): Promise<SkillInvocationTraceRecord[]> {
    const records = (await this.db.skillInvocationTrace.findMany({
      where: { projectId, shotId, invocationMode: 'imported' },
      orderBy: { createdAt: 'desc' }
    })) as PrismaSkillInvocationTraceRecord[];

    return records.map(toSkillInvocationTraceRecord);
  }

  private async nextSkillInvocationTraceId(): Promise<string> {
    const records = (await this.db.skillInvocationTrace.findMany({
      select: { id: true }
    })) as Array<{ id: string }>;
    return `skill_invocation_trace_${nextSkillInvocationTraceNumberFromIds(records.map((record) => record.id))}`;
  }
}
