'use client';

import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';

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

function formatUpdatedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '最近编辑时间未知';
  }

  return `最近编辑 ${date.toLocaleDateString('zh-CN')}`;
}

export default function RecentProjects() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [status, setStatus] = useState('正在读取最近项目');

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
      try {
        const nextProjects = await apiGet<ProjectRecord[]>('/api/projects?workspaceId=workspace_demo');

        if (!isMounted) {
          return;
        }

        setProjects(nextProjects);
        setStatus(nextProjects.length > 0 ? '项目数据已连接' : '暂无最近项目');
      } catch {
        if (isMounted) {
          setStatus('最近项目加载失败');
        }
      }
    }

    void loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <p className="inline-status">{status}</p>
      {projects.map((project) => (
        <a className="project-card" href={`/projects/${project.projectId}`} key={project.projectId}>
          <strong>{project.title}</strong>
          <p>{project.logline}</p>
          <small>
            {[project.projectType, project.visualStyle, project.targetPlatform].filter(Boolean).join(' · ') ||
              '导演项目设定待补充'}
          </small>
          <small>
            {[project.videoDuration, project.targetAudience, project.defaultModel].filter(Boolean).join(' · ') ||
              '输出模型待补充'}
          </small>
          <small>{project.productionStage} · {formatUpdatedAt(project.updatedAt)}</small>
        </a>
      ))}
    </>
  );
}
