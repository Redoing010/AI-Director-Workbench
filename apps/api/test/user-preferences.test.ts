import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('user preferences', () => {
  it('returns a workspace user default preference when none has been saved', async () => {
    const app = createServer({ useMemoryStore: true });

    const response = await app.inject({
      method: 'GET',
      url: '/api/user-preferences?workspaceId=workspace_demo&userId=user_demo'
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      userPreferenceId: 'pref_workspace_demo_user_demo',
      workspaceId: 'workspace_demo',
      userId: 'user_demo',
      locale: 'zh-CN',
      defaultProviderId: 'mock',
      defaultModelName: 'mock-director-v1',
      defaultPromptFormat: 'general'
    });
  });

  it('updates and persists user default model and prompt format preferences', async () => {
    const app = createServer({ useMemoryStore: true });

    const updated = await app.inject({
      method: 'PATCH',
      url: '/api/user-preferences',
      payload: {
        workspaceId: 'workspace_demo',
        userId: 'user_demo',
        locale: 'zh-CN',
        defaultProviderId: 'deepseek',
        defaultModelName: 'deepseek-v3',
        defaultPromptFormat: 'kling',
        settings: {
          rightPanelPinned: true,
          defaultTemperature: 0.3
        }
      }
    });

    expect(updated.statusCode).toBe(200);
    expect(updated.json()).toMatchObject({
      userPreferenceId: 'pref_workspace_demo_user_demo',
      defaultProviderId: 'deepseek',
      defaultModelName: 'deepseek-v3',
      defaultPromptFormat: 'kling',
      settings: {
        rightPanelPinned: true,
        defaultTemperature: 0.3
      }
    });

    const fetched = await app.inject({
      method: 'GET',
      url: '/api/user-preferences?workspaceId=workspace_demo&userId=user_demo'
    });

    expect(fetched.statusCode).toBe(200);
    expect(fetched.json()).toMatchObject({
      defaultProviderId: 'deepseek',
      defaultModelName: 'deepseek-v3',
      defaultPromptFormat: 'kling'
    });
  });
});
