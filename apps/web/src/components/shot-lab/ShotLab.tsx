'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { compilePromptPackage, compilePromptPackageFromCreativeIntake, runPromptPackageQa, sampleShotPackage } from '@aidir/core';
import type { PromptModelFormat, PromptPackage, PromptShotContext, QaReport, VideoPromptFields } from '@aidir/core';
import type { ShotProductionPackage } from '@aidir/core';
import { apiPost, apiPostText } from '../../lib/api';
import { downloadTextFile } from '../../lib/download';
import { CreativeIntakePanel } from '../intake/CreativeIntakePanel';
import type { CreativeIntakeAnalysisResponse, CreativeIntakeAnalysisResult } from '../intake/CreativeIntakePanel';
import type {
  GeneratedPromptHistoryItem,
  GenerationRequestSnapshot,
  ModelProviderId,
  ProjectMetadata
} from '../workspace/WorkspaceShell';
import { PromptVersionDiffSummary } from '../workspace/PromptVersionDiffSummary';
import { ScriptImportPanel } from '../workspace/ScriptImportPanel';
import { promptHistoryDisplayLabel, promptHistoryVersionLabel } from '../../lib/prompt-history';

const targetFormats: PromptModelFormat[] = ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom'];

const creativeInputKindLabels: Record<CreativeIntakeAnalysisResponse['inputKind'], string> = {
  script: '剧本',
  storyboard: '分镜/镜头描述',
  scene_description: '场景描述',
  character_setting: '人物设定',
  shooting_requirement: '拍摄需求',
  ai_video_request: 'AI视频生成需求',
  video_prompt: '视频提示词',
  mixed_creative_text: '混合创作文本'
};

function prioritizeTargetFormats(preferredFormat: PromptModelFormat): PromptModelFormat[] {
  return [preferredFormat, ...targetFormats.filter((format) => format !== preferredFormat)];
}

type GeneratePackageResponse = {
  jobId: string;
  status: string;
  generationRunId: string;
  inputHash: string;
  outputHash: string;
  package: ShotProductionPackage;
};

type PromptPackageResponse = {
  jobId: string;
  generationRunId: string;
  inputHash: string;
  outputHash: string;
  promptPackage: PromptPackage;
  promptQaReport?: QaReport;
  executionPackage?: Phase2ShotExecutionPackageResponse | null;
  modelPromptPackage?: Phase2ModelPromptPackageResponse | null;
};

type GeneratedPromptResponse = Partial<GeneratedPromptHistoryItem> & {
  generatedPromptId: string;
};

type Phase2ShotExecutionPackageResponse = {
  executionPackageId: string;
};

type Phase2ModelPromptPackageResponse = {
  modelPromptPackageId: string;
};

type Phase2GenerationRunResponse = {
  generationRunId: string;
};

type FinalPromptResponse = PromptPackageResponse & {
  generatedPrompt: GeneratedPromptResponse;
};

type ReviewResultResponse = {
  reviewResultId: string;
};

