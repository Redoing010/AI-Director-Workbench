export type ProjectRecord = {
  projectId: string;
  workspaceId: string;
  title: string;
  logline: string;
  language: string;
  aspectRatio: string;
  productionStage: string;
};

export class MemoryProjectRepository {
  private projects = new Map<string, ProjectRecord>();

  create(input: { workspaceId: string; title: string; logline: string }): ProjectRecord {
    const project: ProjectRecord = {
      projectId: `project_${this.projects.size + 1}`,
      workspaceId: input.workspaceId,
      title: input.title,
      logline: input.logline,
      language: 'zh-CN',
      aspectRatio: '16:9',
      productionStage: 'script'
    };
    this.projects.set(project.projectId, project);
    return project;
  }

  find(projectId: string): ProjectRecord | null {
    return this.projects.get(projectId) ?? null;
  }
}
