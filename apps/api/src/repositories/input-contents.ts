import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { InputContent } from '@aidir/core';

export type InputContentRecord = InputContent;

export type InputContentRepository = {
  create(input: Omit<InputContentRecord, 'inputContentId' | 'analysisStatus' | 'createdAt' | 'updatedAt'>): InputContentRecord;
  list(input: { workspaceId: string; projectId: string }): InputContentRecord[];
};

type CreateInputContentInput = Parameters<InputContentRepository['create']>[0];

function nextInputContentNumberFrom(inputContents: Iterable<InputContentRecord>): number {
  let maxInputContentNumber = 0;

  for (const inputContent of inputContents) {
    const match = /^input_content_(\d+)$/.exec(inputContent.inputContentId);

    if (match) {
      maxInputContentNumber = Math.max(maxInputContentNumber, Number(match[1]));
    }
  }

  return maxInputContentNumber + 1;
}

function createInputContentRecord(input: CreateInputContentInput, inputContentId: string): InputContentRecord {
  const createdAt = new Date('2026-07-05T00:00:00.000Z').toISOString();

  return {
    inputContentId,
    analysisStatus: 'pending',
    createdAt,
    updatedAt: createdAt,
    ...input
  };
}

function listInputContents(
  inputContents: Map<string, InputContentRecord>,
  input: { workspaceId: string; projectId: string }
): InputContentRecord[] {
  return Array.from(inputContents.values())
    .filter((item) => item.workspaceId === input.workspaceId && item.projectId === input.projectId)
    .reverse();
}

export class MemoryInputContentRepository implements InputContentRepository {
  private inputContents = new Map<string, InputContentRecord>();
  private nextInputContentNumber = 1;

  create(input: CreateInputContentInput): InputContentRecord {
    const inputContent = createInputContentRecord(input, `input_content_${this.nextInputContentNumber++}`);
    this.inputContents.set(inputContent.inputContentId, inputContent);
    return inputContent;
  }

  list(input: { workspaceId: string; projectId: string }): InputContentRecord[] {
    return listInputContents(this.inputContents, input);
  }
}

export class FileInputContentRepository implements InputContentRepository {
  private readonly filePath: string;
  private inputContents: Map<string, InputContentRecord>;
  private nextInputContentNumber: number;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'input-contents.json');
    this.inputContents = this.loadInputContents();
    this.nextInputContentNumber = nextInputContentNumberFrom(this.inputContents.values());
  }

  create(input: CreateInputContentInput): InputContentRecord {
    const inputContent = createInputContentRecord(input, `input_content_${this.nextInputContentNumber++}`);
    this.inputContents.set(inputContent.inputContentId, inputContent);
    this.persist();
    return inputContent;
  }

  list(input: { workspaceId: string; projectId: string }): InputContentRecord[] {
    return listInputContents(this.inputContents, input);
  }

  private loadInputContents(): Map<string, InputContentRecord> {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as InputContentRecord[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((inputContent) => [inputContent.inputContentId, inputContent]));
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(Array.from(this.inputContents.values()), null, 2));
  }
}
