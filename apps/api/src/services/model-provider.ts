import type { ModelProviderId, PromptSkillContext } from '@aidir/core';

export type ModelProviderMode = 'mock' | 'live' | 'live_optional';
export type ModelProviderStatus = 'succeeded' | 'fallback' | 'failed';
export type ModelProviderErrorClass =
  | 'none'
  | 'missing_api_key'
  | 'invalid_api_key'
  | 'timeout'
  | 'rate_limited'
  | 'provider_error'
  | 'unsupported_provider';

export type ModelProviderUsage = {
  inputTokens: number;
  outputTokens: number;
};

export type ModelProviderCost = {
  estimatedUsd: number;
};

export type ProviderInput = {
  taskType: string;
  providerId: ModelProviderId;
  modelName: string;
  mode?: ModelProviderMode | undefined;
  parameters: Record<string, unknown>;
  skillContexts?: PromptSkillContext[] | undefined;
  scriptExcerpt: string;
  shot: {
    shotId: string;
    primaryAction: string;
    dramaticQuestion: string;
  };
};

export type ProviderOutput = {
  providerId: ModelProviderId;
  modelName: string;
  adapterName: string;
  adapterProtocol: 'mock' | 'openai_responses' | 'openai_chat_completions';
  executionMode: 'mock' | 'missing_key_fallback' | 'configured_adapter_stub' | 'live_api' | 'live_api_failed_fallback';
  mode: ModelProviderMode;
  status: ModelProviderStatus;
  errorClass: ModelProviderErrorClass;
  safeMessage: string;
  retryable: boolean;
  usage: ModelProviderUsage;
  cost: ModelProviderCost;
  apiKeyEnvVar: string | null;
  endpointUrl: string | null;
  responseId: string | null;
  warnings: string[];
  tokenInput: number;
  tokenOutput: number;
  content: Record<string, string>;
};

export interface ModelProvider {
  generate(input: ProviderInput): Promise<ProviderOutput>;
}

export class MockProvider implements ModelProvider {
  constructor(private readonly modelName = 'mock-director-v1') {}

  async generate(input: ProviderInput): Promise<ProviderOutput> {
    const skillContextBlock = renderSkillContextBlock(input.skillContexts);
    const skillConstraintLine = renderSkillConstraintLine(input.skillContexts);

    return {
      providerId: 'mock',
      modelName: this.modelName,
      adapterName: 'mock-provider',
      adapterProtocol: 'mock',
      executionMode: 'mock',
      mode: 'mock',
      status: 'succeeded',
      errorClass: 'none',
      safeMessage: 'MockProvider 已生成确定性导演分析。',
      retryable: false,
      usage: { inputTokens: 0, outputTokens: 0 },
      cost: { estimatedUsd: 0 },
      apiKeyEnvVar: null,
      endpointUrl: null,
      responseId: null,
      warnings: [],
      tokenInput: 120,
      tokenOutput: 420,
      content: {
        directorAnalysis: [
          `这个镜头存在的原因：${input.shot.dramaticQuestion}`,
          skillContextBlock
        ].filter(Boolean).join('\n'),
        actorBlocking: [
          `演员先吸气并停顿，让身体重量和视线变化暴露这个动作里的犹豫：${input.shot.primaryAction}`,
          skillConstraintLine
        ].filter(Boolean).join('\n'),
        staging: '演员位于画面左三分之一，目标物保持在画面右侧，人物和目标之间留出可读距离。',
        cameraPlan: '中景、平视机位，缓慢向前推进，只保留一个主要摄影运动。',
        lightingPlan: '使用有动机的窗光作为主光，并用走廊实景漏光解释人物边缘和地面反射。',
        soundPlan: '仅保留同期声：呼吸、衣料摩擦、房间底噪和最轻微的手部动作声。',
        axisPlan: '保持从左到右的银幕方向，角色视线始终指向同一个目标物，不反转轴线。'
      }
    };
  }
}

function renderSkillContextBlock(skillContexts: PromptSkillContext[] | undefined): string {
  if (!skillContexts?.length) {
    return '';
  }

  return [
    '【参与分析Skill】',
    ...skillContexts.map((skill) =>
      [
        `${skill.name}（${skill.category} · v${skill.version}）`,
        `适用说明：${skill.description}`,
        `约束：${skill.prompt}`
      ].join('\n')
    )
  ].join('\n');
}

