import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type ReviewResultFinding = string | Record<string, unknown>;

export type ReviewResultRecord = {
  reviewResultId: string;
  workspaceId: string;
  projectId: string;
  shotId: string;
  executionPackageId: string;
  modelPromptPackageId: string | null;
  resultType: string;
  severity: string;
  passed: boolean;
  findings: ReviewResultFinding[];
  recommendations: string[];
  createdAt: string;
};

export type CreateReviewResultInput = Omit<ReviewResultRecord, 'reviewResultId' | 'createdAt'>;

export type ListReviewResultsByShotInput = {
  projectId: string;
  shotId: string;
  severity?: string | undefined;
  passed?: boolean | undefined;
};

export type ReviewResultRepository = {
  create(input: CreateReviewResultInput): Promise<ReviewResultRecord>;
  getById(id: string): Promise<ReviewResultRecord | null>;
  listByShot(input: ListReviewResultsByShotInput): Promise<ReviewResultRecord[]>;
  listByExecutionPackage(executionPackageId: string): Promise<ReviewResultRecord[]>;
  listByModelPromptPackage(modelPromptPackageId: string): Promise<ReviewResultRecord[]>;
  listFailingByShot(projectId: string, shotId: string): Promise<ReviewResultRecord[]>;
};

type PrismaReviewResultRecord = Omit<ReviewResultRecord, 'reviewResultId' | 'createdAt' | 'findings' | 'recommendations'> & {
  id: string;
  findings: unknown;
  recommendations: unknown;
  createdAt: Date;
};

type PrismaReviewResultFindManyInput = {
  where?: {
    workspaceId?: string | undefined;
    projectId?: string | undefined;
    shotId?: string | undefined;
    executionPackageId?: string | undefined;
    modelPromptPackageId?: string | undefined;
    severity?: string | undefined;
    passed?: boolean | undefined;
  };
  select?: { id?: boolean };
  orderBy?: { createdAt?: 'asc' | 'desc' };
  take?: number;
};

type PrismaReviewResultClient = {
  reviewResult: {
    create(input: { data: Record<string, unknown> }): Promise<PrismaReviewResultRecord>;
    findUnique(input: { where: { id: string } }): Promise<PrismaReviewResultRecord | null>;
    findMany(input?: PrismaReviewResultFindManyInput): Promise<Array<PrismaReviewResultRecord | { id: string }>>;
  };
};

function nextReviewResultNumberFromIds(ids: Iterable<string>): number {
  let maxReviewResultNumber = 0;

  for (const id of ids) {
    const match = /^review_result_(\d+)$/.exec(id);

    if (match) {
      maxReviewResultNumber = Math.max(maxReviewResultNumber, Number(match[1]));
    }
  }

  return maxReviewResultNumber + 1;
}

function isReviewResultFinding(value: unknown): value is ReviewResultFinding {
  return typeof value === 'string' || (Boolean(value) && typeof value === 'object' && !Array.isArray(value));
}

function coerceFindings(value: unknown): ReviewResultFinding[] {
  return Array.isArray(value) ? value.filter(isReviewResultFinding) : [];
}

function coerceStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function toReviewResultRecord(record: PrismaReviewResultRecord): ReviewResultRecord {
  return {
    reviewResultId: record.id,
    workspaceId: record.workspaceId,
    projectId: record.projectId,
    shotId: record.shotId,
    executionPackageId: record.executionPackageId,
    modelPromptPackageId: record.modelPromptPackageId,
    resultType: record.resultType,
    severity: record.severity,
    passed: record.passed,
    findings: coerceFindings(record.findings),
    recommendations: coerceStringArray(record.recommendations),
    createdAt: record.createdAt.toISOString()
  };
}

function toPrismaCreateData(input: CreateReviewResultInput, id: string): Record<string, unknown> {
  return {
    id,
    ...input,
    createdAt: new Date()
  };
}

function sortReviewResultsByNewest(records: ReviewResultRecord[]): ReviewResultRecord[] {
  return [...records].sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
}

export class MemoryReviewResultRepository implements ReviewResultRepository {
  private readonly records: ReviewResultRecord[] = [];

  async create(input: CreateReviewResultInput): Promise<ReviewResultRecord> {
    const record: ReviewResultRecord = {
      reviewResultId: `review_result_${nextReviewResultNumberFromIds(
        this.records.map((item) => item.reviewResultId)
      )}`,
      ...input,
      createdAt: new Date().toISOString()
    };
    this.records.push(record);
    return record;
  }

  async getById(id: string): Promise<ReviewResultRecord | null> {
    return this.records.find((record) => record.reviewResultId === id) ?? null;
  }

  async listByShot(input: ListReviewResultsByShotInput): Promise<ReviewResultRecord[]> {
    return sortReviewResultsByNewest(
      this.records
        .filter((record) => record.projectId === input.projectId && record.shotId === input.shotId)
        .filter((record) => !input.severity || record.severity === input.severity)
        .filter((record) => typeof input.passed !== 'boolean' || record.passed === input.passed)
    );
  }

