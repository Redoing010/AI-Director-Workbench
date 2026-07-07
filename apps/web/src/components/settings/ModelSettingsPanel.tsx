'use client';

import { useEffect, useState } from 'react';
import type { ModelProfile, UserPreference } from '@aidir/core';
import { apiGet, apiPatch } from '../../lib/api';

const fallbackProfiles: ModelProfile[] = [
  {
    modelProfileId: 'model_openai_gpt_54',
    providerId: 'openai',
    providerLabel: 'GPT',
    modelName: 'gpt-5.4',
    displayName: 'GPT 5.4',
    taskTypes: ['director_analysis', 'prompt_package'],
    capabilities: ['结构化导演分析', '最终提示词包'],
    supportedParameters: ['temperature', 'maxOutputTokens'],
    defaultParameters: { temperature: 0.35 },
    apiKeyEnvVar: 'OPENAI_API_KEY',
    apiKeyStatus: 'missing',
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
    taskTypes: ['director_analysis', 'prompt_package'],
    capabilities: ['中文导演分析', '最终提示词包'],
    supportedParameters: ['temperature', 'maxOutputTokens'],
    defaultParameters: { temperature: 0.3 },
    apiKeyEnvVar: 'DEEPSEEK_API_KEY',
    apiKeyStatus: 'missing',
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
    taskTypes: ['director_analysis', 'prompt_package'],
    capabilities: ['本地占位分析'],
    supportedParameters: ['temperature'],
    defaultParameters: { temperature: 0.2 },
    apiKeyEnvVar: null,
    apiKeyStatus: 'not_required',
    baseUrlEnvVar: null,
    defaultBaseUrl: null,
    endpointPath: null,
    liveModeEnvVar: null,
    enabled: true
  }
];

const fallbackPreference: UserPreference = {
  userPreferenceId: 'pref_workspace_demo_user_demo',
  workspaceId: 'workspace_demo',
  userId: 'user_demo',
  locale: 'zh-CN',
  defaultProviderId: 'mock',
  defaultModelName: 'mock-director-v1',
  defaultPromptFormat: 'general',
  settings: {},
  createdAt: '2026-07-05T00:00:00.000Z',
  updatedAt: '2026-07-05T00:00:00.000Z'
};

const promptFormatLabels: Record<UserPreference['defaultPromptFormat'], string> = {
  general: '通用视频提示词',
  runway: 'Runway 风格',
  kling: 'Kling 风格',
  pika: 'Pika 风格',
  sora: 'Sora 风格',
  midjourney_video: 'Midjourney 视频风格',
  custom: '自定义模型风格'
};
const promptFormatOptions = Object.entries(promptFormatLabels) as Array<
  [UserPreference['defaultPromptFormat'], string]
>;

function keyStatusLabel(status: ModelProfile['apiKeyStatus']) {
  if (status === 'configured') return 'API Key 已配置';
  if (status === 'not_required') return '无需 API Key';
  return 'API Key 未配置';
}

function isUserPreference(input: unknown): input is UserPreference {
  return Boolean(
    input &&
      typeof input === 'object' &&
      'userPreferenceId' in input &&
      'defaultProviderId' in input &&
      'defaultModelName' in input &&
      'defaultPromptFormat' in input
  );
}

