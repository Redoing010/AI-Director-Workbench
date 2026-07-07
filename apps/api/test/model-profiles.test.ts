import { afterEach, describe, expect, it, vi } from 'vitest';
import { createServer } from '../src/server';

describe('model profiles', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('lists provider-neutral model profiles without exposing API keys', async () => {
    vi.stubEnv('OPENAI_API_KEY', '');
    vi.stubEnv('DEEPSEEK_API_KEY', '');
    const app = createServer({ useMemoryStore: true });

    const response = await app.inject({ method: 'GET', url: '/api/model-profiles' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          providerId: 'openai',
          providerLabel: 'GPT',
          modelName: 'gpt-5.4',
          taskTypes: expect.arrayContaining(['director_analysis', 'prompt_package']),
          apiKeyStatus: 'missing',
          apiKeyEnvVar: 'OPENAI_API_KEY',
          baseUrlEnvVar: 'OPENAI_BASE_URL',
          defaultBaseUrl: 'https://api.openai.com/v1',
          endpointPath: '/responses',
          liveModeEnvVar: 'AIDIR_LLM_LIVE_MODE'
        }),
        expect.objectContaining({
          providerId: 'deepseek',
          providerLabel: 'DeepSeek',
          modelName: 'deepseek-v3',
          taskTypes: expect.arrayContaining(['director_analysis', 'prompt_package']),
          apiKeyStatus: 'missing',
          apiKeyEnvVar: 'DEEPSEEK_API_KEY',
          baseUrlEnvVar: 'DEEPSEEK_BASE_URL',
          defaultBaseUrl: 'https://api.deepseek.com',
          endpointPath: '/chat/completions',
          liveModeEnvVar: 'AIDIR_LLM_LIVE_MODE'
        }),
        expect.objectContaining({
          providerId: 'mock',
          providerLabel: 'MockProvider',
          modelName: 'mock-director-v1',
          apiKeyStatus: 'not_required',
          apiKeyEnvVar: null,
          baseUrlEnvVar: null,
          defaultBaseUrl: null,
          endpointPath: null,
          liveModeEnvVar: null
        })
      ])
    );
    expect(JSON.stringify(response.json())).not.toContain('sk-');
  });

  it('marks a provider configured when its key exists and filters by provider', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test-openai');
    const app = createServer({ useMemoryStore: true });

    const response = await app.inject({ method: 'GET', url: '/api/model-profiles?providerId=openai' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveLength(1);
    expect(response.json()[0]).toMatchObject({
      providerId: 'openai',
      apiKeyStatus: 'configured'
    });
    expect(JSON.stringify(response.json())).not.toContain('sk-test-openai');
  });
});
