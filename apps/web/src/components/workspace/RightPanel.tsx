'use client';

import { useEffect, useRef, useState } from 'react';
import {
  compilePromptPackage,
  evaluateShotPackageReadiness,
  evaluateSkillQuality,
  runPromptPackageQa,
  type ModelProfile,
  type PromptPackage,
  type PromptTemplate,
  type QaReport,
  type Skill,
  type ShotProductionPackage
} from '@aidir/core';
import type {
  AnalysisHistoryItem,
  GenerationRunDetail,
  GenerationRequestSnapshot,
  GeneratedPromptHistoryItem,
  ModelProviderId,
  ProjectMetadata,
  SkillBindingItem,
  ShotExportSnapshot,
  ShotGovernanceSnapshot
} from './WorkspaceShell';
import { promptHistoryDisplayLabel } from '../../lib/prompt-history';
import { PromptVersionDiffSummary } from './PromptVersionDiffSummary';

type RightPanelProps = {
  currentShotCompleteness: number;
  currentShotLabel: string;
  currentShotPackage: ShotProductionPackage;
  projectMetadata?: ProjectMetadata | undefined;
  providerId: ModelProviderId;
  modelName: string;
  latestRunId: string | null;
  latestInputSnapshotId: string | null;
  latestGeneratedPromptId: string | null;
  latestAnalysisResultId: string | null;
  latestGenerationRunDetail: GenerationRunDetail | null;
  generationRunHistory: GenerationRunDetail[];
  latestFinalPromptPackage: PromptPackage | null;
  latestGovernanceSnapshot: ShotGovernanceSnapshot | null;
  latestExportSnapshot: ShotExportSnapshot | null;
  lockedPromptFieldLabels: string[];
  modelProfiles: ModelProfile[];
  modelParameterValues: Record<string, number>;
  promptTemplates: PromptTemplate[];
  availableSkills: Skill[];
  skillBindings: SkillBindingItem[];
  boundSkillIds: string[];
  boundSkillLabels: string[];
  skillBindingStatus: string;
  analysisHistory: AnalysisHistoryItem[];
  analysisHistoryStatus: string;
  promptHistory: GeneratedPromptHistoryItem[];
  historyStatus: string;
  isGenerating: boolean;
  isExporting: boolean;
  isOptimizingSkill: boolean;
  onProviderChange: (providerId: ModelProviderId) => void;
  onModelChange: (modelName: string) => void;
  onModelParameterChange: (parameterName: string, value: number) => void;
  onRunAnalysis: (request: Omit<GenerationRequestSnapshot, 'requestId'>) => void;
  onGenerateFinalPrompt: (request: Omit<GenerationRequestSnapshot, 'requestId'>) => void;
  onOutputFinalPromptOnly: (request: Omit<GenerationRequestSnapshot, 'requestId'>) => void;
  onBindSkill: (skillId: string) => void;
  onOptimizeSkill: (skillId: string) => void;
  onReplenishMissingFields: (missingItems: string[]) => void;
  onRestorePromptVersion: (prompt: GeneratedPromptHistoryItem) => void;
  onUnbindSkill: (bindingId: string) => void;
};

const modelOptionsByProvider: Record<ModelProviderId, { value: string; label: string }[]> = {
  openai: [{ value: 'gpt-5.4', label: 'gpt-5.4' }],
  deepseek: [{ value: 'deepseek-v3', label: 'deepseek-v3' }],
  mock: [{ value: 'mock-director-v1', label: 'mock-director-v1' }]
};

function withCurrentModelOption(
  options: { value: string; label: string }[],
  currentModelName: string
): { value: string; label: string }[] {
  if (!currentModelName || options.some((option) => option.value === currentModelName)) {
    return options;
  }

  return [{ value: currentModelName, label: currentModelName }, ...options];
}

const professionalAdviceLabels = [
  { key: 'screenwriting', label: '编剧角度' },
  { key: 'directing', label: '导演角度' },
  { key: 'cinematography', label: '摄影角度' },
  { key: 'performance', label: '表演指导' },
  { key: 'storyboard', label: '分镜设计' },
  { key: 'aiVideo', label: 'AI视频生成' }
] as const;

const emptyProfessionalAdvice = {
  screenwriting: [],
  directing: [],
  cinematography: [],
  performance: [],
  storyboard: [],
  aiVideo: []
};

const inputKindLabels: Record<AnalysisHistoryItem['inputKind'], string> = {
  script: '剧本',
  storyboard: '分镜/镜头描述',
  scene_description: '场景描述',
  character_setting: '人物设定',
  shooting_requirement: '拍摄需求',
  ai_video_request: 'AI视频生成需求',
  video_prompt: '视频提示词',
  mixed_creative_text: '混合创作文本'
};

const promptFieldLabels: Record<string, string> = {
  subject: 'Subject / 主体',
  character: 'Character / 角色',
  action: 'Action / 动作',
  performance: 'Performance / 表演方式',
  blocking: 'Blocking / 演员调度',
  camera: 'Camera / 摄影机运动',
  shotType: 'Shot Type / 景别',
  lens: 'Lens / 镜头语言',
  lighting: 'Lighting / 灯光',
  environment: 'Environment / 场景',
  mood: 'Mood / 情绪',
  visualStyle: 'Visual Style / 视觉风格',
  pace: 'Pace / 节奏',
  continuity: 'Continuity / 连贯性',
  negativePrompt: 'Negative Prompt / 避免项',
  modelSpecificNotes: 'Model-specific Notes / 模型适配说明'
};

function apiKeyStatusLabel(status: ModelProfile['apiKeyStatus']) {
  if (status === 'configured') return 'API Key 已配置';
  if (status === 'not_required') return '无需 API Key';
  return 'API Key 未配置';
}