type InputContentResponse = {
  inputContentId: string;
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

type ShotGovernanceSnapshot = {
  qaReport: QaReport;
  version: VersionSnapshot;
  generationRunId?: string | null;
};

type GovernShotPackageResponse = ShotGovernanceSnapshot & {
  package: ShotProductionPackage;
};

type ModelGenerationParameterOverrides = Record<string, number>;
type PromptFieldKey = keyof VideoPromptFields;
type GenerationRequestConfig = Omit<GenerationRequestSnapshot, 'requestId'>;
type GeneratedPromptVersionSource = NonNullable<GeneratedPromptHistoryItem['versionSource']>;
type SaveGeneratedPromptRevision = {
  providerId?: ModelProviderId;
  modelName?: string;
  skillIds?: string[];
  versionSource?: GeneratedPromptVersionSource;
  editedFromPromptPackageId?: string | null;
  editedPromptFields?: PromptFieldKey[];
  editSummary?: string[];
  syncHistory?: boolean;
};
type ReviewFailureCode = 'wrong_performance' | 'wrong_camera' | 'model_not_following';
type ReviewFailureOption = {
  code: ReviewFailureCode;
  label: string;
  actionLabel: string;
  message: string;
  recommendation: string;
  description: string;
  targetFields: PromptFieldKey[];
  severity: 'high';
};
type ReviewIterationPlan = {
  label: string;
  recommendation: string;
  targetFields: PromptFieldKey[];
  summary: string;
};

const defaultReviewFailureOption: ReviewFailureOption = {
  code: 'wrong_performance',
  label: '表演不对',
  actionLabel: '表演',
  message: '缺少压抑后的呼吸停顿。',
  recommendation: '只重写表演字段，不改变镜头运动和轴线。',
  description: '只重写呼吸、停顿、眼神、肢体紧张度。',
  targetFields: ['performance', 'blocking'],
  severity: 'high'
};

const reviewFailureOptions: ReviewFailureOption[] = [
  defaultReviewFailureOption,
  {
    code: 'wrong_camera',
    label: '镜头不对',
    actionLabel: '镜头',
    message: '镜头运动或景别没有服务戏剧目标。',
    recommendation: '只重写景别、机位、运动和轴线。',
    description: '只重写景别、机位、运动和轴线。',
    targetFields: ['camera', 'shotType', 'lens', 'continuity'],
    severity: 'high'
  },
  {
    code: 'model_not_following',
    label: '模型不遵循',
    actionLabel: '模型',
    message: '模型没有稳定遵循主体、动作或连续性约束。',
    recommendation: '降低动作复杂度，保留镜头目标。',
    description: '降低动作复杂度，保留镜头目标。',
    targetFields: ['action', 'camera', 'continuity', 'negativePrompt', 'modelSpecificNotes'],
    severity: 'high'
  }
];

function normalizeModelProviderId(value: string | undefined, fallback: ModelProviderId): ModelProviderId {
  return value === 'openai' || value === 'deepseek' || value === 'mock' ? value : fallback;
}

const editablePromptFields: Array<{ key: keyof VideoPromptFields; label: string }> = [
  { key: 'subject', label: 'Subject / 主体' },
  { key: 'character', label: 'Character / 角色' },
  { key: 'action', label: 'Action / 动作' },
  { key: 'performance', label: 'Performance / 表演方式' },
  { key: 'blocking', label: 'Blocking / 演员调度' },
  { key: 'camera', label: 'Camera / 摄影机运动' },
  { key: 'shotType', label: 'Shot Type / 景别' },
  { key: 'lens', label: 'Lens / 镜头语言' },
  { key: 'lighting', label: 'Lighting / 灯光' },
  { key: 'environment', label: 'Environment / 场景' },
  { key: 'mood', label: 'Mood / 情绪' },
  { key: 'visualStyle', label: 'Visual Style / 视觉风格' },
  { key: 'pace', label: 'Pace / 节奏' },
  { key: 'continuity', label: 'Continuity / 连贯性' },
  { key: 'negativePrompt', label: 'Negative Prompt / 避免项' },
  { key: 'modelSpecificNotes', label: 'Model-specific Notes / 模型适配说明' }
];

const finalPromptFields: Array<{ key: keyof VideoPromptFields; label: string }> = [
  { key: 'subject', label: 'Subject / 主体' },
  { key: 'character', label: 'Character / 角色' },
  { key: 'action', label: 'Action / 动作' },
  { key: 'performance', label: 'Performance / 表演方式' },
  { key: 'blocking', label: 'Blocking / 演员调度' },
  { key: 'camera', label: 'Camera / 摄影机运动' },
  { key: 'shotType', label: 'Shot Type / 景别' },
  { key: 'lens', label: 'Lens / 镜头语言' },
  { key: 'lighting', label: 'Lighting / 灯光' },
  { key: 'environment', label: 'Environment / 场景' },
  { key: 'mood', label: 'Mood / 情绪' },
  { key: 'visualStyle', label: 'Visual Style / 视觉风格' },
  { key: 'pace', label: 'Pace / 节奏' },
  { key: 'continuity', label: 'Continuity / 连贯性' },
  { key: 'negativePrompt', label: 'Negative Prompt / 避免项' },
  { key: 'modelSpecificNotes', label: 'Model-specific Notes / 模型适配说明' }
];

function formatPromptHistoryFieldLocks(fieldKeys: GeneratedPromptHistoryItem['lockedPromptFields'] | undefined) {
  if (!fieldKeys || fieldKeys.length === 0) {
    return '未锁定';
  }

  return fieldKeys.map((fieldKey) => finalPromptFields.find((field) => field.key === fieldKey)?.label ?? fieldKey).join('、');
}

function promptFieldLabel(fieldKey: PromptFieldKey) {
  return finalPromptFields.find((field) => field.key === fieldKey)?.label ?? fieldKey;
}

function orderPromptFieldKeys(fieldKeys: PromptFieldKey[]) {
  const indexByField = new Map(finalPromptFields.map((field, index) => [field.key, index]));

  return Array.from(new Set(fieldKeys)).sort((left, right) => {
    const leftIndex = indexByField.get(left) ?? Number.MAX_SAFE_INTEGER;
    const rightIndex = indexByField.get(right) ?? Number.MAX_SAFE_INTEGER;
    return leftIndex - rightIndex;
  });
}

function formatPromptHistorySkillIds(skillIds: GeneratedPromptHistoryItem['skillIds'] | undefined) {
  return skillIds && skillIds.length > 0 ? skillIds.join('、') : '未记录';
}

function promptDeliveryLabel(prompt: GeneratedPromptHistoryItem) {
  return prompt.deliveryStatus === 'final' || prompt.qaStatus === 'passed' ? '最终版' : '草稿';
}

function compileInitialPromptPackage(
  pkg: ShotProductionPackage,
  modelName: string,
  shotContext?: PromptShotContext,
  preferredFormat: PromptModelFormat = 'kling'
): PromptPackage {
  return compilePromptPackage(pkg, {
    targetModelName: modelName,
    seedHint: 'snapshot_001',
    targetFormats: prioritizeTargetFormats(preferredFormat),
    ...(shotContext ? { shotContext } : {})
  });
}

function shotPackageSignature(shotPackage: ShotProductionPackage) {
  return JSON.stringify({
    packageId: shotPackage.packageId,
    shotId: shotPackage.shotId,
    createdFromRunId: shotPackage.createdFromRunId,
    updatedFromRunId: shotPackage.updatedFromRunId,
    sections: {
      directorAnalysis: shotPackage.sections.directorAnalysis.content,
      actorBlocking: shotPackage.sections.actorBlocking.content,
      staging: shotPackage.sections.staging.content,
      cameraPlan: shotPackage.sections.cameraPlan.content,
      lightingPlan: shotPackage.sections.lightingPlan.content,
      soundPlan: shotPackage.sections.soundPlan.content,
      axisPlan: shotPackage.sections.axisPlan.content
    }
  });
}

function resolveCreativeAnalysisResultForGovernance(
  analysis: CreativeIntakeAnalysisResponse,
  context: {
    workspaceId: string;
    projectId: string;
    shotId: string;
    createdBy: string;
    providerId: ModelProviderId;
    modelName: string;
  }
): CreativeIntakeAnalysisResult {
  if (analysis.analysisResult) {
    return analysis.analysisResult;
  }

  const generationRunId = analysis.generationRun?.generationRunId ?? `run_intake_analysis_${context.shotId}`;
  const inputSnapshotId = analysis.generationRun?.inputSnapshotId ?? `snapshot_intake_${context.shotId}`;
  const skillIds =
    analysis.generationRun?.skillIds && analysis.generationRun.skillIds.length > 0
      ? analysis.generationRun.skillIds
      : analysis.skillMatches.map((skill) => skill.skillId);

  return {
    analysisResultId: `local_analysis_${generationRunId}`,
    workspaceId: analysis.generationRun?.workspaceId ?? context.workspaceId,
    projectId: analysis.generationRun?.projectId ?? context.projectId,
    inputSnapshotId,
    generationRunId,
    providerId: analysis.generationRun?.providerId ?? context.providerId,
    modelName: analysis.generationRun?.modelName ?? context.modelName,
    inputKind: analysis.inputKind,
    summary: analysis.structure.storyPremise,
    structure: analysis.structure,
    strengths: analysis.diagnosis.strengths,
    problems: analysis.diagnosis.problems,
    risks: analysis.diagnosis.risks,
    missingInfo: analysis.diagnosis.missingInfo,
    priorityFixes: analysis.diagnosis.priorityFixes,
    suggestions: analysis.diagnosis.suggestions,
    professionalAdvice: analysis.professionalAdvice,
    performancePlan: analysis.performancePlan,
    shotStoryboardPlan: analysis.shotStoryboardPlan,
    skillIds,
    skillMatches: analysis.skillMatches,
    copyReadyPrompt: analysis.copyReadyPrompt,
    createdBy: analysis.generationRun?.createdBy ?? context.createdBy,
    createdAt: new Date().toISOString()
  };
}

type PipelineStep = {
  key: 'script' | 'director' | 'performance' | 'camera' | 'lightAxis' | 'blender' | 'finalPrompt' | 'qa';
  title: string;
  body: string;
};

function buildPipeline(pkg: ShotProductionPackage, scriptExcerpt: string): PipelineStep[] {
  return [
    {
      key: 'script',
      title: '剧本依据',
      body: scriptExcerpt
    },
    {
      key: 'director',
      title: '导演分析',
      body: pkg.sections.directorAnalysis.content
    },
    {
      key: 'performance',
      title: '表演调度',
      body: pkg.sections.actorBlocking.content
    },
    {
      key: 'camera',
      title: '镜头语言',
      body: pkg.sections.cameraPlan.content
    },
    {
      key: 'lightAxis',
      title: '光影轴线',
      body: `${pkg.sections.lightingPlan.content} ${pkg.sections.axisPlan.content}`
    },
    {
      key: 'blender',
      title: 'Blender预演',
      body: '建立人物、目标物、真实光源、摄影机起止点和停机点；验证构图、轴线、推进距离和遮挡关系。'
    },
    {
      key: 'finalPrompt',
      title: '最终完整提示词',
      body: '根据当前镜头的导演判断、表演调度、镜头语言、真实光源、轴线和 Blender 预演，输出可复制的模型执行提示词。'
    },
    {
      key: 'qa',
      title: 'QA',
      body: '检查轴线、光源动机、动作密度、Skill覆盖和锁定字段。'
    }
  ];
}

function formatSkillConfidence(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}

function summarizePromptFieldEdits(
  fieldKeys: PromptFieldKey[],
  baselineFields: VideoPromptFields,
  nextFields: VideoPromptFields
) {
  return fieldKeys.map((fieldKey) => {
    const previousValue = baselineFields[fieldKey] || '空';
    const nextValue = nextFields[fieldKey] || '空';
    return `${promptFieldLabel(fieldKey)}：${previousValue} -> ${nextValue}`;
  });
}

function buildReviewIterationFields(fields: VideoPromptFields, plan: ReviewIterationPlan): VideoPromptFields {
  const nextFields = { ...fields };

  for (const fieldKey of plan.targetFields) {
    nextFields[fieldKey] = `复盘修正：${plan.recommendation} 原字段：${fields[fieldKey]}`;
  }

  return nextFields;
}

function renderEditedPrompt(
  prompt: PromptPackage,
  fields: VideoPromptFields,
  input: {
    directorPurpose: string;
    visibleChange: string;
    scriptExcerpt: string;
    soundPlan: string;
    projectMetadata?: ProjectMetadata | undefined;
  }
) {
  return [
    `【完整提示词｜${prompt.shotId}】`,
    `目标模型：${prompt.targetModelFamily} / ${prompt.targetModelName}`,
    ...(input.projectMetadata ? formatProjectPromptLines(input.projectMetadata) : []),
    '',
    `镜头目的：${input.directorPurpose}`,
    `可见变化：${input.visibleChange}`,
    input.scriptExcerpt ? `剧本依据：${input.scriptExcerpt}` : '',
    '',
    '【字段化视频提示词】',
    `Subject / 主体：${fields.subject}`,
    `Character / 角色：${fields.character}`,
    `Action / 动作：${fields.action}`,
    `Performance / 表演方式：${fields.performance}`,
    `Blocking / 演员调度：${fields.blocking}`,
    `Camera / 摄影机运动：${fields.camera}`,
    `Shot Type / 景别：${fields.shotType}`,
    `Lens / 镜头语言：${fields.lens}`,
    `Lighting / 灯光：${fields.lighting}`,
    `Environment / 场景：${fields.environment}`,
    `Mood / 情绪：${fields.mood}`,
    `Visual Style / 视觉风格：${fields.visualStyle}`,
    `Pace / 节奏：${fields.pace}`,
    `Continuity / 连贯性：${fields.continuity}`,
    `Negative Prompt / 避免项：${fields.negativePrompt}`,
    `Model-specific Notes / 模型适配说明：${fields.modelSpecificNotes}`,
    '',
    `声音：${input.soundPlan}`,
    `执行约束：一个镜头只执行一个主要动作和一个主要摄影运动；动作终点必须清楚；不要提前泄露后续情节。`,
    `负面约束：${fields.negativePrompt}`,
    prompt.seedHint ? `Seed Hint：${prompt.seedHint}` : 'Seed Hint：保持当前镜头连续性即可，不强制固定随机种子。'
  ]
    .filter(Boolean)
    .join('\n');
}

function formatProjectContextSummary(projectMetadata: ProjectMetadata) {
  return [
    projectMetadata.projectType,
    projectMetadata.visualStyle,
    projectMetadata.targetPlatform,
    projectMetadata.videoDuration,
    projectMetadata.targetAudience,
    projectMetadata.defaultModel
  ]
    .filter(Boolean)
    .join(' · ');
}

function formatProjectPromptLines(projectMetadata: ProjectMetadata) {
  return [
    '【项目上下文】',
    `项目类型：${projectMetadata.projectType}`,
    `视觉风格：${projectMetadata.visualStyle}`,
    `目标平台：${projectMetadata.targetPlatform}`,
    `视频时长：${projectMetadata.videoDuration}`,
    `目标受众：${projectMetadata.targetAudience}`,
    `默认模型：${projectMetadata.defaultModel}`
  ];
}

function applyProjectContextToPrompt(prompt: PromptPackage, projectMetadata: ProjectMetadata | undefined): PromptPackage {
  if (!projectMetadata || prompt.chinesePrompt.includes('【项目上下文】')) {
    return prompt;
  }

  const promptLines = prompt.chinesePrompt.split('\n');
  const [firstLine, ...remainingLines] = promptLines;
  const chinesePrompt = [firstLine ?? `【完整提示词｜${prompt.shotId}】`, ...formatProjectPromptLines(projectMetadata), ...remainingLines]
    .filter(Boolean)
    .join('\n');

  return {
    ...prompt,
    chinesePrompt,
    videoPromptFields: {
      ...prompt.videoPromptFields,
      modelSpecificNotes: `${prompt.videoPromptFields.modelSpecificNotes}；项目上下文：${formatProjectContextSummary(projectMetadata)}`
    }
  };
}

function buildProjectContextSnapshotLines(projectMetadata: ProjectMetadata | undefined) {
  return projectMetadata ? formatProjectPromptLines(projectMetadata) : [];
}

function buildGenerationParameters(input: {
  workflow: string;
  defaultTemperature: number;
  parameterOverrides?: ModelGenerationParameterOverrides | undefined;
  sourceGenerationRunId?: string | undefined;
  additionalParameters?: Record<string, unknown> | undefined;
}) {
  const parameters: Record<string, unknown> = {
    workflow: input.workflow
  };
  const temperature =
    typeof input.parameterOverrides?.temperature === 'number'
      ? input.parameterOverrides.temperature
      : input.defaultTemperature;

  if (Number.isFinite(temperature)) {
    parameters.temperature = temperature;
  }

  if (typeof input.parameterOverrides?.maxOutputTokens === 'number' && Number.isFinite(input.parameterOverrides.maxOutputTokens)) {
    parameters.maxOutputTokens = input.parameterOverrides.maxOutputTokens;
  }

  for (const [key, value] of Object.entries(input.parameterOverrides ?? {})) {
    if (key === 'temperature' || key === 'maxOutputTokens') {
      continue;
    }

    if (Number.isFinite(value)) {
      parameters[key] = value;
    }
  }

  if (input.sourceGenerationRunId) {
    parameters.sourceGenerationRunId = input.sourceGenerationRunId;
  }

  for (const [key, value] of Object.entries(input.additionalParameters ?? {})) {
    if (value !== undefined) {
      parameters[key] = value;
    }
  }

  return parameters;
}

function attachLivePromptQa(promptPackage: PromptPackage): { promptPackage: PromptPackage; qaReport: QaReport } {
  const qaReport = runPromptPackageQa(promptPackage);

  return {
    promptPackage: {
      ...promptPackage,
      qaStatus: qaReport.status
    },
    qaReport
  };
}

export function ShotLab(props: {
  shotPackage?: ShotProductionPackage | undefined;
  workspaceId?: string | undefined;
  projectId?: string | undefined;
  shotId?: string | undefined;
  shotTitle?: string | undefined;
  shotSummary?: string | undefined;
  scriptExcerpt?: string | undefined;
  primaryAction?: string | undefined;
  dramaticQuestion?: string | undefined;
  createdBy?: string | undefined;
  providerId?: ModelProviderId | undefined;
  modelName?: string | undefined;
  modelParameterOverrides?: ModelGenerationParameterOverrides | undefined;
  lockedPromptFieldKeys?: PromptFieldKey[] | undefined;
  defaultPromptFormat?: PromptModelFormat | undefined;
  promptTemplateId?: string | undefined;
  projectMetadata?: ProjectMetadata | undefined;
  intakeSkillIds?: string[] | undefined;
  intakeSkillLabels?: string[] | undefined;
  skillIds?: string[] | undefined;
  skillLabels?: string[] | undefined;
  runRequest?: GenerationRequestSnapshot | null | undefined;
  finalPromptRequest?: GenerationRequestSnapshot | null | undefined;
  syncedFinalPromptPackage?: PromptPackage | null | undefined;
  restoreRequestId?: number | undefined;
  restoredPromptPackage?: PromptPackage | null | undefined;
  latestGeneratedPromptId?: string | null | undefined;
  historyStatus?: string | undefined;
  promptHistory?: GeneratedPromptHistoryItem[] | undefined;
  onGenerationRunChange?: ((generationRunId: string | null) => void) | undefined;
  onGeneratedPromptChange?: ((generatedPromptId: string | null) => void) | undefined;
  onGeneratedPromptSaved?: ((prompt: GeneratedPromptHistoryItem) => void) | undefined;
  onInputSnapshotChange?: ((inputSnapshotId: string | null) => void) | undefined;
  onFinalPromptPackageChange?: ((promptPackage: PromptPackage | null) => void) | undefined;
  onShotPackageChange?: ((shotPackage: ShotProductionPackage) => void) | undefined;
  onGovernanceSnapshotChange?: ((snapshot: ShotGovernanceSnapshot | null) => void) | undefined;
  onAnalysisResultChange?: ((analysisResult: CreativeIntakeAnalysisResult | null) => void) | undefined;
  onLockedPromptFieldKeysChange?: ((fieldKeys: PromptFieldKey[]) => void) | undefined;
  onHistoryStatusChange?: ((status: string) => void) | undefined;
  onRestorePromptVersion?: ((prompt: GeneratedPromptHistoryItem) => void) | undefined;
  onGeneratingChange?: ((isGenerating: boolean) => void) | undefined;
  onScriptParsed?: (() => void | Promise<void>) | undefined;
}) {
  const workspaceId = props.workspaceId ?? 'workspace_demo';
  const projectId = props.projectId ?? 'project_demo';
  const shotId = props.shotId ?? props.shotPackage?.shotId ?? sampleShotPackage.shotId;
  const createdBy = props.createdBy ?? 'user_demo';
  const providerId = props.providerId ?? 'mock';
  const modelName = props.modelName ?? 'gpt-5.4';
  const defaultPromptFormat = props.defaultPromptFormat ?? 'kling';
  const promptTemplateId = props.promptTemplateId ?? 'template_prompt_package_v1';
  const projectMetadata = props.projectMetadata;
  const generationSkillIds = props.skillIds?.length
    ? props.skillIds
    : ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'];
  const generationSkillLabels =
    props.skillLabels?.length === generationSkillIds.length ? props.skillLabels : generationSkillIds;
  const intakeSkillIds = props.intakeSkillIds ?? generationSkillIds;
  const intakeSkillLabels =
    props.intakeSkillLabels?.length === intakeSkillIds.length ? props.intakeSkillLabels : intakeSkillIds;
  const shotTitle = props.shotTitle ?? 'S01-01 门前停顿';
  const shotSummary = props.shotSummary ?? '一个主要动作、一个摄影运动、一个有动机的光源。';
  const scriptExcerpt =
    props.scriptExcerpt ?? '门把手前的停顿是本镜头的戏剧证据。角色必须在一个动作内暴露情绪压力。';
  const primaryAction = props.primaryAction ?? '角色在门把手前停顿并压住呼吸';
  const dramaticQuestion = props.dramaticQuestion ?? '角色是否会在触碰门把手前暴露真实意图？';
  const shotContext: PromptShotContext = {
    primarySubject: shotTitle,
    primaryAction,
    dramaticQuestion,
    scriptExcerpt
  };
  const initialShotPackage = { ...(props.shotPackage ?? sampleShotPackage), shotId };
  const initialPromptQaResult = attachLivePromptQa(
    applyProjectContextToPrompt(
      compileInitialPromptPackage(initialShotPackage, modelName, shotContext, defaultPromptFormat),
      projectMetadata
    )
  );
  const [activeShotPackage, setActiveShotPackage] = useState<ShotProductionPackage>(initialShotPackage);
  const [promptPackage, setPromptPackage] = useState<PromptPackage>(() => initialPromptQaResult.promptPackage);
  const [localAuthoritativePromptPackage, setLocalAuthoritativePromptPackage] = useState<PromptPackage | null>(null);
  const initialFormat =
    promptPackage.modelFormats.find((format) => format.format === defaultPromptFormat)?.format ??
    promptPackage.modelFormats[2]?.format ??
    promptPackage.modelFormats[0]?.format ??
    'general';
  const [selectedFormat, setSelectedFormat] = useState<PromptModelFormat>(initialFormat);
  const [workflowStatus, setWorkflowStatus] = useState('已编译当前镜头最终提示词 · 待写入历史');
  const [latestRunId, setLatestRunId] = useState<string | null>(null);
  const [latestExecutionPackageId, setLatestExecutionPackageId] = useState<string | null>(null);
  const [latestModelPromptPackageId, setLatestModelPromptPackageId] = useState<string | null>(null);
  const [reviewResultStatus, setReviewResultStatus] = useState<string | null>(null);
  const [reviewIterationPlan, setReviewIterationPlan] = useState<ReviewIterationPlan | null>(null);
  const [isRecordingReviewResult, setIsRecordingReviewResult] = useState(false);
  const [selectedReviewFailureCode, setSelectedReviewFailureCode] = useState<ReviewFailureCode>('wrong_performance');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportPreview, setExportPreview] = useState<string | null>(null);
  const [exportFile, setExportFile] = useState<{ filename: string; mimeType: string } | null>(null);
  const [promptQaReport, setPromptQaReport] = useState<QaReport | null>(() => initialPromptQaResult.qaReport);
  const [modelFormatStatus, setModelFormatStatus] = useState<string | null>(null);
  const [editableVideoPromptFields, setEditableVideoPromptFields] = useState<VideoPromptFields>(
    promptPackage.videoPromptFields
  );
  const [localLockedPromptFieldKeys, setLocalLockedPromptFieldKeys] = useState<PromptFieldKey[]>([]);
  const [latestCreativeInputText, setLatestCreativeInputText] = useState<string | null>(null);
  const [latestCreativeAnalysis, setLatestCreativeAnalysis] = useState<CreativeIntakeAnalysisResult | null>(null);
  const [selectedStudioComparePromptId, setSelectedStudioComparePromptId] = useState<string | null>(null);
  const [studioVersionStatus, setStudioVersionStatus] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<string | null>(null);
  const [editedPromptFieldKeys, setEditedPromptFieldKeys] = useState<PromptFieldKey[]>([]);
  const resetKeyRef = useRef<string | null>(null);
  const promptContextSignatureRef = useRef<string | null>(null);
  const activeShotPackageSignatureRef = useRef(shotPackageSignature(initialShotPackage));
  const editBaselineFieldsRef = useRef<VideoPromptFields | null>(null);
  const hasAuthoritativePromptPackageRef = useRef(false);
  const authoritativePromptContextRef = useRef<{ shotId: string; modelName: string } | null>(null);
  const lockedPromptFieldKeys = props.lockedPromptFieldKeys ?? localLockedPromptFieldKeys;
  const syncedAuthoritativePromptPackage =
    props.syncedFinalPromptPackage?.shotId === shotId && props.syncedFinalPromptPackage.targetModelName === modelName
      ? props.syncedFinalPromptPackage
      : null;
  const localAuthoritativePromptPackageForCurrentContext =
    localAuthoritativePromptPackage?.shotId === shotId && localAuthoritativePromptPackage.targetModelName === modelName
      ? localAuthoritativePromptPackage
      : null;
  const authoritativePromptPackage = syncedAuthoritativePromptPackage ?? localAuthoritativePromptPackageForCurrentContext;
  const deliveryPromptPackage = authoritativePromptPackage ?? promptPackage;
  const selectedModelFormat =
    deliveryPromptPackage.modelFormats.find((format) => format.format === selectedFormat) ??
    deliveryPromptPackage.modelFormats[0];
  const hasGeneratedFinalPrompt =
    Boolean(authoritativePromptPackage || latestRunId || props.latestGeneratedPromptId) ||
    workflowStatus.includes('已根据') ||
    workflowStatus.includes('已恢复');
  const pipeline = useMemo(() => buildPipeline(activeShotPackage, scriptExcerpt), [activeShotPackage, scriptExcerpt]);
  const promptHistory = props.promptHistory ?? [];
  const selectedStudioComparePrompt =
    promptHistory.find((prompt) => prompt.generatedPromptId === selectedStudioComparePromptId) ?? null;
  const selectedReviewFailure =
    reviewFailureOptions.find((option) => option.code === selectedReviewFailureCode) ?? defaultReviewFailureOption;

  function setLockedPromptFieldKeys(nextFieldKeys: PromptFieldKey[]) {
    if (props.onLockedPromptFieldKeysChange) {
      props.onLockedPromptFieldKeysChange(nextFieldKeys);
      return;
    }

    setLocalLockedPromptFieldKeys(nextFieldKeys);
  }

  function applyActiveShotPackage(nextShotPackage: ShotProductionPackage) {
    activeShotPackageSignatureRef.current = shotPackageSignature(nextShotPackage);
    setActiveShotPackage(nextShotPackage);
  }

  function markAuthoritativePromptPackage(nextPromptPackage: PromptPackage) {
    hasAuthoritativePromptPackageRef.current = true;
    authoritativePromptContextRef.current = {
      shotId: nextPromptPackage.shotId,
      modelName: nextPromptPackage.targetModelName
    };
    setLocalAuthoritativePromptPackage(nextPromptPackage);
  }

  function clearAuthoritativePromptPackage() {
    hasAuthoritativePromptPackageRef.current = false;
    authoritativePromptContextRef.current = null;
    setLocalAuthoritativePromptPackage(null);
  }

  function updateLatestRunId(generationRunId: string | null) {
    setLatestRunId(generationRunId);
    props.onGenerationRunChange?.(generationRunId);
  }

  function resolveGenerationRequestConfig(request?: GenerationRequestSnapshot | null): GenerationRequestConfig {
    return {
      providerId: request?.providerId ?? providerId,
      modelName: request?.modelName ?? modelName,
      modelParameterOverrides: request?.modelParameterOverrides ?? props.modelParameterOverrides ?? {}
    };
  }

  function buildShotInputSnapshotText() {
    return [
      `镜头ID：${shotId}`,
      `镜头标题：${shotTitle}`,
      `剧本依据：${scriptExcerpt}`,
      `戏剧问题：${dramaticQuestion}`,
      `主要动作：${primaryAction}`,
      ...buildProjectContextSnapshotLines(projectMetadata),
      `导演分析：${activeShotPackage.sections.directorAnalysis.content}`,
      `表演调度：${activeShotPackage.sections.actorBlocking.content}`,
      `镜头语言：${activeShotPackage.sections.cameraPlan.content}`,
      `光影设计：${activeShotPackage.sections.lightingPlan.content}`,
      `轴线连续性：${activeShotPackage.sections.axisPlan.content}`
    ].join('\n');
  }

  async function saveShotInputSnapshot(skillIds: string[], requestConfig: GenerationRequestConfig): Promise<string> {
    const fallbackSnapshotId = 'snapshot_001';

    try {
      const inputContent = await apiPost<InputContentResponse>(`/api/projects/${projectId}/input-contents`, {
        workspaceId,
        createdBy,
        contentKind: 'storyboard',
        title: `当前镜头生成依据 · ${shotId}`,
        rawText: buildShotInputSnapshotText(),
        metadata: {
          shotId,
          providerId: requestConfig.providerId,
          modelName: requestConfig.modelName,
          skillIds,
          workflow: 'shot_to_final_prompt',
          source: 'shot_final_prompt',
          ...(projectMetadata ? { projectContext: projectMetadata } : {})
        }
      });

      props.onInputSnapshotChange?.(inputContent.inputContentId);
      return inputContent.inputContentId;
    } catch {
      props.onInputSnapshotChange?.(fallbackSnapshotId);
      return fallbackSnapshotId;
    }
  }

  function summarizePhase2QaWarnings(qaReport: QaReport | null): string[] {
    return (
      qaReport?.checks
        .filter((check) => check.result !== 'pass')
        .map((check) => `${check.title}: ${check.suggestion || check.evidence}`)
        .filter(Boolean) ?? []
    );
  }

  function coerceGeneratedPromptHistoryItem(input: {
    saved: GeneratedPromptResponse;
    promptPackage: PromptPackage;
    promptQaReport: QaReport | null;
    generationRunId: string;
    requestConfig: GenerationRequestConfig;
  }): GeneratedPromptHistoryItem {
    const { saved, promptPackage, promptQaReport, generationRunId, requestConfig } = input;

    return {
      ...saved,
      generatedPromptId: saved.generatedPromptId,
      workspaceId: saved.workspaceId ?? workspaceId,
      projectId: saved.projectId ?? projectId,
      shotId: saved.shotId ?? promptPackage.shotId,
      promptPackageId: saved.promptPackageId ?? promptPackage.promptPackageId,
      generationRunId: saved.generationRunId ?? generationRunId,
      providerId: saved.providerId ?? requestConfig.providerId,
      modelName: saved.modelName ?? requestConfig.modelName,
      targetModelFamily: saved.targetModelFamily ?? promptPackage.targetModelFamily,
      chinesePrompt: saved.chinesePrompt ?? promptPackage.chinesePrompt,
      modelFormats: saved.modelFormats ?? promptPackage.modelFormats,
      skillIds: saved.skillIds ?? generationSkillIds,
      lockedPromptFields: saved.lockedPromptFields ?? lockedPromptFieldKeys,
      versionSource: saved.versionSource ?? 'model_generated',
      editedFromPromptPackageId: saved.editedFromPromptPackageId ?? null,
      editedPromptFields: saved.editedPromptFields ?? [],
      editSummary: saved.editSummary ?? [],
      qaStatus: saved.qaStatus ?? promptPackage.qaStatus,
      qaReportId: saved.qaReportId ?? promptQaReport?.qaReportId ?? null,
      qaSummary:
        saved.qaSummary ??
        promptQaReport?.checks.map((check) => ({
          ruleCode: check.ruleCode,
          title: check.title,
          result: check.result,
          severity: check.severity
        })) ??
        [],
      deliveryStatus: saved.deliveryStatus ?? (promptPackage.qaStatus === 'passed' ? 'final' : 'draft'),
      createdAt: saved.createdAt ?? new Date().toISOString()
    };
  }

  function applyServerFinalPromptChain(input: {
    promptResponse: PromptPackageResponse;
    generatedPrompt: GeneratedPromptResponse | null;
    promptPackage: PromptPackage;
    promptQaReport: QaReport | null;
    requestConfig: GenerationRequestConfig;
  }): GeneratedPromptHistoryItem | null {
    const executionPackageId = input.promptResponse.executionPackage?.executionPackageId ?? null;
    const modelPromptPackageId = input.promptResponse.modelPromptPackage?.modelPromptPackageId ?? null;

    if (executionPackageId) {
      setLatestExecutionPackageId(executionPackageId);
    }

    if (modelPromptPackageId) {
      setLatestModelPromptPackageId(modelPromptPackageId);
    }

    if (!executionPackageId || !modelPromptPackageId || !input.generatedPrompt) {
      return null;
    }

    const savedPrompt = coerceGeneratedPromptHistoryItem({
      saved: input.generatedPrompt,
      promptPackage: input.promptPackage,
      promptQaReport: input.promptQaReport,
      generationRunId: input.promptResponse.generationRunId,
      requestConfig: input.requestConfig
    });

    updateLatestRunId(savedPrompt.generationRunId);
    props.onGeneratedPromptChange?.(savedPrompt.generatedPromptId);
    props.onGeneratedPromptSaved?.(savedPrompt);
    props.onHistoryStatusChange?.('已保存到服务端镜头执行包链路');

    return savedPrompt;
  }

  async function persistPhase2FinalPrompt(input: {
    promptPackage: PromptPackage;
    sourceShotPackage: ShotProductionPackage;
    promptResponse: PromptPackageResponse;
    promptQaReport: QaReport | null;
    requestConfig: GenerationRequestConfig;
    inputSnapshotId: string;
    generationParameters: Record<string, unknown>;
    sourceGenerationRunId?: string | undefined;
  }): Promise<GeneratedPromptHistoryItem | null> {
    try {
      const qualityWarnings = summarizePhase2QaWarnings(input.promptQaReport);
      const executionPackage = await apiPost<Phase2ShotExecutionPackageResponse>(
        `/api/projects/${projectId}/shots/${input.promptPackage.shotId}/execution-packages`,
        {
          workspaceId,
          sourceShot: {
            shotId: input.promptPackage.shotId,
            shotTitle,
            primaryAction,
            dramaticQuestion,
            scriptExcerpt
          },
          directorIntelligence: {
            directorAnalysis: input.sourceShotPackage.sections.directorAnalysis.content,
            actorBlocking: input.sourceShotPackage.sections.actorBlocking.content,
            staging: input.sourceShotPackage.sections.staging.content,
            cameraPlan: input.sourceShotPackage.sections.cameraPlan.content,
            lightingPlan: input.sourceShotPackage.sections.lightingPlan.content,
            soundPlan: input.sourceShotPackage.sections.soundPlan.content,
            axisPlan: input.sourceShotPackage.sections.axisPlan.content
          },
          executionNotes: [
            input.sourceShotPackage.sections.actorBlocking.content,
            input.sourceShotPackage.sections.staging.content,
            input.sourceShotPackage.sections.cameraPlan.content
          ],
          continuityNotes: [
            input.sourceShotPackage.sections.axisPlan.content,
            input.promptPackage.videoPromptFields.continuity
          ].filter(Boolean),
          qaStatus: input.promptPackage.qaStatus
        }
      );
      setLatestExecutionPackageId(executionPackage.executionPackageId);

      const modelPromptPackage = await apiPost<Phase2ModelPromptPackageResponse>(
        `/api/projects/${projectId}/shots/${input.promptPackage.shotId}/model-prompt-packages`,
        {
          workspaceId,
          executionPackageId: executionPackage.executionPackageId,
          modelName: input.requestConfig.modelName,
          promptFields: input.promptPackage.videoPromptFields,
          finalPrompt: input.promptPackage.chinesePrompt,
          negativePrompt: input.promptPackage.videoPromptFields.negativePrompt,
          modelNotes: [input.promptPackage.videoPromptFields.modelSpecificNotes].filter(Boolean),
          compilerVersion: 'prompt-package-v1',
          qaWarnings: qualityWarnings
        }
      );
      setLatestModelPromptPackageId(modelPromptPackage.modelPromptPackageId);

      const phase2Run = await apiPost<Phase2GenerationRunResponse>('/api/generation-runs', {
        workspaceId,
        projectId,
        executionPackageId: executionPackage.executionPackageId,
        modelPromptPackageId: modelPromptPackage.modelPromptPackageId,
        targetType: 'shot',
        targetId: input.promptPackage.shotId,
        taskType: 'final_prompt',
        providerId: input.requestConfig.providerId,
        modelName: input.requestConfig.modelName,
        mode: 'mock',
        promptTemplateId,
        inputSnapshotId: input.inputSnapshotId,
        skillIds: generationSkillIds,
        parameters: input.generationParameters,
        requestPayload: {
          source: 'shot_lab_final_prompt',
          sourceGenerationRunId: input.sourceGenerationRunId ?? input.promptResponse.generationRunId,
          promptPackageId: input.promptPackage.promptPackageId
        },
        responsePayload: {
          promptPackageId: input.promptPackage.promptPackageId,
          qaReportId: input.promptQaReport?.qaReportId ?? null
        },
        inputHash: input.promptResponse.inputHash,
        outputHash: input.promptResponse.outputHash,
        status: 'succeeded',
        tokenInput: 0,
        tokenOutput: 0,
        estimatedCost: 0,
        latencyMs: 0,
        createdBy
      });

      const saved = await apiPost<GeneratedPromptResponse>('/api/generated-prompts', {
        workspaceId,
        projectId,
        createdBy,
        shotId: input.promptPackage.shotId,
        promptPackageId: input.promptPackage.promptPackageId,
        modelPromptPackageId: modelPromptPackage.modelPromptPackageId,
        generationRunId: phase2Run.generationRunId,
        providerId: input.requestConfig.providerId,
        modelName: input.requestConfig.modelName,
        targetModelFamily: input.promptPackage.targetModelFamily,
        chinesePrompt: input.promptPackage.chinesePrompt,
        finalPrompt: input.promptPackage.chinesePrompt,
        negativePrompt: input.promptPackage.videoPromptFields.negativePrompt,
        promptStructure: input.promptPackage.videoPromptFields,
        qualityWarnings,
        modelFormats: input.promptPackage.modelFormats,
        skillIds: generationSkillIds,
        lockedPromptFields: lockedPromptFieldKeys,
        qaStatus: input.promptPackage.qaStatus,
        qaReportId: input.promptQaReport?.qaReportId ?? null,
        qaSummary:
          input.promptQaReport?.checks.map((check) => ({
            ruleCode: check.ruleCode,
            title: check.title,
            result: check.result,
            severity: check.severity
          })) ?? [],
        deliveryStatus: input.promptPackage.qaStatus === 'passed' ? 'final' : 'draft'
      });

      return coerceGeneratedPromptHistoryItem({
        saved,
        promptPackage: input.promptPackage,
        promptQaReport: input.promptQaReport,
        generationRunId: phase2Run.generationRunId,
        requestConfig: input.requestConfig
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      props.onHistoryStatusChange?.(`镜头执行包链路保存失败：${message}`);
      return null;
    }
  }

  async function saveGeneratedPrompt(
    prompt: PromptPackage,
    generationRunId: string,
    revision: SaveGeneratedPromptRevision = {}
  ): Promise<boolean> {
    props.onHistoryStatusChange?.('正在保存历史记录');
    const { syncHistory = false, ...revisionPayload } = revision;

    try {
      const requestBody = {
        workspaceId,
        createdBy,
        shotId: prompt.shotId,
        promptPackageId: prompt.promptPackageId,
        generationRunId,
        providerId,
        modelName,
        targetModelFamily: prompt.targetModelFamily,
        chinesePrompt: prompt.chinesePrompt,
        finalPrompt: prompt.chinesePrompt,
        negativePrompt: prompt.videoPromptFields.negativePrompt,
        promptStructure: prompt.videoPromptFields,
        qualityWarnings: [],
        modelFormats: prompt.modelFormats,
        skillIds: generationSkillIds,
        lockedPromptFields: lockedPromptFieldKeys,
        ...revisionPayload,
        qaStatus: prompt.qaStatus
      };
      const saved = await apiPost<GeneratedPromptResponse & Partial<GeneratedPromptHistoryItem>>(
        `/api/projects/${projectId}/generated-prompts`,
        requestBody
      );
      const savedPrompt: GeneratedPromptHistoryItem = {
        ...saved,
        generatedPromptId: saved.generatedPromptId,
        workspaceId: saved.workspaceId ?? workspaceId,
        projectId: saved.projectId ?? projectId,
        shotId: saved.shotId ?? prompt.shotId,
        promptPackageId: saved.promptPackageId ?? prompt.promptPackageId,
        generationRunId: saved.generationRunId ?? generationRunId,
        providerId: saved.providerId ?? requestBody.providerId,
        modelName: saved.modelName ?? requestBody.modelName,
        targetModelFamily: saved.targetModelFamily ?? prompt.targetModelFamily,
        chinesePrompt: saved.chinesePrompt ?? prompt.chinesePrompt,
        modelFormats: saved.modelFormats ?? prompt.modelFormats,
        skillIds: saved.skillIds ?? requestBody.skillIds,
        lockedPromptFields: saved.lockedPromptFields ?? requestBody.lockedPromptFields,
        versionSource: saved.versionSource ?? requestBody.versionSource ?? 'model_generated',
        editedFromPromptPackageId: saved.editedFromPromptPackageId ?? requestBody.editedFromPromptPackageId ?? null,
        editedPromptFields: saved.editedPromptFields ?? requestBody.editedPromptFields ?? [],
        editSummary: saved.editSummary ?? requestBody.editSummary ?? [],
        qaStatus: saved.qaStatus ?? prompt.qaStatus,
        qaReportId: saved.qaReportId ?? null,
        qaSummary: saved.qaSummary ?? [],
        deliveryStatus: saved.deliveryStatus ?? (prompt.qaStatus === 'passed' ? 'final' : 'draft'),
        createdAt: saved.createdAt ?? new Date().toISOString()
      };
      props.onGeneratedPromptChange?.(saved.generatedPromptId);
      if (syncHistory) {
        props.onGeneratedPromptSaved?.(savedPrompt);
      }
      props.onHistoryStatusChange?.('已保存到历史记录');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      props.onGeneratedPromptChange?.(null);
      props.onHistoryStatusChange?.(`历史保存失败：${message}`);
      return false;
    }
  }

  async function governFinalPromptShotPackage(generationRunId: string) {
    try {
      const governed = await apiPost<GovernShotPackageResponse>(`/api/shots/${shotId}/governance`, {
        workspaceId,
        projectId,
        createdBy,
        reason: 'governance after final prompt generation',
        generationRunId
      });

      applyActiveShotPackage(governed.package);
      props.onShotPackageChange?.(governed.package);
      props.onGovernanceSnapshotChange?.({
        qaReport: governed.qaReport,
        version: governed.version,
        generationRunId
      });
    } catch {
      // Governance is evidence for the right panel, but prompt delivery should still succeed offline.
    }
  }

  async function handleRecordPerformanceReview() {
    if (!latestExecutionPackageId || !latestModelPromptPackageId) {
      setReviewResultStatus('请先生成镜头执行包和模型提示词包');
      return;
    }

    setIsRecordingReviewResult(true);
    setReviewResultStatus('正在记录复盘结果');

    try {
      const reviewResult = await apiPost<ReviewResultResponse>(`/api/projects/${projectId}/shots/${shotId}/review-results`, {
        workspaceId,
        executionPackageId: latestExecutionPackageId,
        modelPromptPackageId: latestModelPromptPackageId,
        resultType: 'retake_review',
        severity: selectedReviewFailure.severity,
        passed: false,
        findings: [
          {
            code: selectedReviewFailure.code,
            label: selectedReviewFailure.label,
            message: selectedReviewFailure.message
          }
        ],
        recommendations: [selectedReviewFailure.recommendation]
      });

      setReviewResultStatus(`复盘已记录：${reviewResult.reviewResultId}`);
      setReviewIterationPlan({
        label: selectedReviewFailure.label,
        recommendation: selectedReviewFailure.recommendation,
        targetFields: orderPromptFieldKeys(selectedReviewFailure.targetFields),
        summary: `复盘失败类型：${selectedReviewFailure.label}；下一版建议：${selectedReviewFailure.recommendation}`
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setReviewResultStatus(`复盘记录失败：${message}`);
    } finally {
      setIsRecordingReviewResult(false);
    }
  }

  async function handleSaveReviewIterationVersion() {
    if (!reviewIterationPlan) {
      setReviewResultStatus('请先记录复盘结果');
      return;
    }

    setReviewResultStatus('正在保存复盘版本');
    const reviewIterationFields = buildReviewIterationFields(deliveryPromptPackage.videoPromptFields, reviewIterationPlan);
    const reviewIterationPromptPackage = buildPromptPackageWithFields(
      reviewIterationFields,
      `${deliveryPromptPackage.promptPackageId}_review_iteration`,
      deliveryPromptPackage,
      activeShotPackage
    );
    const reviewIterationQaReport = runPromptPackageQa(reviewIterationPromptPackage);
    const reviewIterationPackageWithQa = {
      ...reviewIterationPromptPackage,
      qaStatus: reviewIterationQaReport.status
    };
    const saved = await saveGeneratedPrompt(reviewIterationPackageWithQa, latestRunId ?? `review_iteration_${shotId}`, {
      versionSource: 'manual_edit',
      editedFromPromptPackageId: deliveryPromptPackage.promptPackageId,
      editedPromptFields: reviewIterationPlan.targetFields,
      editSummary: [reviewIterationPlan.summary],
      syncHistory: true
    });

    if (saved) {
      markAuthoritativePromptPackage(reviewIterationPackageWithQa);
      setPromptPackage(reviewIterationPackageWithQa);
      setPromptQaReport(reviewIterationQaReport);
      props.onFinalPromptPackageChange?.(reviewIterationPackageWithQa);
    }

    setReviewResultStatus(saved ? '复盘版本已保存' : '复盘版本保存失败');
  }

  function resolvePromptQaReport(response: PromptPackageResponse): QaReport | null {
    if (response.promptQaReport) {
      return response.promptQaReport;
    }

    try {
      return runPromptPackageQa(response.promptPackage);
    } catch {
      return null;
    }
  }

  function buildPromptPackageWithFields(
    fields: VideoPromptFields,
    promptPackageId = promptPackage.promptPackageId,
    basePromptPackage = promptPackage,
    sourceShotPackage = activeShotPackage
  ) {
    const chinesePrompt = renderEditedPrompt(basePromptPackage, fields, {
      directorPurpose: sourceShotPackage.sections.directorAnalysis.content,
      visibleChange: dramaticQuestion,
      scriptExcerpt,
      soundPlan: sourceShotPackage.sections.soundPlan.content,
      projectMetadata
    });

    return {
      ...basePromptPackage,
      promptPackageId,
      chinesePrompt,
      videoPromptFields: fields,
      negativePrompt: fields.negativePrompt,
      qaStatus: 'warning' as const
    };
  }

  function mergeLockedPromptFields(
    nextPromptPackage: PromptPackage,
    sourcePromptPackage: PromptPackage,
    sourceShotPackage: ShotProductionPackage
  ): PromptPackage {
    if (lockedPromptFieldKeys.length === 0) {
      return nextPromptPackage;
    }

    const lockedFields = { ...nextPromptPackage.videoPromptFields };

    for (const fieldKey of lockedPromptFieldKeys) {
      lockedFields[fieldKey] = sourcePromptPackage.videoPromptFields[fieldKey];
    }

    return buildPromptPackageWithFields(
      lockedFields,
      nextPromptPackage.promptPackageId,
      nextPromptPackage,
      sourceShotPackage
    );
  }

  function handleEditableFieldChange(field: keyof VideoPromptFields, value: string) {
    if (!editBaselineFieldsRef.current) {
      editBaselineFieldsRef.current = promptPackage.videoPromptFields;
    }

    setEditedPromptFieldKeys((currentFieldKeys) =>
      currentFieldKeys.includes(field) ? currentFieldKeys : [...currentFieldKeys, field]
    );
    setEditableVideoPromptFields((currentFields) => ({
      ...currentFields,
      [field]: value
    }));
    setEditStatus('字段已修改，尚未应用');
  }

  function handleTogglePromptFieldLock(fieldKey: PromptFieldKey) {
    const isLocked = lockedPromptFieldKeys.includes(fieldKey);
    const nextLockedFieldKeys = isLocked
      ? lockedPromptFieldKeys.filter((lockedFieldKey) => lockedFieldKey !== fieldKey)
      : [...lockedPromptFieldKeys, fieldKey];

    setLockedPromptFieldKeys(nextLockedFieldKeys);
    setEditStatus(isLocked ? '字段锁定已解除' : '字段已锁定，重跑不会覆盖');
  }

  function handleApplyEditableFields() {
    const editablePromptPackage = buildPromptPackageWithFields(editableVideoPromptFields);
    const nextPromptQaReport = runPromptPackageQa(editablePromptPackage);
    const nextPromptPackage = {
      ...editablePromptPackage,
      qaStatus: nextPromptQaReport.status
    };

    markAuthoritativePromptPackage(nextPromptPackage);
    setPromptPackage(nextPromptPackage);
    setPromptQaReport(nextPromptQaReport);
    props.onFinalPromptPackageChange?.(nextPromptPackage);
    setEditStatus('字段修改已应用到最终提示词');
    setWorkflowStatus('已应用字段修改，等待保存编辑版本');
    setCopyStatus(null);
    setExportStatus(null);
    setExportPreview(null);
    setExportFile(null);
    setModelFormatStatus(null);
  }

  async function handleSaveEditedPromptVersion() {
    const baselineFields = editBaselineFieldsRef.current ?? promptPackage.videoPromptFields;
    const changedPromptFields = orderPromptFieldKeys(editedPromptFieldKeys).filter(
      (fieldKey) => baselineFields[fieldKey] !== editableVideoPromptFields[fieldKey]
    );
    const editedPromptPackageId = promptPackage.promptPackageId.endsWith('_edited')
      ? promptPackage.promptPackageId
      : `${promptPackage.promptPackageId}_edited`;
    const editedPromptPackage = buildPromptPackageWithFields(editableVideoPromptFields, editedPromptPackageId);
    const editedPromptQaReport = runPromptPackageQa(editedPromptPackage);

    markAuthoritativePromptPackage(editedPromptPackage);
    setPromptPackage(editedPromptPackage);
    setPromptQaReport(editedPromptQaReport);
    props.onFinalPromptPackageChange?.(editedPromptPackage);
    setEditStatus('正在保存编辑版本');
    await saveGeneratedPrompt(editedPromptPackage, latestRunId ?? `manual_edit_${shotId}`, {
      versionSource: 'manual_edit',
      editedFromPromptPackageId: promptPackage.promptPackageId,
      editedPromptFields: changedPromptFields,
      editSummary: summarizePromptFieldEdits(changedPromptFields, baselineFields, editableVideoPromptFields)
    });
    editBaselineFieldsRef.current = editedPromptPackage.videoPromptFields;
    setEditedPromptFieldKeys([]);
    setWorkflowStatus('已保存编辑版本');
    setEditStatus('编辑版本已保存');
  }

  async function handleCopyPrompt() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('当前浏览器不支持剪贴板');
      }

      await navigator.clipboard.writeText(deliveryPromptPackage.chinesePrompt);
      setCopyStatus('已复制');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setCopyStatus(`复制失败：${message}`);
    }
  }

  async function handleCopySelectedModelFormat() {
    if (!selectedModelFormat) {
      return;
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('当前浏览器不支持剪贴板');
      }

      await navigator.clipboard.writeText(selectedModelFormat.prompt);
      setModelFormatStatus(`已复制 ${selectedModelFormat.label}提示词`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setModelFormatStatus(`复制失败：${message}`);
    }
  }

  function handleExportSelectedModelFormat() {
    if (!selectedModelFormat) {
      return;
    }

    setExportPreview(selectedModelFormat.prompt);
    setExportFile({
      filename: `${deliveryPromptPackage.promptPackageId}-${selectedModelFormat.format}.txt`,
      mimeType: 'text/plain;charset=utf-8'
    });
    setExportStatus(`${selectedModelFormat.label}已导出`);
    setModelFormatStatus(`${selectedModelFormat.label}已准备下载`);
  }

  async function handleSaveSelectedModelFormatVersion() {
    if (!selectedModelFormat) {
      return;
    }

    const modelFormatPromptPackage: PromptPackage = {
      ...deliveryPromptPackage,
      promptPackageId: `${deliveryPromptPackage.promptPackageId}_${selectedModelFormat.format}`,
      chinesePrompt: selectedModelFormat.prompt,
      modelFormats: [selectedModelFormat]
    };
    const generationRunId = latestRunId ?? `model_format_${shotId}_${selectedModelFormat.format}`;

    setModelFormatStatus(`正在保存 ${selectedModelFormat.label}版本`);
    const saved = await saveGeneratedPrompt(modelFormatPromptPackage, generationRunId, {
      versionSource: 'model_format',
      editedFromPromptPackageId: deliveryPromptPackage.promptPackageId,
      editSummary: [`模型格式版本：${selectedModelFormat.label}`]
    });
    setModelFormatStatus(saved ? `${selectedModelFormat.label}版本已保存` : `${selectedModelFormat.label}版本保存失败`);
  }

  function handleRestoreStudioPromptVersion(prompt: GeneratedPromptHistoryItem) {
    props.onRestorePromptVersion?.(prompt);
    setStudioVersionStatus(`已恢复历史版本 ${prompt.generatedPromptId}`);
  }

  async function handleExportPrompt(format: 'markdown' | 'json') {
    setExportStatus(format === 'markdown' ? '正在导出 Markdown' : '正在导出 JSON');
    setExportFile(null);

    try {
      const exported = await apiPostText(`/api/shots/${shotId}/prompt-package/export`, {
        format,
        promptPackage: deliveryPromptPackage
      });

      setExportPreview(exported);
      setExportFile({
        filename: `${deliveryPromptPackage.promptPackageId}.${format === 'markdown' ? 'md' : 'json'}`,
        mimeType: format === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8'
      });
      setExportStatus(format === 'markdown' ? 'Markdown 已导出' : 'JSON 已导出');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setExportStatus(`导出失败：${message}`);
    }
  }

  async function handleGeneratePromptPackage(request?: GenerationRequestSnapshot | null) {
    const requestConfig = resolveGenerationRequestConfig(request);
    setIsGenerating(true);
    props.onGeneratingChange?.(true);
    setErrorMessage(null);
    setCopyStatus(null);
    setExportStatus(null);
    setExportPreview(null);
    setExportFile(null);
    setPromptQaReport(null);
    setWorkflowStatus('正在生成镜头包与最终提示词');
    props.onGeneratedPromptChange?.(null);
    props.onFinalPromptPackageChange?.(null);
    props.onInputSnapshotChange?.(null);
    props.onGovernanceSnapshotChange?.(null);
    props.onHistoryStatusChange?.('等待生成完成');

    try {
      const skillIds = generationSkillIds;
      const inputSnapshotId = await saveShotInputSnapshot(skillIds, requestConfig);
      const packageResponse = await apiPost<GeneratePackageResponse>(`/api/shots/${shotId}/generate-package`, {
        workspaceId,
        projectId,
        createdBy,
        providerId: requestConfig.providerId,
        modelName: requestConfig.modelName,
        skillIds,
        parameters: buildGenerationParameters({
          workflow: 'shot_to_production_package',
          defaultTemperature: 0.35,
          parameterOverrides: requestConfig.modelParameterOverrides,
          additionalParameters: projectMetadata ? { projectContext: projectMetadata } : undefined
        }),
        inputSnapshotId,
        scriptExcerpt,
        shot: {
          shotId,
          primaryAction,
          dramaticQuestion
        }
      });
      applyActiveShotPackage(packageResponse.package);
      props.onShotPackageChange?.(packageResponse.package);
      updateLatestRunId(packageResponse.generationRunId);
      setWorkflowStatus('镜头包已生成，正在编译最终提示词');

      const promptRequest = {
        workspaceId,
        projectId,
        createdBy,
        providerId: requestConfig.providerId,
        modelName: requestConfig.modelName,
        promptTemplateId,
        skillIds,
        parameters: buildGenerationParameters({
          workflow: 'shot_to_final_prompt',
          defaultTemperature: 0.25,
          parameterOverrides: requestConfig.modelParameterOverrides,
          sourceGenerationRunId: packageResponse.generationRunId,
          additionalParameters: {
            ...(projectMetadata ? { projectContext: projectMetadata } : {}),
            ...(lockedPromptFieldKeys.length > 0 ? { lockedPromptFields: lockedPromptFieldKeys } : {})
          }
        }),
        inputSnapshotId,
        productionPackage: packageResponse.package,
        lockedPromptFields: lockedPromptFieldKeys,
        lockedPromptFieldValues: promptPackage.videoPromptFields,
        ...(projectMetadata ? { projectMetadata } : {}),
        targetFormats: prioritizeTargetFormats(selectedFormat),
        shotContext
      };
      let promptResponse: PromptPackageResponse;
      let serverGeneratedPrompt: GeneratedPromptResponse | null = null;

      try {
        const finalPromptResponse = await apiPost<FinalPromptResponse>(`/api/shots/${shotId}/final-prompt`, promptRequest);
        promptResponse = finalPromptResponse;
        serverGeneratedPrompt = finalPromptResponse.generatedPrompt;
      } catch (error) {
        const message = error instanceof Error ? error.message : '';

        if (!message.includes('404')) {
          throw error;
        }

        promptResponse = await apiPost<PromptPackageResponse>(`/api/shots/${shotId}/prompt-package`, promptRequest);
      }

      const promptPackageWithLockedFields = mergeLockedPromptFields(
        applyProjectContextToPrompt(promptResponse.promptPackage, projectMetadata),
        promptPackage,
        packageResponse.package
      );
      const nextPromptQaReport =
        lockedPromptFieldKeys.length > 0 ? runPromptPackageQa(promptPackageWithLockedFields) : resolvePromptQaReport(promptResponse);
      const nextPromptPackage = {
        ...promptPackageWithLockedFields,
        qaStatus: nextPromptQaReport?.status ?? promptPackageWithLockedFields.qaStatus
      };

      markAuthoritativePromptPackage(nextPromptPackage);
      setPromptPackage(nextPromptPackage);
      setPromptQaReport(nextPromptQaReport);
      props.onFinalPromptPackageChange?.(nextPromptPackage);
      updateLatestRunId(promptResponse.generationRunId);
      setWorkflowStatus('已根据当前镜头输出完整提示词');
      setExportStatus(null);
      setExportPreview(null);
      setExportFile(null);
      await governFinalPromptShotPackage(promptResponse.generationRunId);
      const serverSavedPrompt = applyServerFinalPromptChain({
        promptResponse,
        generatedPrompt: serverGeneratedPrompt,
        promptPackage: nextPromptPackage,
        promptQaReport: nextPromptQaReport,
        requestConfig
      });
      const phase2SavedPrompt = serverSavedPrompt
        ? null
        : await persistPhase2FinalPrompt({
            promptPackage: nextPromptPackage,
            sourceShotPackage: packageResponse.package,
            promptResponse,
            promptQaReport: nextPromptQaReport,
            requestConfig,
            inputSnapshotId,
            generationParameters: promptRequest.parameters,
            sourceGenerationRunId: promptResponse.generationRunId
          });
      if (serverSavedPrompt) {
        updateLatestRunId(serverSavedPrompt.generationRunId);
      } else if (phase2SavedPrompt) {
        updateLatestRunId(phase2SavedPrompt.generationRunId);
        props.onGeneratedPromptChange?.(phase2SavedPrompt.generatedPromptId);
        props.onGeneratedPromptSaved?.(phase2SavedPrompt);
        props.onHistoryStatusChange?.('已保存到 Phase 2 提示词链路');
      } else if (serverGeneratedPrompt) {
        props.onGeneratedPromptChange?.(serverGeneratedPrompt.generatedPromptId);
        props.onHistoryStatusChange?.('已保存到历史记录');
      } else {
        void saveGeneratedPrompt(nextPromptPackage, promptResponse.generationRunId);
      }
      setSelectedFormat(
        nextPromptPackage.modelFormats.find((format) => format.format === selectedFormat)?.format ??
          nextPromptPackage.modelFormats[0]?.format ??
          'general'
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setErrorMessage(`生成失败：${message}`);
      setWorkflowStatus('生成失败，已保留当前镜头最终提示词正文');
    } finally {
      setIsGenerating(false);
      props.onGeneratingChange?.(false);
    }
  }

  async function handleGenerateFinalPromptFromCurrentShot(request?: GenerationRequestSnapshot | null) {
    const requestConfig = resolveGenerationRequestConfig(request);
    setIsGenerating(true);
    props.onGeneratingChange?.(true);
    setErrorMessage(null);
    setCopyStatus(null);
    setExportStatus(null);
    setExportPreview(null);
    setExportFile(null);
    setPromptQaReport(null);
    setWorkflowStatus('正在根据当前镜头输出完整提示词');
    props.onGeneratedPromptChange?.(null);
    props.onFinalPromptPackageChange?.(null);
    props.onInputSnapshotChange?.(null);
    props.onGovernanceSnapshotChange?.(null);
    props.onHistoryStatusChange?.('等待最终提示词生成');

    try {
      const skillIds = generationSkillIds;
      const inputSnapshotId = await saveShotInputSnapshot(skillIds, requestConfig);
      const sourceGenerationRunId = activeShotPackage.updatedFromRunId ?? activeShotPackage.createdFromRunId ?? latestRunId ?? undefined;
      const promptRequest = {
        workspaceId,
        projectId,
        createdBy,
        providerId: requestConfig.providerId,
        modelName: requestConfig.modelName,
        promptTemplateId,
        skillIds,
        parameters: buildGenerationParameters({
          workflow: 'shot_to_final_prompt',
          defaultTemperature: 0.25,
          parameterOverrides: requestConfig.modelParameterOverrides,
          sourceGenerationRunId,
          additionalParameters: {
            directFinalPrompt: true,
            sourcePackageId: activeShotPackage.packageId,
            ...(projectMetadata ? { projectContext: projectMetadata } : {}),
            ...(lockedPromptFieldKeys.length > 0 ? { lockedPromptFields: lockedPromptFieldKeys } : {})
          }
        }),
        inputSnapshotId,
        productionPackage: activeShotPackage,
        lockedPromptFields: lockedPromptFieldKeys,
        lockedPromptFieldValues: promptPackage.videoPromptFields,
        ...(projectMetadata ? { projectMetadata } : {}),
        targetFormats: prioritizeTargetFormats(selectedFormat),
        shotContext
      };
      let promptResponse: PromptPackageResponse;
      let serverGeneratedPrompt: GeneratedPromptResponse | null = null;

      try {
        const finalPromptResponse = await apiPost<FinalPromptResponse>(`/api/shots/${shotId}/final-prompt`, promptRequest);
        promptResponse = finalPromptResponse;
        serverGeneratedPrompt = finalPromptResponse.generatedPrompt;
      } catch (error) {
        const message = error instanceof Error ? error.message : '';

        if (!message.includes('404')) {
          throw error;
        }

        promptResponse = await apiPost<PromptPackageResponse>(`/api/shots/${shotId}/prompt-package`, promptRequest);
      }

      const promptPackageWithLockedFields = mergeLockedPromptFields(
        applyProjectContextToPrompt(promptResponse.promptPackage, projectMetadata),
        promptPackage,
        activeShotPackage
      );
      const nextPromptQaReport =
        lockedPromptFieldKeys.length > 0 ? runPromptPackageQa(promptPackageWithLockedFields) : resolvePromptQaReport(promptResponse);
      const nextPromptPackage = {
        ...promptPackageWithLockedFields,
        qaStatus: nextPromptQaReport?.status ?? promptPackageWithLockedFields.qaStatus
      };

      markAuthoritativePromptPackage(nextPromptPackage);
      setPromptPackage(nextPromptPackage);
      setPromptQaReport(nextPromptQaReport);
      props.onFinalPromptPackageChange?.(nextPromptPackage);
      updateLatestRunId(promptResponse.generationRunId);
      setWorkflowStatus('已直接根据当前镜头输出完整提示词');
      setExportStatus(null);
      setExportPreview(null);
      setExportFile(null);
      await governFinalPromptShotPackage(promptResponse.generationRunId);
      const serverSavedPrompt = applyServerFinalPromptChain({
        promptResponse,
        generatedPrompt: serverGeneratedPrompt,
        promptPackage: nextPromptPackage,
        promptQaReport: nextPromptQaReport,
        requestConfig
      });
      const phase2SavedPrompt = serverSavedPrompt
        ? null
        : await persistPhase2FinalPrompt({
            promptPackage: nextPromptPackage,
            sourceShotPackage: activeShotPackage,
            promptResponse,
            promptQaReport: nextPromptQaReport,
            requestConfig,
            inputSnapshotId,
            generationParameters: promptRequest.parameters,
            sourceGenerationRunId: promptResponse.generationRunId
          });
      if (serverSavedPrompt) {
        updateLatestRunId(serverSavedPrompt.generationRunId);
      } else if (phase2SavedPrompt) {
        updateLatestRunId(phase2SavedPrompt.generationRunId);
        props.onGeneratedPromptChange?.(phase2SavedPrompt.generatedPromptId);
        props.onGeneratedPromptSaved?.(phase2SavedPrompt);
        props.onHistoryStatusChange?.('已保存到 Phase 2 提示词链路');
      } else if (serverGeneratedPrompt) {
        props.onGeneratedPromptChange?.(serverGeneratedPrompt.generatedPromptId);
        props.onHistoryStatusChange?.('已保存到历史记录');
      } else {
        void saveGeneratedPrompt(nextPromptPackage, promptResponse.generationRunId);
      }
      setSelectedFormat(
        nextPromptPackage.modelFormats.find((format) => format.format === selectedFormat)?.format ??
          nextPromptPackage.modelFormats[0]?.format ??
          'general'
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setErrorMessage(`最终提示词输出失败：${message}`);
      setWorkflowStatus('最终提示词输出失败，已保留当前镜头最终提示词正文');
    } finally {
      setIsGenerating(false);
      props.onGeneratingChange?.(false);
    }
  }

  function handleCreativeAnalysisComplete(analysis: CreativeIntakeAnalysisResponse, inputText?: string) {
    const generationRunId = analysis.generationRun?.generationRunId ?? `run_intake_analysis_${shotId}`;
    const analysisResult = resolveCreativeAnalysisResultForGovernance(analysis, {
      workspaceId,
      projectId,
      shotId,
      createdBy,
      providerId,
      modelName
    });
    const compiledPromptPackage = applyProjectContextToPrompt(
      compilePromptPackageFromCreativeIntake(analysis, {
        shotId,
        targetModelName: modelName,
        targetFormats: prioritizeTargetFormats(selectedFormat)
      }),
      projectMetadata
    );
    const promptPackageWithLockedFields = mergeLockedPromptFields(compiledPromptPackage, promptPackage, activeShotPackage);
    const nextPromptQaReport = runPromptPackageQa(promptPackageWithLockedFields);
    const nextPromptPackage = {
      ...promptPackageWithLockedFields,
      qaStatus: nextPromptQaReport.status
    };

    markAuthoritativePromptPackage(nextPromptPackage);
    setPromptPackage(nextPromptPackage);
    setPromptQaReport(nextPromptQaReport);
    props.onFinalPromptPackageChange?.(nextPromptPackage);
    props.onAnalysisResultChange?.(analysisResult);
    setLatestCreativeAnalysis(analysisResult);
    setLatestCreativeInputText(inputText ?? buildShotInputSnapshotText());
    updateLatestRunId(generationRunId);
    setWorkflowStatus('已根据输入分析输出完整提示词');
    setCopyStatus(null);
    setExportStatus(null);
    setExportPreview(null);
    setExportFile(null);
    setErrorMessage(null);
    props.onGeneratedPromptChange?.(null);
    void saveGeneratedPrompt(nextPromptPackage, generationRunId, {
      providerId: normalizeModelProviderId(analysisResult.providerId, providerId),
      modelName: analysisResult.modelName,
      skillIds:
        analysisResult.skillIds.length > 0
          ? analysisResult.skillIds
          : analysis.generationRun?.skillIds && analysis.generationRun.skillIds.length > 0
            ? analysis.generationRun.skillIds
            : generationSkillIds,
      editSummary: [`内容输入生成：${creativeInputKindLabels[analysis.inputKind]}`],
      syncHistory: true
    });
    setSelectedFormat(
      nextPromptPackage.modelFormats.find((format) => format.format === selectedFormat)?.format ??
        nextPromptPackage.modelFormats[0]?.format ??
        'general'
    );
  }

  useEffect(() => {
    if (!props.runRequest?.requestId) {
      return;
    }

    void handleGeneratePromptPackage(props.runRequest);
  }, [props.runRequest?.requestId]);

  useEffect(() => {
    if (!props.finalPromptRequest?.requestId) {
      return;
    }

    void handleGenerateFinalPromptFromCurrentShot(props.finalPromptRequest);
  }, [props.finalPromptRequest?.requestId]);

  useEffect(() => {
    if (
      !props.syncedFinalPromptPackage ||
      props.syncedFinalPromptPackage.shotId !== shotId ||
      props.syncedFinalPromptPackage.targetModelName !== modelName
    ) {
      return;
    }

    markAuthoritativePromptPackage(props.syncedFinalPromptPackage);
    setPromptPackage(props.syncedFinalPromptPackage);
    setEditableVideoPromptFields(props.syncedFinalPromptPackage.videoPromptFields);
    setPromptQaReport(runPromptPackageQa(props.syncedFinalPromptPackage));
    setWorkflowStatus((currentStatus) =>
      currentStatus.includes('已根据') ||
      currentStatus.includes('已直接') ||
      currentStatus.includes('已恢复') ||
      currentStatus.includes('已同步')
        ? currentStatus
        : '已同步当前镜头最终提示词'
    );
  }, [
    props.syncedFinalPromptPackage?.promptPackageId,
    props.syncedFinalPromptPackage?.chinesePrompt,
    props.syncedFinalPromptPackage?.qaStatus,
    props.syncedFinalPromptPackage?.targetModelName,
    modelName,
    shotId
  ]);

  useEffect(() => {
    const nextShotPackage = { ...(props.shotPackage ?? sampleShotPackage), shotId };
    const nextShotPackageSignature = shotPackageSignature(nextShotPackage);
    const promptContextSignature = JSON.stringify({
      shotId,
      modelName,
      defaultPromptFormat,
      projectMetadata,
      shotTitle,
      scriptExcerpt,
      primaryAction,
      dramaticQuestion
    });
    const resetKey = JSON.stringify({
      promptContextSignature,
      nextShotPackageSignature
    });

    const promptContextChanged =
      promptContextSignatureRef.current !== null && promptContextSignatureRef.current !== promptContextSignature;
    const authoritativePromptContext = authoritativePromptContextRef.current;
    const hasSameAuthoritativePromptContext =
      hasAuthoritativePromptPackageRef.current &&
      authoritativePromptContext?.shotId === shotId &&
      authoritativePromptContext.modelName === modelName;

    if (hasSameAuthoritativePromptContext) {
      applyActiveShotPackage(nextShotPackage);
      return;
    }

    if (
      props.syncedFinalPromptPackage?.shotId === shotId &&
      props.syncedFinalPromptPackage.targetModelName === modelName
    ) {
      applyActiveShotPackage(nextShotPackage);
      return;
    }

    if (
      resetKeyRef.current === resetKey ||
      promptContextSignatureRef.current === promptContextSignature
    ) {
      applyActiveShotPackage(nextShotPackage);
      return;
    }

    resetKeyRef.current = resetKey;
    promptContextSignatureRef.current = promptContextSignature;
    const nextPromptQaResult = attachLivePromptQa(
      applyProjectContextToPrompt(
        compileInitialPromptPackage(nextShotPackage, modelName, shotContext, defaultPromptFormat),
        projectMetadata
      )
    );
    const nextPromptPackage = nextPromptQaResult.promptPackage;

    applyActiveShotPackage(nextShotPackage);
    clearAuthoritativePromptPackage();
    setPromptPackage(nextPromptPackage);
    setEditableVideoPromptFields(nextPromptPackage.videoPromptFields);
    setSelectedFormat(
      nextPromptPackage.modelFormats.find((format) => format.format === defaultPromptFormat)?.format ??
        nextPromptPackage.modelFormats.find((format) => format.format === selectedFormat)?.format ??
        nextPromptPackage.modelFormats[0]?.format ??
        'general'
    );
    setWorkflowStatus('已编译当前镜头最终提示词 · 待写入历史');
    setLatestRunId(null);
    setErrorMessage(null);
    setCopyStatus(null);
    setExportStatus(null);
    setExportPreview(null);
    setExportFile(null);
    setPromptQaReport(nextPromptQaResult.qaReport);
    setLatestCreativeInputText(null);
    setLatestCreativeAnalysis(null);
    setSelectedStudioComparePromptId(null);
    setStudioVersionStatus(null);
    setEditStatus(null);
    setEditedPromptFieldKeys([]);
    editBaselineFieldsRef.current = null;
    props.onFinalPromptPackageChange?.(null);
    props.onGovernanceSnapshotChange?.(null);
  }, [
    defaultPromptFormat,
    dramaticQuestion,
    modelName,
    primaryAction,
    projectMetadata,
    props.shotPackage,
    props.syncedFinalPromptPackage?.promptPackageId,
    props.syncedFinalPromptPackage?.targetModelName,
    scriptExcerpt,
    shotId,
    shotTitle
  ]);

  useEffect(() => {
    setEditableVideoPromptFields(promptPackage.videoPromptFields);
    setEditedPromptFieldKeys([]);
    editBaselineFieldsRef.current = null;
  }, [promptPackage.promptPackageId]);

  useEffect(() => {
    if (!props.restoreRequestId || !props.restoredPromptPackage) {
      return;
    }

    markAuthoritativePromptPackage(props.restoredPromptPackage);
    setPromptPackage(props.restoredPromptPackage);
    setEditableVideoPromptFields(props.restoredPromptPackage.videoPromptFields);
    setSelectedFormat(props.restoredPromptPackage.modelFormats[0]?.format ?? 'general');
    const restoredVersionLabel = promptHistoryVersionLabel(props.restoredPromptPackage);
    setWorkflowStatus(`已恢复历史提示词版本 · ${restoredVersionLabel}`);
    setErrorMessage(null);
    setCopyStatus(null);
    setExportStatus(null);
    setExportPreview(null);
    setExportFile(null);
    setEditStatus(null);
    setEditedPromptFieldKeys([]);
    editBaselineFieldsRef.current = null;
    setModelFormatStatus(
      restoredVersionLabel.startsWith('模型格式版本') ? `已恢复${restoredVersionLabel}` : null
    );
    setPromptQaReport(runPromptPackageQa(props.restoredPromptPackage));
  }, [props.restoreRequestId, props.restoredPromptPackage]);

  return (
    <main className="shot-lab" aria-label="导演制片工作区">
      <div className="center-tabs">
        <button className="active">导演制片</button>
        <button>剧本</button>
        <button>节拍</button>
        <button>分镜</button>
        <button
          onClick={() => document.getElementById('final-prompt-delivery')?.scrollIntoView({ block: 'start', behavior: 'smooth' })}
          type="button"
        >
          提示词交付
        </button>
        <button>Skill库</button>
      </div>
      <section className="shot-header">
        <p className="eyebrow">当前镜头</p>
        <h1>{shotTitle}</h1>
        <p>{shotSummary}</p>
      </section>
      <section className="shot-execution-package-panel" aria-label="镜头执行包">
        <div>
          <p className="eyebrow">当前镜头主产物</p>
          <h2>镜头执行包</h2>
          <p>
            导演分析、表演调度、场面调度、摄影策略、光影轴线、连续性和 AI 可行性先收束为执行包；
            最终提示词只从执行包下游编译。
          </p>
        </div>
        <dl className="execution-package-ledger">
          <div>
            <dt>执行包溯源</dt>
            <dd>{latestExecutionPackageId ?? '待生成'}</dd>
          </div>
          <div>
            <dt>模型提示词包</dt>
            <dd>{latestModelPromptPackageId ?? '待编译'}</dd>
          </div>
          <div>
            <dt>generation_run</dt>
            <dd>{latestRunId ?? '待记录'}</dd>
          </div>
        </dl>
      </section>
      <section className="shot-review-loop-panel" aria-label="复盘结果">
        <div>
          <p className="eyebrow">复盘与迭代</p>
          <h2>复盘结果</h2>
          <p>生成结果失败时先标记失败原因，再只改动对应字段，避免把镜头重新写散。</p>
        </div>
        <ul className="shot-review-loop-list">
          {reviewFailureOptions.map((option) => (
            <li key={option.code}>
              <strong>{option.label}</strong>
              <span>{option.description}</span>
            </li>
          ))}
        </ul>
        <label>
          复盘失败类型
          <select
            aria-label="复盘失败类型"
            value={selectedReviewFailureCode}
            onChange={(event) => setSelectedReviewFailureCode(event.target.value as ReviewFailureCode)}
          >
            {reviewFailureOptions.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={handleRecordPerformanceReview} disabled={isRecordingReviewResult}>
          {isRecordingReviewResult ? '正在记录复盘' : `记录${selectedReviewFailure.actionLabel}复盘`}
        </button>
        {reviewResultStatus ? <p>{reviewResultStatus}</p> : null}
        {reviewIterationPlan ? (
          <div>
            <p>{`下一版迭代建议：${reviewIterationPlan.label} -> ${reviewIterationPlan.recommendation}`}</p>
            <p>{`建议重写字段：${reviewIterationPlan.targetFields.map(promptFieldLabel).join('、')}`}</p>
            <button type="button" onClick={handleSaveReviewIterationVersion}>
              保存复盘版本
            </button>
          </div>
        ) : null}
        <p>{selectedReviewFailure.recommendation}</p>
      </section>
      <section className="shot-final-prompt-outlet" aria-label="当前镜头完整提示词出口">
        <div>
          <p className="eyebrow">最终输出</p>
          <h2>最后一步：根据当前镜头输出完整提示词</h2>
          <p>
            将当前镜头的剧本依据、导演分析、表演调度、镜头语言、光影轴线和 Blender 预演编译为
            Subject、Character、Action、Performance、Blocking、Camera。
          </p>
          <p>这里只做导演系统的文本交付，不生成图片或视频；输出可复制、可导出、可进入历史版本的完整提示词正文。</p>
          <p>
            交付字段继续包含 Shot Type、Lens、Lighting、Environment、Mood、Visual Style、Pace、Continuity、Negative
            Prompt、Model-specific Notes。
          </p>
          <p>核心执行字段：Subject、Performance、Blocking、Camera、Lighting、Continuity、Negative Prompt。</p>
          <div className="shot-final-prompt-context">
            <div>
              <strong>当前镜头生成依据</strong>
              <span>剧本依据快照</span>
              <span>导演分析段落</span>
              <span>表演调度段落</span>
              <span>镜头语言段落</span>
              <span>光影轴线段落</span>
              <span>Blender预演合同</span>
              {projectMetadata ? <span>项目上下文：{formatProjectContextSummary(projectMetadata)}</span> : null}
            </div>
            <div>
              <strong>参与生成 Skill</strong>
              {generationSkillLabels.map((skillLabel, index) => (
                <span key={`${generationSkillIds[index] ?? skillLabel}-${index}`}>{skillLabel}</span>
              ))}
            </div>
          </div>
          <section className="shot-final-prompt-top-preview" aria-label="顶部完整提示词预览正文">
            <div>
              <h3>当前镜头最终提示词交付正文</h3>
              <span>{props.latestGeneratedPromptId ? '顶部预览已同步历史交付' : '顶部预览待生成'}</span>
              <button onClick={handleCopyPrompt}>复制顶部完整提示词</button>
            </div>
            <pre>{deliveryPromptPackage.chinesePrompt}</pre>
          </section>
        </div>
        <div className="shot-final-prompt-actions">
          <button disabled={isGenerating} onClick={() => void handleGenerateFinalPromptFromCurrentShot()}>
            {isGenerating ? '输出中' : '只输出当前镜头完整提示词'}
          </button>
          <button disabled={isGenerating} onClick={() => void handleGeneratePromptPackage()}>
            {isGenerating ? '生成中' : '生成当前镜头完整提示词'}
          </button>
        </div>
      </section>
      <ScriptImportPanel onParsed={props.onScriptParsed} projectId={projectId} />
      <CreativeIntakePanel
        createdBy={createdBy}
        modelName={modelName}
        onAnalysisComplete={handleCreativeAnalysisComplete}
        projectId={projectId}
        providerId={providerId}
        shotId={shotId}
        skillIds={intakeSkillIds}
        skillLabels={intakeSkillLabels}
        targetModel={modelName}
        workspaceId={workspaceId}
      />
      <div className="pipeline-canvas" aria-label="逐镜头导演流水线">
        {pipeline.map((step, index) => (
          <article
            key={step.key}
            className={`pipeline-card${step.key === 'finalPrompt' ? ' pipeline-card-final-prompt' : ''}`}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h2>{step.title}</h2>
            <p>{step.body}</p>
            {step.key === 'finalPrompt' ? (
              <div className="pipeline-prompt-handoff" aria-label="流水线最终完整提示词交付">
                <h3>最终完整提示词</h3>
                <div className="prompt-package-meta">
                  <span>镜头ID：{activeShotPackage.shotId}</span>
                  <span>Prompt Package：{deliveryPromptPackage.promptPackageId}</span>
                  <span>模型：{deliveryPromptPackage.targetModelName}</span>
                  <span>QA：{deliveryPromptPackage.qaStatus}</span>
                </div>
                <p>
                  字段：Subject、Performance、Blocking、Camera、Lighting、Continuity、Negative Prompt。
                </p>
                <button disabled={isGenerating} onClick={() => void handleGeneratePromptPackage()}>
                  {isGenerating ? '生成中' : '按此镜头生成完整提示词'}
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </div>
      <section
        className="prompt-package-panel shot-prompt-delivery"
        id="final-prompt-delivery"
        aria-label="最终完整提示词"
      >
        <div className="prompt-package-header" aria-label="镜头最终提示词交付">
          <div>
            <p className="eyebrow">最终完整提示词</p>
            <h2>最后根据镜头输出完整提示词</h2>
            <div className="shot-delivery-context">
              <span>当前镜头：{shotTitle}</span>
              <span>镜头ID：{activeShotPackage.shotId}</span>
              <span>模型：{deliveryPromptPackage.targetModelName}</span>
              <span>{props.latestGeneratedPromptId ? `交付ID：${props.latestGeneratedPromptId}` : '交付ID：待生成'}</span>
              {projectMetadata ? <span>{formatProjectContextSummary(projectMetadata)}</span> : null}
            </div>
          </div>
          <div className="prompt-actions">
            <button disabled={isGenerating} onClick={() => void handleGeneratePromptPackage()}>
              {isGenerating ? '生成中' : '生成完整提示词'}
            </button>
            <button disabled={isGenerating} onClick={() => void handleGenerateFinalPromptFromCurrentShot()}>
              {isGenerating ? '输出中' : '只输出当前镜头完整提示词'}
            </button>
            <button onClick={handleCopyPrompt}>复制提示词</button>
            <button onClick={() => void handleExportPrompt('markdown')}>导出 Markdown</button>
            <button onClick={() => void handleExportPrompt('json')}>导出 JSON</button>
          </div>
        </div>
        <div className="prompt-package-meta">
          <span>{workflowStatus}</span>
          <span>shot_package: {activeShotPackage.shotId}</span>
          {latestRunId ? <span>{latestRunId}</span> : null}
          <span>{deliveryPromptPackage.targetModelFamily}</span>
          <span>{deliveryPromptPackage.targetModelName}</span>
          <span>{deliveryPromptPackage.adapterVersion}</span>
          <span>{props.latestGeneratedPromptId ? `交付ID：${props.latestGeneratedPromptId}` : '交付ID：待生成'}</span>
          <span>提示词QA: {deliveryPromptPackage.qaStatus}</span>
        </div>
        {copyStatus ? <p className="inline-success">{copyStatus}</p> : null}
        {exportStatus ? <p className="inline-success">{exportStatus}</p> : null}
        {errorMessage ? <p className="inline-error">{errorMessage}</p> : null}
        <section className="shot-prompt-field-summary" aria-label="当前镜头字段化完整提示词">
          <div className="shot-prompt-field-heading">
            <div>
              <p className="eyebrow">镜头字段</p>
              <h3>当前镜头字段化完整提示词</h3>
            </div>
            <span>{deliveryPromptPackage.promptPackageId}</span>
          </div>
          <dl>
            {finalPromptFields.map((field) => (
              <div key={field.key}>
                <dt>{field.label}</dt>
                <dd>{deliveryPromptPackage.videoPromptFields[field.key]}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="final-prompt-body" aria-label="当前镜头最终完整提示词正文">
          <div className="final-prompt-body-header">
            <h3>当前镜头最终完整提示词正文</h3>
            <span>
              {hasGeneratedFinalPrompt
                ? props.latestGeneratedPromptId
                  ? `已生成当前镜头最终交付 · ${props.latestGeneratedPromptId}`
                  : '已生成当前镜头最终交付'
                : '已编译 · 可复制 · 待写入历史'}
            </span>
          </div>
          <p>
            {hasGeneratedFinalPrompt
              ? '这是根据当前镜头生成的完整提示词正文，可复制、导出或保存为历史版本。'
              : '这已经是根据当前镜头编译出的最终交付正文；点击生成会写入 generation_run、QA 和历史版本。'}
          </p>
          <pre>{deliveryPromptPackage.chinesePrompt}</pre>
        </section>
        {promptQaReport ? (
          <div className="prompt-qa-detail" aria-label="最终提示词QA明细">
            <h3>最终提示词QA明细</h3>
            <div className="prompt-package-meta">
              <span>{promptQaReport.qaReportId}</span>
              <span>状态：{promptQaReport.status}</span>
              <span>检查项：{promptQaReport.checks.length}</span>
            </div>
            <ul className="compact-list">
              {promptQaReport.checks.map((check) => (
                <li key={check.ruleCode}>
                  <strong>{check.title}</strong>
                  <span> · {check.result} · {check.severity}</span>
                  <p>证据：已记录到 QA 报告</p>
                  <p>建议：{check.suggestion}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {exportPreview ? (
          <div className="prompt-export-preview" aria-label="完整提示词导出预览">
            <h3>导出预览</h3>
            {exportStatus ? <p>{exportStatus}</p> : null}
            <pre>{exportPreview}</pre>
            {exportFile ? (
              <button
                onClick={() =>
                  downloadTextFile({
                    filename: exportFile.filename,
                    content: exportPreview,
                    mimeType: exportFile.mimeType
                  })
                }
              >
                下载导出文件
              </button>
            ) : null}
          </div>
        ) : null}
      </section>
      <section className="prompt-field-editor" aria-label="可编辑提示词结构">
        <div className="prompt-package-header">
          <div>
            <p className="eyebrow">Prompt Studio</p>
            <h2>可编辑提示词结构</h2>
          </div>
          <div className="prompt-actions">
            <button onClick={handleApplyEditableFields}>应用字段修改</button>
            <button onClick={handleSaveEditedPromptVersion}>保存编辑版本</button>
          </div>
        </div>
        <section className="prompt-studio-context" aria-label="Prompt Studio上下文">
          <div className="prompt-package-header">
            <div>
              <p className="eyebrow">上下文核对</p>
              <h3>Prompt Studio上下文</h3>
            </div>
            <span>{latestCreativeAnalysis ? '来自最近一次输入分析' : '来自当前镜头生产包'}</span>
          </div>
          <div className="prompt-studio-context-grid">
            <article>
              <strong>原始输入</strong>
              <pre>{latestCreativeInputText ?? buildShotInputSnapshotText()}</pre>
            </article>
            <article>
              <strong>分析摘要</strong>
              <p>{latestCreativeAnalysis?.summary ?? activeShotPackage.sections.directorAnalysis.content}</p>
              <strong>缺失信息</strong>
              <ul className="compact-list">
                {latestCreativeAnalysis?.missingInfo && latestCreativeAnalysis.missingInfo.length > 0 ? (
                  latestCreativeAnalysis.missingInfo.map((item) => <li key={item}>{item}</li>)
                ) : (
                  <li>暂无缺失信息</li>
                )}
              </ul>
            </article>
            <article>
              <strong>Skill匹配结果</strong>
              <ul className="compact-list">
                {latestCreativeAnalysis?.skillMatches && latestCreativeAnalysis.skillMatches.length > 0 ? (
                  latestCreativeAnalysis.skillMatches.map((skill) => (
                    <li key={skill.skillId}>
                      {skill.name} · {skill.category} · {formatSkillConfidence(skill.confidence)}
                    </li>
                  ))
                ) : (
                  generationSkillLabels.map((skillLabel, index) => (
                    <li key={`${generationSkillIds[index] ?? skillLabel}-${index}`}>{skillLabel}</li>
                  ))
                )}
              </ul>
            </article>
          </div>
        </section>
        <section className="prompt-studio-version" aria-label="Prompt Studio版本">
          <div className="prompt-package-header">
            <div>
              <p className="eyebrow">保存 / 复制 / 版本</p>
              <h3>Prompt Studio版本</h3>
            </div>
            <span>{props.latestGeneratedPromptId ? '已保存当前版本' : '尚未保存'}</span>
          </div>
          <p>{props.historyStatus ?? '暂无历史版本状态'}</p>
          {studioVersionStatus ? <p className="inline-success">{studioVersionStatus}</p> : null}
          <div className="prompt-studio-version-list">
            {promptHistory.length > 0 ? (
              promptHistory.slice(0, 4).map((prompt) => (
                <article key={prompt.generatedPromptId}>
                  <div>
                    <strong>{prompt.generatedPromptId}</strong>
                    <span>
                      {prompt.shotId} · {prompt.modelName} · {prompt.qaStatus} · {promptDeliveryLabel(prompt)}
                    </span>
                    <small>{promptHistoryDisplayLabel(prompt)}</small>
                    <small>{`Skill：${formatPromptHistorySkillIds(prompt.skillIds)}`}</small>
                    <small>{`锁定字段：${formatPromptHistoryFieldLocks(prompt.lockedPromptFields)}`}</small>
                  </div>
                  <button
                    aria-label={`对比 Prompt Studio 版本 ${prompt.generatedPromptId}`}
                    onClick={() => setSelectedStudioComparePromptId(prompt.generatedPromptId)}
                    type="button"
                  >
                    对比
                  </button>
                </article>
              ))
            ) : (
              <p>暂无历史版本</p>
            )}
          </div>
          {selectedStudioComparePrompt ? (
            <div aria-label="Prompt Studio版本对比" className="prompt-studio-version-compare">
              <h3>版本对比</h3>
              <p>历史版本：{selectedStudioComparePrompt.generatedPromptId}</p>
              <p>{`历史锁定字段：${formatPromptHistoryFieldLocks(selectedStudioComparePrompt.lockedPromptFields)}`}</p>
              <PromptVersionDiffSummary
                diff={{
                  historical: {
                    qaStatus: selectedStudioComparePrompt.qaStatus,
                    modelName: selectedStudioComparePrompt.modelName,
                    lockedFieldsLabel: formatPromptHistoryFieldLocks(selectedStudioComparePrompt.lockedPromptFields),
                    chinesePrompt: selectedStudioComparePrompt.chinesePrompt
                  },
                  current: {
                    qaStatus: deliveryPromptPackage.qaStatus,
                    modelName: deliveryPromptPackage.targetModelName,
                    lockedFieldsLabel: formatPromptHistoryFieldLocks(lockedPromptFieldKeys),
                    chinesePrompt: deliveryPromptPackage.chinesePrompt
                  }
                }}
              />
              <div className="prompt-studio-compare-grid">
                <article>
                  <strong>历史版本</strong>
                  <pre>{selectedStudioComparePrompt.chinesePrompt}</pre>
                </article>
                <article>
                  <strong>当前版本</strong>
                  <pre>{deliveryPromptPackage.chinesePrompt}</pre>
                </article>
              </div>
              <button
                className="primary-action"
                onClick={() => handleRestoreStudioPromptVersion(selectedStudioComparePrompt)}
                type="button"
              >
                恢复 Prompt Studio 版本
              </button>
            </div>
          ) : null}
        </section>
        <div className="prompt-field-grid">
          {editablePromptFields.map((field) => {
            const isLocked = lockedPromptFieldKeys.includes(field.key);

            return (
              <div className={`prompt-field-editor-item${isLocked ? ' locked' : ''}`} key={field.key}>
                <div className="prompt-field-label-row">
                  <label htmlFor={`prompt-field-${field.key}`}>{field.label}</label>
                  <button
                    aria-pressed={isLocked}
                    className="prompt-field-lock-button"
                    onClick={() => handleTogglePromptFieldLock(field.key)}
                    type="button"
                  >
                    {isLocked ? `解除锁定 ${field.label}` : `锁定 ${field.label}`}
                  </button>
                </div>
                <textarea
                  aria-label={field.label}
                  id={`prompt-field-${field.key}`}
                  value={editableVideoPromptFields[field.key]}
                  onChange={(event) => handleEditableFieldChange(field.key, event.currentTarget.value)}
                />
              </div>
            );
          })}
        </div>
        {editStatus ? <p className="inline-success">{editStatus}</p> : null}
      </section>
      <section className="video-format-panel" aria-label="视频提示词生成区">
        <div className="prompt-package-header">
          <div>
            <p className="eyebrow">模型格式</p>
            <h2>视频提示词生成区</h2>
          </div>
          <div className="prompt-actions">
            <button disabled={!selectedModelFormat} onClick={() => void handleCopySelectedModelFormat()} type="button">
              复制当前模型格式
            </button>
            <button disabled={!selectedModelFormat} onClick={handleExportSelectedModelFormat} type="button">
              导出当前模型格式
            </button>
            <button disabled={!selectedModelFormat} onClick={() => void handleSaveSelectedModelFormatVersion()} type="button">
              保存当前模型格式版本
            </button>
          </div>
        </div>
        {modelFormatStatus ? <p className="inline-success">{modelFormatStatus}</p> : null}
        <div className="format-tabs" aria-label="视频模型格式">
          {deliveryPromptPackage.modelFormats.map((format) => (
            <button
              aria-pressed={format.format === selectedModelFormat?.format}
              className={format.format === selectedModelFormat?.format ? 'active' : ''}
              key={format.format}
              onClick={() => {
                setSelectedFormat(format.format);
                setModelFormatStatus(null);
              }}
            >
              {format.label}
            </button>
          ))}
        </div>
        {selectedModelFormat ? (
          <article className="format-preview">
            <div>
              <h3>{selectedModelFormat.label}</h3>
              <p>{selectedModelFormat.notes.join(' ')}</p>
            </div>
            <pre>{selectedModelFormat.prompt}</pre>
          </article>
        ) : null}
      </section>
    </main>
  );
}