function renderSkillConstraintLine(skillContexts: PromptSkillContext[] | undefined): string {
  if (!skillContexts?.length) {
    return '';
  }

  return `Skill表演与调度约束：${skillContexts.map((skill) => skill.prompt).join('\n')}`;
}

class CompatibleLlmProvider implements ModelProvider {
  constructor(
    private readonly config: {
      providerId: Exclude<ModelProviderId, 'mock'>;
      modelName: string;
      adapterName: string;
      adapterProtocol: 'openai_responses' | 'openai_chat_completions';
      apiKeyEnvVar: string;
      baseUrlEnvVar: string;
      defaultBaseUrl: string;
      endpointPath: string;
    }
  ) {}

  async generate(input: ProviderInput): Promise<ProviderOutput> {
    const apiKey = process.env[this.config.apiKeyEnvVar]?.trim();
    const mockOutput = await new MockProvider(input.modelName).generate({
      ...input,
      providerId: 'mock'
    });

    if (!apiKey) {
      const safeMessage = `${providerDisplayName(this.config.providerId)} API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。`;

      return {
        ...mockOutput,
        providerId: this.config.providerId,
        modelName: this.config.modelName,
        adapterName: this.config.adapterName,
        adapterProtocol: this.config.adapterProtocol,
        executionMode: 'missing_key_fallback',
        mode: 'mock',
        status: 'fallback',
        errorClass: 'missing_api_key',
        safeMessage,
        retryable: false,
        usage: { inputTokens: 0, outputTokens: 0 },
        cost: { estimatedUsd: 0 },
        apiKeyEnvVar: this.config.apiKeyEnvVar,
        endpointUrl: this.endpointUrl(),
        responseId: null,
        warnings: [
          safeMessage,
          `${this.config.apiKeyEnvVar} is not configured; used deterministic mock output while preserving provider provenance.`
        ]
      };
    }

    if (isLiveModeEnabled()) {
      try {
        return await this.generateLive(input, apiKey);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'unknown live provider error';
        const errorClass = classifyProviderError(message);
        const safeMessage = `${providerDisplayName(this.config.providerId)} 模型调用失败，已切换到 MockProvider 以保留 generation_run 记录。`;

        return {
          ...mockOutput,
          providerId: this.config.providerId,
          modelName: this.config.modelName,
          adapterName: this.config.adapterName,
          adapterProtocol: this.config.adapterProtocol,
          executionMode: 'live_api_failed_fallback',
          mode: 'mock',
          status: 'fallback',
          errorClass,
          safeMessage,
          retryable: isRetryableProviderError(errorClass),
          usage: { inputTokens: 0, outputTokens: 0 },
          cost: { estimatedUsd: 0 },
          apiKeyEnvVar: this.config.apiKeyEnvVar,
          endpointUrl: this.endpointUrl(),
          responseId: null,
          warnings: [
            `${safeMessage} 原因：${message}`
          ]
        };
      }
    }

    const safeMessage = `${providerDisplayName(this.config.providerId)} API Key 已配置，但 AIDIR_LLM_LIVE_MODE 未开启，已使用 MockProvider 保留可回放输出。`;

    return {
      ...mockOutput,
      providerId: this.config.providerId,
      modelName: this.config.modelName,
      adapterName: this.config.adapterName,
      adapterProtocol: this.config.adapterProtocol,
      executionMode: 'configured_adapter_stub',
      mode: 'mock',
      status: 'fallback',
      errorClass: 'none',
      safeMessage,
      retryable: false,
      usage: { inputTokens: 0, outputTokens: 0 },
      cost: { estimatedUsd: 0 },
      apiKeyEnvVar: this.config.apiKeyEnvVar,
      endpointUrl: this.endpointUrl(),
      responseId: null,
      warnings: [safeMessage]
    };
  }

  private endpointUrl() {
    return joinUrl(process.env[this.config.baseUrlEnvVar]?.trim() || this.config.defaultBaseUrl, this.config.endpointPath);
  }

