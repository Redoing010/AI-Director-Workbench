import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('input content snapshots', () => {
  it('saves and lists project input content snapshots before analysis', async () => {
    const app = createServer({ useMemoryStore: true });
    const saveResponse = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/input-contents',
      payload: {
        workspaceId: 'workspace_001',
        createdBy: 'user_001',
        contentKind: 'storyboard',
        title: '内容输入 · shot_001',
        rawText: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。',
        metadata: {
          shotId: 'shot_001',
          targetModel: 'gpt-5.4',
          source: 'director_workspace'
        }
      }
    });

    expect(saveResponse.statusCode).toBe(201);
    expect(saveResponse.json()).toMatchObject({
      inputContentId: 'input_content_1',
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      contentKind: 'storyboard',
      title: '内容输入 · shot_001',
      rawText: expect.stringContaining('辞职信'),
      metadata: {
        shotId: 'shot_001',
        targetModel: 'gpt-5.4',
        source: 'director_workspace'
      },
      analysisStatus: 'pending',
      createdBy: 'user_001'
    });

    const listResponse = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/input-contents?workspaceId=workspace_001'
    });

    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.json()).toHaveLength(1);
    expect(listResponse.json()[0]).toMatchObject({
      inputContentId: 'input_content_1',
      contentKind: 'storyboard',
      analysisStatus: 'pending'
    });
  });
});
