import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AnalysisResult } from '@aidir/core';

export type AnalysisResultRecord = AnalysisResult;

export type AnalysisResultRepository = {
  create(input: Omit<AnalysisResultRecord, 'analysisResultId' | 'createdAt'>): AnalysisResultRecord;
  list(input: { workspaceId: string; projectId: string }): AnalysisResultRecord[];
};

type CreateAnalysisResultInput = Parameters<AnalysisResultRepository['create']>[0];

function nextAnalysisResultNumberFrom(analysisResults: Iterable<AnalysisResultRecord>): number {
  let maxAnalysisResultNumber = 0;

  for (const analysisResult of analysisResults) {
    const match = /^analysis_result_(\d+)$/.exec(analysisResult.analysisResultId);

    if (match) {
      maxAnalysisResultNumber = Math.max(maxAnalysisResultNumber, Number(match[1]));
    }
  }

  return maxAnalysisResultNumber + 1;
}

function createAnalysisResultRecord(input: CreateAnalysisResultInput, analysisResultId: string): AnalysisResultRecord {
  return {
    analysisResultId,
    createdAt: new Date('2026-07-05T00:00:00.000Z').toISOString(),
    ...input
  };
}

function listAnalysisResults(
  analysisResults: Map<string, AnalysisResultRecord>,
  input: { workspaceId: string; projectId: string }
): AnalysisResultRecord[] {
  return Array.from(analysisResults.values())
    .filter((result) => result.workspaceId === input.workspaceId && result.projectId === input.projectId)
    .reverse();
}

export class MemoryAnalysisResultRepository implements AnalysisResultRepository {
  private analysisResults = new Map<string, AnalysisResultRecord>();
  private nextAnalysisResultNumber = 1;

  create(input: CreateAnalysisResultInput): AnalysisResultRecord {
    const analysisResult = createAnalysisResultRecord(input, `analysis_result_${this.nextAnalysisResultNumber++}`);
    this.analysisResults.set(analysisResult.analysisResultId, analysisResult);
    return analysisResult;
  }

  list(input: { workspaceId: string; projectId: string }): AnalysisResultRecord[] {
    return listAnalysisResults(this.analysisResults, input);
  }
}

export class FileAnalysisResultRepository implements AnalysisResultRepository {
  private readonly filePath: string;
  private analysisResults: Map<string, AnalysisResultRecord>;
  private nextAnalysisResultNumber: number;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'analysis-results.json');
    this.analysisResults = this.loadAnalysisResults();
    this.nextAnalysisResultNumber = nextAnalysisResultNumberFrom(this.analysisResults.values());
  }

  create(input: CreateAnalysisResultInput): AnalysisResultRecord {
    const analysisResult = createAnalysisResultRecord(input, `analysis_result_${this.nextAnalysisResultNumber++}`);
    this.analysisResults.set(analysisResult.analysisResultId, analysisResult);
    this.persist();
    return analysisResult;
  }

  list(input: { workspaceId: string; projectId: string }): AnalysisResultRecord[] {
    return listAnalysisResults(this.analysisResults, input);
  }

  private loadAnalysisResults(): Map<string, AnalysisResultRecord> {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as AnalysisResultRecord[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((analysisResult) => [analysisResult.analysisResultId, analysisResult]));
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(Array.from(this.analysisResults.values()), null, 2));
  }
}
