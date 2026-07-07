import { afterEach, describe, expect, it, vi } from 'vitest';
import { createModelProvider } from '../src/services/model-provider';

describe('model provider registry', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('creates an OpenAI-compatible adapter that falls back without an API key', async () => {
    vi.stubEnv('OPENAI_API_KEY', '');
    const provider = createModelProvider({
      providerId: 'openai',
      modelName: 'gpt-5.4'
    });

    const output = await provider.generate({
      taskType: 'shot_package',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      parameters: { temperature: 0.35 },
      scriptExcerpt: '门外传来钥匙声。',
      shot: {
        shotId: 'shot_001',
        primaryAction: '角色在门把手前停顿。',
        dramaticQuestion: '角色是否会暴露真实意图？'
      }
    });

    expect(output).toMatchObject({
      providerId: 'openai',
      modelName: 'gpt-5.4',
      adapterName: 'openai-compatible-adapter',
      executionMode: 'missing_key_fallback',
      apiKeyEnvVar: 'OPENAI_API_KEY'
    });
    expect(output.warnings).toEqual(expect.arrayContaining([expect.stringContaining('OPENAI_API_KEY')]));
    expect(output.content.directorAnalysis).toContain('角色是否会暴露真实意图');
  });

  it('returns a Chinese missing-key fallback contract without crashing live optional mode', async () => {
    vi.stubEnv('OPENAI_API_KEY', '');
    vi.stubEnv('AIDIR_LLM_LIVE_MODE', 'true');
    const provider = createModelProvider({
      providerId: 'openai',
      modelName: 'gpt-5.4'
    });

    const output = await provider.generate({
      taskType: 'shot_package',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      mode: 'live_optional',
      parameters: { temperature: 0.25 },
      scriptExcerpt: '角色站在门口，没有立刻进屋。',
      shot: {
        shotId: 'shot_missing_key',
        primaryAction: '角色压住呼吸，手停在门把手前。',
        dramaticQuestion: '角色是否会进入这个无法回头的空间？'
      }
    });

    expect(output).toMatchObject({
      mode: 'mock',
      status: 'fallback',
      errorClass: 'missing_api_key',
      safeMessage: 'OpenAI API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。',
      retryable: false,
      usage: { inputTokens: 0, outputTokens: 0 },
      cost: { estimatedUsd: 0 }
    });
    expect(output.warnings).toEqual(
      expect.arrayContaining(['OpenAI API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。'])
    );
    expect(output.warnings.join('\n')).not.toContain('is not configured');
    expect(output.warnings.join('\n')).not.toContain('used deterministic mock output');
    expect(JSON.stringify(output)).not.toContain('sk-');
  });

  it('creates a DeepSeek adapter with its own env key boundary', async () => {
    vi.stubEnv('DEEPSEEK_API_KEY', '');
    const provider = createModelProvider({
      providerId: 'deepseek',
      modelName: 'deepseek-v3'
    });

    const output = await provider.generate({
      taskType: 'shot_package',
      providerId: 'deepseek',
      modelName: 'deepseek-v3',
      parameters: {},
      scriptExcerpt: '硬币落地。',
      shot: {
        shotId: 'shot_002',
        primaryAction: '角色听见硬币落地后冻结。',
        dramaticQuestion: '角色是否会失去控制？'
      }
    });

    expect(output).toMatchObject({
      providerId: 'deepseek',
      modelName: 'deepseek-v3',
      adapterName: 'deepseek-compatible-adapter',
      executionMode: 'missing_key_fallback',
      apiKeyEnvVar: 'DEEPSEEK_API_KEY'
    });
  });

  it('can execute OpenAI through the live Responses adapter when explicitly enabled', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test-openai');
    vi.stubEnv('AIDIR_LLM_LIVE_MODE', 'true');
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          id: 'resp_live_openai_001',
          output_text: JSON.stringify({
            directorAnalysis: '真实 OpenAI 返回的导演分析。',
            actorBlocking: '真实 OpenAI 返回的演员调度。',
            staging: '真实 OpenAI 返回的场面调度。',
            cameraPlan: '真实 OpenAI 返回的摄影机调度。',
            lightingPlan: '真实 OpenAI 返回的光影方案。',
            soundPlan: '真实 OpenAI 返回的同期声方案。',
            axisPlan: '真实 OpenAI 返回的轴线方案。'
          }),
          usage: {
            input_tokens: 33,
            output_tokens: 44
          }
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);
    const provider = createModelProvider({
      providerId: 'openai',
      modelName: 'gpt-5.4'
    });

    const output = await provider.generate({
      taskType: 'shot_package',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      parameters: { temperature: 0.35 },
      scriptExcerpt: '门外传来钥匙声。',
      shot: {
        shotId: 'shot_live_openai',
        primaryAction: '角色在门把手前停顿。',
        dramaticQuestion: '角色是否会暴露真实意图？'
      }
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const fetchInit = fetchMock.mock.calls[0][1] as RequestInit;
    const requestBody = JSON.parse(String(fetchInit.body));

    expect(fetchMock).toHaveBeenCalledWith('https://api.openai.com/v1/responses', expect.any(Object));
    expect(fetchInit.method).toBe('POST');
    expect(fetchInit.headers).toMatchObject({
      authorization: 'Bearer sk-test-openai',
      'content-type': 'application/json'
    });
    expect(requestBody).toMatchObject({
      model: 'gpt-5.4',
      temperature: 0.35
    });
    expect(requestBody.input).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ role: 'developer' }),
        expect.objectContaining({ role: 'user' })
      ])
    );
    expect(output).toMatchObject({
      providerId: 'openai',
      modelName: 'gpt-5.4',
      adapterName: 'openai-compatible-adapter',
      adapterProtocol: 'openai_responses',
      executionMode: 'live_api',
      apiKeyEnvVar: 'OPENAI_API_KEY',
      endpointUrl: 'https://api.openai.com/v1/responses',
      responseId: 'resp_live_openai_001',
      tokenInput: 33,
      tokenOutput: 44,
      content: {
        directorAnalysis: '真实 OpenAI 返回的导演分析。'
      }
    });
    expect(JSON.stringify(output)).not.toContain('sk-test-openai');
  });

  it('uses Chinese manual-review fallbacks for incomplete live provider JSON', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test-openai');
    vi.stubEnv('AIDIR_LLM_LIVE_MODE', 'true');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            id: 'resp_incomplete_openai_001',
            output_text: JSON.stringify({
              directorAnalysis: '只返回了导演分析。'
            }),
            usage: {
              input_tokens: 11,
              output_tokens: 12
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
      )
    );
    const provider = createModelProvider({
      providerId: 'openai',
      modelName: 'gpt-5.4'
    });

    const output = await provider.generate({
      taskType: 'shot_package',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      parameters: {},
      scriptExcerpt: '角色停在门前。',
      shot: {
        shotId: 'shot_incomplete_live',
        primaryAction: '角色停在门前。',
        dramaticQuestion: '角色是否会进入？'
      }
    });

    expect(output.content.directorAnalysis).toBe('只返回了导演分析。');
    expect(output.content.actorBlocking).toBe('真实模型未返回 actorBlocking 字段，需要人工复核。');
    expect(JSON.stringify(output.content)).not.toContain('Live provider omitted');
    expect(JSON.stringify(output.content)).not.toContain('requires manual review');
  });

  it('can execute DeepSeek through the live chat completions adapter when explicitly enabled', async () => {
    vi.stubEnv('DEEPSEEK_API_KEY', 'sk-test-deepseek');
    vi.stubEnv('DEEPSEEK_BASE_URL', 'https://deepseek.internal/api');
    vi.stubEnv('AIDIR_LLM_LIVE_MODE', 'true');
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          id: 'chatcmpl_live_deepseek_001',
          choices: [
            {
              message: {
                content: JSON.stringify({
                  directorAnalysis: '真实 DeepSeek 返回的导演分析。',
                  actorBlocking: '真实 DeepSeek 返回的演员调度。',
                  staging: '真实 DeepSeek 返回的场面调度。',
                  cameraPlan: '真实 DeepSeek 返回的摄影机调度。',
                  lightingPlan: '真实 DeepSeek 返回的光影方案。',
                  soundPlan: '真实 DeepSeek 返回的同期声方案。',
                  axisPlan: '真实 DeepSeek 返回的轴线方案。'
                })
              }
            }
          ],
          usage: {
            prompt_tokens: 55,
            completion_tokens: 66
          }
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);
    const provider = createModelProvider({
      providerId: 'deepseek',
      modelName: 'deepseek-v4-pro'
    });

    const output = await provider.generate({
      taskType: 'shot_package',
      providerId: 'deepseek',
      modelName: 'deepseek-v4-pro',
      parameters: { temperature: 0.2, maxOutputTokens: 1200 },
      scriptExcerpt: '硬币落地。',
      shot: {
        shotId: 'shot_live_deepseek',
        primaryAction: '角色听见硬币落地后冻结。',
        dramaticQuestion: '角色是否会失去控制？'
      }
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const fetchInit = fetchMock.mock.calls[0][1] as RequestInit;
    const requestBody = JSON.parse(String(fetchInit.body));

    expect(fetchMock).toHaveBeenCalledWith('https://deepseek.internal/api/chat/completions', expect.any(Object));
    expect(fetchInit.headers).toMatchObject({
      authorization: 'Bearer sk-test-deepseek',
      'content-type': 'application/json'
    });
    expect(requestBody).toMatchObject({
      model: 'deepseek-v4-pro',
      temperature: 0.2,
      max_tokens: 1200,
      response_format: { type: 'json_object' }
    });
    expect(requestBody.messages).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ role: 'system' }),
        expect.objectContaining({ role: 'user' })
      ])
    );
    expect(output).toMatchObject({
      providerId: 'deepseek',
      modelName: 'deepseek-v4-pro',
      adapterName: 'deepseek-compatible-adapter',
      adapterProtocol: 'openai_chat_completions',
      executionMode: 'live_api',
      endpointUrl: 'https://deepseek.internal/api/chat/completions',
      responseId: 'chatcmpl_live_deepseek_001',
      tokenInput: 55,
      tokenOutput: 66,
      content: {
        directorAnalysis: '真实 DeepSeek 返回的导演分析。'
      }
    });
    expect(JSON.stringify(output)).not.toContain('sk-test-deepseek');
  });
});
