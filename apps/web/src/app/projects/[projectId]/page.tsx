import { ProjectWorkspaceLoader } from '../../../components/projects/ProjectWorkspaceLoader';

export default async function ProjectWorkspacePage(props: { params: Promise<{ projectId: string }> }) {
  const params = await props.params;

  return <ProjectWorkspaceLoader projectId={params.projectId} />;
}
