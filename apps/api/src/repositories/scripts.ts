import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseScriptText } from '../services/script-parser';

export type ParsedScript = ReturnType<typeof parseScriptText>;

export type ScriptRecord = {
  scriptId: string;
  projectId: string;
  title: string;
  sourceFormat: string;
  canonicalText: string;
};

export type ScriptRepository = {
  create(input: Omit<ScriptRecord, 'scriptId'>): ScriptRecord;
  find(scriptId: string): ScriptRecord | null;
  parse(scriptId: string): ParsedScript | null;
  findLatestParsedByProject(projectId: string): ParsedScript | null;
};

type CreateScriptInput = Parameters<ScriptRepository['create']>[0];

type ParsedScriptRecord = {
  scriptId: string;
  parsed: ParsedScript;
};

function nextScriptNumberFrom(scripts: Iterable<ScriptRecord>): number {
  let maxScriptNumber = 0;

  for (const script of scripts) {
    const match = /^script_(\d+)$/.exec(script.scriptId);

    if (match) {
      maxScriptNumber = Math.max(maxScriptNumber, Number(match[1]));
    }
  }

  return maxScriptNumber + 1;
}

function createScriptRecord(input: CreateScriptInput, scriptId: string): ScriptRecord {
  return {
    scriptId,
    ...input
  };
}

function findLatestParsedByProject(
  scripts: Map<string, ScriptRecord>,
  parsedScripts: Map<string, ParsedScript>,
  projectId: string
): ParsedScript | null {
  const projectScriptIds = Array.from(scripts.values())
    .filter((script) => script.projectId === projectId)
    .map((script) => script.scriptId);

  for (const scriptId of projectScriptIds.reverse()) {
    const parsed = parsedScripts.get(scriptId);

    if (parsed) {
      return parsed;
    }
  }

  return null;
}

export class MemoryScriptRepository implements ScriptRepository {
  private scripts = new Map<string, ScriptRecord>();
  private parsed = new Map<string, ParsedScript>();
  private nextScriptNumber = 1;

  create(input: CreateScriptInput): ScriptRecord {
    const script = createScriptRecord(input, `script_${this.nextScriptNumber++}`);
    this.scripts.set(script.scriptId, script);
    return script;
  }

  find(scriptId: string): ScriptRecord | null {
    return this.scripts.get(scriptId) ?? null;
  }

  parse(scriptId: string) {
    const script = this.find(scriptId);

    if (!script) {
      return null;
    }

    const result = parseScriptText({
      scriptId,
      projectId: script.projectId,
      text: script.canonicalText
    });
    this.parsed.set(scriptId, result);
    return result;
  }

  findLatestParsedByProject(projectId: string): ParsedScript | null {
    return findLatestParsedByProject(this.scripts, this.parsed, projectId);
  }
}

export class FileScriptRepository implements ScriptRepository {
  private readonly scriptsFilePath: string;
  private readonly parsedFilePath: string;
  private scripts: Map<string, ScriptRecord>;
  private parsed = new Map<string, ParsedScript>();
  private nextScriptNumber: number;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.scriptsFilePath = join(dataDir, 'scripts.json');
    this.parsedFilePath = join(dataDir, 'parsed-scripts.json');
    this.scripts = this.loadScripts();
    this.parsed = this.loadParsedScripts();
    this.nextScriptNumber = nextScriptNumberFrom(this.scripts.values());
  }

  create(input: CreateScriptInput): ScriptRecord {
    const script = createScriptRecord(input, `script_${this.nextScriptNumber++}`);
    this.scripts.set(script.scriptId, script);
    this.persistScripts();
    return script;
  }

  find(scriptId: string): ScriptRecord | null {
    return this.scripts.get(scriptId) ?? null;
  }

  parse(scriptId: string): ParsedScript | null {
    const script = this.find(scriptId);

    if (!script) {
      return null;
    }

    const result = parseScriptText({
      scriptId,
      projectId: script.projectId,
      text: script.canonicalText
    });
    this.parsed.set(scriptId, result);
    this.persistParsedScripts();
    return result;
  }

  findLatestParsedByProject(projectId: string): ParsedScript | null {
    return findLatestParsedByProject(this.scripts, this.parsed, projectId);
  }

  private loadScripts(): Map<string, ScriptRecord> {
    if (!existsSync(this.scriptsFilePath)) {
      writeFileSync(this.scriptsFilePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.scriptsFilePath, 'utf8')) as ScriptRecord[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((script) => [script.scriptId, script]));
  }

  private loadParsedScripts(): Map<string, ParsedScript> {
    if (!existsSync(this.parsedFilePath)) {
      writeFileSync(this.parsedFilePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.parsedFilePath, 'utf8')) as ParsedScriptRecord[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((record) => [record.scriptId, record.parsed]));
  }

  private persistScripts() {
    writeFileSync(this.scriptsFilePath, JSON.stringify(Array.from(this.scripts.values()), null, 2));
  }

  private persistParsedScripts() {
    const records: ParsedScriptRecord[] = Array.from(this.parsed.entries()).map(([scriptId, parsed]) => ({
      scriptId,
      parsed
    }));
    writeFileSync(this.parsedFilePath, JSON.stringify(records, null, 2));
  }
}