export function ModelSettingsPanel() {
  const [profiles, setProfiles] = useState<ModelProfile[]>(fallbackProfiles);
  const [preference, setPreference] = useState<UserPreference>(fallbackPreference);
  const [status, setStatus] = useState('正在读取模型配置');
  const [draftProviderId, setDraftProviderId] = useState<UserPreference['defaultProviderId']>(
    fallbackPreference.defaultProviderId
  );
  const [draftModelName, setDraftModelName] = useState(fallbackPreference.defaultModelName);
  const [draftPromptFormat, setDraftPromptFormat] = useState<UserPreference['defaultPromptFormat']>(
    fallbackPreference.defaultPromptFormat
  );
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const selectedProfile =
    profiles.find(
      (profile) => profile.providerId === preference.defaultProviderId && profile.modelName === preference.defaultModelName
    ) ?? null;
  const selectedModelLabel = selectedProfile
    ? `${selectedProfile.providerLabel} · ${selectedProfile.modelName}`
    : `${preference.defaultProviderId} · ${preference.defaultModelName}`;
  const enabledProfiles = profiles.filter((profile) => profile.enabled);
  const providerOptions = Array.from(
    new Map(enabledProfiles.map((profile) => [profile.providerId, profile.providerLabel])).entries()
  );
  const modelOptions = enabledProfiles.filter((profile) => profile.providerId === draftProviderId);

  useEffect(() => {
    let isMounted = true;

    async function loadProfiles() {
      try {
        const nextProfiles = await apiGet<ModelProfile[]>('/api/model-profiles');

        if (!isMounted) return;

        setProfiles(nextProfiles.length > 0 ? nextProfiles : fallbackProfiles);
        setStatus('模型配置已连接');
      } catch {
        if (!isMounted) return;

        setProfiles(fallbackProfiles);
        setStatus('模型配置读取失败，已使用本地默认档案');
      }
    }

    void loadProfiles();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadPreference() {
      try {
        const nextPreference = await apiGet<unknown>('/api/user-preferences?workspaceId=workspace_demo&userId=user_demo');

        if (!isMounted) return;

        setPreference(isUserPreference(nextPreference) ? nextPreference : fallbackPreference);
      } catch {
        if (!isMounted) return;

        setPreference(fallbackPreference);
      }
    }

    void loadPreference();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setDraftProviderId(preference.defaultProviderId);
    setDraftModelName(preference.defaultModelName);
    setDraftPromptFormat(preference.defaultPromptFormat);
  }, [preference.defaultProviderId, preference.defaultModelName, preference.defaultPromptFormat]);

  function handleProviderChange(providerId: string) {
    const nextProviderId = providerId as UserPreference['defaultProviderId'];
    const nextModelName =
      enabledProfiles.find((profile) => profile.providerId === nextProviderId)?.modelName ?? draftModelName;

    setDraftProviderId(nextProviderId);
    setDraftModelName(nextModelName);
    setSaveStatus(null);
  }

  async function handleSavePreference() {
    setSaveStatus('正在保存模型偏好');

    try {
      const nextPreference = await apiPatch<UserPreference>('/api/user-preferences', {
        workspaceId: preference.workspaceId,
        userId: preference.userId,
        locale: preference.locale,
        defaultProviderId: draftProviderId,
        defaultModelName: draftModelName,
        defaultPromptFormat: draftPromptFormat
      });

      setPreference(nextPreference);
      setSaveStatus('模型偏好已保存');
    } catch {
      setSaveStatus('模型偏好保存失败，请检查 API 或稍后重试');
    }
  }

  return (
    <section className="settings-board" aria-label="模型配置">
      <header className="skill-library-header">
        <div>
          <p className="eyebrow">Settings</p>
          <h1>设置</h1>
        </div>
        <span>{status}</span>
      </header>

      <section className="settings-section" aria-label="用户偏好">
        <h2>用户偏好</h2>
        <div aria-label="当前偏好摘要" className="settings-check-grid">
          <article>
            <strong>默认模型</strong>
            <p>{selectedModelLabel}</p>
          </article>
          <article>
            <strong>默认输出格式</strong>
            <p>{promptFormatLabels[preference.defaultPromptFormat]}</p>
          </article>
          <article>
            <strong>界面语言</strong>
            <p>{preference.locale}</p>
          </article>
        </div>
        <div className="settings-preference-form" aria-label="模型偏好表单">
          <label>
            默认 Provider
            <select
              aria-label="默认 Provider"
              onChange={(event) => handleProviderChange(event.currentTarget.value)}
              value={draftProviderId}
            >
              {providerOptions.map(([providerId, providerLabel]) => (
                <option key={providerId} value={providerId}>
                  {providerLabel}
                </option>
              ))}
            </select>
          </label>
          <label>
            默认 Model
            <input
              aria-label="默认 Model"
              list="settings-default-model-options"
              onChange={(event) => {
                setDraftModelName(event.currentTarget.value);
                setSaveStatus(null);
              }}
              value={draftModelName}
            />
            <datalist id="settings-default-model-options">
              {modelOptions.map((profile) => (
                <option key={profile.modelProfileId} value={profile.modelName}>
                  {profile.modelName}
                </option>
              ))}
            </datalist>
          </label>
          <label>
            默认输出格式
            <select
              aria-label="默认输出格式"
              onChange={(event) => {
                setDraftPromptFormat(event.currentTarget.value as UserPreference['defaultPromptFormat']);
                setSaveStatus(null);
              }}
              value={draftPromptFormat}
            >
              {promptFormatOptions.map(([format, label]) => (
                <option key={format} value={format}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button className="primary-action" onClick={() => void handleSavePreference()}>
            保存模型偏好
          </button>
        </div>
        {saveStatus ? <p className="inline-success">{saveStatus}</p> : null}
      </section>

      <section className="settings-section">
        <h2>通用模型配置</h2>
        <div className="settings-model-grid">
          {profiles.map((profile) => (
            <article className="settings-model-card" key={profile.modelProfileId}>
              <div>
                <p className="eyebrow">{profile.providerLabel}</p>
                <h3>{profile.displayName}</h3>
              </div>
              <dl>
                <div><dt>Provider</dt><dd>{profile.providerId}</dd></div>
                <div><dt>Model</dt><dd>{profile.modelName}</dd></div>
                <div><dt>API Key</dt><dd>{profile.apiKeyEnvVar ?? '不需要'}</dd></div>
                <div><dt>状态</dt><dd>{keyStatusLabel(profile.apiKeyStatus)}</dd></div>
                <div><dt>Base URL Env</dt><dd>{profile.baseUrlEnvVar ?? '不需要'}</dd></div>
                <div><dt>默认 Base URL</dt><dd>{profile.defaultBaseUrl ?? '本地 MockProvider'}</dd></div>
                <div><dt>Endpoint Path</dt><dd>{profile.endpointPath ?? '不需要'}</dd></div>
                <div><dt>真实调用开关</dt><dd>{profile.liveModeEnvVar ?? '不需要'}</dd></div>
                <div><dt>能力</dt><dd>{profile.capabilities.join('、')}</dd></div>
                <div><dt>参数</dt><dd>{profile.supportedParameters.join('、')}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <h2>阿里云部署需求清单</h2>
        <div className="settings-check-grid">
          <article>
            <strong>ECS + Docker Compose</strong>
            <p>运行 Next.js Web、Fastify API 和后续 worker。</p>
          </article>
          <article>
            <strong>RDS PostgreSQL</strong>
            <p>保存 Project、Skill、ModelProfile、generation_run、版本和历史记录。</p>
          </article>
          <article>
            <strong>环境变量</strong>
            <p>通过部署环境注入 OPENAI_API_KEY、DEEPSEEK_API_KEY，不写入代码仓库。</p>
          </article>
        </div>
      </section>

      <section className="settings-section">
        <h2>模型接入策略</h2>
        <div className="settings-check-grid">
          <article>
            <strong>无 API Key 时</strong>
            <p>未配置 API Key 时，系统会使用 MockProvider，但仍记录 provider、model、参数和 generation_run。</p>
            <p>GPT、DeepSeek 会走 provider adapter 的 missing_key_fallback，保留 endpoint 和可复盘的运行证据。</p>
          </article>
          <article>
            <strong>真实调用开关</strong>
            <p>只有设置 AIDIR_LLM_LIVE_MODE=true 后才会尝试真实模型调用；未开启时即使配置 API Key，也会保持 configured_adapter_stub。</p>
          </article>
          <article>
            <strong>兼容端点</strong>
            <p>OPENAI_BASE_URL、DEEPSEEK_BASE_URL 可覆盖兼容端点，方便在阿里云网关、代理或私有兼容服务后接入。</p>
          </article>
        </div>
      </section>
    </section>
  );
}
