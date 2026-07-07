import { PromptStudioPanel } from '../../components/prompt-studio/PromptStudioPanel';
import type { ModelProviderId } from '@aidir/core';

type PromptStudioSearchParams = Record<string, string | string[] | undefined>;

function firstSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function normalizeProviderId(value: string | undefined): ModelProviderId | undefined {
  if (value === 'openai' || value === 'deepseek' || value === 'mock') {
    return value;
  }

  return undefined;
}

function buildPromptStudioHref(searchParams: PromptStudioSearchParams) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    const firstValue = firstSearchParam(value);

    if (firstValue) {
      params.set(key, firstValue);
    }
  }

  const query = params.toString();
  return query ? `/prompt-studio?${query}` : '/prompt-studio';
}

export default async function PromptStudioPage(props: { searchParams?: Promise<PromptStudioSearchParams> }) {
  const searchParams = (await props.searchParams) ?? {};
  const workspaceId = firstSearchParam(searchParams.workspaceId);
  const projectId = firstSearchParam(searchParams.projectId);
  const projectTitle = firstSearchParam(searchParams.projectTitle);
  const shotId = firstSearchParam(searchParams.shotId);
  const createdBy = firstSearchParam(searchParams.createdBy);
  const providerId = normalizeProviderId(firstSearchParam(searchParams.providerId));
  const modelName = firstSearchParam(searchParams.modelName);
  const projectHref = projectId && projectId !== 'project_demo' ? `/projects/${projectId}` : '/projects/demo';
  const promptStudioHref = buildPromptStudioHref(searchParams);
  const panelProps = {
    ...(createdBy ? { createdBy } : {}),
    ...(modelName ? { modelName } : {}),
    ...(projectId ? { projectId } : {}),
    ...(projectTitle ? { projectTitle } : {}),
    ...(providerId ? { providerId } : {}),
    ...(shotId ? { shotId } : {}),
    ...(workspaceId ? { workspaceId } : {})
  };

  return (
    <main className="entry-shell">
      <aside className="entry-sidebar">
        <div className="brand-lockup">
          <span className="brand-mark">D</span>
          <strong>导演制片</strong>
        </div>
        <nav className="entry-nav" aria-label="全局入口">
          <a href="/">新建</a>
          <a href="/recent">最近</a>
          <a href={projectHref}>项目</a>
          <a className="active" href={promptStudioHref}>Prompt Studio</a>
          <a href="/skills">Skill库</a>
          <a href="/history">历史</a>
          <a href="/settings">设置</a>
        </nav>
      </aside>
      <PromptStudioPanel {...panelProps} />
    </main>
  );
}
