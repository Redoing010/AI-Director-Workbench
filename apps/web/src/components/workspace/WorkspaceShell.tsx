'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildDefaultDirectorWorkspaceShots,
  compilePromptPackage,
  type ModelProfile,
  type ModelProviderId,
  type PromptModelFormat,
  type PromptPackage,
  type PromptTemplate,
  type QaReport,
  type VideoPromptFields,
  type DirectorWorkspaceShot,
  type Skill,
  type SkillKnowledgeFields,
  type SkillVersion,
  type ShotProductionPackage,
  type UserPreference
} from '@aidir/core';
import { dict, type Locale } from '../../lib/i18n';
import { apiDelete, apiGet, apiPost, apiPostText } from '../../lib/api';
import type { CreativeIntakeAnalysisResult } from '../intake/CreativeIntakePanel';
import { ShotLab } from '../shot-lab/ShotLab';
import { GlobalRail } from './GlobalRail';
import { LeftRail } from './LeftRail';
import { RightPanel } from './RightPanel';

export type { ModelProviderId } from '@aidir/core';

type ModelParameterValues = Record<string, number>;

export type GenerationRequestSnapshot = {
  requestId: number;
  providerId: ModelProviderId;
  modelName: string;
  modelParameterOverrides: ModelParameterValues;
};
type PromptFieldKey = keyof VideoPromptFields;

export type ProjectMetadata = {
  projectType: string;
  visualStyle: string;
  targetPlatform: string;
  videoDuration: string;
  targetAudience: string;
  defaultModel: string;
};

export type GeneratedPromptHistoryItem = {
  generatedPromptId: string;
  workspaceId: string;
  projectId: string;
  shotId: string;
  promptPackageId: string;
  generationRunId: string;
  providerId: string;
  modelName: string;
  targetModelFamily: string;
  chinesePrompt: string;
  modelFormats?: PromptPackage['modelFormats'];
  skillIds?: string[];
  lockedPromptFields?: PromptFieldKey[];
  versionSource?: 'model_generated' | 'manual_edit' | 'model_format';
  editedFromPromptPackageId?: string | null;
  editedPromptFields?: PromptFieldKey[];
  editSummary?: string[];
  qaStatus: string;
  qaReportId?: string | null;
  qaSummary?: {
    ruleCode: string;
    title: string;
    result: string;
    severity: string;
  }[];
  deliveryStatus?: 'draft' | 'final';
  createdAt: string;
};

export type AnalysisHistoryItem = CreativeIntakeAnalysisResult;

export type GenerationRunDetail = {
  generationRunId: string;
  providerId?: string;
  modelName?: string;
  promptTemplateId?: string;
  inputSnapshotId?: string;
  skillIds?: string[];
  parameters?: Record<string, unknown>;
  inputHash?: string;
  outputHash?: string | null;
  status?: string;
  taskType?: string;
  targetType?: string;
  targetId?: string;
  tokenInput?: number;
  tokenOutput?: number;
  estimatedCost?: number;
  latencyMs?: number;
};

