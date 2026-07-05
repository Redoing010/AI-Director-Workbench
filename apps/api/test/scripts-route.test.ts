import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('script routes', () => {
  it('imports and parses script text', async () => {
    const app = createServer({ useMemoryStore: true });
    const project = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: { workspaceId: 'workspace_001', title: 'Test', logline: '' }
    });

    const projectId = project.json().projectId;
    const imported = await app.inject({
      method: 'POST',
      url: '/api/scripts/import',
      payload: {
        projectId,
        title: 'Pilot',
        sourceFormat: 'plain_text',
        canonicalText: 'INT. ROOM - NIGHT\nMara waits by the door.'
      }
    });

    expect(imported.statusCode).toBe(201);
    const parsed = await app.inject({
      method: 'POST',
      url: `/api/scripts/${imported.json().scriptId}/parse`
    });

    expect(parsed.statusCode).toBe(200);
    expect(parsed.json().scenes).toHaveLength(1);
    expect(parsed.json().shots[0].packageStatus).toBe('empty');
  });
});
