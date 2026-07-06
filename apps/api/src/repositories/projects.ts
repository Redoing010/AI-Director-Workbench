import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type ProjectRecord = {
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

const demoProject: ProjectRecord = {
  projectId: 'project_demo',
  workspaceId: 'workspace_demo',
  title: 'TRACE（沉痕）',
  logline: '一个硬币把男人带回无法逃避的过去。',
  projectType: '电影短片',
  visualStyle: '蓝白冷调悬疑',
  targetPlatform: 'AI视频导演工作台',
  videoDuration: '60-90秒',
  targetAudience: '导演、编剧、AI视频创作者',
  defaultModel: 'gpt-5.4',
  language: 'zh-CN',
  aspectRatio: '16:9',
  productionStage: '导演制片',
  updatedAt: new Date('2026-07-05T00:00:00.000Z').toISOString()
};

export type ProjectRepository = {
  create(input: {
    workspaceId: string;
    title: string;
    logline: string;
    projectType?: string | undefined;
    visualStyle?: string | undefined;
    targetPlatform?: string | undefined;
    videoDuration?: string | undefined;
    targetAudience?: string | undefined;
    defaultModel?: string | undefined;
  }): ProjectRecord;
  list(workspaceId?: string): ProjectRecord[];
  find(projectId: string): ProjectRecord | null;
};

type CreateProjectInput = Parameters<ProjectRepository['create']>[0];

function nextProjectNumberFrom(projects: Iterable<ProjectRecord>): number {
  let maxProjectNumber = 0;

  for (const project of projects) {
    const match = /^project_(\d+)$/.exec(project.projectId);

    if (match) {
      maxProjectNumber = Math.max(maxProjectNumber, Number(match[1]));
    }
  }

  return maxProjectNumber + 1;
}

function createProjectRecord(input: CreateProjectInput, projectId: string): ProjectRecord {
  return {
    projectId,
    workspaceId: input.workspaceId,
    title: input.title,
    logline: input.logline,
    projectType: input.projectType ?? '短剧',
    visualStyle: input.visualStyle ?? '写实悬疑',
    targetPlatform: input.targetPlatform ?? '抖音 / 快手',
    videoDuration: input.videoDuration ?? '3-5分钟',
    targetAudience: input.targetAudience ?? '中文短剧观众',
    defaultModel: input.defaultModel ?? 'gpt-5.4',
    language: 'zh-CN',
    aspectRatio: '16:9',
    productionStage: '导演制片',
    updatedAt: new Date('2026-07-05T00:00:00.000Z').toISOString()
  };
}

function listProjects(projects: Map<string, ProjectRecord>, workspaceId?: string): ProjectRecord[] {
  return Array.from(projects.values())
    .filter((project) => !workspaceId || project.workspaceId === workspaceId)
    .reverse();
}

function findProject(projects: Map<string, ProjectRecord>, projectId: string): ProjectRecord | null {
  const canonicalProjectId = projectId === 'demo' ? demoProject.projectId : projectId;
  return projects.get(canonicalProjectId) ?? null;
}

export class MemoryProjectRepository implements ProjectRepository {
  private projects = new Map<string, ProjectRecord>([[demoProject.projectId, demoProject]]);
  private nextProjectNumber = 1;

  create(input: CreateProjectInput): ProjectRecord {
    const project = createProjectRecord(input, `project_${this.nextProjectNumber++}`);
    this.projects.set(project.projectId, project);
    return project;
  }

  list(workspaceId?: string): ProjectRecord[] {
    return listProjects(this.projects, workspaceId);
  }

  find(projectId: string): ProjectRecord | null {
    return findProject(this.projects, projectId);
  }
}

export class FileProjectRepository implements ProjectRepository {
  private readonly filePath: string;
  private projects: Map<string, ProjectRecord>;
  private nextProjectNumber: number;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'projects.json');
    this.projects = this.loadProjects();
    this.nextProjectNumber = nextProjectNumberFrom(this.projects.values());
  }

  create(input: {
    workspaceId: string;
    title: string;
    logline: string;
    projectType?: string | undefined;
    visualStyle?: string | undefined;
    targetPlatform?: string | undefined;
    videoDuration?: string | undefined;
    targetAudience?: string | undefined;
    defaultModel?: string | undefined;
  }): ProjectRecord {
    const project = createProjectRecord(input, `project_${this.nextProjectNumber++}`);
    this.projects.set(project.projectId, project);
    this.persist();
    return project;
  }

  list(workspaceId?: string): ProjectRecord[] {
    return listProjects(this.projects, workspaceId);
  }

  find(projectId: string): ProjectRecord | null {
    return findProject(this.projects, projectId);
  }

  private loadProjects(): Map<string, ProjectRecord> {
    if (!existsSync(this.filePath)) {
      const seededProjects = new Map<string, ProjectRecord>([[demoProject.projectId, demoProject]]);
      writeFileSync(this.filePath, JSON.stringify(Array.from(seededProjects.values()), null, 2));
      return seededProjects;
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as ProjectRecord[];
    const records = Array.isArray(parsed) ? parsed : [];
    const projects = new Map(records.map((project) => [project.projectId, project]));

    if (!projects.has(demoProject.projectId)) {
      projects.set(demoProject.projectId, demoProject);
    }

    return projects;
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(Array.from(this.projects.values()), null, 2));
  }
}
