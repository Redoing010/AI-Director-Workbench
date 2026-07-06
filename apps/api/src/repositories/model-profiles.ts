import type { ModelProfile, ModelProviderId } from '@aidir/core';

type ModelProfileDefinition = Omit<ModelProfile, 'apiKeyStatus'>;

const defaultModelProfileDefinitions: ModelProfileDefinition[] = [
  {
    modelProfileId: 'model_openai_gpt_54',
    providerId: 'openai',
    providerLabel: 'GPT',
    modelName: 'gpt-5.4',
    displayName: 'GPT 5.4',
    taskTypes: ['director_analysis', 'shot_package', 'prompt_package', 'final_prompt', 'creative_intake_analysis'],
    capabilities: ['结构化导演分析', '表演与调度建议', '最终提示词包'],
    supportedParameters: ['temperature', 'maxOutputTokens'],
    defaultParameters: {
      temperature: 0.35,
      maxOutputTokens: 2400
    },
    apiKeyEnvVar: 'OPENAI_API_KEY',
    baseUrlEnvVar: 'OPENAI_BASE_URL',
    defaultBaseUrl: 'https://api.openai.com/v1',
    endpointPath: '/responses',
    liveModeEnvVar: 'AIDIR_LLM_LIVE_MODE',
    enabled: true
  },
  {
    modelProfileId: 'model_deepseek_v3',
    providerId: 'deepseek',
    providerLabel: 'DeepSeek',
    modelName: 'deepseek-v3',
    displayName: 'DeepSeek V3',
    taskTypes: ['director_analysis', 'shot_package', 'prompt_package', 'final_prompt', 'creative_intake_analysis'],
    capabilities: ['中文导演分析', '长文本结构化拆解', '最终提示词包'],
    supportedParameters: ['temperature', 'maxOutputTokens'],
    defaultParameters: {
      temperature: 0.3,
      maxOutputTokens: 2200
    },
    apiKeyEnvVar: 'DEEPSEEK_API_KEY',
    baseUrlEnvVar: 'DEEPSEEK_BASE_URL',
    defaultBaseUrl: 'https://api.deepseek.com',
    endpointPath: '/chat/completions',
    liveModeEnvVar: 'AIDIR_LLM_LIVE_MODE',
    enabled: true
  },
  {
    modelProfileId: 'model_mock_director_v1',
    providerId: 'mock',
    providerLabel: 'MockProvider',
    modelName: 'mock-director-v1',
    displayName: 'Mock Director v1',
    taskTypes: ['director_analysis', 'shot_package', 'prompt_package', 'final_prompt', 'creative_intake_analysis'],
    capabilities: ['本地占位分析', '无 API Key 演示', 'generation_run 结构验证'],
    supportedParameters: ['temperature'],
    defaultParameters: {
      temperature: 0.2
    },
    apiKeyEnvVar: null,
    baseUrlEnvVar: null,
    defaultBaseUrl: null,
    endpointPath: null,
    liveModeEnvVar: null,
    enabled: true
  }
];

export type ModelProfileFilters = {
  providerId?: ModelProviderId | undefined;
  enabled?: boolean | undefined;
};

export type FindModelProfileInput = {
  providerId: ModelProviderId;
  modelName: string;
  taskType?: string | undefined;
};

export type ModelProfileRepository = {
  list(filters?: ModelProfileFilters): ModelProfile[];
  find(input: FindModelProfileInput): ModelProfile | null;
};

function resolveApiKeyStatus(apiKeyEnvVar: string | null): ModelProfile['apiKeyStatus'] {
  if (!apiKeyEnvVar) {
    return 'not_required';
  }

  return process.env[apiKeyEnvVar]?.trim() ? 'configured' : 'missing';
}

export class MemoryModelProfileRepository implements ModelProfileRepository {
  constructor(private readonly definitions: ModelProfileDefinition[] = defaultModelProfileDefinitions) {}

  list(filters: ModelProfileFilters = {}): ModelProfile[] {
    return this.definitions
      .filter((profile) => {
        if (filters.providerId && profile.providerId !== filters.providerId) return false;
        if (filters.enabled !== undefined && profile.enabled !== filters.enabled) return false;
        return true;
      })
      .map((profile) => ({
        ...profile,
        apiKeyStatus: resolveApiKeyStatus(profile.apiKeyEnvVar)
      }));
  }

  find(input: FindModelProfileInput): ModelProfile | null {
    return (
      this.list({ providerId: input.providerId, enabled: true }).find(
        (profile) =>
          profile.modelName === input.modelName &&
          (!input.taskType || profile.taskTypes.includes(input.taskType))
      ) ?? null
    );
  }
}
