'use client';

import { useState } from 'react';
import { analyzeCreativeInput, classifyCreativeInput } from '@aidir/core';
import type {
  CreativeInputClassification,
  CreativeInputKind,
  CreativeIntakeAnalysis,
  CreativePerformancePlan,
  CreativeProfessionalAdvice,
  CreativeStructure
} from '@aidir/core';
import { apiPost } from '../../lib/api';
import type { ModelProviderId } from '../workspace/WorkspaceShell';

const sampleInput = '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。需要压抑、悬疑，镜头慢慢推进，灯光要冷。';

const inputKindLabels: Record<CreativeInputKind, string> = {
  script: '剧本',
  storyboard: '分镜/镜头描述',
  scene_description: '场景描述',
  character_setting: '人物设定',
  shooting_requirement: '拍摄需求',
  ai_video_request: 'AI视频生成需求',
  video_prompt: '视频提示词',
  mixed_creative_text: '混合创作文本'
};

const inputTemplates = [
  {
    id: 'script',
    label: '剧本模板',
    statusLabel: '剧本',
    text: [
      '第1场 内景 办公室 夜',
      '人物：女主、男主',
      '动作：女主推门进入，看到桌上的辞职信。',
      '对白：女主压低声音说：“你早就决定了？”',
      '情绪：克制、压抑、疑心开始浮出。',
      '镜头需求：需要拆成可拍摄的单镜头导演方案。'
    ].join('\n')
  },
  {
    id: 'storyboard',
    label: '分镜模板',
    statusLabel: '分镜',
    text: [
      '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。',
      '景别：中景到中近景。',
      '运镜：镜头慢慢推进，在女主手停在信纸上方时停机。',
      '光影：冷色窗光和走廊漏光为主要光源。',
      '轴线：门在画面右侧，女主从左向右接近，不反转方向。',
      '目标：输出完整视频提示词和 Blender 预演依据。'
    ].join('\n')
  },
  {
    id: 'character_setting',
    label: '人物设定模板',
    statusLabel: '人物设定',
    text: [
      '人物设定：女主，29岁，纪录片剪辑师，习惯把真实情绪藏在动作里。',
      '人物目标：确认桌上辞职信是否来自男主。',
      '内在阻碍：她不愿承认关系已经失控。',
      '表演细节：呼吸先短暂停住，视线避开信纸，再慢慢压回桌面。',
      '肢体行为：手停在信纸上方，肩颈重量下沉。',
      '镜头目标：把人物设定转成一个可拍摄、可生成的单镜头提示词。'
    ].join('\n')
  },
  {
    id: 'scene_description',
    label: '场景设定模板',
    statusLabel: '场景设定',
    text: [
      '场景设定：雨夜空办公室，窗外有城市反射，室内只剩少量顶灯和走廊漏光。',
      '地点：开放式办公区尽头的独立办公室。',
      '空间关系：门在画面右侧，桌子在中景，窗户位于画面左后方。',
      '光源：冷色窗光为主，走廊暖光只做边缘补充。',
      '情绪：安静、压抑、像秘密刚刚被留下。',
      '生成目标：建立可执行的场景、美术、光影和轴线方案。'
    ].join('\n')
  },
  {
    id: 'ai_video_request',
    label: '视频需求模板',
    statusLabel: '视频需求',
    text: [
      'AI 视频生成需求：制作一个 8 秒单镜头悬疑短剧镜头。',
      '主体：雨夜办公室里的女主和桌上辞职信。',
      '动作：女主发现信纸，手停住，呼吸压住。',
      '摄影机：缓慢推进，不切镜，不加入第二事件。',
      '灯光：真实窗光和走廊漏光，禁止漂浮轮廓光。',
      '提示词目标：输出通用、Runway、Kling、Pika、Sora 和自定义模型版本。'
    ].join('\n')
  },
  {
    id: 'video_prompt',
    label: '已有提示词模板',
    statusLabel: '已有提示词',
    text: [
      '已有视频提示词：电影感雨夜办公室，女主看到桌上辞职信，氛围压抑，高级运镜，冷色光。',
      '已有负面提示词：不要变形，不要多人物，不要卡通。',
      '当前问题：提示词过于抽象，缺少动作终点、轴线、真实光源、表演和调度。',
      '优化目标：重写为稳定、字段化、可复用的专业视频生成提示词。'
    ].join('\n')
  }
];

