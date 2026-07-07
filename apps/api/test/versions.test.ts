import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('version manager api', () => {
  it('creates, lists, and restores versions for the requested entity', async () => {
    const app = createServer({ useMemoryStore: true });

    const first = await app.inject({
      method: 'POST',
      url: '/api/versions',
      payload: {
        entityType: 'generated_prompt',
        entityId: 'generated_prompt_001',
        snapshot: {
          chinesePrompt: '第一版提示词',
          qaStatus: 'warning'
        },
        reason: 'save draft',
        createdBy: 'user_001'
      }
    });

    expect(first.statusCode).toBe(201);
    expect(first.json()).toMatchObject({
      entityType: 'generated_prompt',
      entityId: 'generated_prompt_001',
      versionNumber: 1,
      reason: 'save draft',
      createdBy: 'user_001',
      snapshot: {
        chinesePrompt: '第一版提示词',
        qaStatus: 'warning'
      }
    });

    const second = await app.inject({
      method: 'POST',
      url: '/api/versions',
      payload: {
        entityType: 'generated_prompt',
        entityId: 'generated_prompt_001',
        snapshot: {
          chinesePrompt: '第二版提示词',
          qaStatus: 'passed'
        },
        reason: 'qa passed',
        createdBy: 'user_001'
      }
    });

    expect(second.statusCode).toBe(201);
    expect(second.json()).toMatchObject({
      entityType: 'generated_prompt',
      entityId: 'generated_prompt_001',
      versionNumber: 2
    });

    const listed = await app.inject({
      method: 'GET',
      url: '/api/generated_prompt/generated_prompt_001/versions'
    });

    expect(listed.statusCode).toBe(200);
    expect(listed.json().map((version: { versionNumber: number }) => version.versionNumber)).toEqual([2, 1]);
    expect(listed.json()[0]).toMatchObject({
      versionId: second.json().versionId,
      snapshot: {
        chinesePrompt: '第二版提示词'
      }
    });

    const restored = await app.inject({
      method: 'POST',
      url: `/api/versions/${first.json().versionId}/restore`
    });

    expect(restored.statusCode).toBe(200);
    expect(restored.json()).toEqual({
      chinesePrompt: '第一版提示词',
      qaStatus: 'warning'
    });
  });

  it('returns 404 when restoring a missing version', async () => {
    const app = createServer({ useMemoryStore: true });

    const restored = await app.inject({
      method: 'POST',
      url: '/api/versions/version_missing/restore'
    });

    expect(restored.statusCode).toBe(404);
    expect(restored.json()).toEqual({ error: 'version_not_found' });
  });
});