  async listByExecutionPackage(executionPackageId: string): Promise<ReviewResultRecord[]> {
    return sortReviewResultsByNewest(
      this.records.filter((record) => record.executionPackageId === executionPackageId)
    );
  }

  async listByModelPromptPackage(modelPromptPackageId: string): Promise<ReviewResultRecord[]> {
    return sortReviewResultsByNewest(
      this.records.filter((record) => record.modelPromptPackageId === modelPromptPackageId)
    );
  }

  async listFailingByShot(projectId: string, shotId: string): Promise<ReviewResultRecord[]> {
    return await this.listByShot({ projectId, shotId, passed: false });
  }
}

export class FileReviewResultRepository implements ReviewResultRepository {
  private readonly filePath: string;
  private records: ReviewResultRecord[];

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'review-results.json');
    this.records = this.loadRecords();
  }

  async create(input: CreateReviewResultInput): Promise<ReviewResultRecord> {
    const record: ReviewResultRecord = {
      reviewResultId: `review_result_${nextReviewResultNumberFromIds(this.records.map((item) => item.reviewResultId))}`,
      ...input,
      createdAt: new Date().toISOString()
    };
    this.records.push(record);
    this.persist();
    return record;
  }

  async getById(id: string): Promise<ReviewResultRecord | null> {
    return this.records.find((record) => record.reviewResultId === id) ?? null;
  }

  async listByShot(input: ListReviewResultsByShotInput): Promise<ReviewResultRecord[]> {
    return sortReviewResultsByNewest(
      this.records
        .filter((record) => record.projectId === input.projectId && record.shotId === input.shotId)
        .filter((record) => !input.severity || record.severity === input.severity)
        .filter((record) => typeof input.passed !== 'boolean' || record.passed === input.passed)
    );
  }

  async listByExecutionPackage(executionPackageId: string): Promise<ReviewResultRecord[]> {
    return sortReviewResultsByNewest(
      this.records.filter((record) => record.executionPackageId === executionPackageId)
    );
  }

  async listByModelPromptPackage(modelPromptPackageId: string): Promise<ReviewResultRecord[]> {
    return sortReviewResultsByNewest(
      this.records.filter((record) => record.modelPromptPackageId === modelPromptPackageId)
    );
  }

  async listFailingByShot(projectId: string, shotId: string): Promise<ReviewResultRecord[]> {
    return await this.listByShot({ projectId, shotId, passed: false });
  }

  private loadRecords(): ReviewResultRecord[] {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return [];
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as ReviewResultRecord[];
    return Array.isArray(parsed) ? parsed : [];
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(this.records, null, 2));
  }
}

export class PrismaReviewResultRepository implements ReviewResultRepository {
  constructor(private readonly db: PrismaReviewResultClient) {}

  async create(input: CreateReviewResultInput): Promise<ReviewResultRecord> {
    const id = await this.nextReviewResultId();
    const stored = await this.db.reviewResult.create({
      data: toPrismaCreateData(input, id)
    });

    return toReviewResultRecord(stored);
  }

  async getById(id: string): Promise<ReviewResultRecord | null> {
    const record = await this.db.reviewResult.findUnique({ where: { id } });
    return record ? toReviewResultRecord(record) : null;
  }

  async listByShot(input: ListReviewResultsByShotInput): Promise<ReviewResultRecord[]> {
    const records = (await this.db.reviewResult.findMany({
      where: {
        projectId: input.projectId,
        shotId: input.shotId,
        severity: input.severity,
        passed: input.passed
      },
      orderBy: { createdAt: 'desc' }
    })) as PrismaReviewResultRecord[];

    return records.map(toReviewResultRecord);
  }

  async listByExecutionPackage(executionPackageId: string): Promise<ReviewResultRecord[]> {
    const records = (await this.db.reviewResult.findMany({
      where: { executionPackageId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaReviewResultRecord[];

    return records.map(toReviewResultRecord);
  }

  async listByModelPromptPackage(modelPromptPackageId: string): Promise<ReviewResultRecord[]> {
    const records = (await this.db.reviewResult.findMany({
      where: { modelPromptPackageId },
      orderBy: { createdAt: 'desc' }
    })) as PrismaReviewResultRecord[];

    return records.map(toReviewResultRecord);
  }

  async listFailingByShot(projectId: string, shotId: string): Promise<ReviewResultRecord[]> {
    return await this.listByShot({ projectId, shotId, passed: false });
  }

  private async nextReviewResultId(): Promise<string> {
    const records = (await this.db.reviewResult.findMany({
      select: { id: true }
    })) as Array<{ id: string }>;
    return `review_result_${nextReviewResultNumberFromIds(records.map((record) => record.id))}`;
  }
}