  private async generateLive(input: ProviderInput, apiKey: string): Promise<ProviderOutput> {
    const endpointUrl = this.endpointUrl();
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify(this.requestBody(input))
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const responseText =
      this.config.adapterProtocol === 'openai_responses'
        ? readOpenAiResponseText(payload)
        : readChatCompletionText(payload);
    const content = parseProviderContent(responseText);
    const usage = readUsage(payload, this.config.adapterProtocol);

    return {
      providerId: this.config.providerId,
      modelName: this.config.modelName,
      adapterName: this.config.adapterName,
      adapterProtocol: this.config.adapterProtocol,
      executionMode: 'live_api',
      mode: 'live',
      status: 'succeeded',
      errorClass: 'none',
      safeMessage: `${providerDisplayName(this.config.providerId)} 调用成功，已记录 usage 和 generation_run。`,
      retryable: false,
      usage: { inputTokens: usage.tokenInput, outputTokens: usage.tokenOutput },
      cost: { estimatedUsd: 0 },
      apiKeyEnvVar: this.config.apiKeyEnvVar,
      endpointUrl,
      responseId: typeof payload.id === 'string' ? payload.id : null,
      warnings: [],
      tokenInput: usage.tokenInput,
      tokenOutput: usage.tokenOutput,
      content
    };
  }

  private requestBody(input: ProviderInput) {
    const prompt = buildDirectorPackagePrompt(input);
    const temperature = typeof input.parameters.temperature === 'number' ? input.parameters.temperature : undefined;
    const maxOutputTokens =
      typeof input.parameters.maxOutputTokens === 'number' ? input.parameters.maxOutputTokens : undefined;

    if (this.config.adapterProtocol === 'openai_responses') {
      return {
        model: this.config.modelName,
        ...(temperature !== undefined ? { temperature } : {}),
        ...(maxOutputTokens !== undefined ? { max_output_tokens: maxOutputTokens } : {}),
        input: [
          { role: 'developer', content: prompt.system },
          { role: 'user', content: prompt.user }
        ]
      };
    }

    return {
      model: this.config.modelName,
      ...(temperature !== undefined ? { temperature } : {}),
      ...(maxOutputTokens !== undefined ? { max_tokens: maxOutputTokens } : {}),
      response_format: { type: 'json_object' },
      stream: false,
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user }
      ]
    };
  }
}

export function createModelProvider(input: {
  providerId: string;
  modelName: string;
}): ModelProvider {
  if (input.providerId === 'openai') {
    return new CompatibleLlmProvider({
      providerId: 'openai',
      modelName: input.modelName,
      adapterName: 'openai-compatible-adapter',
      adapterProtocol: 'openai_responses',
      apiKeyEnvVar: 'OPENAI_API_KEY',
      baseUrlEnvVar: 'OPENAI_BASE_URL',
      defaultBaseUrl: 'https://api.openai.com/v1',
      endpointPath: '/responses'
    });
  }

  if (input.providerId === 'deepseek') {
    return new CompatibleLlmProvider({
      providerId: 'deepseek',
      modelName: input.modelName,
      adapterName: 'deepseek-compatible-adapter',
      adapterProtocol: 'openai_chat_completions',
      apiKeyEnvVar: 'DEEPSEEK_API_KEY',
      baseUrlEnvVar: 'DEEPSEEK_BASE_URL',
      defaultBaseUrl: 'https://api.deepseek.com',
      endpointPath: '/chat/completions'
    });
  }

  return new MockProvider(input.modelName);
}

function isLiveModeEnabled() {
  const value = process.env.AIDIR_LLM_LIVE_MODE?.trim().toLowerCase();
  return value === '1' || value === 'true' || value === 'yes' || value === 'on';
}

function providerDisplayName(providerId: string): string {
  if (providerId === 'openai') return 'OpenAI';
  if (providerId === 'deepseek') return 'DeepSeek';
  return providerId;
}

function classifyProviderError(message: string): ModelProviderErrorClass {
  const normalized = message.toLowerCase();

  if (normalized.includes('401') || normalized.includes('403') || normalized.includes('unauthorized')) {
    return 'invalid_api_key';
  }

  if (normalized.includes('timeout') || normalized.includes('abort')) {
    return 'timeout';
  }

  if (normalized.includes('429') || normalized.includes('rate')) {
    return 'rate_limited';
  }

  return 'provider_error';
}

function isRetryableProviderError(errorClass: ModelProviderErrorClass): boolean {
  return errorClass === 'timeout' || errorClass === 'rate_limited' || errorClass === 'provider_error';
}

