import { describe, expect, it } from 'vitest';
import { parseScriptText } from '../src/services/script-parser';

describe('script parser', () => {
  it('splits headings into scenes, beats, and candidate shots', () => {
    const text = `INT. ROOM - NIGHT
Mara waits by the door.
She hears a key stop in the lock.

EXT. STREET - NIGHT
Mara steps into rain.`;

    const result = parseScriptText({ scriptId: 'script_001', projectId: 'project_001', text });

    expect(result.scenes).toHaveLength(2);
    expect(result.beats[0]?.action).toContain('Mara waits');
    expect(result.shots[0]?.shotLabel).toBe('1A');
  });
});