function modelParameterLabel(parameterName: string) {
  if (parameterName === 'temperature') return 'Temperature';
  if (parameterName === 'maxOutputTokens') return 'Max Output Tokens';

  return parameterName
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function modelParameterInputProps(parameterName: string) {
  if (parameterName === 'temperature') {
    return { min: 0, max: 2, step: 0.01 };
  }

  if (parameterName === 'maxOutputTokens') {
    return { min: 1, step: 1 };
  }

  return { step: 0.01 };
}

function uniqueProviderOptions(modelProfiles: ModelProfile[]) {
  const providers = new Map<ModelProviderId, string>();

  for (const profile of modelProfiles) {
    if (profile.enabled) {
      providers.set(profile.providerId, profile.providerLabel);
    }
  }

  return Array.from(providers.entries()).map(([value, label]) => ({ value, label }));
}

function deliveryStatusLabel(status: GeneratedPromptHistoryItem['deliveryStatus'] | undefined, qaStatus: string) {
  if (status === 'final' || (!status && qaStatus === 'passed')) {
    return '最终版';
  }

  return '草稿';
}

function formatLockedPromptFieldLabels(fieldKeys: GeneratedPromptHistoryItem['lockedPromptFields'] | undefined) {
  if (!fieldKeys || fieldKeys.length === 0) {
    return '未锁定';
  }

  return fieldKeys.map((fieldKey) => promptFieldLabels[fieldKey] ?? fieldKey).join('、');
}

function versionSourceLabel(source: GeneratedPromptHistoryItem['versionSource'] | undefined) {
  if (source === 'manual_edit') {
    return '人工编辑版本';
  }

  if (source === 'model_format') {
    return '模型格式版本';
  }

  return '模型生成版本';
}

function formatEditedPromptFieldLabels(fieldKeys: GeneratedPromptHistoryItem['editedPromptFields'] | undefined) {
  if (!fieldKeys || fieldKeys.length === 0) {
    return '未记录';
  }

  return fieldKeys.map((fieldKey) => promptFieldLabels[fieldKey] ?? fieldKey).join('、');
}

function formatPromptHistorySkillIds(skillIds: GeneratedPromptHistoryItem['skillIds'] | undefined) {
  return skillIds && skillIds.length > 0 ? skillIds.join('、') : '未记录';
}

function formatPromptHistoryQaSummary(qaSummary: GeneratedPromptHistoryItem['qaSummary'] | undefined) {
  if (!qaSummary || qaSummary.length === 0) {
    return '未记录';
  }

  return qaSummary
    .slice(0, 4)
    .map((check) => `${check.ruleCode}=${check.result}`)
    .join('、');
}

function skillLabel(skillId: string, skills: Skill[]) {
  return skills.find((skill) => skill.skillId === skillId)?.name ?? skillId;
}

function formatSkillConfidence(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}

type GenerationRunSkillSnapshotItem = {
  skillId: string;
  name: string;
  category: string;
  version: number;
  description?: string;
  prompt?: string;
};

function isRecord(input: unknown): input is Record<string, unknown> {
  return Boolean(input && typeof input === 'object' && !Array.isArray(input));
}

function isGenerationRunSkillSnapshotItem(input: unknown): input is GenerationRunSkillSnapshotItem {
  return (
    isRecord(input) &&
    typeof input.skillId === 'string' &&
    typeof input.name === 'string' &&
    typeof input.category === 'string' &&
    typeof input.version === 'number'
  );
}

function resolveGenerationRunSkillSnapshot(run: GenerationRunDetail | null): GenerationRunSkillSnapshotItem[] {
  const snapshot = run?.parameters?.skillContextSnapshot;

  if (!Array.isArray(snapshot)) {
    return [];
  }

  return snapshot.filter(isGenerationRunSkillSnapshotItem);
}

type ProviderExecutionEvidence = {
  mode: string;
  status: string | null;
  errorClass: string | null;
  safeMessage: string | null;
  adapterName: string;
  adapterProtocol: string;
  endpointUrl: string | null;
  responseId: string | null;
  apiKeyEnvVar: string | null;
  warnings: string[];
};

const providerExecutionParameterKeys = new Set([
  'providerExecutionMode',
  'providerMode',
  'providerStatus',
  'providerErrorClass',
  'providerSafeMessage',
  'providerRetryable',
  'providerUsage',
  'providerCost',
  'providerAdapterName',
  'providerAdapterProtocol',
  'providerEndpointUrl',
  'providerResponseId',
  'providerApiKeyEnvVar',
  'providerWarnings'
]);

function stringRunParameter(parameters: Record<string, unknown> | undefined, key: string): string | null {
  const value = parameters?.[key];

  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function stringArrayRunParameter(parameters: Record<string, unknown> | undefined, key: string): string[] {
  const value = parameters?.[key];

  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  }

  const stringValue = stringRunParameter(parameters, key);
  return stringValue ? [stringValue] : [];
}

function resolveProviderExecutionEvidence(run: GenerationRunDetail | null): ProviderExecutionEvidence | null {
  const parameters = run?.parameters;

  if (!parameters) {
    return null;
  }

  const mode = stringRunParameter(parameters, 'providerExecutionMode');
  const adapterName = stringRunParameter(parameters, 'providerAdapterName');
  const adapterProtocol = stringRunParameter(parameters, 'providerAdapterProtocol');

  if (!mode && !adapterName && !adapterProtocol) {
    return null;
  }

  return {
    mode: mode ?? '未记录',
    status: stringRunParameter(parameters, 'providerStatus'),
    errorClass: stringRunParameter(parameters, 'providerErrorClass'),
    safeMessage: stringRunParameter(parameters, 'providerSafeMessage'),
    adapterName: adapterName ?? '未记录',
    adapterProtocol: adapterProtocol ?? '未记录',
    endpointUrl: stringRunParameter(parameters, 'providerEndpointUrl'),
    responseId: stringRunParameter(parameters, 'providerResponseId'),
    apiKeyEnvVar: stringRunParameter(parameters, 'providerApiKeyEnvVar'),
    warnings: stringArrayRunParameter(parameters, 'providerWarnings')
  };
}

const lockedSectionLabels: Record<keyof ShotProductionPackage['sections'], string> = {
  directorAnalysis: '导演分析',
  actorBlocking: '表演调度',
  staging: '场面调度',
  cameraPlan: '镜头语言',
  lightingPlan: '光影设计',
  soundPlan: '同期声',
  axisPlan: '轴线连续性'
};

function formatRunParameters(parameters: Record<string, unknown> | undefined): string {
  if (!parameters) {
    return '无参数';
  }

  const entries = Object.entries(parameters).filter(([key, value]) => {
    if (key === 'skillContextSnapshot' || providerExecutionParameterKeys.has(key)) {
      return false;
    }

    return ['string', 'number', 'boolean'].includes(typeof value);
  });

  if (entries.length === 0) {
    return '无参数';
  }

  return entries.map(([key, value]) => `${key}=${String(value)}`).join(' · ');
}

function formatGenerationRunHistoryLine(run: GenerationRunDetail, fallbackProviderId: string, fallbackModelName: string): string {
  return `${run.taskType ?? 'unknown'} · ${run.providerId ?? fallbackProviderId} / ${
    run.modelName ?? fallbackModelName
  } · ${run.status ?? 'unknown'}`;
}

function resolveLockedFieldLabel(pkg: ShotProductionPackage): string {
  const lockedSections = Object.entries(pkg.sections)
    .filter(([, section]) => section.status === 'locked')
    .map(([sectionKey]) => lockedSectionLabels[sectionKey as keyof ShotProductionPackage['sections']] ?? sectionKey);

  return lockedSections.length > 0 ? lockedSections.join('、') : '未锁定';
}

function formatProjectContextSummary(projectMetadata: ProjectMetadata) {
  return [
    projectMetadata.projectType,
    projectMetadata.visualStyle,
    projectMetadata.targetPlatform
  ]
    .filter(Boolean)
    .join(' · ');
}

function formatProjectDeliverySummary(projectMetadata: ProjectMetadata) {
  return [
    projectMetadata.videoDuration,
    projectMetadata.targetAudience,
    projectMetadata.defaultModel
  ]
    .filter(Boolean)
    .join(' · ');
}

function attachRightPanelPromptQa(
  promptPackage: PromptPackage,
  options: { preserveProvidedQaStatus?: boolean } = {}
): { promptPackage: PromptPackage; qaReport: QaReport } {
  const qaReport = runPromptPackageQa(promptPackage);
  const qaStatus =
    options.preserveProvidedQaStatus && promptPackage.qaStatus !== 'pending' ? promptPackage.qaStatus : qaReport.status;

  return {
    promptPackage: {
      ...promptPackage,
      qaStatus
    },
    qaReport: {
      ...qaReport,
      status: qaStatus
    }
  };
}

function formatPromptOutputFormats(promptPackage: PromptPackage) {
  return promptPackage.modelFormats.map((format) => format.label).join('、');
}

export function RightPanel(props: RightPanelProps) {
  const providerSelectRef = useRef<HTMLSelectElement | null>(null);
  const modelSelectRef = useRef<HTMLSelectElement | null>(null);
  const pendingProviderInputValueRef = useRef<string | null>(null);
  const pendingModelInputValueRef = useRef<string | null>(null);
  const hasSyncedInitialProviderRef = useRef(false);
  const hasSyncedInitialModelRef = useRef(false);
  const [draftProviderId, setDraftProviderId] = useState<ModelProviderId>(props.providerId);
  const [draftModelName, setDraftModelName] = useState(props.modelName);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [analysisCopyStatus, setAnalysisCopyStatus] = useState<string | null>(null);
  const [comparePromptId, setComparePromptId] = useState<string | null>(null);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);
  const shotReadiness = evaluateShotPackageReadiness(props.currentShotPackage);
  const canOutputFinalPrompt = shotReadiness.requiredMissingItems.length === 0;
  const enabledModelProfiles = props.modelProfiles.filter((profile) => profile.enabled);
  const providerOptions =
    enabledModelProfiles.length > 0
      ? uniqueProviderOptions(enabledModelProfiles)
      : [
          { value: 'openai' as const, label: 'GPT' },
          { value: 'deepseek' as const, label: 'DeepSeek' },
          { value: 'mock' as const, label: 'MockProvider' }
        ];
  const currentProviderProfiles = enabledModelProfiles.filter((profile) => profile.providerId === draftProviderId);
  const currentModelOptions = withCurrentModelOption(
    currentProviderProfiles.length > 0
      ? currentProviderProfiles.map((profile) => ({ value: profile.modelName, label: profile.displayName }))
      : modelOptionsByProvider[draftProviderId] ?? [],
    draftModelName
  );
  const currentModelProfile =
    currentProviderProfiles.find((profile) => profile.modelName === draftModelName) ?? currentProviderProfiles[0] ?? null;
  const editableModelParameters = (currentModelProfile?.supportedParameters ?? []).filter(
    (parameterName) => typeof props.modelParameterValues[parameterName] === 'number'
  );
  const currentPromptTemplate =
    props.promptTemplates.find(
      (template) => template.taskType === 'prompt_package' && template.targetModelFamily === 'text_to_video_prompt_package'
    ) ??
    props.promptTemplates[0] ??
    null;
  const selectedComparePrompt = comparePromptId
    ? props.promptHistory.find((prompt) => prompt.generatedPromptId === comparePromptId) ?? null
    : null;
  const selectedAnalysisResult = selectedAnalysisId
    ? props.analysisHistory.find((result) => result.analysisResultId === selectedAnalysisId) ?? null
    : null;
  const rightPanelPromptSource =
    props.latestFinalPromptPackage ?? compilePromptPackage(props.currentShotPackage, { targetModelName: props.modelName });
  const rightPanelPromptQaResult = attachRightPanelPromptQa(rightPanelPromptSource, {
    preserveProvidedQaStatus: Boolean(props.latestFinalPromptPackage)
  });
  const rightPanelPromptPackage = rightPanelPromptQaResult.promptPackage;
  const rightPanelPromptQaReport = rightPanelPromptQaResult.qaReport;
  const hasSavedRightPanelPrompt = Boolean(props.latestFinalPromptPackage);
  const latestAnalysisResult = props.latestAnalysisResultId
    ? props.analysisHistory.find((result) => result.analysisResultId === props.latestAnalysisResultId) ?? null
    : props.analysisHistory[0] ?? null;
  const latestAnalysisPriorityFixes =
    latestAnalysisResult && latestAnalysisResult.priorityFixes && latestAnalysisResult.priorityFixes.length > 0
      ? latestAnalysisResult.priorityFixes
      : latestAnalysisResult?.suggestions ?? [];
  const latestProfessionalAdvice = latestAnalysisResult?.professionalAdvice ?? emptyProfessionalAdvice;
  const selectedProfessionalAdvice = selectedAnalysisResult?.professionalAdvice ?? emptyProfessionalAdvice;
  const selectedStrengths = selectedAnalysisResult?.strengths ?? [];
  const selectedRisks = selectedAnalysisResult?.risks ?? [];
  const selectedPriorityFixes = selectedAnalysisResult?.priorityFixes ?? [];
  const currentPromptForCompare = rightPanelPromptPackage.chinesePrompt;
  const currentPromptDeliveryLabel = hasSavedRightPanelPrompt
    ? props.latestFinalPromptPackage?.qaStatus === 'passed'
      ? '最终版'
      : '草稿'
    : '本地预览';
  const currentPromptSaveLabel = props.latestGeneratedPromptId
    ? props.latestFinalPromptPackage?.qaStatus === 'passed'
      ? '最终版已生成'
      : '草稿已保存'
    : '尚未生成最终版本';
  const explicitBoundSkillIds = new Set(props.skillBindings.map((binding) => binding.skillId));
  const bindableSkills = props.availableSkills.filter((skill) => skill.status === 'active' && !explicitBoundSkillIds.has(skill.skillId));
  const qualityTargetSkill =
    props.availableSkills.find((skill) => skill.status === 'active' && props.boundSkillIds.includes(skill.skillId)) ??
    props.availableSkills.find((skill) => skill.status === 'active') ??
    null;
  const skillEvaluation = evaluateSkillQuality({
    skill: qualityTargetSkill ?? {
      name: '镜头优化',
      category: 'shot-directing',
      description: '帮我优化镜头。',
      prompt: '让画面更电影感。'
    },
    sampleInput: '女主在雨夜办公室发现辞职信，需要输出视频提示词。'
  });
  const generationRunSkillSnapshot = resolveGenerationRunSkillSnapshot(props.latestGenerationRunDetail);
  const runDetail = props.latestGenerationRunDetail;
  const runParameterLabel = formatRunParameters(runDetail?.parameters);
  const providerExecutionEvidence = resolveProviderExecutionEvidence(runDetail);
  const lockedFieldLabel = resolveLockedFieldLabel(props.currentShotPackage);
  const governanceSourceRunId =
    props.latestGovernanceSnapshot?.generationRunId ??
    props.currentShotPackage.updatedFromRunId ??
    props.currentShotPackage.createdFromRunId ??
    props.latestRunId ??
    '未记录';

  function buildPanelGenerationRequest(): Omit<GenerationRequestSnapshot, 'requestId'> {
    return {
      providerId: (providerSelectRef.current?.value as ModelProviderId | undefined) ?? draftProviderId,
      modelName: modelSelectRef.current?.value ?? draftModelName,
      modelParameterOverrides: props.modelParameterValues
    };
  }

  useEffect(() => {
    setCopyStatus(null);
  }, [props.latestFinalPromptPackage?.promptPackageId]);

  useEffect(() => {
    if (!hasSyncedInitialProviderRef.current) {
      hasSyncedInitialProviderRef.current = true;
      return;
    }

    setDraftProviderId(props.providerId);
  }, [props.providerId]);

  useEffect(() => {
    if (!hasSyncedInitialModelRef.current) {
      hasSyncedInitialModelRef.current = true;
      return;
    }

    setDraftModelName(props.modelName);
  }, [props.modelName]);

  useEffect(() => {
    setAnalysisCopyStatus(null);
  }, [selectedAnalysisResult?.analysisResultId]);

  async function handleCopyFinalPrompt() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('当前浏览器不支持剪贴板');
      }

      await navigator.clipboard.writeText(rightPanelPromptPackage.chinesePrompt);
      setCopyStatus(hasSavedRightPanelPrompt ? '右侧提示词已复制' : '右侧预览提示词已复制');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setCopyStatus(`右侧复制失败：${message}`);
    }
  }

  async function handleCopyAnalysisPrompt() {
    try {
      if (!selectedAnalysisResult) {
        throw new Error('尚未选择分析历史');
      }

      if (!navigator.clipboard?.writeText) {
        throw new Error('当前浏览器不支持剪贴板');
      }

      await navigator.clipboard.writeText(selectedAnalysisResult.copyReadyPrompt);
      setAnalysisCopyStatus(`已复制分析提示词 ${selectedAnalysisResult.analysisResultId}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setAnalysisCopyStatus(`分析提示词复制失败：${message}`);
    }
  }

  function handleProviderSelect(value: string) {
    const nextProviderId = value as ModelProviderId;
    const nextModelName =
      props.modelProfiles.find((profile) => profile.enabled && profile.providerId === nextProviderId)?.modelName ??
      modelOptionsByProvider[nextProviderId]?.[0]?.value ??
      draftModelName;

    setDraftProviderId(nextProviderId);
    setDraftModelName(nextModelName);
    props.onProviderChange(nextProviderId);
    props.onModelChange(nextModelName);
  }

  function handleModelSelect(value: string) {
    setDraftModelName(value);
    props.onModelChange(value);
  }

  function handleProviderInput(value: string) {
    pendingProviderInputValueRef.current = value;
    handleProviderSelect(value);
  }

  function handleProviderChange(value: string) {
    if (pendingProviderInputValueRef.current && pendingProviderInputValueRef.current !== value) {
      pendingProviderInputValueRef.current = null;
      return;
    }

    pendingProviderInputValueRef.current = null;
    handleProviderSelect(value);
  }

  function handleModelInput(value: string) {
    pendingModelInputValueRef.current = value;
    handleModelSelect(value);
  }

  function handleModelChange(value: string) {
    if (pendingModelInputValueRef.current && pendingModelInputValueRef.current !== value) {
      pendingModelInputValueRef.current = null;
      return;
    }

    pendingModelInputValueRef.current = null;
    handleModelSelect(value);
  }

  return (
    <aside className="right-panel" aria-label="镜头治理栏">
      <section>
        <h2>当前状态</h2>
        <dl>
          <div><dt>镜头</dt><dd>{props.currentShotLabel}</dd></div>
          <div><dt>轴线</dt><dd>{shotReadiness.requiredMissingItems.includes('轴线连续性') ? '需补齐' : '清晰'}</dd></div>
          <div><dt>完整度</dt><dd>{props.currentShotCompleteness}%</dd></div>
        </dl>
        <p>{`锁定提示词字段：${props.lockedPromptFieldLabels.length > 0 ? props.lockedPromptFieldLabels.join('、') : '未锁定'}`}</p>
      </section>
      <section aria-label="执行包治理">
        <h2>执行包溯源</h2>
        <p>镜头执行包是当前镜头主产物；模型提示词包和最终提示词只作为下游交付。</p>
        <dl>
          <div><dt>当前镜头主产物</dt><dd>镜头执行包</dd></div>
          <div><dt>模型提示词包</dt><dd>{props.latestFinalPromptPackage?.targetModelName ?? props.modelName}</dd></div>
          <div><dt>generation_run</dt><dd>{props.latestRunId ?? '待记录'}</dd></div>
        </dl>
      </section>
      {props.projectMetadata ? (
        <section aria-label="当前项目上下文">
          <h2>当前项目</h2>
          <div className="model-profile-summary">
            <p>{formatProjectContextSummary(props.projectMetadata)}</p>
            <p>{formatProjectDeliverySummary(props.projectMetadata)}</p>
          </div>
        </section>
      ) : null}
      <section>
        <h2>镜头质量治理</h2>
        <div className="quality-meter">
          <strong>{shotReadiness.readinessLabel}</strong>
          <span>
            {shotReadiness.requiredMissingItems.length > 0
              ? `需补齐 ${shotReadiness.requiredMissingItems.length} 项`
              : '字段齐备'}
          </span>
        </div>
        <dl>
          <div><dt>导演字段覆盖</dt><dd>{shotReadiness.requiredCoverageScore}%</dd></div>
          <div><dt>证据待补</dt><dd>{shotReadiness.evidenceWarnings.length}</dd></div>
        </dl>
        {shotReadiness.requiredMissingItems.length > 0 ? (
          <ul className="compact-list">
            {shotReadiness.requiredMissingItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p>导演分析、表演调度、场面调度、镜头语言、光影、同期声和轴线已覆盖。</p>
        )}
        <p>{shotReadiness.nextAction}</p>
        {shotReadiness.requiredMissingItems.length > 0 ? (
          <button
            className="primary-action"
            disabled={props.isGenerating}
            onClick={() => props.onReplenishMissingFields(shotReadiness.requiredMissingItems)}
          >
            {props.isGenerating ? '补齐中' : '补齐缺失字段'}
          </button>
        ) : null}
      </section>
      {latestAnalysisResult ? (
        <section aria-label="输入分析治理">
          <h2>输入分析治理</h2>
          <div className="model-profile-summary">
            <p>{inputKindLabels[latestAnalysisResult.inputKind]} · {latestAnalysisResult.modelName}</p>
            <p>{latestAnalysisResult.summary}</p>
            <p>generation_run：{latestAnalysisResult.generationRunId}</p>
          </div>
          <div className="analysis-detail-grid">
            <article>
              <strong>缺失信息</strong>
              <ul className="compact-list">
                {latestAnalysisResult.missingInfo.length > 0 ? (
                  latestAnalysisResult.missingInfo.map((item) => <li key={item}>{item}</li>)
                ) : (
                  <li>暂无缺失信息</li>
                )}
              </ul>
            </article>
            <article>
              <strong>优先修正项</strong>
              <ul className="compact-list">
                {latestAnalysisPriorityFixes.length > 0 ? (
                  latestAnalysisPriorityFixes.map((item) => <li key={item}>{item}</li>)
                ) : (
                  <li>暂无优先修正项</li>
                )}
              </ul>
            </article>
            <article>
              <strong>匹配 Skill</strong>
              <ul className="compact-list">
                {latestAnalysisResult.skillMatches.length > 0 ? (
                  latestAnalysisResult.skillMatches.map((skill) => (
                    <li key={skill.skillId}>
                      {skill.name} · {skill.category} · {formatSkillConfidence(skill.confidence)}
                    </li>
                  ))
                ) : (
                  <li>暂无匹配 Skill</li>
                )}
              </ul>
            </article>
          </div>
          <div className="professional-advice-grid" aria-label="输入分析专业建议快照">
            <h3>专业建议快照</h3>
            {professionalAdviceLabels.map((section) => (
              <div key={section.key}>
                <strong>{section.label}</strong>
                <ul className="compact-list">
                  {latestProfessionalAdvice[section.key].length > 0 ? (
                    latestProfessionalAdvice[section.key].map((item) => <li key={item}>{item}</li>)
                  ) : (
                    <li>暂无记录</li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <section>
        <h2>Skill绑定</h2>
        <p>当前镜头生成会使用以下 Skill：</p>
        <ul className="compact-list">
          {props.boundSkillLabels.map((skillLabel, index) => (
            <li key={`${props.boundSkillIds[index] ?? skillLabel}-${index}`}>{skillLabel}</li>
          ))}
        </ul>
        <p>{props.skillBindingStatus}</p>
        {props.skillBindings.length > 0 ? (
          <div aria-label="已绑定 Skill" className="skill-binding-stack">
            {props.skillBindings.map((binding) => {
              const label = skillLabel(binding.skillId, props.availableSkills);

              return (
                <article key={binding.bindingId}>
                  <strong>已绑定 Skill：{label}</strong>
                  <span>{binding.skillId}</span>
                  <button aria-label={`解除绑定 ${label}`} onClick={() => props.onUnbindSkill(binding.bindingId)}>
                    解除
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <p>尚未手动绑定，当前使用默认导演 Skill 组合。</p>
        )}
        <div aria-label="可绑定 Skill" className="skill-binding-stack">
          <strong>可绑定 Skill</strong>
          {bindableSkills.length > 0 ? (
            bindableSkills.map((skill) => (
              <article key={skill.skillId}>
                <span>{skill.name}</span>
                <small>{skill.category} · 版本 v{skill.version}</small>
                <button aria-label={`绑定 ${skill.name}`} onClick={() => props.onBindSkill(skill.skillId)}>
                  绑定
                </button>
              </article>
            ))
          ) : (
            <p>没有更多可绑定 Skill</p>
          )}
        </div>
      </section>
      <section>
        <h2>Skill质量评估</h2>
        {qualityTargetSkill ? (
          <div className="model-profile-summary">
            <p>{qualityTargetSkill.name}</p>
            <p>{qualityTargetSkill.category} · 版本 v{qualityTargetSkill.version}</p>
          </div>
        ) : null}
        <div className="quality-meter">
          <strong>质量分 {skillEvaluation.qualityScore}</strong>
          <span>{skillEvaluation.level === 'needs_upgrade' ? '需要升级' : '可用'}</span>
        </div>
        <p>升级建议</p>
        <ul className="compact-list">
          {skillEvaluation.upgradeSuggestions.slice(0, 2).map((suggestion) => (
            <li key={suggestion}>{suggestion}</li>
          ))}
        </ul>
        <p>优化版本</p>
        <button
          disabled={!qualityTargetSkill || props.isOptimizingSkill}
          onClick={() => {
            if (qualityTargetSkill) {
              props.onOptimizeSkill(qualityTargetSkill.skillId);
            }
          }}
        >
          {props.isOptimizingSkill ? '优化中' : '生成优化Skill'}
        </button>
      </section>
      <section>
        <h2>通用模型</h2>
        <label>
          Provider
          <select
            aria-label="Provider"
            onChange={(event) => handleProviderChange(event.currentTarget.value)}
            onInput={(event) => handleProviderInput(event.currentTarget.value)}
            ref={providerSelectRef}
            value={draftProviderId}
          >
            {providerOptions.map((provider) => (
              <option key={provider.value} value={provider.value}>
                {provider.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Model
          <select
            aria-label="Model"
            onChange={(event) => handleModelChange(event.currentTarget.value)}
            onInput={(event) => handleModelInput(event.currentTarget.value)}
            ref={modelSelectRef}
            value={draftModelName}
          >
            {currentModelOptions.map((model) => (
              <option key={model.value} value={model.value}>
                {model.label}
              </option>
            ))}
          </select>
        </label>
        {currentModelProfile ? (
          <div className="model-profile-summary">
            <p>模型配置：{apiKeyStatusLabel(currentModelProfile.apiKeyStatus)}</p>
            <p>能力：{currentModelProfile.capabilities.join('、')}</p>
            <p>参数：{currentModelProfile.supportedParameters?.join('、') || '未声明'}</p>
          </div>
        ) : (
          <p>模型配置：使用本地默认档案</p>
        )}
        {editableModelParameters.length > 0 ? (
          <div className="model-parameter-controls" aria-label="模型参数">
            <strong>模型参数</strong>
            {editableModelParameters.map((parameterName) => {
              const label = modelParameterLabel(parameterName);
              const inputProps = modelParameterInputProps(parameterName);

              return (
                <label key={parameterName}>
                  <span>{label}</span>
                  <input
                    aria-label={label}
                    type="number"
                    value={String(props.modelParameterValues[parameterName])}
                    onChange={(event) => props.onModelParameterChange(parameterName, event.currentTarget.valueAsNumber)}
                    {...inputProps}
                  />
                </label>
              );
            })}
          </div>
        ) : null}
        <button
          className="primary-action"
          disabled={props.isGenerating}
          onClick={() => props.onRunAnalysis(buildPanelGenerationRequest())}
        >
          {props.isGenerating ? '运行中' : '运行导演分析'}
        </button>
      </section>
      {currentPromptTemplate ? (
        <section>
          <h2>提示词模板</h2>
          <div className="model-profile-summary">
            <p>{currentPromptTemplate.name}</p>
            <p>{currentPromptTemplate.promptTemplateId} · v{currentPromptTemplate.version}</p>
            <p>变量：{currentPromptTemplate.variables.join('、')}</p>
            <p>质量：{currentPromptTemplate.qualityCriteria.join('、')}</p>
          </div>
        </section>
      ) : null}
      <section aria-label="质量检查结果">
        <h2>质量检查结果</h2>
        <div className="quality-meter">
          <strong>提示词QA：{rightPanelPromptQaReport.status}</strong>
          <span>检查项：{rightPanelPromptQaReport.checks.length}</span>
        </div>
        <div className="model-profile-summary">
          <p>输出格式：{formatPromptOutputFormats(rightPanelPromptPackage)}</p>
          <p>模型配置：{draftProviderId} / {draftModelName}</p>
        </div>
        <ul className="compact-list">
          {rightPanelPromptQaReport.checks.slice(0, 4).map((check) => (
            <li key={check.ruleCode}>
              <strong>{check.title}</strong>
              <span> · {check.result}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>最终提示词出口</h2>
        <div className="quality-meter">
          <strong>{canOutputFinalPrompt ? '当前镜头可输出' : '等待导演字段补齐'}</strong>
          <span>{currentPromptSaveLabel}</span>
        </div>
        <p>{canOutputFinalPrompt ? '按当前镜头包生成可复制、可保存的完整视频提示词。' : '提示词出口将在导演字段补齐后开放。'}</p>
        <button
          className="primary-action"
          disabled={props.isGenerating || !canOutputFinalPrompt}
          onClick={() => props.onOutputFinalPromptOnly(buildPanelGenerationRequest())}
        >
          {props.isGenerating
            ? '输出中'
            : props.latestFinalPromptPackage
              ? '重跑当前镜头完整提示词'
              : '输出当前镜头完整提示词'}
        </button>
        <button
          disabled={props.isGenerating || !canOutputFinalPrompt}
          onClick={() => props.onGenerateFinalPrompt(buildPanelGenerationRequest())}
        >
          {props.isGenerating ? '运行中' : '重跑镜头包并输出完整提示词'}
        </button>
        <div className="final-prompt-preview" aria-label="右侧完整提示词预览">
          <h3>右侧当前镜头完整提示词预览</h3>
          <p>
            {hasSavedRightPanelPrompt
              ? '已写入 generation_run 与提示词历史'
              : '本地镜头预览 · 尚未写入 generation_run'}
          </p>
          <div className="prompt-package-meta">
            <span>{rightPanelPromptPackage.promptPackageId}</span>
            <span>{rightPanelPromptPackage.targetModelName}</span>
            <span>QA: {rightPanelPromptPackage.qaStatus}</span>
            <span>交付：{currentPromptDeliveryLabel}</span>
          </div>
          <pre>{rightPanelPromptPackage.chinesePrompt}</pre>
          {copyStatus ? <p className="inline-success">{copyStatus}</p> : null}
          <button onClick={handleCopyFinalPrompt}>复制右侧完整提示词</button>
        </div>
      </section>
      <section>
        <h2>generation_run</h2>
        <p>
          {props.latestGenerationRunDetail?.generationRunId ?? props.latestRunId ?? '尚未运行'} ·{' '}
          {props.latestGenerationRunDetail?.modelName ?? props.modelName}
        </p>
        <p>
          skillIds: {(props.latestGenerationRunDetail?.skillIds ?? props.boundSkillIds).length} · inputSnapshotId:{' '}
          {props.latestGenerationRunDetail?.inputSnapshotId ?? props.latestInputSnapshotId ?? '尚未生成'}
        </p>
        {runDetail ? (
          <div aria-label="generation_run 运行证据" className="model-profile-summary">
            <strong>运行证据</strong>
            <p>{`模型：${runDetail.providerId ?? props.providerId} / ${runDetail.modelName ?? props.modelName}`}</p>
            {providerExecutionEvidence ? (
              <div aria-label="模型执行证据" className="model-provider-evidence">
                <p>{`模型执行：${providerExecutionEvidence.mode} · ${providerExecutionEvidence.adapterName} · ${providerExecutionEvidence.adapterProtocol}`}</p>
                {providerExecutionEvidence.status || providerExecutionEvidence.errorClass ? (
                  <p>{`Provider 状态：${providerExecutionEvidence.status ?? '未记录'} · ${
                    providerExecutionEvidence.errorClass ?? 'none'
                  }`}</p>
                ) : null}
                {providerExecutionEvidence.safeMessage ? <p>{providerExecutionEvidence.safeMessage}</p> : null}
                <p>{`Endpoint：${providerExecutionEvidence.endpointUrl ?? '未记录'}`}</p>
                <p>{`Response ID：${providerExecutionEvidence.responseId ?? '未返回'}`}</p>
                <p>{`API Key：${providerExecutionEvidence.apiKeyEnvVar ?? '未声明'}`}</p>
                {providerExecutionEvidence.warnings.length > 0 ? (
                  <ul>
                    {providerExecutionEvidence.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
            <p>{`任务：${runDetail.taskType ?? 'unknown'} -> ${runDetail.targetType ?? 'target'}/${runDetail.targetId ?? props.currentShotPackage.shotId}`}</p>
            <p>{`模板：${runDetail.promptTemplateId ?? '未记录'}`}</p>
            <p>{`状态：${runDetail.status ?? 'unknown'}`}</p>
            <p>{`输入快照：${runDetail.inputSnapshotId ?? props.latestInputSnapshotId ?? '尚未生成'}`}</p>
            <p>{`参数：${runParameterLabel}`}</p>
            {runDetail.inputHash && runDetail.outputHash ? (
              <p>{`Hash：${runDetail.inputHash} -> ${runDetail.outputHash}`}</p>
            ) : null}
            {typeof runDetail.tokenInput === 'number' || typeof runDetail.tokenOutput === 'number' ? (
              <p>{`Token：${runDetail.tokenInput ?? 0} in / ${runDetail.tokenOutput ?? 0} out · 延迟 ${
                runDetail.latencyMs ?? 0
              }ms · 成本 ${runDetail.estimatedCost ?? 0}`}</p>
            ) : null}
            <p>{`提示词QA：${rightPanelPromptPackage.qaStatus} · 包状态：${props.currentShotPackage.status}`}</p>
            <p>{`锁定字段：${lockedFieldLabel}`}</p>
            <p>{`锁定提示词字段：${props.lockedPromptFieldLabels.length > 0 ? props.lockedPromptFieldLabels.join('、') : '未锁定'}`}</p>
          </div>
        ) : null}
        {generationRunSkillSnapshot.length > 0 ? (
          <div aria-label="generation_run Skill快照" className="skill-binding-stack">
            <strong>Skill快照</strong>
            {generationRunSkillSnapshot.map((skill) => (
              <article key={`${skill.skillId}-${skill.version}`}>
                <strong>{skill.name} · {skill.category} · v{skill.version}</strong>
                <span>{skill.skillId}</span>
                {skill.description ? <small>{skill.description}</small> : null}
              </article>
            ))}
          </div>
        ) : null}
        <div aria-label="generation_run 历史" className="prompt-history-list">
          <h3>generation_run 历史</h3>
          {props.generationRunHistory.length > 0 ? (
            props.generationRunHistory.slice(0, 5).map((run) => (
              <article key={run.generationRunId}>
                <strong>{run.generationRunId}</strong>
                <span>{formatGenerationRunHistoryLine(run, props.providerId, props.modelName)}</span>
                <small>{`target：${run.targetType ?? 'unknown'}/${run.targetId ?? props.currentShotPackage.shotId}`}</small>
                <small>{`inputSnapshotId：${run.inputSnapshotId ?? '未记录'}`}</small>
                <small>{`skillIds：${run.skillIds?.length ?? 0}`}</small>
              </article>
            ))
          ) : (
            <p>暂无 generation_run 历史</p>
          )}
        </div>
      </section>
      <section>
        <h2>提示词历史</h2>
        <p>{props.latestGeneratedPromptId ?? '尚未保存'}</p>
        <p>{props.historyStatus}</p>
        <div aria-label="提示词历史版本" className="prompt-history-list">
          {props.promptHistory.length > 0 ? (
            props.promptHistory.slice(0, 5).map((prompt) => (
              <article key={prompt.generatedPromptId}>
                <strong>{prompt.generatedPromptId}</strong>
                <span>
                  {prompt.shotId} · {prompt.modelName} · {prompt.qaStatus} ·{' '}
                  {deliveryStatusLabel(prompt.deliveryStatus, prompt.qaStatus)}
                </span>
                <small>{promptHistoryDisplayLabel(prompt)}</small>
                <small>{`来源：${versionSourceLabel(prompt.versionSource)}`}</small>
                {prompt.versionSource === 'manual_edit' ? (
                  <>
                    <small>{`编辑来源：${prompt.editedFromPromptPackageId ?? '未记录'}`}</small>
                    <small>{`编辑字段：${formatEditedPromptFieldLabels(prompt.editedPromptFields)}`}</small>
                  </>
                ) : null}
                <small>{`Skill：${formatPromptHistorySkillIds(prompt.skillIds)}`}</small>
                <small>{`锁定字段：${formatLockedPromptFieldLabels(prompt.lockedPromptFields)}`}</small>
                <small>{`QA报告：${prompt.qaReportId ?? '未记录'}`}</small>
                <small>{`QA摘要：${formatPromptHistoryQaSummary(prompt.qaSummary)}`}</small>
                <div className="history-actions">
                  <button
                    aria-label={`对比 ${prompt.generatedPromptId}`}
                    onClick={() => setComparePromptId(prompt.generatedPromptId)}
                  >
                    对比
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p>暂无历史版本</p>
          )}
        </div>
        {selectedComparePrompt ? (
          <div aria-label="提示词版本对比" className="version-compare-panel">
            <h3>版本对比</h3>
            <p>历史版本：{selectedComparePrompt.generatedPromptId}</p>
            <p>{`历史来源：${versionSourceLabel(selectedComparePrompt.versionSource)}`}</p>
            {selectedComparePrompt.versionSource === 'manual_edit' ? (
              <>
                <p>{`历史编辑来源：${selectedComparePrompt.editedFromPromptPackageId ?? '未记录'}`}</p>
                <p>{`历史编辑字段：${formatEditedPromptFieldLabels(selectedComparePrompt.editedPromptFields)}`}</p>
              </>
            ) : null}
            <p>{`历史锁定字段：${formatLockedPromptFieldLabels(selectedComparePrompt.lockedPromptFields)}`}</p>
            <PromptVersionDiffSummary
              diff={{
                historical: {
                  qaStatus: selectedComparePrompt.qaStatus,
                  modelName: selectedComparePrompt.modelName,
                  lockedFieldsLabel: formatLockedPromptFieldLabels(selectedComparePrompt.lockedPromptFields),
                  chinesePrompt: selectedComparePrompt.chinesePrompt
                },
                current: {
                  qaStatus: props.latestFinalPromptPackage?.qaStatus ?? 'pending',
                  modelName: props.latestFinalPromptPackage?.targetModelName ?? props.modelName,
                  lockedFieldsLabel:
                    props.lockedPromptFieldLabels.length > 0 ? props.lockedPromptFieldLabels.join('、') : '未锁定',
                  chinesePrompt: currentPromptForCompare
                }
              }}
            />
            <div className="version-compare-grid">
              <article>
                <strong>历史版本</strong>
                <pre>{selectedComparePrompt.chinesePrompt}</pre>
              </article>
              <article>
                <strong>当前版本</strong>
                <pre>{currentPromptForCompare}</pre>
              </article>
            </div>
            <button className="primary-action" onClick={() => props.onRestorePromptVersion(selectedComparePrompt)}>
              恢复此版本
            </button>
          </div>
        ) : null}
      </section>
      <section>
        <h2>分析历史</h2>
        <p>{props.latestAnalysisResultId ?? '尚未保存分析'}</p>
        <p>{props.analysisHistoryStatus}</p>
        <div aria-label="分析历史版本" className="prompt-history-list">
          {props.analysisHistory.length > 0 ? (
            props.analysisHistory.slice(0, 5).map((result) => (
              <article key={result.analysisResultId}>
                <strong>{result.analysisResultId}</strong>
                <span>{result.inputKind} · {result.modelName} · {result.summary}</span>
                <div className="history-actions">
                  <button
                    aria-label={`查看分析 ${result.analysisResultId}`}
                    onClick={() => setSelectedAnalysisId(result.analysisResultId)}
                  >
                    查看分析
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p>暂无分析历史</p>
          )}
        </div>
        {selectedAnalysisResult ? (
          <div aria-label="分析历史详情" className="analysis-history-detail">
            <h3>分析详情</h3>
            <div className="model-profile-summary">
              <p>输入快照：{selectedAnalysisResult.inputSnapshotId}</p>
              <p>generation_run：{selectedAnalysisResult.generationRunId}</p>
              <p>模型：{selectedAnalysisResult.providerId} / {selectedAnalysisResult.modelName}</p>
            </div>
            <div className="analysis-detail-grid">
              <article>
                <strong>优点</strong>
                <ul className="compact-list">
                  {selectedStrengths.length > 0 ? selectedStrengths.map((item) => <li key={item}>{item}</li>) : <li>暂无记录</li>}
                </ul>
              </article>
              <article>
                <strong>问题</strong>
                <ul className="compact-list">
                  {selectedAnalysisResult.problems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article>
                <strong>风险</strong>
                <ul className="compact-list">
                  {selectedRisks.length > 0 ? selectedRisks.map((item) => <li key={item}>{item}</li>) : <li>暂无记录</li>}
                </ul>
              </article>
              <article>
                <strong>缺失信息</strong>
                <ul className="compact-list">
                  {selectedAnalysisResult.missingInfo.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article>
                <strong>优先优化项</strong>
                <ul className="compact-list">
                  {selectedPriorityFixes.length > 0 ? selectedPriorityFixes.map((item) => <li key={item}>{item}</li>) : <li>暂无记录</li>}
                </ul>
              </article>
              <article>
                <strong>修改建议</strong>
                <ul className="compact-list">
                  {selectedAnalysisResult.suggestions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article>
                <strong>Skill</strong>
                <ul className="compact-list">
                  {selectedAnalysisResult.skillIds.map((skillId) => (
                    <li key={skillId}>{skillId}</li>
                  ))}
                </ul>
              </article>
            </div>
            <div className="professional-advice-grid">
              {professionalAdviceLabels.map((section) => (
                <div key={section.key}>
                  <strong>{section.label}</strong>
                  <ul className="compact-list">
                    {selectedProfessionalAdvice[section.key].length > 0 ? (
                      selectedProfessionalAdvice[section.key].map((item) => <li key={item}>{item}</li>)
                    ) : (
                      <li>暂无记录</li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
            {analysisCopyStatus ? <p className="inline-success">{analysisCopyStatus}</p> : null}
            <button
              aria-label={`复制分析提示词 ${selectedAnalysisResult.analysisResultId}`}
              onClick={handleCopyAnalysisPrompt}
            >
              复制分析提示词
            </button>
            <pre>{selectedAnalysisResult.copyReadyPrompt}</pre>
          </div>
        ) : null}
      </section>
      <section>
        <h2>导出包</h2>
        <div className="quality-meter">
          <strong>
            {props.latestExportSnapshot
              ? props.latestExportSnapshot.status === 'succeeded'
                ? `导出完成 · ${props.latestExportSnapshot.format}`
                : '导出失败'
              : props.isExporting
                ? '导出中'
                : '尚未导出'}
          </strong>
          <span>{props.latestExportSnapshot?.shotId ?? props.currentShotPackage.shotId}</span>
        </div>
        {props.latestExportSnapshot ? (
          <>
            <div className="model-profile-summary">
              <p>{`导出来源：${props.latestExportSnapshot.sourceRunId ?? '未记录'}`}</p>
              <p>{`导出包状态：${props.latestExportSnapshot.packageStatus}`}</p>
              <p>{`导出QA：${props.latestExportSnapshot.qaReportId ?? '未治理'}`}</p>
              <p>
                {props.latestExportSnapshot.versionNumber
                  ? `导出版本：v${props.latestExportSnapshot.versionNumber} · ${props.latestExportSnapshot.versionId}`
                  : '导出版本：未生成'}
              </p>
            </div>
            <pre>{props.latestExportSnapshot.content}</pre>
          </>
        ) : (
          <p>导出会使用当前镜头的最新导演生产包。</p>
        )}
      </section>
      <section>
        <h2>QA / 版本</h2>
        {props.latestGovernanceSnapshot ? (
          <div className="model-profile-summary">
            <p>{`QA ${props.latestGovernanceSnapshot.qaReport.status} · Version ${props.latestGovernanceSnapshot.version.versionNumber} · ${props.latestGovernanceSnapshot.qaReport.qaReportId}`}</p>
            <p>{`治理来源：${governanceSourceRunId}`}</p>
            <p>{`版本快照：${props.latestGovernanceSnapshot.version.versionId}`}</p>
            <p>{`QA目标：${props.latestGovernanceSnapshot.qaReport.targetType}/${props.latestGovernanceSnapshot.qaReport.targetId}`}</p>
            <p>{`QA检查：${props.latestGovernanceSnapshot.qaReport.checks.length}`}</p>
          </div>
        ) : (
          <p>QA 待运行 · Version - · 等待治理</p>
        )}
      </section>
    </aside>
  );
}
