'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { apiPost } from '../../lib/api';

type ProjectRecord = {
  projectId: string;
  workspaceId: string;
  title: string;
  logline: string;
  projectType: string;
  visualStyle: string;
  targetPlatform: string;
  videoDuration: string;
  targetAudience: string;
  defaultModel: string;
  language: string;
  aspectRatio: string;
  productionStage: string;
  updatedAt: string;
};

export function ProjectCreatePanel() {
  const [title, setTitle] = useState('');
  const [logline, setLogline] = useState('');
  const [projectType, setProjectType] = useState('短剧');
  const [visualStyle, setVisualStyle] = useState('写实悬疑');
  const [targetPlatform, setTargetPlatform] = useState('抖音 / 快手');
  const [videoDuration, setVideoDuration] = useState('3-5分钟');
  const [targetAudience, setTargetAudience] = useState('中文短剧观众');
  const [defaultModel, setDefaultModel] = useState('gpt-5.4');
  const [createdProject, setCreatedProject] = useState<ProjectRecord | null>(null);
  const [status, setStatus] = useState('等待创建项目');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('正在创建项目');
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const project = await apiPost<ProjectRecord>('/api/projects', {
        workspaceId: 'workspace_demo',
        title: title.trim(),
        logline: logline.trim(),
        projectType: projectType.trim(),
        visualStyle: visualStyle.trim(),
        targetPlatform: targetPlatform.trim(),
        videoDuration: videoDuration.trim(),
        targetAudience: targetAudience.trim(),
        defaultModel: defaultModel.trim()
      });
      setCreatedProject(project);
      setStatus('已创建项目');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setCreatedProject(null);
      setStatus('创建失败');
      setErrorMessage(`创建失败：${message}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="project-create-panel" onSubmit={handleSubmit}>
      <label>
        项目名称
        <input
          onChange={(event) => setTitle(event.currentTarget.value)}
          placeholder="例如：雨夜办公室"
          required
          value={title}
        />
      </label>
      <label>
        故事一句话
        <textarea
          onChange={(event) => setLogline(event.currentTarget.value)}
          placeholder="一句话说明戏剧动作、人物压力或项目目标"
          required
          value={logline}
        />
      </label>
      <div className="project-create-grid" aria-label="项目设定">
        <label>
          项目类型
          <input onChange={(event) => setProjectType(event.currentTarget.value)} required value={projectType} />
        </label>
        <label>
          风格
          <input onChange={(event) => setVisualStyle(event.currentTarget.value)} required value={visualStyle} />
        </label>
        <label>
          目标平台
          <input onChange={(event) => setTargetPlatform(event.currentTarget.value)} required value={targetPlatform} />
        </label>
        <label>
          视频时长
          <input onChange={(event) => setVideoDuration(event.currentTarget.value)} required value={videoDuration} />
        </label>
        <label>
          目标受众
          <input onChange={(event) => setTargetAudience(event.currentTarget.value)} required value={targetAudience} />
        </label>
        <label>
          使用的视频模型
          <input onChange={(event) => setDefaultModel(event.currentTarget.value)} required value={defaultModel} />
        </label>
      </div>
      <div className="project-create-actions">
        <span>{status}</span>
        <button
          disabled={
            isSubmitting ||
            title.trim().length === 0 ||
            logline.trim().length === 0 ||
            projectType.trim().length === 0 ||
            visualStyle.trim().length === 0 ||
            targetPlatform.trim().length === 0 ||
            videoDuration.trim().length === 0 ||
            targetAudience.trim().length === 0 ||
            defaultModel.trim().length === 0
          }
          type="submit"
        >
          {isSubmitting ? '创建中' : '创建导演项目'}
        </button>
      </div>
      {errorMessage ? <p className="inline-error">{errorMessage}</p> : null}
      {createdProject ? (
        <div className="created-project-card" aria-label="已创建项目">
          <span>已创建项目</span>
          <strong>{createdProject.title}</strong>
          <p>{createdProject.projectId}</p>
          <p>
            {createdProject.projectType} · {createdProject.visualStyle} · {createdProject.targetPlatform}
          </p>
          <p>
            {createdProject.videoDuration} · {createdProject.targetAudience} · {createdProject.defaultModel}
          </p>
          <a href={`/projects/${createdProject.projectId}`}>进入项目</a>
        </div>
      ) : null}
    </form>
  );
}
