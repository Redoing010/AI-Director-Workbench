'use client';

import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import { downloadTextFile } from '../../lib/download';
import { promptHistoryDisplayLabel } from '../../lib/prompt-history';
import type { CreativeIntakeAnalysisResult } from '../intake/CreativeIntakePanel';
import type { GeneratedPromptHistoryItem } from '../workspace/WorkspaceShell';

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

function deliveryStatusLabel(status: GeneratedPromptHistoryItem['deliveryStatus'] | undefined, qaStatus: string) {
  if (status === 'final' || (!status && qaStatus === 'passed')) {
    return '最终版';
  }

  return '草稿';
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

function promptSummaryPrefix(prompt: GeneratedPromptHistoryItem) {
  return prompt.versionSource === 'manual_edit' ? '修改摘要' : '生成摘要';
}

function formatPromptFieldLabels(fieldKeys: string[] | undefined) {
  if (!fieldKeys || fieldKeys.length === 0) {
    return '未记录';
  }

  return fieldKeys.map((fieldKey) => promptFieldLabels[fieldKey] ?? fieldKey).join('、');
}

function formatInlineList(items: string[] | undefined, separator = '、') {
  return items && items.length > 0 ? items.join(separator) : '未记录';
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

export function ProjectHistoryPanel(props: {
  workspaceId?: string | undefined;
  projectId?: string | undefined;
}) {
  const workspaceId = props.workspaceId ?? 'workspace_demo';
  const projectId = props.projectId ?? 'project_demo';
  const [analysisHistory, setAnalysisHistory] = useState<CreativeIntakeAnalysisResult[]>([]);
  const [promptHistory, setPromptHistory] = useState<GeneratedPromptHistoryItem[]>([]);
  const [status, setStatus] = useState('正在读取历史记录');
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadHistory() {
      setStatus('正在读取历史记录');
      try {
        const [analysisResults, generatedPrompts] = await Promise.all([
          apiGet<CreativeIntakeAnalysisResult[]>(
            `/api/projects/${projectId}/analysis-results?workspaceId=${workspaceId}`
          ),
          apiGet<GeneratedPromptHistoryItem[]>(`/api/projects/${projectId}/generated-prompts?workspaceId=${workspaceId}`)
        ]);

        if (!isMounted) return;
        setAnalysisHistory(analysisResults);
        setPromptHistory(generatedPrompts);
        setStatus(`已读取 ${analysisResults.length} 条分析历史，${generatedPrompts.length} 条提示词历史`);
      } catch {
        if (!isMounted) return;
        setStatus('历史记录读取失败');
      }
    }

    void loadHistory();

    return () => {
      isMounted = false;
    };
  }, [projectId, workspaceId]);

  async function handleCopyPrompt(prompt: GeneratedPromptHistoryItem) {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('当前浏览器不支持剪贴板');
      }

      await navigator.clipboard.writeText(prompt.chinesePrompt);
      setCopyStatus(`已复制 ${prompt.generatedPromptId}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setCopyStatus(`复制失败：${message}`);
    }
  }

  function buildPromptHistoryMarkdown(prompt: GeneratedPromptHistoryItem) {
    return [
      `# 历史提示词 ${prompt.generatedPromptId}`,
      '',
      `Shot ID: ${prompt.shotId}`,
      `Prompt Package: ${prompt.promptPackageId}`,
      `generation_run: ${prompt.generationRunId}`,
      `Model: ${prompt.providerId} / ${prompt.modelName}`,
      `Version Source: ${versionSourceLabel(prompt.versionSource)}`,
      `Edited From: ${prompt.editedFromPromptPackageId ?? '未记录'}`,
      `Edited Fields: ${formatPromptFieldLabels(prompt.editedPromptFields)}`,
      `Edit Summary: ${formatInlineList(prompt.editSummary, '；')}`,
      `Skill: ${formatInlineList(prompt.skillIds)}`,
      `Locked Fields: ${formatPromptFieldLabels(prompt.lockedPromptFields)}`,
      `QA Summary: ${formatPromptHistoryQaSummary(prompt.qaSummary)}`,
      `QA: ${prompt.qaStatus}`,
      `Created: ${prompt.createdAt}`,
      '',
      '## 完整提示词正文',
      '',
      prompt.chinesePrompt,
      ''
    ].join('\n');
  }

  function renderList(items: string[]) {
    return items.length > 0 ? items.map((item) => `- ${item}`).join('\n') : '- 暂无记录';
  }

  function buildAnalysisHistoryMarkdown(result: CreativeIntakeAnalysisResult) {
    const professionalAdvice = result.professionalAdvice ?? emptyProfessionalAdvice;

    return [
      `# 分析历史 ${result.analysisResultId}`,
      '',
      `Input Kind: ${result.inputKind}`,
      `Model: ${result.providerId} / ${result.modelName}`,
      `inputSnapshotId: ${result.inputSnapshotId}`,
      `generation_run: ${result.generationRunId}`,
      `Created: ${result.createdAt}`,
      '',
      '## 摘要',
      '',
      result.summary,
      '',
      '## 优点',
      '',
      renderList(result.strengths ?? []),
      '',
      '## 问题诊断',
      '',
      renderList(result.problems),
      '',
      '## 风险',
      '',
      renderList(result.risks ?? []),
      '',
      '## 缺失信息',
      '',
      renderList(result.missingInfo),
      '',
      '## 优先优化项',
      '',
      renderList(result.priorityFixes ?? []),
      '',
      '## 修改建议',
      '',
      renderList(result.suggestions),
      '',
      '## Skill',
      '',
      renderList(result.skillIds),
      '',
      '## 专业建议',
      '',
      ...professionalAdviceLabels.flatMap((section) => [
        `### ${section.label}`,
        '',
        renderList(professionalAdvice[section.key]),
        ''
      ]),
      '## 稳定视频提示词',
      '',
      result.copyReadyPrompt,
      ''
    ].join('\n');
  }

  function handleExportAnalysis(result: CreativeIntakeAnalysisResult, format: 'markdown' | 'json') {
    const content = format === 'markdown' ? buildAnalysisHistoryMarkdown(result) : JSON.stringify(result, null, 2);

    downloadTextFile({
      filename: `${result.analysisResultId}.${format === 'markdown' ? 'md' : 'json'}`,
      content,
      mimeType: format === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8'
    });
    setExportStatus(`已导出 ${result.analysisResultId} · ${format}`);
  }

  function handleExportPrompt(prompt: GeneratedPromptHistoryItem, format: 'markdown' | 'json') {
    const content = format === 'markdown' ? buildPromptHistoryMarkdown(prompt) : JSON.stringify(prompt, null, 2);

    downloadTextFile({
      filename: `${prompt.generatedPromptId}.${format === 'markdown' ? 'md' : 'json'}`,
      content,
      mimeType: format === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8'
    });
    setExportStatus(`已导出 ${prompt.generatedPromptId} · ${format}`);
  }

  return (
    <section className="history-board">
      <div className="history-heading">
        <div>
          <p className="eyebrow">History</p>
          <h1>历史记录</h1>
        </div>
        <span>{status}</span>
      </div>

      <div className="history-grid">
        <section aria-label="分析历史面板" className="history-panel">
          <h2>分析历史</h2>
          {analysisHistory.length > 0 ? (
            analysisHistory.map((result) => {
              const professionalAdvice = result.professionalAdvice ?? emptyProfessionalAdvice;

              return (
                <article className="history-record" key={result.analysisResultId}>
                  <div className="history-record-heading">
                    <strong>{result.analysisResultId}</strong>
                    <span>{result.inputKind} · {result.providerId} / {result.modelName}</span>
                  </div>
                  <p>{result.summary}</p>
                  <div className="model-profile-summary">
                    <p>输入快照：{result.inputSnapshotId}</p>
                    <p>generation_run：{result.generationRunId}</p>
                  </div>
                  <div className="analysis-detail-grid">
                    <article>
                      <strong>优点</strong>
                      <ul className="compact-list">
                        {(result.strengths ?? []).length > 0 ? (
                          (result.strengths ?? []).map((item) => <li key={item}>{item}</li>)
                        ) : (
                          <li>暂无记录</li>
                        )}
                      </ul>
                    </article>
                    <article>
                      <strong>问题</strong>
                      <ul className="compact-list">
                        {result.problems.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </article>
                    <article>
                      <strong>风险</strong>
                      <ul className="compact-list">
                        {(result.risks ?? []).length > 0 ? (
                          (result.risks ?? []).map((item) => <li key={item}>{item}</li>)
                        ) : (
                          <li>暂无记录</li>
                        )}
                      </ul>
                    </article>
                    <article>
                      <strong>缺失信息</strong>
                      <ul className="compact-list">
                        {result.missingInfo.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </article>
                    <article>
                      <strong>优先优化项</strong>
                      <ul className="compact-list">
                        {(result.priorityFixes ?? []).length > 0 ? (
                          (result.priorityFixes ?? []).map((item) => <li key={item}>{item}</li>)
                        ) : (
                          <li>暂无记录</li>
                        )}
                      </ul>
                    </article>
                    <article>
                      <strong>Skill</strong>
                      <ul className="compact-list">
                        {result.skillIds.map((skillId) => (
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
                          {professionalAdvice[section.key].length > 0 ? (
                            professionalAdvice[section.key].slice(0, 2).map((item) => <li key={item}>{item}</li>)
                          ) : (
                            <li>暂无记录</li>
                          )}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <pre>{result.copyReadyPrompt}</pre>
                  <div className="history-actions">
                    <button
                      aria-label={`导出 Markdown ${result.analysisResultId}`}
                      onClick={() => handleExportAnalysis(result, 'markdown')}
                    >
                      导出 Markdown
                    </button>
                    <button
                      aria-label={`导出 JSON ${result.analysisResultId}`}
                      onClick={() => handleExportAnalysis(result, 'json')}
                    >
                      导出 JSON
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="empty-state">暂无分析历史</p>
          )}
        </section>

        <section aria-label="提示词历史面板" className="history-panel">
          <h2>提示词历史</h2>
          {promptHistory.length > 0 ? (
            promptHistory.map((prompt) => (
              <article className="history-record" key={prompt.generatedPromptId}>
                <div className="history-record-heading">
                  <strong>{prompt.generatedPromptId}</strong>
                  <span>
                    {prompt.shotId} · {prompt.providerId} / {prompt.modelName} · {prompt.qaStatus} ·{' '}
                    {deliveryStatusLabel(prompt.deliveryStatus, prompt.qaStatus)}
                  </span>
                </div>
                <p>{promptHistoryDisplayLabel(prompt)}</p>
                <p>{prompt.promptPackageId} · {prompt.generationRunId}</p>
                <div className="model-profile-summary">
                  <p>来源：{versionSourceLabel(prompt.versionSource)}</p>
                  {(prompt.editSummary ?? []).length > 0 ? (
                    <p>{promptSummaryPrefix(prompt)}：{formatInlineList(prompt.editSummary, '；')}</p>
                  ) : null}
                  {prompt.versionSource === 'manual_edit' ? (
                    <>
                      <p>编辑来源：{prompt.editedFromPromptPackageId ?? '未记录'}</p>
                      <p>编辑字段：{formatPromptFieldLabels(prompt.editedPromptFields)}</p>
                    </>
                  ) : null}
                  <p>Skill：{formatInlineList(prompt.skillIds)}</p>
                  <p>锁定字段：{formatPromptFieldLabels(prompt.lockedPromptFields)}</p>
                  <p>QA摘要：{formatPromptHistoryQaSummary(prompt.qaSummary)}</p>
                </div>
                <pre>{prompt.chinesePrompt}</pre>
                <button
                  aria-label={`复制提示词 ${prompt.generatedPromptId}`}
                  onClick={() => void handleCopyPrompt(prompt)}
                >
                  复制提示词
                </button>
                <div className="history-actions">
                  <button
                    aria-label={`导出 Markdown ${prompt.generatedPromptId}`}
                    onClick={() => handleExportPrompt(prompt, 'markdown')}
                  >
                    导出 Markdown
                  </button>
                  <button
                    aria-label={`导出 JSON ${prompt.generatedPromptId}`}
                    onClick={() => handleExportPrompt(prompt, 'json')}
                  >
                    导出 JSON
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p className="empty-state">暂无提示词历史</p>
          )}
        </section>
      </div>

      {copyStatus ? <p className="inline-success">{copyStatus}</p> : null}
      {exportStatus ? <p className="inline-success">{exportStatus}</p> : null}
    </section>
  );
}
