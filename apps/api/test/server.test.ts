import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('api server', () => {
  it('returns health status', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true, service: 'ai-director-os-api' });
  });

  it('creates and reads a project in memory mode', async () => {
    const app = createServer({ useMemoryStore: true });
    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_001',
        title: 'Director Test',
        logline: 'A character hesitates at a threshold.'
      }
    });

    expect(createResponse.statusCode).toBe(201);
    const created = createResponse.json();
    const readResponse = await app.inject({ method: 'GET', url: `/api/projects/${created.projectId}` });
    expect(readResponse.statusCode).toBe(200);
    expect(readResponse.json().title).toBe('Director Test');
  });
});
