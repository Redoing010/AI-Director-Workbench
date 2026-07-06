'use client';

import { useEffect, useState } from 'react';
import type { ModelProviderId, PromptModelFormat } from '@aidir/core';
import { apiGet } from '../../lib/api';
import { WorkspaceShell } from '../workspace/WorkspaceShell';
import type { ProjectMetadata } from '../workspace/WorkspaceShell';

type ProjectRecord = {
  projectId: string;
  workspaceId: string;
  title: string;
  logline: string;
  projectType?: string;
  visualStyle?: string;
  targetPlatform?: string;
  videoDuration?: string;
  targetAudience?: string;
  defaultModel?: string;
  language: string;
  aspectRatio: string;
  productionStage: string;
  updatedAt: string;
};

type ProjectModelConfig = {
  providerId: ModelProviderId;
  modelName: string;
};

function initialTitle(projectId: string): string {
  return projectId === 'demo' ? 'TRACE（沉痕）' : '正在加载项目';
}

function normalizeProjectMetadata(project: ProjectRecord): ProjectMetadata | undefined {
  const projectMetadata: ProjectMetadata = {
    projectType: project.projectType?.trim() || '未设置类型',
    visualStyle: project.visualStyle?.trim() || '未设置风格',
    targetPlatform: project.targetPlatform?.trim() || '未设置平台',
    videoDuration: project.videoDuration?.trim() || '未设置时长',
    targetAudience: project.targetAudience?.trim() || '未设置受众',
    defaultModel: project.defaultModel?.trim() || '未设置模型'
  };

  const hasMetadata = [
    project.projectType,
    project.visualStyle,
    project.targetPlatform,
    project.videoDuration,
    project.targetAudience,
    project.defaultModel
  ].some((value) => Boolean(value?.trim()));

  return hasMetadata ? projectMetadata : undefined;
}

function resolveProjectPromptFormat(project: ProjectRecord): PromptModelFormat | undefined {
  const searchable = `${project.defaultModel ?? ''} ${project.targetPlatform ?? ''}`.toLowerCase();

  if (searchable.includes('runway')) return 'runway';
  if (searchable.includes('kling')) return 'kling';
  if (searchable.includes('pika')) return 'pika';
  if (searchable.includes('sora')) return 'sora';
  if (searchable.includes('midjourney')) return 'midjourney_video';
  if (searchable.includes('seedance')) return 'custom';

  return undefined;
}

function normalizeModelName(input: string, fallbackModelName: string): string {
  const normalized = input.trim().toLowerCase().replace(/\s+/g, '-');

  if (!normalized || normalized === 'deepseek' || normalized === 'gpt' || normalized === 'openai' || normalized === 'mock') {
    return fallbackModelName;
  }

  if (normalized.startsWith('openai-gpt-')) {
    return normalized.replace(/^openai-/, '');
  }

  return normalized;
}

function resolveProjectModelConfig(project: ProjectRecord): ProjectModelConfig | undefined {
  const defaultModel = project.defaultModel ?? '';
  const searchable = defaultModel.toLowerCase();

  if (searchable.includes('deepseek')) {
    return { providerId: 'deepseek', modelName: normalizeModelName(defaultModel, 'deepseek-v3') };
  }

  if (searchable.includes('gpt') || searchable.includes('openai')) {
    return { providerId: 'openai', modelName: normalizeModelName(defaultModel, 'gpt-5.4') };
  }

  if (searchable.includes('mock')) {
    return { providerId: 'mock', modelName: normalizeModelName(defaultModel, 'mock-director-v1') };
  }

  return undefined;
}

export function ProjectWorkspaceLoader(props: { projectId: string }) {
  const [projectTitle, setProjectTitle] = useState(initialTitle(props.projectId));
  const [workspaceId, setWorkspaceId] = useState('workspace_demo');
  const [projectMetadata, setProjectMetadata] = useState<ProjectMetadata | undefined>(undefined);
  const [projectPromptFormat, setProjectPromptFormat] = useState<PromptModelFormat | undefined>(undefined);
  const [projectModelConfig, setProjectModelConfig] = useState<ProjectModelConfig | undefined>(undefined);
  const [status, setStatus] = useState('正在读取项目数据');
  const workspaceProjectId = props.projectId === 'demo' ? 'project_demo' : props.projectId;

  useEffect(() => {
    let isMounted = true;

    async function loadProject() {
      try {
        const project = await apiGet<ProjectRecord>(`/api/projects/${props.projectId}`);

        if (!isMounted) {
          return;
        }

        setProjectTitle(project.title);
        setWorkspaceId(project.workspaceId);
        setProjectMetadata(normalizeProjectMetadata(project));
        setProjectPromptFormat(resolveProjectPromptFormat(project));
        setProjectModelConfig(resolveProjectModelConfig(project));
        setStatus('项目数据已连接');
      } catch {
        if (isMounted) {
          setStatus('项目数据读取失败，已保留本地预览');
          setProjectTitle(initialTitle(props.projectId));
          setWorkspaceId('workspace_demo');
          setProjectMetadata(undefined);
          setProjectPromptFormat(undefined);
          setProjectModelConfig(undefined);
        }
      }
    }

    void loadProject();

    return () => {
      isMounted = false;
    };
  }, [props.projectId]);

  return (
    <div className="workspace-loader-shell">
      <p className="workspace-data-status">{status}</p>
      <WorkspaceShell
        locale="zh-CN"
        defaultPromptFormat={projectPromptFormat}
        initialModelName={projectModelConfig?.modelName}
        initialProviderId={projectModelConfig?.providerId}
        projectId={workspaceProjectId}
        projectMetadata={projectMetadata}
        projectTitle={projectTitle}
        workspaceId={workspaceId}
      />
    </div>
  );
}