function joinUrl(baseUrl: string, path: string) {
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

function buildDirectorPackagePrompt(input: ProviderInput) {
  const skillContexts = input.skillContexts?.length
    ? input.skillContexts
        .map((skill) => `- ${skill.name} (${skill.category} v${skill.version}): ${skill.prompt}`)
        .join('\n')
    : 'No bound skills.';

  return {
    system: [
      'You are the AI Director OS provider adapter.',
      'Return JSON only. Use these keys exactly: directorAnalysis, actorBlocking, staging, cameraPlan, lightingPlan, soundPlan, axisPlan.',
      'Every value must be Chinese, concrete, executable, and suitable for a shot-by-shot director workflow.',
      'Do not include image or video generation instructions outside the text planning package.'
    ].join('\n'),
    user: [
      `Task: ${input.taskType}`,
      `Shot ID: ${input.shot.shotId}`,
      `Script excerpt: ${input.scriptExcerpt}`,
      `Primary action: ${input.shot.primaryAction}`,
      `Dramatic question: ${input.shot.dramaticQuestion}`,
      `Parameters: ${JSON.stringify(input.parameters)}`,
      `Skill contexts:\n${skillContexts}`
    ].join('\n')
  };
}

function readOpenAiResponseText(payload: Record<string, unknown>): string {
  if (typeof payload.output_text === 'string') {
    return payload.output_text;
  }

  const output = Array.isArray(payload.output) ? payload.output : [];

  for (const item of output) {
    if (!item || typeof item !== 'object') continue;
    const content = Array.isArray((item as { content?: unknown }).content) ? (item as { content: unknown[] }).content : [];

    for (const contentItem of content) {
      if (!contentItem || typeof contentItem !== 'object') continue;
      const text = (contentItem as { text?: unknown }).text;

      if (typeof text === 'string') {
        return text;
      }
    }
  }

  return '{}';
}

function readChatCompletionText(payload: Record<string, unknown>): string {
  const choices = Array.isArray(payload.choices) ? payload.choices : [];
  const firstChoice = choices[0];

  if (!firstChoice || typeof firstChoice !== 'object') {
    return '{}';
  }

  const message = (firstChoice as { message?: unknown }).message;

  if (!message || typeof message !== 'object') {
    return '{}';
  }

  const content = (message as { content?: unknown }).content;
  return typeof content === 'string' ? content : '{}';
}

function parseProviderContent(responseText: string): Record<string, string> {
  try {
    const parsed = JSON.parse(responseText) as Record<string, unknown>;
    const requiredKeys = [
      'directorAnalysis',
      'actorBlocking',
      'staging',
      'cameraPlan',
      'lightingPlan',
      'soundPlan',
      'axisPlan'
    ];

    return Object.fromEntries(
      requiredKeys.map((key) => [key, typeof parsed[key] === 'string' ? parsed[key] : `Live provider omitted ${key}.`])
    );
  } catch {
    return {
      directorAnalysis: responseText,
      actorBlocking: 'Live provider returned non-JSON text; actor blocking requires manual review.',
      staging: 'Live provider returned non-JSON text; staging requires manual review.',
      cameraPlan: 'Live provider returned non-JSON text; camera plan requires manual review.',
      lightingPlan: 'Live provider returned non-JSON text; lighting plan requires manual review.',
      soundPlan: 'Live provider returned non-JSON text; sound plan requires manual review.',
      axisPlan: 'Live provider returned non-JSON text; axis plan requires manual review.'
    };
  }
}

function readUsage(
  payload: Record<string, unknown>,
  adapterProtocol: 'openai_responses' | 'openai_chat_completions'
): { tokenInput: number; tokenOutput: number } {
  const usage = payload.usage && typeof payload.usage === 'object' ? (payload.usage as Record<string, unknown>) : {};

  if (adapterProtocol === 'openai_responses') {
    return {
      tokenInput: typeof usage.input_tokens === 'number' ? usage.input_tokens : 0,
      tokenOutput: typeof usage.output_tokens === 'number' ? usage.output_tokens : 0
    };
  }

  return {
    tokenInput: typeof usage.prompt_tokens === 'number' ? usage.prompt_tokens : 0,
    tokenOutput: typeof usage.completion_tokens === 'number' ? usage.completion_tokens : 0
  };
}