const promptFieldLabels: Record<PromptFieldKey, string> = {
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

function isPromptFieldKey(fieldKey: string): fieldKey is PromptFieldKey {
  return fieldKey in promptFieldLabels;
}

function formatRestoredPromptSkillSnapshot(skillIds: string[] | undefined) {
  return skillIds && skillIds.length > 0 ? skillIds.join('、') : '未记录';
}

const defaultModelByProvider: Record<ModelProviderId, string> = {
  openai: 'gpt-5.4',
  deepseek: 'deepseek-v3',
  mock: 'mock-director-v1'
};

const restoreTargetFormats: PromptModelFormat[] = ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom'];

const fallbackModelProfiles: ModelProfile[] = [
  {
    modelProfileId: 'model_openai_gpt_54',
    providerId: 'openai',
    providerLabel: 'GPT',
    modelName: 'gpt-5.4',
    displayName: 'GPT 5.4',
    taskTypes: ['director_analysis', 'prompt_package'],
    capabilities: ['结构化导演分析', '最终提示词包'],
    supportedParameters: ['temperature', 'maxOutputTokens'],
    defaultParameters: { temperature: 0.35, maxOutputTokens: 2400 },
    apiKeyEnvVar: 'OPENAI_API_KEY',
    apiKeyStatus: 'missing',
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
    defaultParameters: { temperature: 0.3, maxOutputTokens: 2200 },
    apiKeyEnvVar: 'DEEPSEEK_API_KEY',
    apiKeyStatus: 'missing',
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
    enabled: true
  }
];

const fallbackPromptTemplates: PromptTemplate[] = [
  {
    promptTemplateId: 'template_prompt_package_v1',
    workspaceId: 'workspace_system',
    name: '镜头完整提示词模板',
    category: 'prompt_package',
    taskType: 'prompt_package',
    targetModelFamily: 'text_to_video_prompt_package',
    templateText:
      'Subject / 主体：{{subject}}\nPerformance / 表演方式：{{performance}}\nBlocking / 演员调度：{{blocking}}\nCamera / 摄影机运动：{{camera}}\nLighting / 灯光：{{lighting}}\nContinuity / 连贯性：{{continuity}}\nNegative Prompt / 避免项：{{negativePrompt}}',
    variables: ['subject', 'performance', 'blocking', 'camera', 'lighting', 'continuity', 'negativePrompt'],
    qualityCriteria: ['单镜头', '轴线清晰', '真实光源', '动作终点明确'],
    status: 'active',
    version: 1,
    createdBy: 'system',
    createdAt: '2026-07-05T00:00:00.000Z',
    updatedAt: '2026-07-05T00:00:00.000Z'
  }
];
const fallbackPromptTemplate = fallbackPromptTemplates[0]!;

const fallbackSkillKnowledge: SkillKnowledgeFields = {
  applicableScenes: ['影视创作分析', '分镜分析', '拍摄需求拆解', 'AI 视频提示词优化'],
  inputRequirements: ['剧本文本', '分镜文本', '人物设定', '场景设定', '拍摄需求', '已有提示词'],
  analysisMethods: [
    '先判断镜头为什么存在',
    '再校验表演、调度、镜头、光源、轴线和提示词字段',
    '最后输出可执行的镜头提示词'
  ],
  outputFormats: ['问题诊断', '优化建议', '表演调度', '镜头语言', '稳定视频提示词', '负面约束'],
  promptTemplate:
    'Subject / Character / Action / Performance / Blocking / Camera / Shot Type / Lens / Lighting / Environment / Mood / Visual Style / Pace / Continuity / Negative Prompt / Model-specific Notes',
  qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证', '轴线连续'],
  negativeExamples: ['不要只写更电影感', '不要添加无来源轮廓光', '不要混入第二个主要剧情动作']
};

const fallbackGenerationSkills: Skill[] = [
  {
    skillId: 'skill_film_language',
    workspaceId: 'workspace_system',
    name: '视听语言判断',
    category: 'film-language',
    description: '根据戏剧目的选择构图、景别、轴线、运镜和光影。',
    prompt: '先判断镜头为什么存在，再决定摄影、光影与表演调度。',
    ...fallbackSkillKnowledge,
    status: 'active',
    version: 1,
    createdBy: 'system',
    updatedAt: '2026-07-05T00:00:00.000Z'
  },
  {
    skillId: 'skill_actor_blocking',
    workspaceId: 'workspace_system',
    name: '演员气息与动作',
    category: 'performance',
    description: '把人物情绪翻译成呼吸、视线、停顿、肢体和走位。',
    prompt: '输出演员气息、眼神、手部动作、走位路径和动作终点。',
    ...fallbackSkillKnowledge,
    applicableScenes: ['表演指导', '演员调度', '情绪表演'],
    inputRequirements: ['人物目标', '情绪变化', '场景空间', '镜头目的'],
    analysisMethods: ['先拆人物目标和阻碍', '再设计呼吸、视线、停顿和走位', '最后锁定动作终点'],
    outputFormats: ['情绪层次', '呼吸节奏', '动作细节', '走位路径', '镜头关系'],
    promptTemplate: 'Performance / Blocking / Pace / Continuity / Negative Prompt',
    qualityStandards: ['呼吸可表演', '走位终点明确', '镜头关系可执行'],
    negativeExamples: ['不要只写情绪饱满', '不要让演员无目的走动'],
    status: 'active',
    version: 1,
    createdBy: 'system',
    updatedAt: '2026-07-05T00:00:00.000Z'
  },
  {
    skillId: 'skill_prompt_package',
    workspaceId: 'workspace_system',
    name: '镜头完整提示词包',
    category: 'prompt_package',
    description: '把镜头生产包编译成字段化、可复制、可导出的最终视频提示词。',
    prompt: '输出 Subject、Performance、Blocking、Camera、Lighting、Continuity、Negative Prompt。',
    ...fallbackSkillKnowledge,
    applicableScenes: ['AI 视频提示词生成', '镜头生产包交付', '已有提示词修复'],
    outputFormats: ['完整提示词正文', '模型适配格式', '负面约束', 'QA 清单'],
    status: 'active',
    version: 1,
    createdBy: 'system',
    updatedAt: '2026-07-05T00:00:00.000Z'
  }
];

const fallbackGenerationSkillIds = fallbackGenerationSkills.map((skill) => skill.skillId);

const fallbackUserPreference: UserPreference = {
  userPreferenceId: 'pref_workspace_demo_user_demo',
  workspaceId: 'workspace_demo',
  userId: 'user_demo',
  locale: 'zh-CN',
  defaultProviderId: 'openai',
  defaultModelName: 'gpt-5.4',
  defaultPromptFormat: 'kling',
  settings: {},
  createdAt: '2026-07-05T00:00:00.000Z',
  updatedAt: '2026-07-05T00:00:00.000Z'
};

type WorkspaceShot = {
  sceneId: string;
  beatId: string;
  shotId: string;
  navLabel: string;
  title: string;
  summary: string;
  scriptExcerpt: string;
  primaryAction: string;
  dramaticQuestion: string;
  package: ShotProductionPackage;
};

type ProjectShotApiItem = DirectorWorkspaceShot & {
  workspaceId: string;
  projectId: string;
};

export type SkillBindingItem = {
  bindingId: string;
  workspaceId: string;
  projectId: string;
  skillId: string;
  targetType: 'project' | 'scene' | 'shot';
  targetId: string;
  createdBy: string;
  createdAt: string;
};

type GeneratePackageResponse = {
  jobId: string;
  status: string;
  generationRunId: string;
  inputHash: string;
  outputHash: string;
  package: ShotProductionPackage;
};

type VersionSnapshot = {
  versionId: string;
  entityType: string;
  entityId: string;
  versionNumber: number;
  snapshot: unknown;
  reason: string;
  createdBy: string;
  createdAt: string;
};

export type ShotGovernanceSnapshot = {
  qaReport: QaReport;
  version: VersionSnapshot;
  generationRunId?: string | null;
};

export type ShotExportSnapshot = {
  shotId: string;
  format: 'markdown' | 'json';
  status: 'succeeded' | 'failed';
  content: string;
  exportedAt: string;
  sourceRunId: string | null;
  packageStatus: ShotProductionPackage['status'] | 'unknown';
  qaReportId: string | null;
  versionId: string | null;
  versionNumber: number | null;
};

type GovernShotPackageResponse = ShotGovernanceSnapshot & {
  package: ShotProductionPackage;
};

type OptimizeSkillResponse = {
  skill: Skill;
  skillVersion?: SkillVersion | null | undefined;
};

function mapDirectorShotToWorkspaceShot(shot: DirectorWorkspaceShot): WorkspaceShot {
  return {
    sceneId: shot.sceneId,
    beatId: shot.beatId,
    shotId: shot.shotId,
    navLabel: shot.navLabel,
    title: shot.title,
    summary: shot.summary,
    scriptExcerpt: shot.scriptExcerpt,
    primaryAction: shot.primaryAction,
    dramaticQuestion: shot.dramaticQuestion,
    package: shot.shotProductionPackage
  };
}

function buildDefaultShots(
  customFirstPackage?: ShotProductionPackage,
  explicitShotId?: string
): [WorkspaceShot, ...WorkspaceShot[]] {
  const [firstShot, ...otherShots] = buildDefaultDirectorWorkspaceShots({
    firstShotPackage: customFirstPackage,
    explicitShotId
  });

  return [mapDirectorShotToWorkspaceShot(firstShot), ...otherShots.map(mapDirectorShotToWorkspaceShot)];
}

function replaceShotPackage(
  currentShots: [WorkspaceShot, ...WorkspaceShot[]],
  shotId: string,
  nextPackage: ShotProductionPackage
): [WorkspaceShot, ...WorkspaceShot[]] {
  return currentShots.map((shot) =>
    shot.shotId === shotId
      ? {
          ...shot,
          package: nextPackage
        }
      : shot
  ) as [WorkspaceShot, ...WorkspaceShot[]];
}

function normalizePromptQaStatus(status: string): PromptPackage['qaStatus'] {
  if (status === 'passed' || status === 'warning' || status === 'failed' || status === 'pending') {
    return status;
  }

  return 'pending';
}

function normalizeTargetModelFamily(value: string): PromptPackage['targetModelFamily'] {
  return value === 'internal_text' ? 'internal_text' : 'text_to_video_prompt_package';
}

function isUserPreference(input: unknown): input is UserPreference {
  return Boolean(
    input &&
      typeof input === 'object' &&
      'defaultProviderId' in input &&
      'defaultModelName' in input &&
      'defaultPromptFormat' in input
  );
}

export function WorkspaceShell(props: {
  locale: Locale;
  projectTitle: string;
  projectMetadata?: ProjectMetadata | undefined;
  shotPackage?: ShotProductionPackage | undefined;
  workspaceId?: string | undefined;
  projectId?: string | undefined;
  shotId?: string | undefined;
  createdBy?: string | undefined;
  defaultPromptFormat?: PromptModelFormat | undefined;
  initialProviderId?: ModelProviderId | undefined;
  initialModelName?: string | undefined;
}) {
  const [activeLocale, setActiveLocale] = useState<Locale>(props.locale);
  const [providerId, setProviderId] = useState<ModelProviderId>(props.initialProviderId ?? 'openai');
  const [modelName, setModelName] = useState(
    props.initialModelName ?? defaultModelByProvider[props.initialProviderId ?? 'openai']
  );
  const [defaultPromptFormat, setDefaultPromptFormat] = useState<PromptModelFormat>(
    props.defaultPromptFormat ?? fallbackUserPreference.defaultPromptFormat
  );
  const [modelProfiles, setModelProfiles] = useState<ModelProfile[]>(fallbackModelProfiles);
  const [hasAuthoritativeModelProfiles, setHasAuthoritativeModelProfiles] = useState(false);
  const [modelParameterOverrides, setModelParameterOverrides] = useState<ModelParameterValues>({});
  const hasManualModelSelectionRef = useRef(false);
  const hasAppliedInitialModelConfigRef = useRef(Boolean(props.initialProviderId || props.initialModelName));
  const generationRequestSerialRef = useRef(0);
  const [promptTemplates, setPromptTemplates] = useState<PromptTemplate[]>([]);
  const [availableSkills, setAvailableSkills] = useState<Skill[]>(fallbackGenerationSkills);
  const [shotSkillBindings, setShotSkillBindings] = useState<SkillBindingItem[]>([]);
  const [runRequest, setRunRequest] = useState<GenerationRequestSnapshot | null>(null);
  const [finalPromptRequest, setFinalPromptRequest] = useState<GenerationRequestSnapshot | null>(null);
  const [latestRunId, setLatestRunId] = useState<string | null>(null);
  const [latestGenerationRunDetail, setLatestGenerationRunDetail] = useState<GenerationRunDetail | null>(null);
  const [generationRunHistory, setGenerationRunHistory] = useState<GenerationRunDetail[]>([]);
  const [latestInputSnapshotId, setLatestInputSnapshotId] = useState<string | null>(null);
  const [latestGeneratedPromptId, setLatestGeneratedPromptId] = useState<string | null>(null);
  const [latestAnalysisResultId, setLatestAnalysisResultId] = useState<string | null>(null);
  const [latestFinalPromptPackage, setLatestFinalPromptPackage] = useState<PromptPackage | null>(null);
  const [historyStatus, setHistoryStatus] = useState('尚未保存');
  const [analysisHistoryStatus, setAnalysisHistoryStatus] = useState('尚未保存分析');
  const [skillBindingStatus, setSkillBindingStatus] = useState('默认使用基础 Skill 组合');
  const [promptHistory, setPromptHistory] = useState<GeneratedPromptHistoryItem[]>([]);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistoryItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isOptimizingSkill, setIsOptimizingSkill] = useState(false);
  const [latestGovernanceSnapshot, setLatestGovernanceSnapshot] = useState<ShotGovernanceSnapshot | null>(null);
  const [latestExportSnapshot, setLatestExportSnapshot] = useState<ShotExportSnapshot | null>(null);
  const [restoredPromptPackage, setRestoredPromptPackage] = useState<PromptPackage | null>(null);
  const [restoreRequestId, setRestoreRequestId] = useState(0);
  const [lockedPromptFieldKeys, setLockedPromptFieldKeys] = useState<PromptFieldKey[]>([]);
  const workspaceId = props.workspaceId ?? 'workspace_demo';
  const projectId = props.projectId ?? 'project_demo';
  const projectHref = projectId === 'project_demo' ? '/projects/demo' : `/projects/${projectId}`;
  const labels = dict[activeLocale];
  const fallbackShots = useMemo(() => buildDefaultShots(props.shotPackage, props.shotId), [props.shotPackage, props.shotId]);
  const [shots, setShots] = useState<[WorkspaceShot, ...WorkspaceShot[]]>(fallbackShots);
  const [selectedShotId, setSelectedShotId] = useState(() => props.shotId ?? props.shotPackage?.shotId ?? shots[0].shotId);
  const selectedShot = shots.find((shot) => shot.shotId === selectedShotId) ?? shots[0];
  const promptStudioHref = useMemo(() => {
    const params = new URLSearchParams({
      workspaceId,
      projectId,
      projectTitle: props.projectTitle,
      shotId: selectedShot.shotId,
      providerId,
      modelName,
      createdBy: props.createdBy ?? 'user_demo'
    });

    return `/prompt-studio?${params.toString()}`;
  }, [workspaceId, projectId, props.projectTitle, selectedShot.shotId, providerId, modelName, props.createdBy]);
  const activePromptTemplate =
    promptTemplates.find(
      (template) => template.taskType === 'prompt_package' && template.targetModelFamily === 'text_to_video_prompt_package'
    ) ??
    promptTemplates[0] ??
    fallbackPromptTemplate;
  const skillNameById = useMemo(() => {
    const names = new Map<string, string>();

    for (const skill of [...fallbackGenerationSkills, ...availableSkills]) {
      names.set(skill.skillId, skill.name);
    }

    return names;
  }, [availableSkills]);
  const currentProjectSkillBindings = useMemo(
    () => shotSkillBindings.filter((binding) => binding.targetType === 'project' && binding.targetId === projectId),
    [projectId, shotSkillBindings]
  );
  const currentDirectShotSkillBindings = useMemo(
    () => shotSkillBindings.filter((binding) => binding.targetType === 'shot' && binding.targetId === selectedShot.shotId),
    [selectedShot.shotId, shotSkillBindings]
  );
  const currentShotSkillBindings = useMemo(
    () => {
      const bindingsBySkillId = new Map<string, SkillBindingItem>();

      for (const binding of currentProjectSkillBindings) {
        bindingsBySkillId.set(binding.skillId, binding);
      }

      for (const binding of currentDirectShotSkillBindings) {
        bindingsBySkillId.set(binding.skillId, binding);
      }

      return Array.from(bindingsBySkillId.values());
    },
    [currentProjectSkillBindings, currentDirectShotSkillBindings]
  );
  const currentShotExplicitSkillIds = useMemo(
    () => currentShotSkillBindings.map((binding) => binding.skillId),
    [currentShotSkillBindings]
  );
  const currentShotSkillIds = useMemo(
    () => (currentShotExplicitSkillIds.length > 0 ? currentShotExplicitSkillIds : fallbackGenerationSkillIds),
    [currentShotExplicitSkillIds]
  );
  const currentShotSkillLabels = useMemo(
    () => currentShotSkillIds.map((skillId) => skillNameById.get(skillId) ?? skillId),
    [currentShotSkillIds, skillNameById]
  );
  const currentShotExplicitSkillLabels = useMemo(
    () => currentShotExplicitSkillIds.map((skillId) => skillNameById.get(skillId) ?? skillId),
    [currentShotExplicitSkillIds, skillNameById]
  );
  const currentModelProfile = useMemo(
    () =>
      modelProfiles.find(
        (profile) => profile.enabled && profile.providerId === providerId && profile.modelName === modelName
      ) ??
      modelProfiles.find((profile) => profile.enabled && profile.providerId === providerId) ??
      null,
    [modelProfiles, providerId, modelName]
  );
  const modelParameterValues = useMemo(() => {
    const values: ModelParameterValues = {};

    for (const parameterName of currentModelProfile?.supportedParameters ?? []) {
      const overrideValue = modelParameterOverrides[parameterName];
      const defaultValue = currentModelProfile?.defaultParameters?.[parameterName];

      if (typeof overrideValue === 'number' && Number.isFinite(overrideValue)) {
        values[parameterName] = overrideValue;
      } else if (typeof defaultValue === 'number' && Number.isFinite(defaultValue)) {
        values[parameterName] = defaultValue;
      }
    }

    return values;
  }, [currentModelProfile, modelParameterOverrides]);

  useEffect(() => {
    if (!hasAuthoritativeModelProfiles) {
      return;
    }

    const providerProfiles = modelProfiles.filter((profile) => profile.enabled && profile.providerId === providerId);

    if (
      providerProfiles.length === 0 ||
      providerProfiles.some((profile) => profile.modelName === modelName)
    ) {
      return;
    }

    const replacement = providerProfiles[0];

    if (!replacement) {
      return;
    }

    setModelName(replacement.modelName);
    setModelParameterOverrides({});
    setLockedPromptFieldKeys([]);
    setLatestRunId(null);
    setLatestInputSnapshotId(null);
    setLatestFinalPromptPackage(null);
    setLatestGeneratedPromptId(null);
    setLatestGovernanceSnapshot(null);
    setRestoredPromptPackage(null);
  }, [hasAuthoritativeModelProfiles, modelProfiles, providerId, modelName]);

  const lockedPromptFieldLabels = useMemo(
    () => lockedPromptFieldKeys.map((fieldKey) => promptFieldLabels[fieldKey] ?? fieldKey),
    [lockedPromptFieldKeys]
  );
  const currentShotPromptHistory = useMemo(
    () => promptHistory.filter((prompt) => prompt.shotId === selectedShot.shotId),
    [promptHistory, selectedShot.shotId]
  );
  const currentShotHistoryStatus = useMemo(() => {
    if (historyStatus.startsWith('已读取')) {
      return currentShotPromptHistory.length > 0
        ? `当前镜头已读取 ${currentShotPromptHistory.length} 条历史版本`
        : '当前镜头暂无历史版本';
    }

    return historyStatus;
  }, [currentShotPromptHistory.length, historyStatus]);

  function clearShotPromptStateAfterSkillChange() {
    setLatestRunId(null);
    setLatestInputSnapshotId(null);
    setLatestGeneratedPromptId(null);
    setLatestFinalPromptPackage(null);
    setLatestGovernanceSnapshot(null);
    setRestoredPromptPackage(null);
    setLockedPromptFieldKeys([]);
  }

  function handleProviderChange(nextProviderId: ModelProviderId) {
    hasManualModelSelectionRef.current = true;
    setProviderId(nextProviderId);
    setModelParameterOverrides({});
    setLockedPromptFieldKeys([]);
    setLatestRunId(null);
    setLatestInputSnapshotId(null);
    setLatestFinalPromptPackage(null);
    setLatestGeneratedPromptId(null);
    setLatestGovernanceSnapshot(null);
    setRestoredPromptPackage(null);
    setModelName(
      modelProfiles.find((profile) => profile.providerId === nextProviderId && profile.enabled)?.modelName ??
        defaultModelByProvider[nextProviderId]
    );
  }

  function handleModelChange(nextModelName: string) {
    hasManualModelSelectionRef.current = true;
    setModelName(nextModelName);
    setModelParameterOverrides({});
    setLockedPromptFieldKeys([]);
    setLatestRunId(null);
    setLatestInputSnapshotId(null);
    setLatestFinalPromptPackage(null);
    setLatestGeneratedPromptId(null);
    setLatestGovernanceSnapshot(null);
    setRestoredPromptPackage(null);
  }

  function handleLocaleToggle() {
    setActiveLocale((currentLocale) => (currentLocale === 'zh-CN' ? 'en-US' : 'zh-CN'));
  }

  function handleModelParameterChange(parameterName: string, value: number) {
    setModelParameterOverrides((currentOverrides) => {
      const nextOverrides = { ...currentOverrides };

      if (Number.isFinite(value)) {
        nextOverrides[parameterName] = value;
      } else {
        delete nextOverrides[parameterName];
      }

      return nextOverrides;
    });
  }

  function buildGenerationRequestSnapshot(
    override?: Partial<Omit<GenerationRequestSnapshot, 'requestId'>>
  ): GenerationRequestSnapshot {
    const requestedProviderId = override?.providerId ?? providerId;
    const requestedModelName = override?.modelName ?? modelName;
    const pairIsValid = modelProfiles.some(
      (profile) => profile.enabled && profile.providerId === requestedProviderId && profile.modelName === requestedModelName
    );
    const providerFromModel = modelProfiles.find(
      (profile) => profile.enabled && profile.modelName === requestedModelName
    )?.providerId;
    const providerFromDefaultModel = Object.entries(defaultModelByProvider).find(
      ([, defaultModelName]) => defaultModelName === requestedModelName
    )?.[0] as ModelProviderId | undefined;

    return {
      requestId: (generationRequestSerialRef.current += 1),
      providerId: pairIsValid ? requestedProviderId : providerFromModel ?? providerFromDefaultModel ?? requestedProviderId,
      modelName: requestedModelName,
      modelParameterOverrides: override?.modelParameterOverrides ?? modelParameterOverrides
    };
  }

  function handleAnalysisResultChange(analysisResult: AnalysisHistoryItem | null) {
    if (!analysisResult) {
      setLatestAnalysisResultId(null);
      setAnalysisHistoryStatus('分析完成，历史记录待保存');
      return;
    }

    setLatestAnalysisResultId(analysisResult.analysisResultId);
    setAnalysisHistory((currentHistory) => [
      analysisResult,
      ...currentHistory.filter((item) => item.analysisResultId !== analysisResult.analysisResultId)
    ]);
    setAnalysisHistoryStatus('已保存分析历史');
  }

  function handleShotPackageChange(nextPackage: ShotProductionPackage) {
    setShots((currentShots) => replaceShotPackage(currentShots, nextPackage.shotId, nextPackage));
    setLatestExportSnapshot(null);
  }

  function handleShotSelect(shotId: string) {
    setSelectedShotId(shotId);
    setLatestRunId(null);
    setLatestInputSnapshotId(null);
    setLatestGeneratedPromptId(null);
    setLatestFinalPromptPackage(null);
    setLatestGovernanceSnapshot(null);
    setLatestExportSnapshot(null);
    setRestoredPromptPackage(null);
    setLockedPromptFieldKeys([]);
    setHistoryStatus('已切换镜头，等待生成');
    setSkillBindingStatus('已切换镜头，正在读取 Skill 绑定');
  }

  async function handleBindShotSkill(skillId: string) {
    setSkillBindingStatus('正在绑定 Skill');

    try {
      const binding = await apiPost<SkillBindingItem>(`/api/projects/${projectId}/skill-bindings`, {
        workspaceId,
        skillId,
        targetType: 'shot',
        targetId: selectedShot.shotId,
        createdBy: props.createdBy ?? 'user_demo'
      });

      setShotSkillBindings((currentBindings) => [
        binding,
        ...currentBindings.filter(
          (currentBinding) =>
            !(
              currentBinding.projectId === projectId &&
              currentBinding.workspaceId === workspaceId &&
              currentBinding.targetType === 'shot' &&
              currentBinding.targetId === selectedShot.shotId &&
              currentBinding.skillId === skillId
            )
        )
      ]);
      clearShotPromptStateAfterSkillChange();
      setHistoryStatus('Skill 绑定已变更，等待重新生成');
      setSkillBindingStatus('Skill 已绑定到当前镜头');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setSkillBindingStatus(`Skill 绑定失败：${message}`);
    }
  }

  async function handleUnbindShotSkill(bindingId: string) {
    setSkillBindingStatus('正在解除 Skill 绑定');

    try {
      await apiDelete(`/api/skill-bindings/${bindingId}`);
      setShotSkillBindings((currentBindings) => currentBindings.filter((binding) => binding.bindingId !== bindingId));
      clearShotPromptStateAfterSkillChange();
      setHistoryStatus('Skill 绑定已变更，等待重新生成');
      setSkillBindingStatus('Skill 绑定已解除');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setSkillBindingStatus(`Skill 解绑失败：${message}`);
    }
  }

  async function handleOptimizeShotSkill(skillId: string) {
    setIsOptimizingSkill(true);
    setSkillBindingStatus('正在生成优化 Skill');

    try {
      const response = await apiPost<OptimizeSkillResponse>(`/api/skills/${skillId}/optimize`, {
        sampleInput: [
          `当前镜头：${selectedShot.title}`,
          `剧本依据：${selectedShot.scriptExcerpt}`,
          `主要动作：${selectedShot.primaryAction}`,
          `戏剧问题：${selectedShot.dramaticQuestion}`
        ].join('\n')
      });

      setAvailableSkills((currentSkills) => {
        const exists = currentSkills.some((skill) => skill.skillId === response.skill.skillId);

        if (!exists) {
          return [response.skill, ...currentSkills];
        }

        return currentSkills.map((skill) => (skill.skillId === response.skill.skillId ? response.skill : skill));
      });
      clearShotPromptStateAfterSkillChange();
      setHistoryStatus('Skill 已优化，等待重新生成提示词');
      setSkillBindingStatus(`优化版本已保存：${response.skill.name} v${response.skill.version}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setSkillBindingStatus(`Skill 优化失败：${message}`);
    } finally {
      setIsOptimizingSkill(false);
    }
  }

  async function refreshPromptHistory() {
    try {
      const history = await apiGet<GeneratedPromptHistoryItem[]>(
        `/api/projects/${projectId}/generated-prompts?workspaceId=${workspaceId}`
      );
      setPromptHistory(history);
      setHistoryStatus(history.length > 0 ? `已读取 ${history.length} 条历史版本` : '暂无历史版本');
    } catch {
      setHistoryStatus('历史记录读取失败');
    }
  }

  function handleGeneratedPromptSaved(prompt: GeneratedPromptHistoryItem) {
    setLatestGeneratedPromptId(prompt.generatedPromptId);
    setPromptHistory((current) => [
      prompt,
      ...current.filter((item) => item.generatedPromptId !== prompt.generatedPromptId)
    ]);
    setHistoryStatus('已保存到历史记录');
  }

  async function refreshAnalysisHistory() {
    try {
      const history = await apiGet<AnalysisHistoryItem[]>(
        `/api/projects/${projectId}/analysis-results?workspaceId=${workspaceId}`
      );
      setAnalysisHistory(history);
      setAnalysisHistoryStatus(history.length > 0 ? `已读取 ${history.length} 条分析历史` : '暂无分析历史');
    } catch {
      setAnalysisHistoryStatus('分析历史读取失败');
    }
  }

  async function refreshProjectShots(): Promise<[WorkspaceShot, ...WorkspaceShot[]]> {
    try {
      const apiShots = await apiGet<ProjectShotApiItem[]>(`/api/projects/${projectId}/shots?workspaceId=${workspaceId}`);

      const [firstShot, ...otherShots] = apiShots;

      if (firstShot) {
        const nextShots: [WorkspaceShot, ...WorkspaceShot[]] = [
          mapDirectorShotToWorkspaceShot(firstShot),
          ...otherShots.map(mapDirectorShotToWorkspaceShot)
        ];
        setShots(nextShots);
        return nextShots;
      }

      setShots(fallbackShots);
      return fallbackShots;
    } catch {
      setShots(fallbackShots);
      return fallbackShots;
    }
  }

  async function handleScriptParsed() {
    const refreshedShots = await refreshProjectShots();
    setSelectedShotId(refreshedShots[0].shotId);
    setLatestRunId(null);
    setLatestInputSnapshotId(null);
    setLatestGeneratedPromptId(null);
    setLatestFinalPromptPackage(null);
    setLatestGovernanceSnapshot(null);
    setLatestExportSnapshot(null);
    setRestoredPromptPackage(null);
    setLockedPromptFieldKeys([]);
    setHistoryStatus('剧本解析完成，等待生成');
  }

  async function handleReplenishMissingFields(missingItems: string[]) {
    setIsGenerating(true);
    setHistoryStatus('正在补齐缺失字段');
    setLatestGeneratedPromptId(null);
    setLatestInputSnapshotId(null);
    setLatestFinalPromptPackage(null);
    setLatestExportSnapshot(null);

    try {
      const response = await apiPost<GeneratePackageResponse>(`/api/shots/${selectedShot.shotId}/generate-package`, {
        workspaceId,
        projectId,
        createdBy: props.createdBy ?? 'user_demo',
        providerId,
        modelName,
        skillIds: ['skill_actor_blocking', 'skill_camera_light_axis', 'skill_prompt_package'],
        parameters: {
          temperature: 0.3,
          workflow: 'governance_replenish_missing_fields',
          missingItems
        },
        inputSnapshotId: `snapshot_replenish_${selectedShot.shotId}`,
        scriptExcerpt: selectedShot.scriptExcerpt,
        shot: {
          shotId: selectedShot.shotId,
          primaryAction: selectedShot.primaryAction,
          dramaticQuestion: selectedShot.dramaticQuestion
        }
      });

      setShots((currentShots) => replaceShotPackage(currentShots, selectedShot.shotId, response.package));
      setLatestRunId(response.generationRunId);
      const governed = await apiPost<GovernShotPackageResponse>(`/api/shots/${selectedShot.shotId}/governance`, {
        workspaceId,
        projectId,
        createdBy: props.createdBy ?? 'user_demo',
        reason: 'governance after missing field replenish',
        generationRunId: response.generationRunId
      });
      setShots((currentShots) => replaceShotPackage(currentShots, selectedShot.shotId, governed.package));
      setLatestGovernanceSnapshot({
        qaReport: governed.qaReport,
        version: governed.version,
        generationRunId: response.generationRunId
      });
      setHistoryStatus('缺失字段已补齐');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setHistoryStatus(`缺失字段补齐失败：${message}`);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleExportCurrentPackage() {
    setIsExporting(true);
    setLatestExportSnapshot(null);
    const exportEvidence = {
      sourceRunId:
        latestGovernanceSnapshot?.generationRunId ??
        selectedShot.package.updatedFromRunId ??
        selectedShot.package.createdFromRunId ??
        null,
      packageStatus: selectedShot.package.status,
      qaReportId: selectedShot.package.qaReportId,
      versionId: latestGovernanceSnapshot?.version.versionId ?? null,
      versionNumber: latestGovernanceSnapshot?.version.versionNumber ?? null
    };

    try {
      const content = await apiPostText(`/api/shots/${selectedShot.shotId}/package/export`, {
        workspaceId,
        projectId,
        format: 'markdown',
        package: selectedShot.package
      });
      setLatestExportSnapshot({
        shotId: selectedShot.shotId,
        format: 'markdown',
        status: 'succeeded',
        content,
        exportedAt: new Date().toISOString(),
        ...exportEvidence
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setLatestExportSnapshot({
        shotId: selectedShot.shotId,
        format: 'markdown',
        status: 'failed',
        content: message,
        exportedAt: new Date().toISOString(),
        ...exportEvidence
      });
    } finally {
      setIsExporting(false);
    }
  }

  function handleRestorePromptVersion(prompt: GeneratedPromptHistoryItem) {
    const basePromptPackage = compilePromptPackage(selectedShot.package, {
      targetModelFamily: normalizeTargetModelFamily(prompt.targetModelFamily),
      targetModelName: prompt.modelName,
      targetFormats: restoreTargetFormats,
      qaStatus: normalizePromptQaStatus(prompt.qaStatus),
      seedHint: `restored:${prompt.generatedPromptId}`,
      shotContext: {
        primarySubject: selectedShot.title,
        primaryAction: selectedShot.primaryAction,
        dramaticQuestion: selectedShot.dramaticQuestion,
        scriptExcerpt: selectedShot.scriptExcerpt
      }
    });
    const nextPromptPackage: PromptPackage = {
      ...basePromptPackage,
      promptPackageId: prompt.promptPackageId,
      shotId: prompt.shotId,
      targetModelFamily: normalizeTargetModelFamily(prompt.targetModelFamily),
      targetModelName: prompt.modelName,
      chinesePrompt: prompt.chinesePrompt,
      modelFormats: prompt.modelFormats?.length ? prompt.modelFormats : basePromptPackage.modelFormats,
      qaStatus: normalizePromptQaStatus(prompt.qaStatus)
    };

    setLatestFinalPromptPackage(nextPromptPackage);
    setRestoredPromptPackage(nextPromptPackage);
    setRestoreRequestId((current) => current + 1);
    setLatestGeneratedPromptId(prompt.generatedPromptId);
    setLatestRunId(prompt.generationRunId);
    setLockedPromptFieldKeys((prompt.lockedPromptFields ?? []).filter(isPromptFieldKey));
    setHistoryStatus(`已恢复历史版本 ${prompt.generatedPromptId}`);
    setSkillBindingStatus(`已恢复历史版本 Skill 快照：${formatRestoredPromptSkillSnapshot(prompt.skillIds)}`);
  }

  useEffect(() => {
    void refreshPromptHistory();
  }, [projectId, workspaceId, latestGeneratedPromptId]);

  useEffect(() => {
    void refreshAnalysisHistory();
  }, [projectId, workspaceId]);

  useEffect(() => {
    async function refreshModelProfiles() {
      try {
        const profiles = await apiGet<ModelProfile[]>('/api/model-profiles');
        const enabledProfiles = profiles.filter((profile) => profile.enabled);

        if (enabledProfiles.length === 0) {
          setModelProfiles(fallbackModelProfiles);
          setHasAuthoritativeModelProfiles(false);
          return;
        }

        setModelProfiles(enabledProfiles);
        setHasAuthoritativeModelProfiles(true);

        const shouldPreserveExplicitInitialModel = Boolean(props.initialModelName && modelName === props.initialModelName);

        if (
          !shouldPreserveExplicitInitialModel &&
          !enabledProfiles.some((profile) => profile.providerId === providerId && profile.modelName === modelName)
        ) {
          const replacement =
            enabledProfiles.find((profile) => profile.providerId === providerId) ?? enabledProfiles[0] ?? null;

          if (replacement) {
            setProviderId(replacement.providerId);
            setModelName(replacement.modelName);
            setModelParameterOverrides({});
          }
        }
      } catch {
        setModelProfiles(fallbackModelProfiles);
        setHasAuthoritativeModelProfiles(false);
      }
    }

    void refreshModelProfiles();
  }, []);

  useEffect(() => {
    const providerProfiles = modelProfiles.filter((profile) => profile.providerId === providerId && profile.enabled);
    const fallbackModelName = defaultModelByProvider[providerId];
    const shouldPreserveExplicitInitialModel = Boolean(props.initialModelName && modelName === props.initialModelName);

    if (shouldPreserveExplicitInitialModel) {
      return;
    }

    if (providerProfiles.length === 0) {
      if (modelName !== fallbackModelName) {
        setModelName(fallbackModelName);
        setModelParameterOverrides({});
      }
      return;
    }

    if (!providerProfiles.some((profile) => profile.modelName === modelName)) {
      setModelName(providerProfiles[0]!.modelName);
      setModelParameterOverrides({});
    }
  }, [providerId, modelName, modelProfiles]);

  useEffect(() => {
    async function refreshUserPreference() {
      if (props.initialProviderId || props.initialModelName) {
        setDefaultPromptFormat(props.defaultPromptFormat ?? fallbackUserPreference.defaultPromptFormat);
        return;
      }

      try {
        const preference = await apiGet<unknown>(
          `/api/user-preferences?workspaceId=${workspaceId}&userId=${props.createdBy ?? 'user_demo'}`
        );

        if (!isUserPreference(preference)) {
          return;
        }

        if (hasManualModelSelectionRef.current) {
          setDefaultPromptFormat(props.defaultPromptFormat ?? preference.defaultPromptFormat);
          return;
        }

        setProviderId(preference.defaultProviderId);
        setModelName(preference.defaultModelName);
        setDefaultPromptFormat(props.defaultPromptFormat ?? preference.defaultPromptFormat);
        setModelParameterOverrides({});
        setLockedPromptFieldKeys([]);
        setLatestRunId(null);
        setLatestInputSnapshotId(null);
        setLatestFinalPromptPackage(null);
        setLatestGeneratedPromptId(null);
        setLatestGovernanceSnapshot(null);
        setRestoredPromptPackage(null);
      } catch {
        setDefaultPromptFormat(props.defaultPromptFormat ?? fallbackUserPreference.defaultPromptFormat);
      }
    }

    void refreshUserPreference();
  }, [workspaceId, props.createdBy, props.defaultPromptFormat, props.initialProviderId, props.initialModelName]);

  useEffect(() => {
    if (!props.initialProviderId && !props.initialModelName) {
      return;
    }

    if (hasManualModelSelectionRef.current || hasAppliedInitialModelConfigRef.current) {
      return;
    }

    hasAppliedInitialModelConfigRef.current = true;
    const nextProviderId = props.initialProviderId ?? providerId;
    setProviderId(nextProviderId);
    setModelName(props.initialModelName ?? defaultModelByProvider[nextProviderId]);
    setModelParameterOverrides({});
    setLockedPromptFieldKeys([]);
    setLatestRunId(null);
    setLatestInputSnapshotId(null);
    setLatestFinalPromptPackage(null);
    setLatestGeneratedPromptId(null);
    setLatestGovernanceSnapshot(null);
    setRestoredPromptPackage(null);
  }, [props.initialProviderId, props.initialModelName]);

  useEffect(() => {
    if (props.defaultPromptFormat) {
      setDefaultPromptFormat(props.defaultPromptFormat);
    }
  }, [props.defaultPromptFormat]);

  useEffect(() => {
    async function refreshPromptTemplates() {
      try {
        const templates = await apiGet<PromptTemplate[]>('/api/prompt-templates?taskType=prompt_package&status=active');
        setPromptTemplates(templates.length > 0 ? templates : fallbackPromptTemplates);
      } catch {
        setPromptTemplates(fallbackPromptTemplates);
      }
    }

    void refreshPromptTemplates();
  }, []);

  useEffect(() => {
    async function refreshSkills() {
      try {
        const skills = await apiGet<Skill[]>(`/api/skills?workspaceId=${workspaceId}&status=active`);
        setAvailableSkills(skills.length > 0 ? skills : fallbackGenerationSkills);
      } catch {
        setAvailableSkills(fallbackGenerationSkills);
      }
    }

    void refreshSkills();
  }, [workspaceId]);

  useEffect(() => {
    async function refreshShotSkillBindings() {
      async function readBindings(targetType: SkillBindingItem['targetType'], targetId: string) {
        try {
          return await apiGet<SkillBindingItem[]>(
            `/api/projects/${projectId}/skill-bindings?workspaceId=${workspaceId}&targetType=${targetType}&targetId=${targetId}`
          );
        } catch {
          return null;
        }
      }

      const [projectBindings, shotBindings] = await Promise.all([
        readBindings('project', projectId),
        readBindings('shot', selectedShot.shotId)
      ]);

      if (projectBindings === null && shotBindings === null) {
        setShotSkillBindings([]);
        setSkillBindingStatus('Skill 绑定读取失败，使用默认基础 Skill');
        return;
      }

      const nextBindings = [...(projectBindings ?? []), ...(shotBindings ?? [])];
      const projectBindingCount = projectBindings?.length ?? 0;
      const shotBindingCount = shotBindings?.length ?? 0;

      setShotSkillBindings(nextBindings);
      setSkillBindingStatus(
        nextBindings.length > 0
          ? `已读取 ${projectBindingCount} 个项目 Skill 绑定，${shotBindingCount} 个镜头 Skill 绑定`
          : '默认使用基础 Skill 组合'
      );
    }

    void refreshShotSkillBindings();
  }, [projectId, workspaceId, selectedShot.shotId]);

  useEffect(() => {
    let isCurrent = true;

    async function refreshGenerationRunDetail() {
      if (!latestRunId) {
        setLatestGenerationRunDetail(null);
        return;
      }

      try {
        const detail = await apiGet<GenerationRunDetail>(`/api/generation-runs/${latestRunId}`);

        if (isCurrent) {
          setLatestGenerationRunDetail(detail);
        }
      } catch {
        if (isCurrent) {
          setLatestGenerationRunDetail(null);
        }
      }
    }

    void refreshGenerationRunDetail();

    return () => {
      isCurrent = false;
    };
  }, [latestRunId]);

  useEffect(() => {
    let isCurrent = true;

    async function refreshCurrentShotGenerationRunHistory() {
      try {
        const history = await apiGet<GenerationRunDetail[]>(
          `/api/generation-runs?workspaceId=${workspaceId}&projectId=${projectId}&targetType=shot&targetId=${selectedShot.shotId}`
        );

        if (isCurrent) {
          setGenerationRunHistory(history);
        }
      } catch {
        if (isCurrent) {
          setGenerationRunHistory([]);
        }
      }
    }

    void refreshCurrentShotGenerationRunHistory();

    return () => {
      isCurrent = false;
    };
  }, [projectId, workspaceId, selectedShot.shotId, latestRunId, latestGeneratedPromptId]);

  useEffect(() => {
    void refreshProjectShots();
  }, [projectId, workspaceId, fallbackShots]);

  useEffect(() => {
    if (!shots.some((shot) => shot.shotId === selectedShotId)) {
      setSelectedShotId(shots[0].shotId);
    }
  }, [selectedShotId, shots]);

  return (
    <div className="workspace-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">{labels.directorProduction}</p>
          <h1>{props.projectTitle}</h1>
        </div>
        <div className="topbar-actions">
          <button aria-pressed={activeLocale === 'en-US'} onClick={handleLocaleToggle}>
            {activeLocale === 'zh-CN' ? '中文 / EN' : 'EN / 中文'}
          </button>
          <button disabled={isExporting} onClick={handleExportCurrentPackage}>
            {isExporting ? labels.exporting : labels.export}
          </button>
          <button>{labels.save}</button>
        </div>
      </header>
      <div className="workspace-grid">
        <GlobalRail locale={activeLocale} projectHref={projectHref} promptStudioHref={promptStudioHref} />
        <LeftRail
          locale={activeLocale}
          onShotSelect={handleShotSelect}
          projectTitle={props.projectTitle}
          selectedShotId={selectedShot.shotId}
          shots={shots}
        />
        <ShotLab
          createdBy={props.createdBy}
          dramaticQuestion={selectedShot.dramaticQuestion}
          defaultPromptFormat={defaultPromptFormat}
          modelName={modelName}
          modelParameterOverrides={modelParameterOverrides}
          lockedPromptFieldKeys={lockedPromptFieldKeys}
          promptTemplateId={activePromptTemplate.promptTemplateId}
          projectMetadata={props.projectMetadata}
          intakeSkillIds={currentShotExplicitSkillIds}
          intakeSkillLabels={currentShotExplicitSkillLabels}
          skillIds={currentShotSkillIds}
          skillLabels={currentShotSkillLabels}
          historyStatus={currentShotHistoryStatus}
          latestGeneratedPromptId={latestGeneratedPromptId}
          onGeneratingChange={setIsGenerating}
          onAnalysisResultChange={handleAnalysisResultChange}
          onFinalPromptPackageChange={setLatestFinalPromptPackage}
          onGovernanceSnapshotChange={setLatestGovernanceSnapshot}
          onGeneratedPromptChange={setLatestGeneratedPromptId}
          onGeneratedPromptSaved={handleGeneratedPromptSaved}
          onGenerationRunChange={setLatestRunId}
          onInputSnapshotChange={setLatestInputSnapshotId}
          onShotPackageChange={handleShotPackageChange}
          onHistoryStatusChange={setHistoryStatus}
          onLockedPromptFieldKeysChange={setLockedPromptFieldKeys}
          onRestorePromptVersion={handleRestorePromptVersion}
          primaryAction={selectedShot.primaryAction}
          promptHistory={currentShotPromptHistory}
          projectId={projectId}
          providerId={providerId}
          finalPromptRequest={finalPromptRequest}
          runRequest={runRequest}
          syncedFinalPromptPackage={latestFinalPromptPackage}
          restoreRequestId={restoreRequestId}
          restoredPromptPackage={restoredPromptPackage}
          scriptExcerpt={selectedShot.scriptExcerpt}
          shotId={selectedShot.shotId}
          shotPackage={selectedShot.package}
          shotSummary={selectedShot.summary}
          shotTitle={selectedShot.title}
          workspaceId={workspaceId}
          onScriptParsed={handleScriptParsed}
        />
        <RightPanel
          currentShotCompleteness={selectedShot.package.completenessScore}
          currentShotLabel={selectedShot.navLabel.split(' ')[0] ?? selectedShot.shotId}
          currentShotPackage={selectedShot.package}
          historyStatus={currentShotHistoryStatus}
          isExporting={isExporting}
          isGenerating={isGenerating}
          isOptimizingSkill={isOptimizingSkill}
          latestExportSnapshot={latestExportSnapshot}
          latestGeneratedPromptId={latestGeneratedPromptId}
          latestInputSnapshotId={latestInputSnapshotId}
          latestAnalysisResultId={latestAnalysisResultId}
          latestGovernanceSnapshot={latestGovernanceSnapshot}
          latestGenerationRunDetail={latestGenerationRunDetail}
          generationRunHistory={generationRunHistory}
          latestRunId={latestRunId}
          latestFinalPromptPackage={latestFinalPromptPackage}
          lockedPromptFieldLabels={lockedPromptFieldLabels}
          modelName={modelName}
          modelParameterValues={modelParameterValues}
          modelProfiles={modelProfiles}
          projectMetadata={props.projectMetadata}
          promptTemplates={promptTemplates}
          availableSkills={availableSkills}
          skillBindings={currentShotSkillBindings}
          boundSkillIds={currentShotSkillIds}
          boundSkillLabels={currentShotSkillLabels}
          skillBindingStatus={skillBindingStatus}
          analysisHistory={analysisHistory}
          analysisHistoryStatus={analysisHistoryStatus}
          onGenerateFinalPrompt={(request) => setRunRequest(buildGenerationRequestSnapshot(request))}
          onOutputFinalPromptOnly={(request) => setFinalPromptRequest(buildGenerationRequestSnapshot(request))}
          onBindSkill={handleBindShotSkill}
          onModelChange={handleModelChange}
          onModelParameterChange={handleModelParameterChange}
          onOptimizeSkill={handleOptimizeShotSkill}
          onProviderChange={handleProviderChange}
          onReplenishMissingFields={handleReplenishMissingFields}
          onRestorePromptVersion={handleRestorePromptVersion}
          onRunAnalysis={(request) => setRunRequest(buildGenerationRequestSnapshot(request))}
          onUnbindSkill={handleUnbindShotSkill}
          promptHistory={currentShotPromptHistory}
          providerId={providerId}
        />
      </div>
    </div>
  );
}
