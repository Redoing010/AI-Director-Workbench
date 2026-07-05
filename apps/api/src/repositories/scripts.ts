import { parseScriptText } from '../services/script-parser';

export type ScriptRecord = {
  scriptId: string;
  projectId: string;
  title: string;
  sourceFormat: string;
  canonicalText: string;
};

export class MemoryScriptRepository {
  private scripts = new Map<string, ScriptRecord>();
  private parsed = new Map<string, ReturnType<typeof parseScriptText>>();

  create(input: Omit<ScriptRecord, 'scriptId'>): ScriptRecord {
    const script: ScriptRecord = {
      scriptId: `script_${this.scripts.size + 1}`,
      ...input
    };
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
}
