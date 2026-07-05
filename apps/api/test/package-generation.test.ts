import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('package generation', () => {
  it('creates a job and generation run for a shot package', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/generate-package',
      headers: { 'idempotency-key': 'pkg-shot-001' },
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        scriptExcerpt: 'Mara waits by the door.',
        shot: {
          shotId: 'shot_001',
          primaryAction: 'Mara waits by the door.',
          dramaticQuestion: 'Will she open it?'
        }
      }
    });

    expect(response.statusCode).toBe(202);
    expect(response.json().status).toBe('queued');
    expect(response.json().jobId).toMatch(/^job_/);

    const job = await app.inject({ method: 'GET', url: `/api/jobs/${response.json().jobId}` });
    expect(job.statusCode).toBe(200);
    expect(job.json().generationRunId).toMatch(/^run_/);
  });
});