const professionalAdviceLabels: Array<{ key: keyof CreativeProfessionalAdvice; label: string }> = [
  { key: 'screenwriting', label: '编剧角度' },
  { key: 'directing', label: '导演角度' },
  { key: 'cinematography', label: '摄影角度' },
  { key: 'performance', label: '表演指导' },
  { key: 'storyboard', label: '分镜设计' },
  { key: 'aiVideo', label: 'AI视频生成' }
];

export type CreativeIntakeGenerationRun = {
  generationRunId: string;
  workspaceId: string;
  projectId: string;
  targetType: string;
  targetId: string;
  taskType: string;
  providerId: string;
  modelName: string;
  promptTemplateId: string;
  inputSnapshotId: string;
  skillIds: string[];
  parameters: Record<string, unknown>;
  inputHash: string;
  outputHash: string | null;
  status: string;
  tokenInput: number;
  tokenOutput: number;
  estimatedCost: number;
  latencyMs: number;
  createdBy: string;
};

export type CreativeIntakeAnalysisResponse = CreativeIntakeAnalysis & {
  generationRun?: CreativeIntakeGenerationRun;
  analysisResult?: CreativeIntakeAnalysisResult;
};

type InputContentResponse = {
  inputContentId: string;
};

type GeneratedPromptResponse = {
  generatedPromptId: string;
};

function resolveClassification(analysis: CreativeIntakeAnalysisResponse, text: string): CreativeInputClassification {
  return analysis.classification ?? classifyCreativeInput(text);
}

function formatSkillConfidence(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}

export type CreativeIntakeAnalysisResult = {
  analysisResultId: string;
  workspaceId: string;
  projectId: string;
  inputSnapshotId: string;
  generationRunId: string;
  providerId: string;
  modelName: string;
  inputKind: CreativeInputKind;
  summary: string;
  structure?: CreativeStructure;
  strengths?: string[];
  problems: string[];
  risks?: string[];
  missingInfo: string[];
  priorityFixes?: string[];
  suggestions: string[];
  professionalAdvice: CreativeProfessionalAdvice;
  performancePlan?: CreativePerformancePlan;
  shotStoryboardPlan?: CreativeIntakeAnalysis['shotStoryboardPlan'];
  skillIds: string[];
  skillMatches: Array<{
    skillId: string;
    name: string;
    category: string;
    reason: string;
    confidence: number;
  }>;
  copyReadyPrompt: string;
  createdBy: string;
  createdAt: string;
};

