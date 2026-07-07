'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  compilePromptPackage,
  runPromptPackageQa,
  sampleShotPackage,
  type CreativeInputKind,
  type CreativeIntakeAnalysis,
  type ModelProviderId,
  type PromptModelFormat,
  type PromptPackage,
  type SkillKnowledgeFields,
  type StableVideoPrompt,
  type VideoPromptFields
} from '@aidir/core';
import { apiGet, apiPost } from '../../lib/api';

const promptFieldLabels: Array<{ key: keyof VideoPromptFields; label: string }> = [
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

type PromptStudioVersion = {
  versionId: string;
  createdAt: string;
  prompt: string;
  providerId?: string;
  modelName?: string;
  qaStatus?: string;
};

type GeneratedPromptHistoryItem = {
  generatedPromptId: string;
  workspaceId: string;
  projectId: string;
  shotId: string;
  promptPackageId: string;
  generationRunId: string;
  providerId: string;
  modelName: string;
  targetModelFamily: 'internal_text' | 'text_to_video_prompt_package';
  chinesePrompt: string;
  modelFormats: Array<{
    format: string;
    label: string;
    prompt: string;
    notes: string[];
  }>;
  qaStatus: string;
  deliveryStatus: 'draft' | 'final';
  createdBy: string;
  createdAt: string;
};

type PromptStudioSkill = {
  skillId: string;
  workspaceId: string;
  name: string;
  category: string;
  description: string;
  prompt: string;
  status: 'active' | 'archived';
  version: number;
  createdBy: string;
  updatedAt: string;
} & SkillKnowledgeFields;

type PromptStudioGenerationRun = {
  generationRunId: string;
  providerId: string;
  modelName: string;
  inputSnapshotId: string;
  skillIds: string[];
};

type PromptStudioAnalysisResponse = CreativeIntakeAnalysis & {
  generationRun?: PromptStudioGenerationRun;
  analysisResult?: {
    generationRunId: string;
    providerId: string;
    modelName: string;
    inputSnapshotId: string;
    skillIds: string[];
  };
};

type PromptStudioAnalysisSummary = {
  inputKindLabel: string;
  summary: string;
  problems: string[];
  missingInfo: string[];
  performanceAdvice: string[];
  cameraAdvice: string[];
  skillMatches: Array<{
    skillId: string;
    name: string;
    category: string;
    reason: string;
    confidence: number;
  }>;
  generationRunId?: string;
  providerId?: string;
  modelName?: string;
  inputSnapshotId?: string;
  skillIds?: string[];
};

const defaultPromptStudioSkillIds = ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'];

const promptStudioOutputFormats: Array<{ format: PromptModelFormat; label: string }> = [
  { format: 'general', label: '通用视频提示词' },
  { format: 'runway', label: 'Runway 风格' },
  { format: 'kling', label: 'Kling 风格' },
  { format: 'pika', label: 'Pika 风格' },
  { format: 'sora', label: 'Sora 风格' },
  { format: 'midjourney_video', label: 'Midjourney 视频风格' },
  { format: 'custom', label: '自定义模型风格' }
];

const promptStudioInputKindLabels: Record<CreativeInputKind, string> = {
  script: '剧本',
  storyboard: '分镜/镜头描述',
  scene_description: '场景描述',
  character_setting: '人物设定',
  shooting_requirement: '拍摄需求',
  ai_video_request: 'AI视频生成需求',
  video_prompt: '视频提示词',
  mixed_creative_text: '混合创作文本'
};

const defaultPromptStudioInput =
  '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。需要压抑、悬疑，镜头慢慢推进，灯光要冷。';

function fieldsFromStablePrompt(prompt: StableVideoPrompt): VideoPromptFields {
  return {
    subject: prompt.subject,
    character: prompt.character,
    action: prompt.action,
    performance: prompt.performance,
    blocking: prompt.blocking,
    camera: prompt.camera,
    shotType: prompt.shotType,
    lens: prompt.lens,
    lighting: prompt.lighting,
    environment: prompt.environment,
    mood: prompt.mood,
    visualStyle: prompt.visualStyle,
    pace: prompt.pace,
    continuity: prompt.continuity,
    negativePrompt: prompt.negativePrompt,
    modelSpecificNotes: prompt.modelSpecificNotes
  };
}

function initialAnalysisSummary(): PromptStudioAnalysisSummary {
  return {
    inputKindLabel: '分镜/镜头描述',
    summary: sampleShotPackage.sections.directorAnalysis.content,
    problems: ['待根据输入分析问题。'],
    missingInfo: ['待分析缺失信息。'],
    performanceAdvice: [sampleShotPackage.sections.actorBlocking.content],
    cameraAdvice: [sampleShotPackage.sections.cameraPlan.content],
    skillMatches: []
  };
}

function splitPromptConstraints(value: string) {
  return value
    .split(/[；;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function renderPromptStudioModelFormat(fields: VideoPromptFields, format: PromptModelFormat, label: string) {
  if (format === 'sora') {
    return [
      '【Sora 风格】',
      `A coherent single cinematic shot: ${fields.subject}`,
      `Character and performance: ${fields.character}; ${fields.performance}`,
      `Blocking and action endpoint: ${fields.blocking}; ${fields.action}`,
      `Camera: ${fields.camera}`,
      `Lighting and environment: ${fields.lighting}; ${fields.environment}`,
      `Continuity: ${fields.continuity}`,
      `Avoid: ${fields.negativePrompt}`,
      `Model notes: ${fields.modelSpecificNotes}`
    ].join('\n');
  }

  if (format === 'runway') {
    return [
      '【Runway 风格】',
      `Single cinematic shot, subject: ${fields.subject}`,
      `Action: ${fields.action}`,
      `Performance and blocking: ${fields.performance}; ${fields.blocking}`,
      `Camera move: ${fields.camera}`,
      `Lens / light / space: ${fields.lens}; ${fields.lighting}; ${fields.environment}`,
      `Mood and pace: ${fields.mood}; ${fields.pace}`,
      `Negative prompt: ${fields.negativePrompt}`
    ].join('\n');
  }

  if (format === 'kling') {
    return [
      '【Kling 风格】',
      `主体：${fields.subject}`,
      `人物与动作：${fields.character}；${fields.action}`,
      `表演气息：${fields.performance}`,
      `演员调度：${fields.blocking}`,
      `镜头运动：${fields.camera}`,
      `景别/镜头：${fields.shotType}；${fields.lens}`,
      `光影/场景：${fields.lighting}；${fields.environment}`,
      `情绪/节奏：${fields.mood}；${fields.pace}`,
      `连续性：${fields.continuity}`,
      `负面约束：${fields.negativePrompt}`
    ].join('\n');
  }

  if (format === 'pika') {
    return [
      '【Pika 风格】',
      `scene=${fields.environment}`,
      `subject=${fields.subject}`,
      `action=${fields.action}`,
      `performance=${fields.performance}`,
      `camera=${fields.camera}`,
      `style=${fields.visualStyle}`,
      `lighting=${fields.lighting}`,
      `negative=${fields.negativePrompt}`
    ].join('\n');
  }

  if (format === 'midjourney_video') {
    return [
      '【Midjourney 视频风格】',
      `${fields.subject}, ${fields.character}, ${fields.action}`,
      `cinematic frame, ${fields.shotType}, ${fields.lens}, ${fields.visualStyle}`,
      `motivated lighting: ${fields.lighting}`,
      `camera motion: ${fields.camera}`,
      `mood: ${fields.mood}, pace: ${fields.pace}`,
      `--no ${fields.negativePrompt}`
    ].join('\n');
  }

  if (format === 'custom') {
    return [
      '【自定义模型风格】',
      JSON.stringify(
        {
          subject: fields.subject,
          character: fields.character,
          action: fields.action,
          performance: fields.performance,
          blocking: fields.blocking,
          camera: fields.camera,
          shotType: fields.shotType,
          lens: fields.lens,
          lighting: fields.lighting,
          environment: fields.environment,
          mood: fields.mood,
          visualStyle: fields.visualStyle,
          pace: fields.pace,
          continuity: fields.continuity,
          negativePrompt: fields.negativePrompt,
          modelSpecificNotes: fields.modelSpecificNotes
        },
        null,
        2
      )
    ].join('\n');
  }

  return [
    `【${label}】`,
    `主体：${fields.subject}`,
    `角色：${fields.character}`,
    `动作：${fields.action}`,
    `表演：${fields.performance}`,
    `调度：${fields.blocking}`,
    `摄影机：${fields.camera}`,
    `光影：${fields.lighting}`,
    `环境：${fields.environment}`,
    `节奏：${fields.pace}`,
    `连续性：${fields.continuity}`,
    `负面约束：${fields.negativePrompt}`
  ].join('\n');
}

function buildPromptStudioModelFormats(fields: VideoPromptFields): PromptPackage['modelFormats'] {
  return promptStudioOutputFormats.map((outputFormat) => ({
    format: outputFormat.format,
    label: outputFormat.label,
    prompt: renderPromptStudioModelFormat(fields, outputFormat.format, outputFormat.label),
    notes: ['Prompt Studio 当前字段生成', '保持单镜头、动作终点、真实光源和轴线连续']
  }));
}

function renderPromptFromFields(
  fields: VideoPromptFields,
  selectedSkills: PromptStudioSkill[],
  selectedModelFormat: PromptPackage['modelFormats'][number],
  modelName = 'Kling'
) {
  const skillGuidanceLines = selectedSkills.map((skill) => `${skill.name}：${skill.prompt}`);

  return [
    '【Prompt Studio 最终提示词】',
    `目标模型：text_to_video_prompt_package / ${modelName}`,
    '',
    ...(skillGuidanceLines.length > 0 ? ['【Skill约束】', ...skillGuidanceLines, ''] : []),
    '【字段化视频提示词】',
    ...promptFieldLabels.map((field) => `${field.label}：${fields[field.key]}`),
    '',
    '【导演交付核验】',
    `动作终点：${fields.action}`,
    `表演可执行：${fields.performance}`,
    `调度路径：${fields.blocking}`,
    `轴线连续：${fields.continuity}`,
    `真实光源：${fields.lighting}`,
    'Blender预演：ready_for_manual_previz / blender_default',
    `模型适配：${modelName}；${fields.modelSpecificNotes}`,
    `负面约束：${fields.negativePrompt}`,
    '',
    '【视频模型执行包】',
    '镜头边界：单镜头执行，不拆成蒙太奇，不插入未来剧情。',
    '时长建议：6-10秒；只保留一个主要动作、一个主要摄影运动和一个清楚停机点。',
    `主体/场景：${fields.subject}；${fields.environment}`,
    `表演呼吸与动作终点：${fields.performance}；${fields.action}`,
    `演员调度：${fields.blocking}`,
    `摄影机调度：一个主要摄影运动；${fields.camera}`,
    '同期声：只保留角色呼吸、脚步、衣料轻响和场景内可解释声音。',
    `轴线硬约束：${fields.continuity}`,
    `光源硬约束：所有高光、轮廓光、反射和阴影必须来自真实光源或场景反射；${fields.lighting}`,
    `模型执行正文：${fields.subject}；${fields.character}；${fields.action}；${fields.performance}；${fields.blocking}；${fields.camera}；${fields.lighting}；${fields.visualStyle}；${fields.pace}。`,
    '输出质量门槛：主体清楚、动作终点清楚、摄影机停机点清楚、光源动机清楚、负面约束生效。',
    '',
    `【当前输出格式｜${selectedModelFormat.label}】`,
    selectedModelFormat.prompt,
    '',
    '【Blender预演合同】',
    'coordinate_system: blender_default',
    'unit: meter',
    `origin_definition: 世界原点放在 ${fields.environment || '当前场景'} 的主要表演区地面中心；动作终点作为 +Y 方向参考。`,
    'scale_reference: 角色身高按 1.7m 建立灰模；场景、目标物和真实光源使用简化几何做比例和遮挡校验。',
    `scene_objects: 主体/目标物：${fields.subject}；场景依据：${fields.environment}`,
    `characters: Actor_A：${fields.performance}；调度：${fields.blocking}`,
    `cameras: Camera_A：${fields.camera}；摄影约束：只保留一个主要摄影运动，停机点必须落在动作终点。`,
    `lights: Motivated_Light_A：${fields.lighting}；光源校验：所有高光、轮廓和反射必须能从真实光源或场景反射解释。`,
    'keyframes: Frame 001 建立构图和光源；Frame 050 检查动作中段和轴线；Frame 100 停在动作终点和摄影机停机点。',
    `constraints: 连续性锁定：${fields.continuity}；一个主动作、一个主摄影机运动；不得加入未来情节、额外角色动作或无动机光源。`,
    'validation_status: ready_for_manual_previz',
    '',
    '【交付约束】单镜头执行；保留动作终点、表演气息、调度路径、摄影机停机点、真实光源和轴线连续。'
  ].join('\n');
}

function buildPromptStudioPromptPackage(
  basePromptPackage: PromptPackage,
  fields: VideoPromptFields,
  selectedSkills: PromptStudioSkill[],
  finalPrompt: string,
  modelFormats: PromptPackage['modelFormats']
): PromptPackage {
  const negativePrompt = fields.negativePrompt;
  const skillConstraintLines = selectedSkills.map((skill) => `Skill约束：${skill.name}：${skill.prompt}`);

  return {
    ...basePromptPackage,
    promptPackageId: 'prompt_studio_current',
    chinesePrompt: finalPrompt,
    videoPromptFields: fields,
    modelFormats,
    englishStableFields: {
      ...basePromptPackage.englishStableFields,
      prompt_studio_current: 'true',
      selected_skill_ids: selectedSkills.map((skill) => skill.skillId).join(',')
    },
    negativePrompt,
    continuityConstraints: [fields.continuity, ...skillConstraintLines],
    cameraConstraints: ['一个镜头只执行一个主要摄影运动。', fields.camera, ...skillConstraintLines],
    lightingConstraints: ['所有光影必须来自可解释的真实光源或场景反射。', fields.lighting],
    actorConstraints: [fields.performance, fields.blocking, ...skillConstraintLines],
    forbiddenElements: splitPromptConstraints(negativePrompt),
    blenderPreviz: {
      ...basePromptPackage.blenderPreviz,
      originDefinition: `世界原点放在 ${fields.environment || '当前场景'} 的主要表演区地面中心；动作终点作为 +Y 方向参考。`,
      sceneObjects: [`主体/目标物：${fields.subject}`, `场景依据：${fields.environment}`],
      characters: [`Actor_A：${fields.performance}`, `调度：${fields.blocking}`],
      cameras: [`Camera_A：${fields.camera}`, '摄影约束：只保留一个主要摄影运动，停机点必须落在动作终点。'],
      lights: [
        `Motivated_Light_A：${fields.lighting}`,
        '光源校验：所有高光、轮廓和反射必须能从 Motivated_Light_A 或场景反射解释。'
      ],
      constraints: [
        `连续性锁定：${fields.continuity}`,
        '一个主动作、一个主摄影机运动；不得加入未来情节、额外角色动作或无动机光源。'
      ]
    }
  };
}

function promptVersionSummary(prompt: string): string {
  const subjectLine = prompt
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.startsWith('Subject / 主体：'));

  return subjectLine?.replace('Subject / 主体：', '').trim() || '暂无提示词摘要';
}

function formatPromptStudioSkillIds(skillIds: string[]) {
  return skillIds.length > 0 ? skillIds.join('、') : '待匹配';
}

function formatPromptStudioOutputFormats(promptPackage: PromptPackage) {
  return promptPackage.modelFormats.map((format) => format.label).join('、') || '通用视频提示词';
}

type PromptStudioPanelProps = {
  workspaceId?: string;
  projectId?: string;
  projectTitle?: string;
  shotId?: string;
  createdBy?: string;
  providerId?: ModelProviderId;
  modelName?: string;
};

export function PromptStudioPanel(props: PromptStudioPanelProps = {}) {
  const workspaceId = props.workspaceId ?? 'workspace_demo';
  const projectId = props.projectId ?? 'project_demo';
  const projectTitle = props.projectTitle ?? 'TRACE（沉痕）';
  const shotId = props.shotId ?? sampleShotPackage.shotId;
  const createdBy = props.createdBy ?? 'user_demo';
  const providerId = props.providerId ?? 'mock';
  const modelName = props.modelName ?? 'Kling';
  const basePromptPackage = useMemo(() => compilePromptPackage(sampleShotPackage, { targetModelName: modelName }), [modelName]);
  const [fields, setFields] = useState<VideoPromptFields>(basePromptPackage.videoPromptFields);
  const [creativeInput, setCreativeInput] = useState(defaultPromptStudioInput);
  const [analysisSummary, setAnalysisSummary] = useState<PromptStudioAnalysisSummary>(() => initialAnalysisSummary());
  const [versions, setVersions] = useState<PromptStudioVersion[]>([
    {
      versionId: 'prompt_studio_baseline',
      createdAt: '2026-07-05T00:00:00.000Z',
      prompt: basePromptPackage.chinesePrompt
    }
  ]);
  const [availableSkills, setAvailableSkills] = useState<PromptStudioSkill[]>([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<PromptModelFormat>('kling');
  const [selectedCompareVersionId, setSelectedCompareVersionId] = useState<string | null>(null);
  const [lastSavedGeneratedPromptId, setLastSavedGeneratedPromptId] = useState<string | null>(null);
  const [status, setStatus] = useState('等待复制或保存');
  const selectedSkills = useMemo(
    () => availableSkills.filter((skill) => selectedSkillIds.includes(skill.skillId)),
    [availableSkills, selectedSkillIds]
  );
  const modelFormats = useMemo(() => buildPromptStudioModelFormats(fields), [fields]);
  const selectedModelFormat =
    modelFormats.find((format) => format.format === selectedFormat) ?? modelFormats[0]!;
  const finalPrompt = renderPromptFromFields(fields, selectedSkills, selectedModelFormat, modelName);
  const currentPromptPackage = useMemo(
    () => buildPromptStudioPromptPackage(basePromptPackage, fields, selectedSkills, finalPrompt, modelFormats),
    [basePromptPackage, fields, finalPrompt, modelFormats, selectedSkills]
  );
  const qaReport = useMemo(() => runPromptPackageQa(currentPromptPackage), [currentPromptPackage]);
  const latestVersion = versions[versions.length - 1];
  const latestVersionSummary = latestVersion ? promptVersionSummary(latestVersion.prompt) : '暂无提示词摘要';
  const selectedCompareVersion =
    versions.find((version) => version.versionId === selectedCompareVersionId) ?? latestVersion ?? versions[0] ?? null;
  const provenanceSkillIds =
    analysisSummary.skillIds && analysisSummary.skillIds.length > 0
      ? analysisSummary.skillIds
      : selectedSkillIds.length > 0
        ? selectedSkillIds
        : defaultPromptStudioSkillIds;

  useEffect(() => {
    let isMounted = true;

    async function loadActiveSkills() {
      try {
        const skills = await apiGet<PromptStudioSkill[]>(`/api/skills?workspaceId=${workspaceId}&status=active`);

        if (!isMounted) {
          return;
        }

        setAvailableSkills(skills);
        setSelectedSkillIds(skills.map((skill) => skill.skillId));
      } catch {
        if (isMounted) {
          setAvailableSkills([]);
          setSelectedSkillIds([]);
        }
      }
    }

    void loadActiveSkills();

    return () => {
      isMounted = false;
    };
  }, [workspaceId]);

  useEffect(() => {
    let isMounted = true;

    async function loadPromptHistory() {
      try {
        const prompts = await apiGet<GeneratedPromptHistoryItem[]>(
          `/api/projects/${projectId}/generated-prompts?workspaceId=${workspaceId}`
        );

        if (!isMounted || prompts.length === 0) {
          return;
        }

        const nextVersions = prompts.map((prompt) => ({
            versionId: prompt.generatedPromptId,
            createdAt: prompt.createdAt,
            prompt: prompt.chinesePrompt,
            providerId: prompt.providerId,
            modelName: prompt.modelName,
            qaStatus: prompt.qaStatus
          }));

        setVersions(nextVersions);
        setSelectedCompareVersionId((currentVersionId) => currentVersionId ?? nextVersions[nextVersions.length - 1]?.versionId ?? null);
        setStatus(`项目历史已连接：${prompts.length} 个提示词版本`);
      } catch {
        if (isMounted) {
          setStatus('项目历史读取失败，已保留本地基线版本');
        }
      }
    }

    void loadPromptHistory();

    return () => {
      isMounted = false;
    };
  }, [projectId, workspaceId]);

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard?.writeText(finalPrompt);
      setStatus('已复制最终提示词');
    } catch {
      setStatus('复制失败，请手动选择正文复制');
    }
  }

  async function handleAnalyzeInput() {
    setStatus('正在分析输入');

    try {
      const analysis = await apiPost<PromptStudioAnalysisResponse>('/api/intake/analyze', {
        workspaceId,
        projectId,
        createdBy,
        providerId,
        modelName,
        skillIds: selectedSkillIds,
        parameters: {
          temperature: 0.2,
          workflow: 'prompt_studio_analysis',
          source: 'prompt_studio'
        },
        text: creativeInput,
        targetModel: modelName
      });
      const run = analysis.generationRun ?? analysis.analysisResult;
      const appliedSkillIds =
        run?.skillIds && run.skillIds.length > 0
          ? run.skillIds
          : analysis.skillMatches.length > 0
            ? analysis.skillMatches.map((skill) => skill.skillId)
            : selectedSkillIds;

      setFields(fieldsFromStablePrompt(analysis.stableVideoPrompt));
      setSelectedSkillIds(appliedSkillIds);
      setLastSavedGeneratedPromptId(null);
      setAnalysisSummary({
        inputKindLabel: promptStudioInputKindLabels[analysis.inputKind],
        summary: analysis.structure.storyPremise,
        problems: analysis.diagnosis.problems,
        missingInfo: analysis.diagnosis.missingInfo,
        performanceAdvice: analysis.professionalAdvice.performance,
        cameraAdvice: analysis.professionalAdvice.cinematography,
        skillMatches: analysis.skillMatches,
        ...(run?.generationRunId ? { generationRunId: run.generationRunId } : {}),
        ...(run?.providerId ? { providerId: run.providerId } : {}),
        ...(run?.modelName ? { modelName: run.modelName } : {}),
        ...(run?.inputSnapshotId ? { inputSnapshotId: run.inputSnapshotId } : {}),
        ...(appliedSkillIds.length > 0 ? { skillIds: appliedSkillIds } : {})
      });
      setStatus('已根据输入分析更新 Prompt Studio');
    } catch {
      setStatus('分析失败，请检查输入或稍后重试');
    }
  }

  async function handleSaveVersion() {
    const nextVersionNumber = versions.length + 1;
    setStatus('正在保存历史版本');
    const generationRunId = analysisSummary.generationRunId ?? `manual_prompt_studio_${nextVersionNumber}`;
    const saveProviderId = analysisSummary.providerId ?? providerId;
    const saveModelName = analysisSummary.modelName ?? modelName;
    const selectedPromptSkillIds =
      analysisSummary.skillIds && analysisSummary.skillIds.length > 0
        ? analysisSummary.skillIds
        : selectedSkills.length > 0
          ? selectedSkills.map((skill) => skill.skillId)
          : defaultPromptStudioSkillIds;

    try {
      const savedPrompt = await apiPost<GeneratedPromptHistoryItem>(`/api/projects/${projectId}/generated-prompts`, {
        workspaceId,
        shotId,
        promptPackageId: `prompt_studio_version_${nextVersionNumber}`,
        generationRunId,
        providerId: saveProviderId,
        modelName: saveModelName,
        targetModelFamily: 'text_to_video_prompt_package',
        chinesePrompt: finalPrompt,
        modelFormats: currentPromptPackage.modelFormats,
        skillIds: selectedPromptSkillIds,
        lockedPromptFields: [],
        versionSource: analysisSummary.generationRunId ? 'model_generated' : 'manual_edit',
        editedFromPromptPackageId: latestVersion?.versionId ?? basePromptPackage.promptPackageId,
        editedPromptFields: promptFieldLabels.map((field) => field.key),
        editSummary: [
          analysisSummary.generationRunId
            ? 'Prompt Studio 根据输入分析生成并保存字段化最终提示词。'
            : 'Prompt Studio 手动编辑并保存字段化最终提示词。'
        ],
        qaStatus: qaReport.status,
        qaReportId: qaReport.qaReportId,
        qaSummary: qaReport.checks.map((check) => ({
          ruleCode: check.ruleCode,
          title: check.title,
          result: check.result,
          severity: check.severity
        })),
        deliveryStatus: 'final',
        createdBy
      });

      const nextVersion = {
        versionId: savedPrompt.generatedPromptId,
        createdAt: savedPrompt.createdAt,
        prompt: savedPrompt.chinesePrompt,
        providerId: savedPrompt.providerId,
        modelName: savedPrompt.modelName,
        qaStatus: savedPrompt.qaStatus
      };

      setVersions((currentVersions) => [...currentVersions, nextVersion]);
      setSelectedCompareVersionId(nextVersion.versionId);
      setLastSavedGeneratedPromptId(savedPrompt.generatedPromptId);
      setStatus(`已保存为历史版本 ${nextVersion.versionId}`);
    } catch {
      setStatus('保存失败，请稍后重试');
    }
  }

  return (
    <section className="prompt-studio-page" aria-label="Prompt Studio页面">
      <div className="prompt-studio-hero">
        <p className="eyebrow">视频提示词生成区</p>
        <h1>Prompt Studio</h1>
        <p>把输入分析、Skill 匹配、字段化提示词、QA 和版本对比放在一个独立交付台中。</p>
      </div>

      <div className="prompt-studio-layout">
        <section className="prompt-studio-card" aria-label="原始输入">
          <h2>原始输入</h2>
          <label>
            <span>Prompt Studio创作输入</span>
            <textarea
              aria-label="Prompt Studio创作输入"
              value={creativeInput}
              onChange={(event) => setCreativeInput(event.currentTarget.value)}
            />
          </label>
          <button onClick={() => void handleAnalyzeInput()}>分析输入</button>
          <small>项目：{projectTitle} · 镜头：{shotId} · 模型：{modelName}</small>
        </section>

        <section className="prompt-studio-card" aria-label="分析摘要">
          <h2>分析摘要</h2>
          <p>{analysisSummary.inputKindLabel}</p>
          <p>{analysisSummary.summary}</p>
          <dl>
            <div>
              <dt>问题</dt>
              <dd>{analysisSummary.problems.join('；')}</dd>
            </div>
            <div>
              <dt>缺失信息</dt>
              <dd>{analysisSummary.missingInfo.join('；')}</dd>
            </div>
            <div>
              <dt>表演建议</dt>
              <dd>{analysisSummary.performanceAdvice.join('；')}</dd>
            </div>
            <div>
              <dt>摄影建议</dt>
              <dd>{analysisSummary.cameraAdvice.join('；')}</dd>
            </div>
          </dl>
        </section>

        <section className="prompt-studio-card" aria-label="Skill匹配结果">
          <h2>Skill匹配结果</h2>
          {analysisSummary.skillMatches.length > 0 ? (
            <ul className="compact-list">
              {analysisSummary.skillMatches.map((skill) => (
                <li key={skill.skillId}>
                  {skill.name} · {skill.category} · {Math.round(skill.confidence * 100)}% · {skill.reason}
                </li>
              ))}
            </ul>
          ) : null}
          {availableSkills.length > 0 ? (
            <div className="prompt-studio-skill-picker" aria-label="Prompt Studio Skill选择">
              {availableSkills.map((skill) => (
	                <label key={skill.skillId}>
	                  <input
	                    aria-label={`选择 Skill ${skill.name}`}
	                    checked={selectedSkillIds.includes(skill.skillId)}
	                    onChange={(event) => {
	                      const checked = event.currentTarget.checked;
	                      setLastSavedGeneratedPromptId(null);
	                      setSelectedSkillIds((currentIds) =>
	                        checked
	                          ? Array.from(new Set([...currentIds, skill.skillId]))
	                          : currentIds.filter((skillId) => skillId !== skill.skillId)
                      );
                    }}
                    type="checkbox"
                  />
                  <span>
                    <strong>{skill.name}</strong>
                    {skill.description}
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <ul className="compact-list">
              <li>视听语言判断：构图、景别、轴线、运镜和光影。</li>
              <li>演员气息与动作：呼吸、视线、停顿、手部动作和走位路径。</li>
              <li>镜头完整提示词包：生成可复制、可保存、可审查的最终提示词。</li>
            </ul>
          )}
        </section>

	        <section className="prompt-studio-card prompt-studio-editor" aria-label="可编辑提示词结构">
	          <h2>可编辑提示词结构</h2>
	          <div className="prompt-studio-field-grid">
	            {promptFieldLabels.map((field) => (
	              <label key={field.key}>
	                <span>{field.label}</span>
	                <textarea
	                  value={fields[field.key]}
	                  onChange={(event) => {
	                    setLastSavedGeneratedPromptId(null);
	                    setFields((currentFields) => ({
	                      ...currentFields,
	                      [field.key]: event.currentTarget.value
	                    }));
	                  }}
	                />
	              </label>
	            ))}
		          </div>
	        </section>

	        <section className="prompt-studio-card" aria-label="Prompt Studio输出格式">
	          <h2>输出格式</h2>
	          <div className="format-tabs">
	            {modelFormats.map((format) => (
	              <button
	                aria-pressed={selectedFormat === format.format}
	                className={selectedFormat === format.format ? 'active' : ''}
	                key={format.format}
	                onClick={() => {
	                  setSelectedFormat(format.format);
	                  setLastSavedGeneratedPromptId(null);
	                }}
	              >
	                {format.label}
	              </button>
	            ))}
	          </div>
	          <p>当前格式：{selectedModelFormat.label}</p>
	          <pre>{selectedModelFormat.prompt}</pre>
	        </section>

	        <section className="prompt-studio-card prompt-studio-final" aria-label="最终提示词">
	          <div className="prompt-studio-card-header">
            <div>
              <h2>最终提示词</h2>
              <p>字段编辑后会同步到这里，作为可复制的最终交付正文。</p>
            </div>
            <div className="prompt-studio-actions">
              <button onClick={() => void handleCopyPrompt()}>复制最终提示词</button>
              <button onClick={handleSaveVersion}>保存为历史版本</button>
            </div>
          </div>
          <pre>{finalPrompt}</pre>
          <p className="inline-success">{status}</p>
        </section>

	        <section className="prompt-studio-card" aria-label="Negative Prompt">
	          <h2>Negative Prompt</h2>
	          <p>{fields.negativePrompt}</p>
	        </section>

	        <section className="prompt-studio-card" aria-label="质量检查">
	          <h2>质量检查</h2>
	          <p>QA状态：{qaReport.status}</p>
	          <ul className="compact-list">
	            {qaReport.checks.slice(0, 5).map((check) => (
	              <li key={check.ruleCode}>
	                {check.title} · {check.result} · {check.severity}
	              </li>
	            ))}
	          </ul>
	        </section>

	        <section className="prompt-studio-card" aria-label="生成溯源">
	          <h2>生成溯源</h2>
	          <div className="prompt-studio-provenance">
	            <p>generation_run：{analysisSummary.generationRunId ?? '待分析'}</p>
	            <p>input_snapshot：{analysisSummary.inputSnapshotId ?? '待分析'}</p>
	            <p>
	              模型：{analysisSummary.providerId ?? 'mock'} / {analysisSummary.modelName ?? 'Kling'}
	            </p>
	            <p>Skill：{formatPromptStudioSkillIds(provenanceSkillIds)}</p>
	            <p>prompt_package：{currentPromptPackage.promptPackageId}</p>
	            <p>qa_report：{qaReport.qaReportId}</p>
	            <p>QA：{qaReport.status}</p>
	            <p>输出格式：{formatPromptStudioOutputFormats(currentPromptPackage)}</p>
	            <p>生成提示词：{lastSavedGeneratedPromptId ?? '待保存'}</p>
	          </div>
	        </section>

	        <section className="prompt-studio-card" aria-label="版本对比">
          <h2>版本对比</h2>
          <p>当前版本数：{versions.length}</p>
          <p>最新版本：{latestVersion?.versionId ?? '尚未保存'}</p>
          {versions.length <= 1 ? <p>{latestVersionSummary}</p> : null}
          <label>
            <span>选择对比版本</span>
            <select
              aria-label="选择对比版本"
              value={selectedCompareVersion?.versionId ?? ''}
              onChange={(event) => setSelectedCompareVersionId(event.currentTarget.value || null)}
            >
              {versions.map((version) => (
                <option key={version.versionId} value={version.versionId}>
                  {version.versionId}
                </option>
              ))}
            </select>
          </label>
          <p>对比版本：{selectedCompareVersion?.versionId ?? '尚未选择'}</p>
          {selectedCompareVersion?.providerId && selectedCompareVersion.modelName ? (
            <p>
              来源模型：{selectedCompareVersion.providerId} / {selectedCompareVersion.modelName} · QA：
              {selectedCompareVersion.qaStatus ?? 'pending'}
            </p>
          ) : null}
          <div className="prompt-studio-compare">
            <article>
              <strong>对比版本</strong>
              <pre>{selectedCompareVersion?.prompt ?? '暂无对比版本'}</pre>
            </article>
            <article>
              <strong>当前编辑</strong>
              <pre>{finalPrompt}</pre>
            </article>
          </div>
        </section>
      </div>
    </section>
  );
}
