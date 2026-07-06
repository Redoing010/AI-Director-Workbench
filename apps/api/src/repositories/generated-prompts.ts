import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { GeneratedPrompt } from '@aidir/core';

export type GeneratedPromptRecord = GeneratedPrompt;
type GeneratedPromptRevisionFields = Pick<
  GeneratedPromptRecord,
  'versionSource' | 'editedFromPromptPackageId' | 'editedPromptFields' | 'editSummary'
>;
type CreateGeneratedPromptInput = Omit<
  GeneratedPromptRecord,
  'generatedPromptId' | 'createdAt' | keyof GeneratedPromptRevisionFields
> &
  Partial<GeneratedPromptRevisionFields>;

export type GeneratedPromptRepository = {
  create(input: CreateGeneratedPromptInput): GeneratedPromptRecord;
  list(input: { workspaceId: string; projectId: string }): GeneratedPromptRecord[];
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

  list(input: { workspaceId: string; projectId: string }): GeneratedPromptRecord[] {
    return listGeneratedPrompts(this.prompts, input);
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

  list(input: { workspaceId: string; projectId: string }): GeneratedPromptRecord[] {
    return listGeneratedPrompts(this.prompts, input);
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