export function CreativeIntakePanel(props: {
  workspaceId?: string | undefined;
  projectId?: string | undefined;
  shotId?: string | undefined;
  createdBy?: string | undefined;
  providerId?: ModelProviderId | undefined;
  modelName?: string | undefined;
  targetModel?: string | undefined;
  skillIds?: string[] | undefined;
  skillLabels?: string[] | undefined;
  onAnalysisComplete?: ((analysis: CreativeIntakeAnalysisResponse, inputText: string) => void) | undefined;
}) {
  const targetModel = props.targetModel ?? props.modelName ?? 'gpt-5.4';
  const shotId = props.shotId ?? 'shot_001';
  const workspaceId = props.workspaceId ?? 'workspace_demo';
  const projectId = props.projectId ?? 'project_demo';
  const createdBy = props.createdBy ?? 'user_demo';
  const providerId = props.providerId ?? 'mock';
  const modelName = props.modelName ?? targetModel;
  const selectedSkillIds = props.skillIds ?? [];
  const selectedSkillLabels =
    props.skillLabels && props.skillLabels.length === selectedSkillIds.length ? props.skillLabels : selectedSkillIds;
  const [text, setText] = useState(sampleInput);
  const [analysis, setAnalysis] = useState<CreativeIntakeAnalysisResponse>(() =>
    analyzeCreativeInput({
      text: sampleInput,
      targetModel
    })
  );
  const [status, setStatus] = useState('本地预览 · 等待分析输入');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const classification = resolveClassification(analysis, text);
  const classificationConfidence = Math.round(classification.confidence * 100);
  const fallbackAnalysis = analyzeCreativeInput({
    text,
    targetModel
  });
  const analysisStructure = analysis.structure as Partial<CreativeStructure> | undefined;
  const structure: CreativeStructure = {
    storyPremise: analysisStructure?.storyPremise ?? fallbackAnalysis.structure.storyPremise,
    theme: analysisStructure?.theme ?? fallbackAnalysis.structure.theme,
    characters: analysisStructure?.characters ?? fallbackAnalysis.structure.characters,
    characterRelationships:
      analysisStructure?.characterRelationships ?? fallbackAnalysis.structure.characterRelationships,
    characterGoals: analysisStructure?.characterGoals ?? fallbackAnalysis.structure.characterGoals,
    conflict: analysisStructure?.conflict ?? fallbackAnalysis.structure.conflict,
    scene: analysisStructure?.scene ?? fallbackAnalysis.structure.scene,
    emotion: analysisStructure?.emotion ?? fallbackAnalysis.structure.emotion,
    actions: analysisStructure?.actions ?? fallbackAnalysis.structure.actions,
    dialogue: analysisStructure?.dialogue ?? fallbackAnalysis.structure.dialogue,
    camera: analysisStructure?.camera ?? fallbackAnalysis.structure.camera,
    time: analysisStructure?.time ?? fallbackAnalysis.structure.time,
    space: analysisStructure?.space ?? fallbackAnalysis.structure.space,
    rhythm: analysisStructure?.rhythm ?? fallbackAnalysis.structure.rhythm,
    visualStyle: analysisStructure?.visualStyle ?? fallbackAnalysis.structure.visualStyle,
    videoConstraints: analysisStructure?.videoConstraints ?? fallbackAnalysis.structure.videoConstraints
  };
  const fallbackAdvice = fallbackAnalysis.professionalAdvice;
  const professionalAdvice = analysis.professionalAdvice ?? fallbackAdvice;
  const diagnosis = {
    strengths: analysis.diagnosis.strengths ?? fallbackAnalysis.diagnosis.strengths,
    problems: analysis.diagnosis.problems ?? fallbackAnalysis.diagnosis.problems,
    risks: analysis.diagnosis.risks ?? fallbackAnalysis.diagnosis.risks,
    missingInfo: analysis.diagnosis.missingInfo ?? fallbackAnalysis.diagnosis.missingInfo,
    priorityFixes: analysis.diagnosis.priorityFixes ?? fallbackAnalysis.diagnosis.priorityFixes,
    suggestions: analysis.diagnosis.suggestions ?? fallbackAnalysis.diagnosis.suggestions
  };
  const diagnosisSections = [
    { label: '优点', items: diagnosis.strengths },
    { label: '问题', items: diagnosis.problems },
    { label: '风险', items: diagnosis.risks },
    { label: '缺失信息', items: diagnosis.missingInfo },
    { label: '优先优化项', items: diagnosis.priorityFixes },
    { label: '可执行建议', items: diagnosis.suggestions }
  ];
  const structureSections = [
    { label: '故事主题', value: structure.theme },
    { label: '人物关系', value: structure.characterRelationships.join('；') },
    { label: '人物目标', value: structure.characterGoals.join('；') },
    { label: '冲突', value: structure.conflict },
    { label: '场景', value: structure.scene },
    { label: '情绪', value: structure.emotion },
    { label: '动作', value: structure.actions.join('；') },
    { label: '对白', value: structure.dialogue.join('；') },
    { label: '镜头信息', value: structure.camera },
    { label: '时间', value: structure.time },
    { label: '空间', value: structure.space },
    { label: '节奏', value: structure.rhythm },
    { label: '视觉风格', value: structure.visualStyle },
    { label: '潜在视频生成约束', value: structure.videoConstraints.join('；') }
  ];
  const performancePlan = analysis.performancePlan ?? fallbackAnalysis.performancePlan;
  const shotStoryboardPlan = analysis.shotStoryboardPlan ?? fallbackAnalysis.shotStoryboardPlan;
  const performancePlanSections = [
    { label: '演员目标', value: performancePlan.actingObjective },
    { label: '情绪层次', value: performancePlan.emotionalArc },
    { label: '呼吸控制', value: performancePlan.breath },
    { label: '眼神目标', value: performancePlan.eyeLine },
    { label: '停顿与手势', value: performancePlan.pauseAndGesture },
    { label: '肢体行为', value: performancePlan.bodyBehavior },
    { label: '距离变化', value: performancePlan.distanceShift },
    { label: '走位路径', value: performancePlan.movementPath },
    { label: '与镜头运动关系', value: performancePlan.cameraRelationship }
  ];
  const shotStoryboardPlanSections = [
    { label: '镜头类型', value: shotStoryboardPlan.shotType },
    { label: '构图', value: shotStoryboardPlan.framing },
    { label: '机位', value: shotStoryboardPlan.cameraPosition },
    { label: '摄影机运动', value: shotStoryboardPlan.cameraMovement },
    { label: '镜头节奏', value: shotStoryboardPlan.shotRhythm },
    { label: '剪辑点建议', value: shotStoryboardPlan.editPoint },
    { label: '分镜连续性问题', value: shotStoryboardPlan.continuityRisk },
    { label: '每个镜头的生成建议', value: shotStoryboardPlan.generationNote }
  ];

  function updateTextPreview(nextText: string, nextStatus = '本地预览 · 已更新输入') {
    setText(nextText);
    setAnalysis(
      analyzeCreativeInput({
        text: nextText,
        targetModel
      })
    );
    setHasAnalyzed(false);
    setErrorMessage(null);
    setStatus(nextStatus);
  }

  async function saveInputSnapshot(): Promise<string> {
    const fallbackSnapshotId = `snapshot_intake_${shotId}`;
    const preliminaryAnalysis = analyzeCreativeInput({
      text,
      targetModel
    });

    try {
      const inputContent = await apiPost<InputContentResponse>(`/api/projects/${projectId}/input-contents`, {
        workspaceId,
        createdBy,
        contentKind: preliminaryAnalysis.inputKind,
        title: `内容输入 · ${shotId}`,
        rawText: text,
        metadata: {
          shotId,
          targetModel,
          providerId,
          modelName,
          skillIds: selectedSkillIds,
          skillLabels: selectedSkillLabels,
          source: 'director_workspace'
        }
      });

      return inputContent.inputContentId;
    } catch {
      return fallbackSnapshotId;
    }
  }

  async function handleAnalyzeInput() {
    setStatus('正在分析输入');
    setErrorMessage(null);

    try {
      const inputSnapshotId = await saveInputSnapshot();
      const nextAnalysis = await apiPost<CreativeIntakeAnalysisResponse>('/api/intake/analyze', {
        workspaceId,
        projectId,
        createdBy,
        providerId,
        modelName,
        skillIds: selectedSkillIds,
        parameters: {
          temperature: 0.2,
          workflow: 'creative_intake_analysis',
          source: 'director_workspace'
        },
        inputSnapshotId,
        text,
        targetModel
      });
      setAnalysis(nextAnalysis);
      setHasAnalyzed(true);
      props.onAnalysisComplete?.(nextAnalysis, text);
      setStatus('已根据当前镜头输出稳定提示词');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setErrorMessage(`分析失败：${message}`);
      setStatus('分析失败，已保留本地预览');
    }
  }

  async function handleCopyStablePrompt() {
    if (!hasAnalyzed) return;

    try {
      await navigator.clipboard.writeText(analysis.copyReadyPrompt);
      setStatus('稳定提示词已复制');
    } catch {
      setStatus('复制失败，请手动复制稳定提示词');
    }
  }

  async function handleSaveStablePrompt() {
    if (!hasAnalyzed) return;

    setStatus('正在保存稳定提示词');
    setErrorMessage(null);

    try {
      const savedPrompt = await apiPost<GeneratedPromptResponse>(`/api/projects/${projectId}/generated-prompts`, {
        workspaceId,
        createdBy,
        shotId,
        promptPackageId: `prompt_intake_${shotId}`,
        generationRunId: analysis.generationRun?.generationRunId ?? `run_intake_${shotId}`,
        providerId: analysis.generationRun?.providerId ?? providerId,
        modelName: analysis.generationRun?.modelName ?? modelName,
        targetModelFamily: 'text_to_video_prompt_package',
        chinesePrompt: analysis.copyReadyPrompt,
        modelFormats: [],
        skillIds:
          analysis.generationRun?.skillIds && analysis.generationRun.skillIds.length > 0
            ? analysis.generationRun.skillIds
            : analysis.skillMatches.map((skill) => skill.skillId),
        lockedPromptFields: [],
        versionSource: 'model_generated',
        editedFromPromptPackageId: null,
        editedPromptFields: [],
        editSummary: [`内容输入生成：${inputKindLabels[analysis.inputKind]}`],
        qaStatus: 'pending',
        qaReportId: null,
        qaSummary: [],
        deliveryStatus: 'draft'
      });

      setStatus(`已保存到历史记录 ${savedPrompt.generatedPromptId}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setErrorMessage(`保存失败：${message}`);
      setStatus('稳定提示词保存失败');
    }
  }

  return (
    <section className="creative-intake-panel" aria-label="内容输入区">
      <div className="intake-editor">
        <div className="intake-heading">
          <p className="eyebrow">导演系统入口</p>
          <h2>内容输入区</h2>
        </div>
        {selectedSkillLabels.length > 0 ? (
          <div className="intake-skill-context" aria-label="输入分析使用 Skill">
            <strong>当前输入分析使用 Skill</strong>
            <div>
              {selectedSkillLabels.map((skillLabel, index) => (
                <span key={`${selectedSkillIds[index] ?? skillLabel}-${index}`}>{skillLabel}</span>
              ))}
            </div>
          </div>
        ) : (
          <div className="intake-skill-context" aria-label="输入分析自动匹配 Skill">
            <strong>输入分析将自动匹配 Skill</strong>
            <p>未手动绑定镜头 Skill 时，系统会根据输入类型、镜头词、表演词和提示词需求匹配 Skill 库。</p>
          </div>
        )}
        <div className="input-template-bar" aria-label="输入模板">
          <strong>输入模板</strong>
          <div>
            {inputTemplates.map((template) => (
              <button
                key={template.id}
                onClick={() => updateTextPreview(template.text, `已套用${template.statusLabel}模板 · 可直接补充细节`)}
              >
                {template.label}
              </button>
            ))}
          </div>
        </div>
        <textarea
          aria-label="创作内容输入"
          value={text}
          onChange={(event) => updateTextPreview(event.currentTarget.value)}
        />
        <div className="intake-actions">
          <span>{status}</span>
          <button onClick={handleAnalyzeInput}>分析输入</button>
        </div>
      </div>

      <div className="intake-results" aria-label="输入分析结果">
        <article>
          <span>01</span>
          <h3>自动判断输入类型</h3>
          <p>{inputKindLabels[analysis.inputKind]}</p>
          <p>分类置信度 {classificationConfidence}%</p>
        </article>
        <article>
          <span>02</span>
          <h3>结构化摘要</h3>
          <p>{structure.storyPremise}</p>
        </article>
        <article className="intake-plan-card">
          <span>03</span>
          <h3>内容结构化解析</h3>
          <div className="intake-plan-grid">
            {structureSections.map((section) => (
              <div key={section.label}>
                <strong>{section.label}</strong>
                <p>{section.value}</p>
              </div>
            ))}
          </div>
        </article>
        <article className="intake-diagnosis-card">
          <span>04</span>
          <h3>智能诊断</h3>
          <div className="intake-diagnosis-grid">
            {diagnosisSections.map((section) => (
              <div key={section.label}>
                <strong>{section.label}</strong>
                <ul className="compact-list">
                  {section.items.length > 0 ? section.items.map((item) => <li key={item}>{item}</li>) : <li>暂无记录</li>}
                </ul>
              </div>
            ))}
          </div>
        </article>
        <article className="intake-skill-match-card">
          <span>05</span>
          <h3>Skill匹配结果</h3>
          <div className="skill-match-list">
            {analysis.skillMatches.length > 0 ? (
              analysis.skillMatches.map((skill) => (
                <section key={skill.skillId} className="skill-match-item">
                  <div>
                    <strong>{skill.name}</strong>
                    <small>{`${skill.category} · ${formatSkillConfidence(skill.confidence)}`}</small>
                  </div>
                  <p>{skill.reason}</p>
                </section>
              ))
            ) : (
              <p>暂无匹配 Skill</p>
            )}
          </div>
        </article>
        <article className="intake-plan-card">
          <span>06</span>
          <h3>表演与调度区</h3>
          <div className="intake-plan-grid">
            {performancePlanSections.map((section) => (
              <div key={section.label}>
                <strong>{section.label}</strong>
                <p>{section.value}</p>
              </div>
            ))}
          </div>
        </article>
        <article className="intake-plan-card">
          <span>07</span>
          <h3>镜头与分镜区</h3>
          <div className="intake-plan-grid">
            {shotStoryboardPlanSections.map((section) => (
              <div key={section.label}>
                <strong>{section.label}</strong>
                <p>{section.value}</p>
              </div>
            ))}
          </div>
        </article>
        <article>
          <span>08</span>
          <h3>稳定视频提示词</h3>
          <p>{analysis.stableVideoPrompt.subject}</p>
        </article>
        <article>
          <span>09</span>
          <h3>模型</h3>
          <p>{analysis.targetModel}</p>
        </article>
        <article className="intake-professional-advice-card">
          <span>10</span>
          <h3>专业建议</h3>
          <div className="professional-advice-grid">
            {professionalAdviceLabels.map((section) => (
              <div key={section.key}>
                <strong>{section.label}</strong>
                <ul className="compact-list">
                  {professionalAdvice[section.key].slice(0, 2).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </article>
        {classification.requiresClarification ? (
          <article className="intake-clarification-card">
            <span>!</span>
            <h3>需要补充信息</h3>
            <p>{classification.reason}</p>
            <ul className="compact-list">
              {classification.clarificationQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </article>
        ) : null}
      </div>

      {errorMessage ? <p className="inline-error">{errorMessage}</p> : null}
      {hasAnalyzed ? (
        <section className="intake-prompt-delivery" aria-label="内容输入稳定提示词交付">
          <div className="intake-prompt-actions">
            <button onClick={() => void handleCopyStablePrompt()}>复制稳定提示词</button>
            <button onClick={() => void handleSaveStablePrompt()}>保存到历史记录</button>
          </div>
          <pre className="intake-prompt-preview">{analysis.copyReadyPrompt}</pre>
        </section>
      ) : null}
    </section>
  );
}
