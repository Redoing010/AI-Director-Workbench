// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { compilePromptPackage, runPromptPackageQa, sampleShotPackage } from '@aidir/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceShell } from '../src/components/workspace/WorkspaceShell';

const professionalAdviceFixture = {
  screenwriting: ['明确角色此刻想要什么、被什么阻碍，并把冲突落到一个可见动作终点。'],
  directing: ['镜头只保留一个主要动作，让观众看见情绪从压住到暴露的变化。'],
  cinematography: ['先确定光源方向和银幕方向，再选择推进、横移或静止观察。'],
  performance: ['用呼吸、视线停顿、手部微动作表达压力，不用解释性台词。'],
  storyboard: ['补充起幅、止幅、景别、运动路径、剪辑点和动作终点。'],
  aiVideo: ['把主体、动作、镜头、光源、空间、节奏、负面约束拆成稳定字段。']
};

function expectRegionText(region: HTMLElement, matcher: string | RegExp) {
  expect(within(region).getAllByText(matcher).length).toBeGreaterThan(0);
}

async function expectRegionTextAsync(region: HTMLElement, matcher: string | RegExp) {
  expect((await within(region).findAllByText(matcher)).length).toBeGreaterThan(0);
}

describe('WorkspaceShell', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders the Chinese four-column director workspace', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    expect(screen.getByRole('heading', { name: 'TRACE（沉痕）' })).toBeTruthy();
    expect(screen.getByText('新建')).toBeTruthy();
    expect(screen.getAllByText('导演制片').length).toBeGreaterThan(0);
    const projectStructure = screen.getByLabelText('项目结构');
    expect(within(projectStructure).getByRole('button', { name: '提示词交付' })).toBeTruthy();
    expect(screen.getByText('剧本依据')).toBeTruthy();
    expect(screen.getByText('通用模型')).toBeTruthy();
    expect(screen.getByText('Skill绑定')).toBeTruthy();
    expect(screen.getByText('Skill质量评估')).toBeTruthy();
    expect(screen.getByText('质量分 100')).toBeTruthy();
    expect(screen.getByText('升级建议')).toBeTruthy();
    expect(screen.getByText('优化版本')).toBeTruthy();
    expect(screen.getAllByText('generation_run').length).toBeGreaterThan(0);
    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(within(governancePanel).getByText('质量检查结果')).toBeTruthy();
    expect(within(governancePanel).getByText('提示词QA：passed')).toBeTruthy();
    expect(within(governancePanel).getByText('检查项：9')).toBeTruthy();
    expect(within(governancePanel).getByText(/输出格式：通用视频提示词、Runway 风格、Kling 风格/)).toBeTruthy();
    expect(within(governancePanel).getByText('模型配置：openai / gpt-5.4')).toBeTruthy();
    expect(within(governancePanel).getByText('Final video prompt fields are complete')).toBeTruthy();
    expect(screen.getAllByText('镜头执行包').length).toBeGreaterThan(0);
    expect(screen.getAllByText('当前镜头主产物').length).toBeGreaterThan(0);
    expect(screen.getAllByText('模型提示词包').length).toBeGreaterThan(0);
    expect(screen.getAllByText('执行包溯源').length).toBeGreaterThan(0);
    expect(screen.getAllByText('复盘结果').length).toBeGreaterThan(0);
    expect(screen.getByText('表演不对', { selector: 'strong' })).toBeTruthy();
    expect(screen.getByText('只重写表演字段，不改变镜头运动和轴线。')).toBeTruthy();
    expect(screen.getByText('最终提示词出口')).toBeTruthy();
    const executionPackageHeading = screen.getAllByText('镜头执行包')[0]!;
    const finalPromptHeading = screen.getByText('最终提示词出口');
    expect(Boolean(executionPackageHeading.compareDocumentPosition(finalPromptHeading) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(
      true
    );
    expect(screen.getByRole('button', { name: '输出当前镜头完整提示词' })).toBeTruthy();
    expect(screen.getAllByText('最终完整提示词').length).toBeGreaterThan(0);
    expect(screen.getByText('复制提示词')).toBeTruthy();
    expect(screen.getByText('视频提示词生成区')).toBeTruthy();
    expect(screen.getByRole('button', { name: '通用视频提示词' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Runway 风格' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Kling 风格' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pika 风格' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sora 风格' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Midjourney 视频风格' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '自定义模型风格' })).toBeTruthy();
    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    expectRegionText(finalPromptRegion, /【完整提示词｜shot_001】/);
    expectRegionText(finalPromptRegion, /Subject \/ 主体/);
    expectRegionText(finalPromptRegion, /Camera \/ 摄影机运动/);
    expectRegionText(finalPromptRegion, /Negative Prompt \/ 避免项/);
    expectRegionText(finalPromptRegion, /【视频模型执行包】/);
    expectRegionText(finalPromptRegion, /镜头边界：单镜头执行/);
    expectRegionText(finalPromptRegion, /【Blender预演合同】/);
    expectRegionText(finalPromptRegion, /coordinate_system: blender_default/);
    expect(within(finalPromptRegion).getByText('提示词QA: passed')).toBeTruthy();
    expect(within(finalPromptRegion).getByText('最终提示词QA明细')).toBeTruthy();
    expect(within(finalPromptRegion).getByText('Final video prompt fields are complete')).toBeTruthy();
    expect(within(finalPromptRegion).getByText('Final video prompt fields are specific and executable')).toBeTruthy();
    expect(screen.getByRole('link', { name: '设置' }).getAttribute('href')).toBe('/settings');
  });

  it('keeps the selected provider aligned to a supported model profile', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/user-preferences?workspaceId=workspace_demo&userId=user_demo') {
        await new Promise((resolve) => setTimeout(resolve, 0));

        return new Response(
          JSON.stringify({
            userPreferenceId: 'pref_workspace_demo_user_demo',
            workspaceId: 'workspace_demo',
            userId: 'user_demo',
            locale: 'zh-CN',
            defaultProviderId: 'deepseek',
            defaultModelName: 'gpt-5.4',
            defaultPromptFormat: 'kling',
            settings: {},
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/model-profiles') {
        return new Response(
          JSON.stringify([
            {
              modelProfileId: 'model_openai_gpt_54',
              providerId: 'openai',
              providerLabel: 'GPT',
              modelName: 'gpt-5.4',
              displayName: 'GPT 5.4',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['结构化导演分析', '最终提示词包'],
              supportedParameters: ['temperature', 'maxOutputTokens'],
              defaultParameters: { temperature: 0.35 },
              apiKeyEnvVar: 'OPENAI_API_KEY',
              apiKeyStatus: 'missing',
              enabled: true
            },
            {
              modelProfileId: 'model_deepseek_v3',
              providerId: 'deepseek',
              providerLabel: 'DeepSeek',
              modelName: 'deepseek-v3',
              displayName: 'DeepSeek V3',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['中文导演分析', '最终提示词包'],
              supportedParameters: ['temperature', 'maxOutputTokens'],
              defaultParameters: { temperature: 0.3 },
              apiKeyEnvVar: 'DEEPSEEK_API_KEY',
              apiKeyStatus: 'missing',
              enabled: true
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        projectMetadata={{
          projectType: '电影短片',
          visualStyle: '蓝白冷调悬疑',
          targetPlatform: 'AI视频导演工作台',
          videoDuration: '60-90秒',
          targetAudience: '导演、编剧、AI视频创作者',
          defaultModel: 'gpt-5.4'
        }}
      />
    );

    await waitFor(() => {
      expect((screen.getByLabelText('Provider') as HTMLSelectElement).value).toBe('deepseek');
      expect((screen.getByLabelText('Model') as HTMLSelectElement).value).toBe('deepseek-v3');
    }, { timeout: 3000 });
  });

  it('toggles the workspace chrome between Chinese and English', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.click(screen.getByRole('button', { name: '中文 / EN' }));

    expect(screen.getAllByText('Director Production').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'New' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Recent' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Projects' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Skills' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Settings' })).toBeTruthy();
    expect(screen.getByText('Project')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Director Production' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Script' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Prompt Delivery' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Characters' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'EN / 中文' }).getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'EN / 中文' }));

    expect(screen.getAllByText('导演制片').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: '新建' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '角色' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '中文 / EN' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('places the current-shot final prompt outlet before the long input analysis area', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const outlet = screen.getByLabelText('当前镜头完整提示词出口');
    const editor = screen.getByLabelText('内容输入区');
    const position = outlet.compareDocumentPosition(editor);

    expect(Boolean(position & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(within(outlet).getByText(/Subject、Character、Action、Performance、Blocking、Camera/)).toBeTruthy();
    expect(within(outlet).getByText(/Shot Type、Lens、Lighting、Environment、Mood、Visual Style、Pace、Continuity、Negative Prompt、Model-specific Notes/)).toBeTruthy();
  });

  it('exposes prompt delivery from the center workbench tabs', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const workbench = screen.getByLabelText('导演制片工作区');
    expect(within(workbench).getByRole('button', { name: '提示词交付' })).toBeTruthy();
  });

  it('links Prompt Studio with the selected project and shot context', () => {
    render(
      <WorkspaceShell
        createdBy="user_alive"
        initialModelName="deepseek-r1"
        initialProviderId="deepseek"
        locale="zh-CN"
        projectId="project_alive"
        projectTitle="ALIVE（生/爱）"
        shotId="shot_alive_001"
        workspaceId="workspace_alive"
      />
    );

    const promptStudioLink = screen.getByRole('link', { name: 'Prompt Studio' });
    const href = promptStudioLink.getAttribute('href') ?? '';

    expect(href).toContain('/prompt-studio?');
    expect(href).toContain('workspaceId=workspace_alive');
    expect(href).toContain('projectId=project_alive');
    expect(href).toContain('projectTitle=ALIVE');
    expect(href).toContain('shotId=shot_alive_001');
    expect(href).toContain('providerId=deepseek');
    expect(href).toContain('modelName=deepseek-r1');
    expect(href).toContain('createdBy=user_alive');
  });

  it('shows scene, beat, and shot counts in the project structure rail', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const structureSummary = screen.getByLabelText('项目结构摘要');
    expect(within(structureSummary).getByText('场次 1')).toBeTruthy();
    expect(within(structureSummary).getByText('节拍 3')).toBeTruthy();
    expect(within(structureSummary).getByText('镜头 3')).toBeTruthy();
  });

  it('marks the current-shot prompt outlet as the final director delivery step', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const outlet = screen.getByLabelText('当前镜头完整提示词出口');
    expect(within(outlet).getByRole('heading', { name: '最后一步：根据当前镜头输出完整提示词' })).toBeTruthy();
    expect(within(outlet).getByText(/不生成图片或视频/)).toBeTruthy();

    const delivery = screen.getByLabelText('最终完整提示词');
    expect(within(delivery).getByRole('heading', { name: '最后根据镜头输出完整提示词' })).toBeTruthy();
  });

  it('labels the final prompt body as current-shot final delivery before generation', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const finalPromptBody = screen.getByLabelText('当前镜头最终完整提示词正文');
    expect(within(finalPromptBody).getByRole('heading', { name: '当前镜头最终完整提示词正文' })).toBeTruthy();
    expect(
      within(finalPromptBody).getByText(/这已经是根据当前镜头编译出的最终交付正文/)
    ).toBeTruthy();
    expect(within(finalPromptBody).queryByText(/当前为本地预览/)).toBeNull();
    expect(within(finalPromptBody).queryByText(/点击生成后，这里会替换为当前镜头的最终完整提示词正文/)).toBeNull();
  });

  it('shows the selected shot complete prompt directly in the top final-output outlet', () => {
    const currentShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_top_final_prompt',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '顶部最终输出模块必须直接展示当前镜头的完整提示词正文。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '摄影机从左侧门框后缓慢推入，停在角色压住呼吸的半侧脸。'
        }
      }
    };

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_top_final_prompt"
        shotPackage={currentShotPackage}
      />
    );

    const outlet = screen.getByLabelText('当前镜头完整提示词出口');
    expect(within(outlet).getByRole('heading', { name: '当前镜头最终提示词交付正文' })).toBeTruthy();
    expect(within(outlet).getByText(/【完整提示词｜shot_top_final_prompt】/)).toBeTruthy();
    expect(within(outlet).getByText(/顶部最终输出模块必须直接展示当前镜头的完整提示词正文/)).toBeTruthy();
    expect(within(outlet).getByText(/摄影机从左侧门框后缓慢推入/)).toBeTruthy();
    expect(within(outlet).getByText(/Subject \/ 主体/)).toBeTruthy();
    expect(within(outlet).getByText(/Negative Prompt \/ 避免项/)).toBeTruthy();
    expect(within(outlet).getByRole('button', { name: '复制顶部完整提示词' })).toBeTruthy();
  });

  it('passes project context into the current-shot final prompt package', async () => {
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_001',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '项目上下文必须参与当前镜头最终提示词生成。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(apiShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:input_content_project_context',
      targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (
        url === '/api/model-profiles' ||
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents') {
        expect(body.rawText).toContain('项目类型：广告片');
        expect(body.rawText).toContain('视觉风格：蓝白科技写实');
        expect(body.rawText).toContain('目标平台：Seedance');
        expect(body.rawText).toContain('目标受众：企业主理人');
        expect(body.metadata.projectContext).toEqual({
          projectType: '广告片',
          visualStyle: '蓝白科技写实',
          targetPlatform: 'Seedance',
          videoDuration: '45秒',
          targetAudience: '企业主理人',
          defaultModel: 'gpt-5.4'
        });

        return new Response(JSON.stringify({ inputContentId: 'input_content_project_context' }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (url === '/api/shots/shot_001/generate-package') {
        expect(body.parameters.projectContext).toEqual({
          projectType: '广告片',
          visualStyle: '蓝白科技写实',
          targetPlatform: 'Seedance',
          videoDuration: '45秒',
          targetAudience: '企业主理人',
          defaultModel: 'gpt-5.4'
        });

        return new Response(
          JSON.stringify({
            jobId: 'job_project_context_package',
            status: 'queued',
            generationRunId: 'run_project_context_package',
            inputHash: 'input_hash',
            outputHash: 'output_hash',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/prompt-package') {
        expect(body.parameters.projectContext).toEqual({
          projectType: '广告片',
          visualStyle: '蓝白科技写实',
          targetPlatform: 'Seedance',
          videoDuration: '45秒',
          targetAudience: '企业主理人',
          defaultModel: 'gpt-5.4'
        });

        return new Response(
          JSON.stringify({
            jobId: 'job_project_context_prompt',
            generationRunId: 'run_project_context_prompt',
            inputHash: 'prompt_input_hash',
            outputHash: 'prompt_output_hash',
            promptPackage: apiPromptPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts') {
        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_project_context',
            projectId: 'project_demo',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectMetadata={{
          projectType: '广告片',
          visualStyle: '蓝白科技写实',
          targetPlatform: 'Seedance',
          videoDuration: '45秒',
          targetAudience: '企业主理人',
          defaultModel: 'gpt-5.4'
        }}
        projectTitle="TRACE（沉痕）"
      />
    );

    expect(within(screen.getByLabelText('镜头治理栏')).getByText('广告片 · 蓝白科技写实 · Seedance')).toBeTruthy();
    expect(screen.getByText('45秒 · 企业主理人 · gpt-5.4')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '生成当前镜头完整提示词' }));

    const finalPromptBody = await screen.findByLabelText('当前镜头最终完整提示词正文');
    expect(within(finalPromptBody).getByText(/【完整提示词｜shot_001】/)).toBeTruthy();
    expect(await screen.findByText('generated_prompt_project_context')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/shots/shot_001/prompt-package', expect.objectContaining({ method: 'POST' }));
  });

  it('provides Chinese input templates for common creative materials', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const editor = screen.getByLabelText('内容输入区');
    expect(within(editor).getByText('输入模板')).toBeTruthy();
    expect(within(editor).getByRole('button', { name: '剧本模板' })).toBeTruthy();
    expect(within(editor).getByRole('button', { name: '分镜模板' })).toBeTruthy();
    expect(within(editor).getByRole('button', { name: '人物设定模板' })).toBeTruthy();
    expect(within(editor).getByRole('button', { name: '场景设定模板' })).toBeTruthy();
    expect(within(editor).getByRole('button', { name: '视频需求模板' })).toBeTruthy();
    expect(within(editor).getByRole('button', { name: '已有提示词模板' })).toBeTruthy();

    fireEvent.click(within(editor).getByRole('button', { name: '人物设定模板' }));

    const input = screen.getByLabelText('创作内容输入') as HTMLTextAreaElement;
    expect(input.value).toContain('人物设定：');
    expect(input.value).toContain('表演细节：');
    expect(input.value).toContain('镜头目标：');
    expect(within(screen.getByLabelText('输入分析结果')).getByText('人物设定')).toBeTruthy();
    expect(screen.getByText('已套用人物设定模板 · 可直接补充细节')).toBeTruthy();
  });

  it('shows the final shot prompt template in the right governance panel', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/prompt-templates?taskType=prompt_package&status=active') {
        return new Response(
          JSON.stringify([
            {
              promptTemplateId: 'template_prompt_package_v1',
              workspaceId: 'workspace_demo',
              name: '镜头完整提示词模板',
              category: 'prompt_package',
              taskType: 'prompt_package',
              targetModelFamily: 'text_to_video_prompt_package',
              templateText:
                'Subject / 主体：{{subject}}\nPerformance / 表演方式：{{performance}}\nCamera / 摄影机运动：{{camera}}\nNegative Prompt / 避免项：{{negativePrompt}}',
              variables: ['subject', 'performance', 'camera', 'negativePrompt'],
              qualityCriteria: ['真实光源', '动作终点明确'],
              status: 'active',
              version: 1,
              createdBy: 'system',
              createdAt: '2026-07-05T00:00:00.000Z',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/model-profiles' ||
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(await within(governancePanel).findByText('提示词模板')).toBeTruthy();
    expect(within(governancePanel).getByText('镜头完整提示词模板')).toBeTruthy();
    expect(within(governancePanel).getByText('template_prompt_package_v1 · v1')).toBeTruthy();
    expect(within(governancePanel).getByText('变量：subject、performance、camera、negativePrompt')).toBeTruthy();
    expect(within(governancePanel).getByText('质量：真实光源、动作终点明确')).toBeTruthy();
  });

  it('shows a right-panel current-shot complete prompt preview before generation', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    const finalPromptOutlet = within(governancePanel).getByLabelText('右侧完整提示词预览');

    expect(within(finalPromptOutlet).getByText('右侧当前镜头完整提示词预览')).toBeTruthy();
    expect(within(finalPromptOutlet).getByText('本地镜头预览 · 尚未写入 generation_run')).toBeTruthy();
    expect(within(finalPromptOutlet).getByText(/【完整提示词｜shot_001】/)).toBeTruthy();
    expect(within(finalPromptOutlet).getByText(/Subject \/ 主体/)).toBeTruthy();
    expect(within(finalPromptOutlet).getByText(/Negative Prompt \/ 避免项/)).toBeTruthy();
    expect(within(finalPromptOutlet).getByRole('button', { name: '复制右侧完整提示词' })).toBeTruthy();
  });

  it('applies saved user preferences to the workspace provider, model, and default prompt format', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/user-preferences?workspaceId=workspace_demo&userId=user_demo') {
        return new Response(
          JSON.stringify({
            userPreferenceId: 'pref_workspace_demo_user_demo',
            workspaceId: 'workspace_demo',
            userId: 'user_demo',
            locale: 'zh-CN',
            defaultProviderId: 'deepseek',
            defaultModelName: 'deepseek-v3',
            defaultPromptFormat: 'sora',
            settings: {},
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/model-profiles') {
        return new Response(
          JSON.stringify([
            {
              modelProfileId: 'model_openai_gpt_54',
              providerId: 'openai',
              providerLabel: 'GPT',
              modelName: 'gpt-5.4',
              displayName: 'GPT 5.4',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['结构化导演分析', '最终提示词包'],
              supportedParameters: ['temperature', 'maxOutputTokens'],
              defaultParameters: { temperature: 0.35 },
              apiKeyEnvVar: 'OPENAI_API_KEY',
              apiKeyStatus: 'missing',
              enabled: true
            },
            {
              modelProfileId: 'model_deepseek_v3',
              providerId: 'deepseek',
              providerLabel: 'DeepSeek',
              modelName: 'deepseek-v3',
              displayName: 'DeepSeek V3',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['中文导演分析', '最终提示词包'],
              supportedParameters: ['temperature', 'maxOutputTokens'],
              defaultParameters: { temperature: 0.3 },
              apiKeyEnvVar: 'DEEPSEEK_API_KEY',
              apiKeyStatus: 'missing',
              enabled: true
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/shots/shot_001/generate-package') {
        expect(body.providerId).toBe('deepseek');
        expect(body.modelName).toBe('deepseek-v3');

        return new Response(
          JSON.stringify({
            jobId: 'job_preference_package',
            status: 'queued',
            generationRunId: 'run_preference_package',
            inputHash: 'input_hash',
            outputHash: 'output_hash',
            package: sampleShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/prompt-package') {
        expect(body.providerId).toBe('deepseek');
        expect(body.modelName).toBe('deepseek-v3');
        expect(body.targetFormats[0]).toBe('sora');
        expect(body.targetFormats).toEqual([
          'sora',
          'general',
          'runway',
          'kling',
          'pika',
          'midjourney_video',
          'custom'
        ]);

        return new Response(
          JSON.stringify({
            jobId: 'job_preference_prompt',
            generationRunId: 'run_preference_prompt',
            inputHash: 'prompt_input_hash',
            outputHash: 'prompt_output_hash',
            promptPackage: compilePromptPackage(sampleShotPackage, {
              targetModelName: 'deepseek-v3',
              seedHint: 'snapshot:snapshot_001',
              targetFormats: body.targetFormats
            })
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(await within(governancePanel).findByDisplayValue('DeepSeek')).toBeTruthy();
    expect(within(governancePanel).getByDisplayValue('DeepSeek V3')).toBeTruthy();
    expect(await within(screen.getByLabelText('镜头最终提示词交付')).findByText('模型：deepseek-v3')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sora 风格' }).getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(within(governancePanel).getByRole('button', { name: '重跑镜头包并输出完整提示词' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    expect(await within(finalPromptRegion).findByText(/目标模型：text_to_video_prompt_package \/ deepseek-v3/)).toBeTruthy();
    expect(await within(finalPromptRegion).findByText(/【当前模型格式｜Sora 风格】/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/user-preferences?workspaceId=workspace_demo&userId=user_demo', expect.objectContaining({ cache: 'no-store' }));
  });

  it('switches the visible video model prompt when a format tab is selected', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const formatPanel = screen.getByLabelText('视频提示词生成区');
    expect(within(formatPanel).getByText(/【Kling 风格】/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Sora 风格' }));

    expect(within(formatPanel).getByText(/【Sora 风格】/)).toBeTruthy();
    expect(within(formatPanel).getByText(/A coherent single cinematic shot/)).toBeTruthy();
  });

  it('renders the final prompt from the provided current shot production package', () => {
    const currentShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_current_ui',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '当前 UI 镜头要表现角色听见钥匙声后的防御反应。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '手持近景从门把手旁横移到角色侧脸。'
        }
      }
    };

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" shotPackage={currentShotPackage} />);

    const finalPrompt = screen.getByLabelText('最终完整提示词');
    expectRegionText(finalPrompt, /【完整提示词｜shot_current_ui】/);
    expectRegionText(finalPrompt, /当前 UI 镜头要表现角色听见钥匙声后的防御反应/);
    expectRegionText(finalPrompt, /手持近景从门把手旁横移到角色侧脸/);
  });

  it('surfaces a shot-level final prompt delivery module for the selected shot', () => {
    const currentShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_delivery_010',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '最终交付必须按照当前镜头输出一版可直接执行的完整提示词。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '镜头从左侧文件柜旁推入，停在角色拿起信封的手上。'
        }
      }
    };

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_delivery_010"
        shotPackage={currentShotPackage}
      />
    );

    const deliveryModule = screen.getByLabelText('镜头最终提示词交付');
    expect(within(deliveryModule).getByRole('heading', { name: '最后根据镜头输出完整提示词' })).toBeTruthy();
    expect(within(deliveryModule).getByText('当前镜头：S01-01 门前停顿')).toBeTruthy();
    expect(within(deliveryModule).getByText('镜头ID：shot_delivery_010')).toBeTruthy();
    expect(within(deliveryModule).getByText('模型：gpt-5.4')).toBeTruthy();

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    expectRegionText(finalPromptRegion, /最终交付必须按照当前镜头输出一版可直接执行的完整提示词/);
    expectRegionText(finalPromptRegion, /镜头从左侧文件柜旁推入/);

    const shotFieldPrompt = within(finalPromptRegion).getByLabelText('当前镜头字段化完整提示词');
    expect(within(shotFieldPrompt).getByRole('heading', { name: '当前镜头字段化完整提示词' })).toBeTruthy();
    [
      'Subject / 主体',
      'Character / 角色',
      'Action / 动作',
      'Performance / 表演方式',
      'Blocking / 演员调度',
      'Camera / 摄影机运动',
      'Shot Type / 景别',
      'Lens / 镜头语言',
      'Lighting / 灯光',
      'Environment / 场景',
      'Mood / 情绪',
      'Visual Style / 视觉风格',
      'Pace / 节奏',
      'Continuity / 连贯性',
      'Negative Prompt / 避免项',
      'Model-specific Notes / 模型适配说明'
    ].forEach((label) => {
      expect(within(shotFieldPrompt).getByText(label)).toBeTruthy();
    });
  });

  it('surfaces the pipeline final prompt handoff for the selected shot', () => {
    const currentShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_pipeline_prompt',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '流水线最后一步必须根据当前镜头输出完整可执行提示词。'
        },
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '演员压住呼吸，手指停在辞职信边缘，眼神只扫一次背面的签名。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '中近景从桌沿缓慢推进到手指和签名之间的压力点。'
        },
        lightingPlan: {
          ...sampleShotPackage.sections.lightingPlan,
          content: '冷色顶灯和窗外雨夜反射形成主光，签名纸面只保留真实漫反射。'
        }
      }
    };

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_pipeline_prompt"
        shotPackage={currentShotPackage}
      />
    );

    const pipeline = screen.getByLabelText('逐镜头导演流水线');
    const handoff = within(pipeline).getByLabelText('流水线最终完整提示词交付');

    expect(within(handoff).getByRole('heading', { name: '最终完整提示词' })).toBeTruthy();
    expect(within(handoff).getByText('镜头ID：shot_pipeline_prompt')).toBeTruthy();
    expect(within(handoff).getByText('Prompt Package：prompt_shot_pipeline_prompt')).toBeTruthy();
    expect(within(handoff).getByText('模型：gpt-5.4')).toBeTruthy();
    expect(within(handoff).getByText('QA：passed')).toBeTruthy();
    expect(within(handoff).getByText(/Subject、Performance、Blocking、Camera、Lighting、Continuity、Negative Prompt/)).toBeTruthy();
    expect(within(handoff).getByRole('button', { name: '按此镜头生成完整提示词' })).toBeTruthy();
  });

  it('exports the current final prompt package as Markdown and JSON from Prompt Studio', async () => {
    const currentShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_export_ui',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '导出功能必须输出当前镜头的最终完整提示词。'
        }
      }
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (
        url === '/api/model-profiles' ||
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/shots/shot_export_ui/prompt-package/export') {
        expect(body.promptPackage.promptPackageId).toBe('prompt_shot_export_ui');
        expect(body.promptPackage.chinesePrompt).toContain('导出功能必须输出当前镜头的最终完整提示词');

        if (body.format === 'markdown') {
          return new Response('# 最终完整提示词 prompt_shot_export_ui\n\nSubject / 主体：导出镜头', {
            status: 200,
            headers: { 'content-type': 'text/markdown' }
          });
        }

        return new Response('{"promptPackageId":"prompt_shot_export_ui","shotId":"shot_export_ui"}', {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_export_ui"
        shotPackage={currentShotPackage}
      />
    );
    const createObjectUrl = vi.fn(() => 'blob:prompt-export');
    const revokeObjectUrl = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectUrl });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectUrl });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    fireEvent.click(within(finalPromptRegion).getByRole('button', { name: '导出 Markdown' }));

    const exportPreview = await screen.findByLabelText('完整提示词导出预览');
    expect(within(exportPreview).getByText('Markdown 已导出')).toBeTruthy();
    expect(within(exportPreview).getByText(/# 最终完整提示词 prompt_shot_export_ui/)).toBeTruthy();
    fireEvent.click(within(exportPreview).getByRole('button', { name: '下载导出文件' }));
    expect(createObjectUrl).toHaveBeenCalledWith(expect.any(Blob));
    expect(clickSpy).toHaveBeenCalled();
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:prompt-export');

    fireEvent.click(within(finalPromptRegion).getByRole('button', { name: '导出 JSON' }));

    expect(await within(exportPreview).findByText('JSON 已导出')).toBeTruthy();
    expect(within(exportPreview).getByText(/"promptPackageId":"prompt_shot_export_ui"/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_export_ui/prompt-package/export',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('copies and exports the selected model-specific prompt format from Prompt Studio', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const createObjectUrl = vi.fn(() => 'blob:model-format-export');
    const revokeObjectUrl = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectUrl });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectUrl });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (
        url === '/api/model-profiles' ||
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" shotId="shot_format_delivery" />);

    const formatPanel = screen.getByLabelText('视频提示词生成区');
    fireEvent.click(within(formatPanel).getByRole('button', { name: 'Kling 风格' }));
    fireEvent.click(within(formatPanel).getByRole('button', { name: '复制当前模型格式' }));

    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('【Kling 风格】'));
    expect(await within(formatPanel).findByText('已复制 Kling 风格提示词')).toBeTruthy();

    fireEvent.click(within(formatPanel).getByRole('button', { name: '导出当前模型格式' }));

    const exportPreview = await screen.findByLabelText('完整提示词导出预览');
    expect(within(exportPreview).getByText('Kling 风格已导出')).toBeTruthy();
    expect(within(exportPreview).getByText(/【Kling 风格】/)).toBeTruthy();
    fireEvent.click(within(exportPreview).getByRole('button', { name: '下载导出文件' }));
    expect(createObjectUrl).toHaveBeenCalledWith(expect.any(Blob));
    expect(clickSpy).toHaveBeenCalled();
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:model-format-export');
  });

  it('saves the selected model-specific prompt format into prompt history', async () => {
    let savedPrompt: Record<string, unknown> | null = null;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify(savedPrompt ? [savedPrompt] : []), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (
        url === '/api/model-profiles' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        expect(body.promptPackageId).toBe('prompt_shot_format_history_kling');
        expect(body.generationRunId).toBe('model_format_shot_format_history_kling');
        expect(body.modelFormats).toHaveLength(1);
        expect(body.modelFormats[0].format).toBe('kling');
        expect(body.chinesePrompt).toContain('【Kling 风格】');
        expect(body.chinesePrompt).not.toContain('【完整提示词｜shot_format_history】');

        savedPrompt = {
          generatedPromptId: 'generated_prompt_kling_format',
          projectId: 'project_demo',
          createdAt: '2026-07-05T00:00:00.000Z',
          deliveryStatus: 'draft',
          ...body
        };

        return new Response(JSON.stringify(savedPrompt), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" shotId="shot_format_history" />);

    const formatPanel = screen.getByLabelText('视频提示词生成区');
    fireEvent.click(within(formatPanel).getByRole('button', { name: 'Kling 风格' }));
    fireEvent.click(within(formatPanel).getByRole('button', { name: '保存当前模型格式版本' }));

    expect(await within(formatPanel).findByText('Kling 风格版本已保存')).toBeTruthy();
    const studioVersionRegion = await screen.findByLabelText('Prompt Studio版本');
    expect(await within(studioVersionRegion).findByText('generated_prompt_kling_format')).toBeTruthy();
    expect(within(studioVersionRegion).getByText('模型格式版本 · Kling 风格')).toBeTruthy();
    const governanceHistoryRegion = screen.getByLabelText('提示词历史版本');
    expect(within(governanceHistoryRegion).getByText('模型格式版本 · Kling 风格')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/generated-prompts',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('surfaces a visible current-shot final prompt outlet and runs the same prompt workflow', async () => {
    const currentShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_visible_outlet',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '显式出口必须让用户看到当前镜头会输出完整视频提示词。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '从门框外缓慢推进到角色压住呼吸的侧脸。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(currentShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:input_content_shot_visible_outlet'
    });
    const phase2ExecutionPackageSpy = vi.fn();
    const phase2ModelPromptPackageSpy = vi.fn();
    const phase2GenerationRunSpy = vi.fn();
    const phase2GeneratedPromptSpy = vi.fn();

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.workspaceId).toBe('workspace_demo');
        expect(body.createdBy).toBe('user_demo');
        expect(body.contentKind).toBe('storyboard');
        expect(body.title).toBe('当前镜头生成依据 · shot_visible_outlet');
        expect(body.rawText).toContain('显式出口必须让用户看到当前镜头会输出完整视频提示词。');
        expect(body.rawText).toContain('从门框外缓慢推进到角色压住呼吸的侧脸。');
        expect(body.metadata).toMatchObject({
          shotId: 'shot_visible_outlet',
          providerId: 'openai',
          modelName: 'gpt-5.4',
          source: 'shot_final_prompt'
        });

        return new Response(
          JSON.stringify({ inputContentId: 'input_content_shot_visible_outlet' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_visible_outlet/generate-package') {
        expect(body.inputSnapshotId).toBe('input_content_shot_visible_outlet');
        return new Response(
          JSON.stringify({
            jobId: 'job_visible_outlet_package',
            status: 'succeeded',
            generationRunId: 'run_visible_outlet_package',
            inputHash: 'input_hash_visible_outlet_package',
            outputHash: 'output_hash_visible_outlet_package',
            package: currentShotPackage
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_visible_outlet/final-prompt') {
        expect(body.inputSnapshotId).toBe('input_content_shot_visible_outlet');
        expect(body.productionPackage).toMatchObject({
          shotId: 'shot_visible_outlet'
        });
        return new Response(
          JSON.stringify({
            jobId: 'job_visible_outlet_prompt',
            generationRunId: 'run_visible_outlet_prompt',
            inputHash: 'input_hash_visible_outlet_prompt',
            outputHash: 'output_hash_visible_outlet_prompt',
            promptPackage: apiPromptPackage,
            executionPackage: {
              executionPackageId: 'execution_package_visible_outlet',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_visible_outlet',
              qaStatus: 'passed'
            },
            modelPromptPackage: {
              modelPromptPackageId: 'model_prompt_package_visible_outlet',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_visible_outlet',
              executionPackageId: 'execution_package_visible_outlet',
              modelName: 'gpt-5.4',
              finalPrompt: apiPromptPackage.chinesePrompt
            },
            generatedPrompt: {
              generatedPromptId: 'generated_prompt_visible_outlet',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_visible_outlet',
              promptPackageId: apiPromptPackage.promptPackageId,
              modelPromptPackageId: 'model_prompt_package_visible_outlet',
              generationRunId: 'run_visible_outlet_prompt',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: apiPromptPackage.targetModelFamily,
              chinesePrompt: apiPromptPackage.chinesePrompt,
              modelFormats: apiPromptPackage.modelFormats,
              skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
              lockedPromptFields: [],
              qaStatus: 'passed',
              qaReportId: null,
              qaSummary: [],
              deliveryStatus: 'final',
              createdAt: '2026-07-07T00:00:00.000Z'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/shots/shot_visible_outlet/execution-packages') {
        phase2ExecutionPackageSpy(body);
        return new Response(JSON.stringify({ error: 'server_final_prompt_should_own_execution_package' }), {
          status: 500
        });
      }

      if (url === '/api/projects/project_demo/shots/shot_visible_outlet/model-prompt-packages') {
        phase2ModelPromptPackageSpy(body);
        return new Response(JSON.stringify({ error: 'server_final_prompt_should_own_model_prompt_package' }), {
          status: 500
        });
      }

      if (url === '/api/generation-runs' && init?.method === 'POST') {
        phase2GenerationRunSpy(body);
        return new Response(JSON.stringify({ error: 'server_final_prompt_should_own_generation_run' }), { status: 500 });
      }

      if (url === '/api/generated-prompts' && init?.method === 'POST') {
        phase2GeneratedPromptSpy(body);
        return new Response(JSON.stringify({ error: 'server_final_prompt_should_own_generated_prompt' }), {
          status: 500
        });
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        return new Response(JSON.stringify({ error: 'final_prompt_endpoint_should_save_history' }), { status: 500 });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_visible_outlet"
        shotPackage={currentShotPackage}
      />
    );

    const outlet = screen.getByLabelText('当前镜头完整提示词出口');
    expect(within(outlet).getByText('最后一步：根据当前镜头输出完整提示词')).toBeTruthy();
    expect(within(outlet).getByText(/Subject、Performance、Blocking、Camera、Lighting/)).toBeTruthy();

    fireEvent.click(within(outlet).getByRole('button', { name: '生成当前镜头完整提示词' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /显式出口必须让用户看到当前镜头会输出完整视频提示词/);
    expectRegionText(finalPromptRegion, /从门框外缓慢推进到角色压住呼吸的侧脸/);
    expect(await screen.findByText('generated_prompt_visible_outlet')).toBeTruthy();
    expect(screen.getByText('execution_package_visible_outlet')).toBeTruthy();
    expect(screen.getByText('model_prompt_package_visible_outlet')).toBeTruthy();
    expect(await screen.findByText('skillIds: 3 · inputSnapshotId: input_content_shot_visible_outlet')).toBeTruthy();
    expect(phase2ExecutionPackageSpy).not.toHaveBeenCalled();
    expect(phase2ModelPromptPackageSpy).not.toHaveBeenCalled();
    expect(phase2GenerationRunSpy).not.toHaveBeenCalled();
    expect(phase2GeneratedPromptSpy).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_visible_outlet/final-prompt',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('outputs the final prompt directly from the current shot package without regenerating the package', async () => {
    const currentShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_direct_final_only',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '独立最终出口必须只根据当前镜头包输出完整提示词。'
        },
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '演员在门前短促吸气，手指停在门把手前三厘米。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '中近景从门框阴影后推到手指停顿处。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(currentShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:input_content_direct_final_only'
    });
    const generatePackageSpy = vi.fn();
    const phase2ExecutionPackageSpy = vi.fn();
    const phase2ModelPromptPackageSpy = vi.fn();
    const phase2GenerationRunSpy = vi.fn();
    const phase2GeneratedPromptSpy = vi.fn();
    const reviewResultSpy = vi.fn();
    const reviewIterationVersionSpy = vi.fn();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (
        url === '/api/model-profiles' ||
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.title).toBe('当前镜头生成依据 · shot_direct_final_only');
        expect(body.rawText).toContain('独立最终出口必须只根据当前镜头包输出完整提示词。');
        expect(body.metadata.source).toBe('shot_final_prompt');

        return new Response(
          JSON.stringify({ inputContentId: 'input_content_direct_final_only' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/shots/shot_direct_final_only/execution-packages') {
        phase2ExecutionPackageSpy(body);
        return new Response(JSON.stringify({ error: 'server_final_prompt_should_own_execution_package' }), {
          status: 500
        });
      }

      if (url === '/api/projects/project_demo/shots/shot_direct_final_only/model-prompt-packages') {
        phase2ModelPromptPackageSpy(body);
        return new Response(JSON.stringify({ error: 'server_final_prompt_should_own_model_prompt_package' }), {
          status: 500
        });
      }

      if (url === '/api/generation-runs' && init?.method === 'POST') {
        phase2GenerationRunSpy(body);
        return new Response(JSON.stringify({ error: 'server_final_prompt_should_own_generation_run' }), { status: 500 });
      }

      if (url === '/api/generated-prompts' && init?.method === 'POST') {
        phase2GeneratedPromptSpy(body);
        return new Response(JSON.stringify({ error: 'server_final_prompt_should_own_generated_prompt' }), {
          status: 500
        });
      }

      if (url === '/api/projects/project_demo/shots/shot_direct_final_only/review-results' && init?.method === 'POST') {
        reviewResultSpy(body);
        expect(body.workspaceId).toBe('workspace_demo');
        expect(body.executionPackageId).toBe('execution_package_direct_final');
        expect(body.modelPromptPackageId).toBe('model_prompt_package_direct_final');
        expect(body.findings).toEqual([
          {
            code: 'wrong_camera',
            label: '镜头不对',
            message: '镜头运动或景别没有服务戏剧目标。'
          }
        ]);
        expect(body.recommendations).toEqual(['只重写景别、机位、运动和轴线。']);

        return new Response(
          JSON.stringify({
            reviewResultId: 'review_result_direct_final',
            workspaceId: 'workspace_demo',
            projectId: 'project_demo',
            shotId: 'shot_direct_final_only',
            createdAt: '2026-07-07T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        reviewIterationVersionSpy(body);
        expect(body.generationRunId).toBe('run_direct_final_only');
        expect(body.versionSource).toBe('manual_edit');
        expect(body.editedFromPromptPackageId).toBe(apiPromptPackage.promptPackageId);
        expect(body.editedPromptFields).toEqual(['camera', 'shotType', 'lens', 'continuity']);
        expect(body.editSummary).toEqual(['复盘失败类型：镜头不对；下一版建议：只重写景别、机位、运动和轴线。']);
        expect(body.promptStructure.camera).toContain('复盘修正');
        expect(body.promptStructure.shotType).toContain('复盘修正');
        expect(body.promptStructure.lens).toContain('复盘修正');
        expect(body.promptStructure.continuity).toContain('复盘修正');
        expect(body.promptStructure.performance).toBe(apiPromptPackage.videoPromptFields.performance);
        expect(body.chinesePrompt).toContain('独立最终出口必须只根据当前镜头包输出完整提示词。');
        expect(body.chinesePrompt).toContain('Camera / 摄影机运动：复盘修正');

        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_review_iteration',
            workspaceId: 'workspace_demo',
            projectId: 'project_demo',
            shotId: 'shot_direct_final_only',
            promptPackageId: body.promptPackageId,
            generationRunId: body.generationRunId,
            createdAt: '2026-07-07T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_direct_final_only/generate-package') {
        generatePackageSpy();
        return new Response(JSON.stringify({ error: 'generate_package_should_not_run' }), { status: 500 });
      }

      if (url === '/api/shots/shot_direct_final_only/final-prompt') {
        expect(body.inputSnapshotId).toBe('input_content_direct_final_only');
        expect(body.parameters.workflow).toBe('shot_to_final_prompt');
        expect(body.productionPackage).toMatchObject({
          shotId: 'shot_direct_final_only',
          sections: {
            directorAnalysis: {
              content: '独立最终出口必须只根据当前镜头包输出完整提示词。'
            }
          }
        });

        return new Response(
          JSON.stringify({
            jobId: 'job_direct_final_only',
            generationRunId: 'run_direct_final_only',
            inputHash: 'input_hash_direct_final_only',
            outputHash: 'output_hash_direct_final_only',
            promptPackage: apiPromptPackage,
            executionPackage: {
              executionPackageId: 'execution_package_direct_final',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_direct_final_only',
              qaStatus: 'passed'
            },
            modelPromptPackage: {
              modelPromptPackageId: 'model_prompt_package_direct_final',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_direct_final_only',
              executionPackageId: 'execution_package_direct_final',
              modelName: 'gpt-5.4',
              finalPrompt: apiPromptPackage.chinesePrompt
            },
            generatedPrompt: {
              generatedPromptId: 'generated_prompt_direct_final_only',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_direct_final_only',
              promptPackageId: apiPromptPackage.promptPackageId,
              modelPromptPackageId: 'model_prompt_package_direct_final',
              generationRunId: 'run_direct_final_only',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: apiPromptPackage.targetModelFamily,
              chinesePrompt: apiPromptPackage.chinesePrompt,
              modelFormats: apiPromptPackage.modelFormats,
              skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
              lockedPromptFields: [],
              qaStatus: 'passed',
              qaReportId: null,
              qaSummary: [],
              deliveryStatus: 'final',
              createdAt: '2026-07-07T00:00:00.000Z'
            }
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_direct_final_only"
        shotPackage={currentShotPackage}
      />
    );

    const outlet = screen.getByLabelText('当前镜头完整提示词出口');
    fireEvent.click(within(outlet).getByRole('button', { name: '只输出当前镜头完整提示词' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /独立最终出口必须只根据当前镜头包输出完整提示词/);
    expectRegionText(finalPromptRegion, /中近景从门框阴影后推到手指停顿处/);
    expect(await screen.findByText('generated_prompt_direct_final_only')).toBeTruthy();
    expect(screen.getByText('execution_package_direct_final')).toBeTruthy();
    expect(screen.getByText('model_prompt_package_direct_final')).toBeTruthy();
    expect(generatePackageSpy).not.toHaveBeenCalled();
    expect(phase2ExecutionPackageSpy).not.toHaveBeenCalled();
    expect(phase2ModelPromptPackageSpy).not.toHaveBeenCalled();
    expect(phase2GenerationRunSpy).not.toHaveBeenCalled();
    expect(phase2GeneratedPromptSpy).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('复盘失败类型'), { target: { value: 'wrong_camera' } });
    fireEvent.click(screen.getByRole('button', { name: '记录镜头复盘' }));
    expect(await screen.findByText('复盘已记录：review_result_direct_final')).toBeTruthy();
    expect(screen.getByText('下一版迭代建议：镜头不对 -> 只重写景别、机位、运动和轴线。')).toBeTruthy();
    expect(screen.getByText('建议重写字段：Camera / 摄影机运动、Shot Type / 景别、Lens / 镜头语言、Continuity / 连贯性')).toBeTruthy();
    expect(reviewResultSpy).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: '保存复盘版本' }));
    expect(await screen.findByText('复盘版本已保存')).toBeTruthy();
    expect(reviewIterationVersionSpy).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_direct_final_only/final-prompt',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('uses shot-bound skills when generating the final prompt for the current shot', async () => {
    const currentShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_bound_prompt',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '绑定 Skill 后，最终提示词必须按当前镜头的导演判断输出。'
        },
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '演员先短促吸气，再把身体重量压回门边，手指停在门把手前三厘米。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(currentShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:input_content_shot_bound_prompt'
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_performance_breath',
              workspaceId: 'workspace_demo',
              name: '演员气息与动作',
              category: 'performance',
              description: '把人物情绪翻译成气息、眼神、停顿和肢体行为。',
              prompt: '输出演员气息、节奏、眼神、手部动作和走位关系。',
              status: 'active',
              version: 1,
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z',
              updatedAt: '2026-07-05T00:00:00.000Z'
            },
            {
              skillId: 'skill_camera_axis',
              workspaceId: 'workspace_demo',
              name: '镜头语言与轴线',
              category: 'film-language',
              description: '根据戏剧目的决定景别、构图、轴线、运镜与光影。',
              prompt: '先判断镜头为什么存在，再决定摄影、光影与轴线。',
              status: 'active',
              version: 1,
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url ===
        '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_bound_prompt'
      ) {
        return new Response(
          JSON.stringify([
            {
              bindingId: 'binding_performance_breath',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              skillId: 'skill_performance_breath',
              targetType: 'shot',
              targetId: 'shot_bound_prompt',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            {
              bindingId: 'binding_camera_axis',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              skillId: 'skill_camera_axis',
              targetType: 'shot',
              targetId: 'shot_bound_prompt',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.metadata.skillIds).toEqual(['skill_performance_breath', 'skill_camera_axis']);

        return new Response(
          JSON.stringify({ inputContentId: 'input_content_shot_bound_prompt' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_bound_prompt/generate-package') {
        expect(body.skillIds).toEqual(['skill_performance_breath', 'skill_camera_axis']);
        expect(body.inputSnapshotId).toBe('input_content_shot_bound_prompt');

        return new Response(
          JSON.stringify({
            jobId: 'job_bound_prompt_package',
            status: 'succeeded',
            generationRunId: 'run_bound_prompt_package',
            inputHash: 'input_hash_bound_prompt_package',
            outputHash: 'output_hash_bound_prompt_package',
            package: currentShotPackage
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_bound_prompt/prompt-package') {
        expect(body.skillIds).toEqual(['skill_performance_breath', 'skill_camera_axis']);
        expect(body.inputSnapshotId).toBe('input_content_shot_bound_prompt');

        return new Response(
          JSON.stringify({
            jobId: 'job_bound_prompt',
            generationRunId: 'run_bound_prompt',
            inputHash: 'input_hash_bound_prompt',
            outputHash: 'output_hash_bound_prompt',
            promptPackage: apiPromptPackage
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ generatedPromptId: 'generated_prompt_bound_prompt' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_bound_prompt"
        shotPackage={currentShotPackage}
      />
    );

    const outlet = screen.getByLabelText('当前镜头完整提示词出口');
    expect(await within(outlet).findByText('参与生成 Skill')).toBeTruthy();
    expect(within(outlet).getByText('演员气息与动作')).toBeTruthy();
    expect(within(outlet).getByText('镜头语言与轴线')).toBeTruthy();

    fireEvent.click(within(outlet).getByRole('button', { name: '生成当前镜头完整提示词' }));

    await expectRegionTextAsync(screen.getByLabelText('最终完整提示词'), /绑定 Skill 后/);
    expect(await screen.findByText('skillIds: 2 · inputSnapshotId: input_content_shot_bound_prompt')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_bound_prompt',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('inherits project-level Skill bindings into the current shot generation flow', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_project_axis',
              workspaceId: 'workspace_demo',
              name: '项目级轴线连续',
              category: 'continuity',
              description: '所有镜头继承项目级轴线连续约束。',
              prompt: '保持角色行动方向、视线方向和门的位置连续。',
              status: 'active',
              version: 1,
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=project&targetId=project_demo'
      ) {
        return new Response(
          JSON.stringify([
            {
              bindingId: 'binding_project_axis',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              skillId: 'skill_project_axis',
              targetType: 'project',
              targetId: 'project_demo',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_001'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.metadata.skillIds).toEqual(['skill_project_axis']);

        return new Response(JSON.stringify({ inputContentId: 'input_content_project_axis' }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (url === '/api/shots/shot_001/generate-package') {
        expect(body.skillIds).toEqual(['skill_project_axis']);

        return new Response(
          JSON.stringify({
            jobId: 'job_project_axis_package',
            status: 'succeeded',
            generationRunId: 'run_project_axis_package',
            inputHash: 'input_hash_project_axis_package',
            outputHash: 'output_hash_project_axis_package',
            package: sampleShotPackage
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/final-prompt') {
        expect(body.skillIds).toEqual(['skill_project_axis']);

        return new Response(
          JSON.stringify({
            jobId: 'job_project_axis_prompt',
            generationRunId: 'run_project_axis_prompt',
            inputHash: 'input_hash_project_axis_prompt',
            outputHash: 'output_hash_project_axis_prompt',
            promptPackage: compilePromptPackage(sampleShotPackage, {
              targetModelName: 'gpt-5.4',
              seedHint: 'snapshot:input_content_project_axis'
            }),
            generatedPrompt: {
              generatedPromptId: 'generated_prompt_project_axis'
            }
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/generation-runs/run_project_axis_prompt') {
        return new Response(
          JSON.stringify({
            generationRunId: 'run_project_axis_prompt',
            providerId: 'openai',
            modelName: 'gpt-5.4',
            promptTemplateId: 'template_prompt_package_v1',
            inputSnapshotId: 'input_content_project_axis',
            skillIds: ['skill_project_axis'],
            parameters: { skillContextSnapshot: [{ skillId: 'skill_project_axis' }] },
            inputHash: 'input_hash_project_axis_prompt',
            outputHash: 'output_hash_project_axis_prompt',
            status: 'succeeded',
            tokenInput: 120,
            tokenOutput: 640,
            estimatedCost: 0,
            latencyMs: 42,
            targetType: 'shot',
            targetId: 'shot_001',
            taskType: 'final_prompt'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(await within(governancePanel).findByText('已绑定 Skill：项目级轴线连续')).toBeTruthy();
    expect(within(governancePanel).getByText('skillIds: 1 · inputSnapshotId: 尚未生成')).toBeTruthy();

    fireEvent.click(within(governancePanel).getByRole('button', { name: '重跑镜头包并输出完整提示词' }));

    expect(await screen.findByText('generated_prompt_project_axis')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=project&targetId=project_demo',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('binds and unbinds shot skills from the right governance panel', async () => {
    let bindingRequestCount = 0;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_performance_breath',
              workspaceId: 'workspace_demo',
              name: '演员气息与动作',
              category: 'performance',
              description: '把人物情绪翻译成气息、眼神、停顿和肢体行为。',
              prompt: '输出演员气息、节奏、眼神、手部动作和走位关系。',
              status: 'active',
              version: 1,
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            },
            {
              skillId: 'skill_prompt_package',
              workspaceId: 'workspace_demo',
              name: '镜头完整提示词包',
              category: 'prompt_package',
              description: '把镜头生产包编译成字段化最终视频提示词。',
              prompt: '输出 Subject、Performance、Blocking、Camera、Lighting、Continuity、Negative Prompt。',
              status: 'active',
              version: 1,
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_001'
      ) {
        bindingRequestCount += 1;
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/skill-bindings' && init?.method === 'POST') {
        expect(body).toMatchObject({
          workspaceId: 'workspace_demo',
          skillId: 'skill_performance_breath',
          targetType: 'shot',
          targetId: 'shot_001',
          createdBy: 'user_demo'
        });

        return new Response(
          JSON.stringify({
            bindingId: 'binding_performance_breath',
            workspaceId: 'workspace_demo',
            projectId: 'project_demo',
            skillId: 'skill_performance_breath',
            targetType: 'shot',
            targetId: 'shot_001',
            createdBy: 'user_demo',
            createdAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skill-bindings/binding_performance_breath' && init?.method === 'DELETE') {
        return new Response(null, { status: 204 });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(await within(governancePanel).findByText('可绑定 Skill')).toBeTruthy();
    expect(within(governancePanel).getByRole('button', { name: '绑定 演员气息与动作' })).toBeTruthy();

    fireEvent.click(within(governancePanel).getByRole('button', { name: '绑定 演员气息与动作' }));

    expect(await within(governancePanel).findByText('已绑定 Skill：演员气息与动作')).toBeTruthy();
    expect(within(governancePanel).getByText('Skill 已绑定到当前镜头')).toBeTruthy();
    expect(within(governancePanel).getByText('skillIds: 1 · inputSnapshotId: 尚未生成')).toBeTruthy();

    fireEvent.click(within(governancePanel).getByRole('button', { name: '解除绑定 演员气息与动作' }));

    expect(await within(governancePanel).findByText('Skill 绑定已解除')).toBeTruthy();
    expect(within(governancePanel).getByText('skillIds: 3 · inputSnapshotId: 尚未生成')).toBeTruthy();
    expect(bindingRequestCount).toBeGreaterThan(0);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/skill-bindings',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/skill-bindings/binding_performance_breath',
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('saves an optimized Skill version from the right governance panel', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_weak_shot',
              workspaceId: 'workspace_demo',
              name: '镜头优化 Skill',
              category: 'shot-directing',
              description: '帮我优化镜头。',
              prompt: '让画面更电影感。',
              status: 'active',
              version: 1,
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_001'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills/skill_weak_shot/optimize' && init?.method === 'POST') {
        expect(body.sampleInput).toContain('S01-01 门前停顿');
        expect(body.sampleInput).toContain('角色在门把手前停顿并压住呼吸');

        return new Response(
          JSON.stringify({
            skill: {
              skillId: 'skill_weak_shot',
              workspaceId: 'workspace_demo',
              name: '镜头优化 Skill',
              category: 'shot-directing',
              description: '帮我优化镜头。 此版本补齐输入要求、分析方法、输出格式、提示词模板、质量标准和反例。',
              prompt: '输出格式：问题诊断、镜头语言、稳定视频提示词。\n质量标准：具体、可执行。',
              status: 'active',
              version: 2,
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            },
            skillVersion: {
              skillVersionId: 'skill_version_skill_weak_shot_v2',
              skillId: 'skill_weak_shot',
              workspaceId: 'workspace_demo',
              version: 2,
              name: '镜头优化 Skill',
              category: 'shot-directing',
              description: '优化后的镜头 Skill。',
              prompt: '输出格式：问题诊断、镜头语言、稳定视频提示词。\n质量标准：具体、可执行。',
              status: 'active',
              changeReason: 'optimized',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            evaluation: {
              qualityScore: 62,
              level: 'needs_upgrade'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect((await within(governancePanel).findAllByText('镜头优化 Skill')).length).toBeGreaterThan(0);

    fireEvent.click(within(governancePanel).getByRole('button', { name: '生成优化Skill' }));

    expect(await within(governancePanel).findByText('优化版本已保存：镜头优化 Skill v2')).toBeTruthy();
    expect(
      within(governancePanel).getAllByText((_, element) => element?.textContent === 'shot-directing · 版本 v2')
        .length
    ).toBeGreaterThan(0);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/skills/skill_weak_shot/optimize',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('shows the optimized Skill version captured by generation_run after final prompt generation', async () => {
    const lockedShotPackage = {
      ...sampleShotPackage,
      status: 'locked' as const,
      sections: {
        ...sampleShotPackage.sections,
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          status: 'locked' as const
        },
        axisPlan: {
          ...sampleShotPackage.sections.axisPlan,
          status: 'locked' as const
        }
      }
    };
    const apiPromptPackage = {
      ...compilePromptPackage(lockedShotPackage, { targetModelName: 'gpt-5.4' }),
      qaStatus: 'passed' as const,
      chinesePrompt:
        '【完整提示词｜shot_001】\n优化 Skill 后的最终镜头提示词。\nSubject / 主体：门前停顿的角色。\nNegative Prompt / 避免项：禁止无动机光源。'
    };
    const apiPromptQaReport = runPromptPackageQa(apiPromptPackage);
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_film_language',
              workspaceId: 'workspace_demo',
              name: '视听语言判断',
              category: 'film-language',
              description: '根据戏剧目的选择构图、景别、轴线、运镜和光影。',
              prompt: '先判断镜头为什么存在，再决定摄影、光影与表演调度。',
              status: 'active',
              version: 1,
              createdBy: 'system',
              updatedAt: '2026-07-05T00:00:00.000Z'
            },
            {
              skillId: 'skill_actor_blocking',
              workspaceId: 'workspace_demo',
              name: '演员气息与动作',
              category: 'performance',
              description: '把人物情绪翻译成呼吸、视线、停顿、肢体和走位。',
              prompt: '输出演员气息、眼神、手部动作、走位路径和动作终点。',
              status: 'active',
              version: 1,
              createdBy: 'system',
              updatedAt: '2026-07-05T00:00:00.000Z'
            },
            {
              skillId: 'skill_prompt_package',
              workspaceId: 'workspace_demo',
              name: '镜头完整提示词包',
              category: 'prompt_package',
              description: '把镜头生产包编译成字段化、可复制、可导出的最终视频提示词。',
              prompt: '输出 Subject、Performance、Blocking、Camera、Lighting、Continuity、Negative Prompt。',
              status: 'active',
              version: 1,
              createdBy: 'system',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_001'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills/skill_film_language/optimize' && init?.method === 'POST') {
        expect(body.sampleInput).toContain('S01-01 门前停顿');

        return new Response(
          JSON.stringify({
            skill: {
              skillId: 'skill_film_language',
              workspaceId: 'workspace_demo',
              name: '视听语言判断',
              category: 'film-language',
              description: '根据戏剧目的选择构图、景别、轴线、运镜和光影，并补齐输出质量标准。',
              prompt: '输出格式：戏剧目的、构图景别、运镜、光源依据、轴线关系。\n质量标准：每项必须可拍、可检查。',
              status: 'active',
              version: 2,
              createdBy: 'system',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.metadata.skillIds).toEqual(['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package']);

        return new Response(
          JSON.stringify({ inputContentId: 'input_content_after_skill_v2' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/generate-package') {
        expect(body.skillIds).toEqual(['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package']);
        expect(body.inputSnapshotId).toBe('input_content_after_skill_v2');

        return new Response(
          JSON.stringify({
            jobId: 'job_after_skill_v2_package',
            status: 'succeeded',
            generationRunId: 'run_after_skill_v2_package',
            inputHash: 'input_hash_after_skill_v2_package',
            outputHash: 'output_hash_after_skill_v2_package',
            package: lockedShotPackage
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/prompt-package') {
        expect(body.skillIds).toEqual(['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package']);
        expect(body.parameters.workflow).toBe('shot_to_final_prompt');
        expect(body.parameters.sourceGenerationRunId).toBe('run_after_skill_v2_package');

        return new Response(
          JSON.stringify({
            jobId: 'job_after_skill_v2_prompt',
            generationRunId: 'run_after_skill_v2_prompt',
            inputHash: 'input_hash_after_skill_v2_prompt',
            outputHash: 'output_hash_after_skill_v2_prompt',
            promptPackage: apiPromptPackage,
            promptQaReport: {
              ...apiPromptQaReport,
              status: 'passed'
            }
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/generation-runs/run_after_skill_v2_package') {
        return new Response(
          JSON.stringify({
            generationRunId: 'run_after_skill_v2_package',
            providerId: 'openai',
            modelName: 'gpt-5.4',
            promptTemplateId: 'shot-package-v1',
            inputSnapshotId: 'input_content_after_skill_v2',
            skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
            parameters: { workflow: 'shot_to_production_package' },
            inputHash: 'input_hash_after_skill_v2_package',
            outputHash: 'output_hash_after_skill_v2_package',
            status: 'succeeded',
            tokenInput: 80,
            tokenOutput: 420,
            estimatedCost: 0,
            latencyMs: 30,
            targetType: 'shot',
            targetId: 'shot_001',
            taskType: 'shot_package'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/generation-runs/run_after_skill_v2_prompt') {
        return new Response(
          JSON.stringify({
            generationRunId: 'run_after_skill_v2_prompt',
            providerId: 'openai',
            modelName: 'gpt-5.4',
            promptTemplateId: 'template_prompt_package_v1',
            inputSnapshotId: 'input_content_after_skill_v2',
            skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
            parameters: {
              workflow: 'shot_to_final_prompt',
              temperature: 0.25,
              sourceGenerationRunId: 'run_after_skill_v2_package',
              skillContextSnapshot: [
                {
                  skillId: 'skill_film_language',
                  name: '视听语言判断',
                  category: 'film-language',
                  version: 2,
                  description: '根据戏剧目的选择构图、景别、轴线、运镜和光影，并补齐输出质量标准。',
                  prompt: '输出格式：戏剧目的、构图景别、运镜、光源依据、轴线关系。\n质量标准：每项必须可拍、可检查。'
                }
              ]
            },
            inputHash: 'input_hash_after_skill_v2_prompt',
            outputHash: 'output_hash_after_skill_v2_prompt',
            status: 'succeeded',
            tokenInput: 120,
            tokenOutput: 640,
            estimatedCost: 0,
            latencyMs: 42,
            targetType: 'shot',
            targetId: 'shot_001',
            taskType: 'prompt_package'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ generatedPromptId: 'generated_prompt_after_skill_v2' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" shotPackage={lockedShotPackage} />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect((await within(governancePanel).findAllByText('视听语言判断')).length).toBeGreaterThan(0);

    fireEvent.click(within(governancePanel).getByRole('button', { name: '生成优化Skill' }));

    expect(await within(governancePanel).findByText('优化版本已保存：视听语言判断 v2')).toBeTruthy();

    fireEvent.click(within(governancePanel).getByRole('button', { name: '重跑镜头包并输出完整提示词' }));

    await expectRegionTextAsync(screen.getByLabelText('最终完整提示词'), /优化 Skill 后的最终镜头提示词/);
    expect(await within(governancePanel).findByText('Skill快照')).toBeTruthy();
    expect(within(governancePanel).getByText('视听语言判断 · film-language · v2')).toBeTruthy();
    expect(within(governancePanel).getByText('skill_film_language')).toBeTruthy();
    expect(within(governancePanel).getByText('运行证据')).toBeTruthy();
    expect(within(governancePanel).getByText('模型：openai / gpt-5.4')).toBeTruthy();
    expect(within(governancePanel).getByText('任务：prompt_package -> shot/shot_001')).toBeTruthy();
    expect(within(governancePanel).getByText('模板：template_prompt_package_v1')).toBeTruthy();
    expect(within(governancePanel).getByText('状态：succeeded')).toBeTruthy();
    expect(within(governancePanel).getByText('输入快照：input_content_after_skill_v2')).toBeTruthy();
    expect(
      within(governancePanel).getByText(
        '参数：workflow=shot_to_final_prompt · temperature=0.25 · sourceGenerationRunId=run_after_skill_v2_package'
      )
    ).toBeTruthy();
    expect(within(governancePanel).getByText('Hash：input_hash_after_skill_v2_prompt -> output_hash_after_skill_v2_prompt')).toBeTruthy();
    expect(within(governancePanel).getByText('Token：120 in / 640 out · 延迟 42ms · 成本 0')).toBeTruthy();
    expect(within(governancePanel).getByText('提示词QA：passed · 包状态：locked')).toBeTruthy();
    expect(within(governancePanel).getByText('锁定字段：镜头语言、轴线连续性')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/generation-runs/run_after_skill_v2_prompt',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('edits structured prompt fields and saves an edited prompt version', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_edited_fields',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_shot_001_edited',
              generationRunId: 'manual_edit_shot_001',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【完整提示词｜shot_001】\nSubject / 主体：门把手前悬停的手和压住呼吸的角色\nCamera / 摄影机运动：低位手持推进到门把手前',
              modelFormats: [],
              skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
              lockedPromptFields: [],
              versionSource: 'manual_edit',
              editedFromPromptPackageId: 'prompt_shot_001',
              editedPromptFields: ['subject', 'character', 'action', 'camera', 'negativePrompt'],
              editSummary: [
                'Subject / 主体：门前人物 -> 门把手前悬停的手和压住呼吸的角色',
                'Camera / 摄影机运动：中近景眼平缓慢推进 -> 低位手持推进到门把手前'
              ],
              qaStatus: 'warning',
              deliveryStatus: 'draft',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        expect(body.promptPackageId).toBe('prompt_shot_001_edited');
        expect(body.generationRunId).toBe('manual_edit_shot_001');
        expect(body.versionSource).toBe('manual_edit');
        expect(body.editedFromPromptPackageId).toBe('prompt_shot_001');
        expect(body.editedPromptFields).toEqual([
          'subject',
          'character',
          'action',
          'camera',
          'shotType',
          'lens',
          'lighting',
          'environment',
          'mood',
          'visualStyle',
          'pace',
          'negativePrompt'
        ]);
        expect(body.editSummary).toEqual(
          expect.arrayContaining([
            expect.stringContaining('Subject / 主体'),
            expect.stringContaining('Camera / 摄影机运动')
          ])
        );
        expect(body.chinesePrompt).toContain('门把手前悬停的手和压住呼吸的角色');
        expect(body.chinesePrompt).toContain('门内听见钥匙声的主角');
        expect(body.chinesePrompt).toContain('手指停在门把手前并压住呼吸');
        expect(body.chinesePrompt).toContain('低位手持推进到门把手前');
        expect(body.chinesePrompt).toContain('中近景');
        expect(body.chinesePrompt).toContain('35mm 轻微广角');
        expect(body.chinesePrompt).toContain('门廊冷色顶灯');
        expect(body.chinesePrompt).toContain('狭窄门廊与半开的门');
        expect(body.chinesePrompt).toContain('克制、警觉');
        expect(body.chinesePrompt).toContain('写实冷色电影感');
        expect(body.chinesePrompt).toContain('慢速推进后停住');
        expect(body.chinesePrompt).toContain('禁止额外人物、禁止无来源轮廓光');
        expect(body.qaStatus).toBe('warning');

        return new Response(
          JSON.stringify({ generatedPromptId: 'generated_prompt_edited_fields' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const editor = await screen.findByLabelText('可编辑提示词结构');
    fireEvent.change(within(editor).getByLabelText('Subject / 主体'), {
      target: { value: '门把手前悬停的手和压住呼吸的角色' }
    });
    fireEvent.change(within(editor).getByLabelText('Character / 角色'), {
      target: { value: '门内听见钥匙声的主角' }
    });
    fireEvent.change(within(editor).getByLabelText('Action / 动作'), {
      target: { value: '手指停在门把手前并压住呼吸' }
    });
    fireEvent.change(within(editor).getByLabelText('Camera / 摄影机运动'), {
      target: { value: '低位手持推进到门把手前' }
    });
    fireEvent.change(within(editor).getByLabelText('Shot Type / 景别'), { target: { value: '中近景' } });
    fireEvent.change(within(editor).getByLabelText('Lens / 镜头语言'), {
      target: { value: '35mm 轻微广角' }
    });
    fireEvent.change(within(editor).getByLabelText('Lighting / 灯光'), {
      target: { value: '门廊冷色顶灯' }
    });
    fireEvent.change(within(editor).getByLabelText('Environment / 场景'), {
      target: { value: '狭窄门廊与半开的门' }
    });
    fireEvent.change(within(editor).getByLabelText('Mood / 情绪'), {
      target: { value: '克制、警觉' }
    });
    fireEvent.change(within(editor).getByLabelText('Visual Style / 视觉风格'), {
      target: { value: '写实冷色电影感' }
    });
    fireEvent.change(within(editor).getByLabelText('Pace / 节奏'), {
      target: { value: '慢速推进后停住' }
    });
    fireEvent.change(within(editor).getByLabelText('Negative Prompt / 避免项'), {
      target: { value: '禁止额外人物、禁止无来源轮廓光' }
    });

    fireEvent.click(within(editor).getByRole('button', { name: '应用字段修改' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    expectRegionText(finalPromptRegion, /门把手前悬停的手和压住呼吸的角色/);
    expectRegionText(finalPromptRegion, /门内听见钥匙声的主角/);
    expectRegionText(finalPromptRegion, /手指停在门把手前并压住呼吸/);
    expectRegionText(finalPromptRegion, /低位手持推进到门把手前/);
    expectRegionText(finalPromptRegion, /中近景/);
    expectRegionText(finalPromptRegion, /35mm 轻微广角/);
    expectRegionText(finalPromptRegion, /狭窄门廊与半开的门/);

    fireEvent.click(within(editor).getByRole('button', { name: '保存编辑版本' }));

    expect((await screen.findAllByText('generated_prompt_edited_fields')).length).toBeGreaterThan(0);
    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(within(governancePanel).getByText('草稿已保存')).toBeTruthy();
    expect(await within(governancePanel).findByText('来源：人工编辑版本')).toBeTruthy();
    expect(within(governancePanel).getByText('编辑来源：prompt_shot_001')).toBeTruthy();
    expect(
      within(governancePanel).getByText('编辑字段：Subject / 主体、Character / 角色、Action / 动作、Camera / 摄影机运动、Negative Prompt / 避免项')
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/generated-prompts',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('keeps locked final prompt fields when rerunning the current shot prompt', async () => {
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_lock_prompt',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '字段锁定测试镜头会在重跑时返回一个不同主体。'
        }
      }
    };
    const regeneratedPromptPackage = {
      ...compilePromptPackage(apiShotPackage, {
        targetModelName: 'gpt-5.4',
        seedHint: 'snapshot:input_content_field_lock',
        targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
      }),
      videoPromptFields: {
        ...compilePromptPackage(apiShotPackage, { targetModelName: 'gpt-5.4' }).videoPromptFields,
        subject: '新生成主体不应覆盖锁定'
      }
    };
    const promptPackageFromApi = {
      ...regeneratedPromptPackage,
      chinesePrompt: regeneratedPromptPackage.chinesePrompt.replace(
        regeneratedPromptPackage.videoPromptFields.subject,
        '新生成主体不应覆盖锁定'
      )
    };
    let didSaveGeneratedPrompt = false;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        const history = didSaveGeneratedPrompt
          ? [
              {
                generatedPromptId: 'generated_prompt_field_lock',
                workspaceId: 'workspace_demo',
                projectId: 'project_demo',
                shotId: 'shot_lock_prompt',
                promptPackageId: promptPackageFromApi.promptPackageId,
                generationRunId: 'run_field_lock_prompt',
                providerId: 'openai',
                modelName: 'gpt-5.4',
                targetModelFamily: 'text_to_video_prompt_package',
                chinesePrompt: '【完整提示词｜shot_lock_prompt】\nSubject / 主体：锁定主体：门把手前的手和压住呼吸的角色。',
                modelFormats: promptPackageFromApi.modelFormats,
                lockedPromptFields: ['subject'],
                qaStatus: 'passed',
                deliveryStatus: 'final',
                createdAt: '2026-07-05T00:00:00.000Z'
              }
            ]
          : [];
        return new Response(JSON.stringify(history), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ inputContentId: 'input_content_field_lock' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_lock_prompt/generate-package') {
        return new Response(
          JSON.stringify({
            jobId: 'job_field_lock_package',
            status: 'queued',
            generationRunId: 'run_field_lock_package',
            inputHash: 'input_hash_field_lock_package',
            outputHash: 'output_hash_field_lock_package',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_lock_prompt/prompt-package') {
        expect(body.parameters).toMatchObject({
          workflow: 'shot_to_final_prompt',
          sourceGenerationRunId: 'run_field_lock_package',
          lockedPromptFields: ['subject']
        });

        return new Response(
          JSON.stringify({
            jobId: 'job_field_lock_prompt',
            generationRunId: 'run_field_lock_prompt',
            inputHash: 'input_hash_field_lock_prompt',
            outputHash: 'output_hash_field_lock_prompt',
            promptPackage: promptPackageFromApi
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_lock_prompt/governance') {
        return new Response(
          JSON.stringify({
            qaReport: {
              qaReportId: 'qa_pkg_field_lock',
              targetType: 'package',
              targetId: 'pkg_field_lock',
              status: 'passed',
              checks: [],
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            version: {
              versionId: 'version_pkg_field_lock_1',
              entityType: 'package',
              entityId: 'pkg_field_lock',
              versionNumber: 1,
              snapshot: apiShotPackage,
              reason: 'governance after final prompt generation',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            package: apiShotPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/generation-runs/run_field_lock_prompt') {
        return new Response(
          JSON.stringify({
            generationRunId: 'run_field_lock_prompt',
            providerId: 'openai',
            modelName: 'gpt-5.4',
            promptTemplateId: 'template_prompt_package_v1',
            inputSnapshotId: 'input_content_field_lock',
            skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
            parameters: {
              workflow: 'shot_to_final_prompt',
              temperature: 0.25,
              sourceGenerationRunId: 'run_field_lock_package',
              lockedPromptFields: ['subject']
            },
            inputHash: 'input_hash_field_lock_prompt',
            outputHash: 'output_hash_field_lock_prompt',
            status: 'succeeded',
            targetType: 'shot',
            targetId: 'shot_lock_prompt',
            taskType: 'prompt_package'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        expect(body.chinesePrompt).toContain('锁定主体：门把手前的手和压住呼吸的角色');
        expect(body.chinesePrompt).not.toContain('新生成主体不应覆盖锁定');
        expect(body.lockedPromptFields).toEqual(['subject']);
        didSaveGeneratedPrompt = true;

        return new Response(
          JSON.stringify({ generatedPromptId: 'generated_prompt_field_lock' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_lock_prompt"
        shotPackage={apiShotPackage}
      />
    );

    const editor = await screen.findByLabelText('可编辑提示词结构');
    fireEvent.change(within(editor).getByLabelText('Subject / 主体'), {
      target: { value: '锁定主体：门把手前的手和压住呼吸的角色' }
    });
    fireEvent.click(within(editor).getByRole('button', { name: '应用字段修改' }));
    fireEvent.click(within(editor).getByRole('button', { name: '锁定 Subject / 主体' }));

    const governancePanel = screen.getByLabelText('镜头治理栏');
    const currentStateSection = within(governancePanel)
      .getByRole('heading', { name: '当前状态' })
      .closest('section') as HTMLElement;
    expect(within(currentStateSection).getByText('锁定提示词字段：Subject / 主体')).toBeTruthy();
    fireEvent.click(within(governancePanel).getByRole('button', { name: '重跑镜头包并输出完整提示词' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /锁定主体：门把手前的手和压住呼吸的角色/);
    expect(finalPromptRegion.textContent).not.toContain('新生成主体不应覆盖锁定');
    expect(await within(governancePanel).findByText('generated_prompt_field_lock')).toBeTruthy();
    expect(await within(governancePanel).findByText('锁定字段：Subject / 主体')).toBeTruthy();
    fireEvent.click(within(governancePanel).getByRole('button', { name: '对比 generated_prompt_field_lock' }));

    const versionCompare = within(governancePanel).getByLabelText('提示词版本对比');
    expect(within(versionCompare).getByText('历史锁定字段：Subject / 主体')).toBeTruthy();
    fireEvent.click(within(versionCompare).getByRole('button', { name: '恢复此版本' }));
    expect(within(currentStateSection).getByText('锁定提示词字段：Subject / 主体')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_lock_prompt/prompt-package',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('loads model profiles into the right governance model selector', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/model-profiles') {
        return new Response(
          JSON.stringify([
            {
              modelProfileId: 'model_openai_gpt_54',
              providerId: 'openai',
              providerLabel: 'GPT',
              modelName: 'gpt-5.4',
              displayName: 'GPT 5.4',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['结构化导演分析', '最终提示词包'],
              defaultParameters: { temperature: 0.35 },
              apiKeyEnvVar: 'OPENAI_API_KEY',
              apiKeyStatus: 'configured',
              enabled: true
            },
            {
              modelProfileId: 'model_mock_director',
              providerId: 'mock',
              providerLabel: 'MockProvider',
              modelName: 'mock-director-v1',
              displayName: 'Mock Director v1',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['本地占位分析'],
              defaultParameters: { temperature: 0.2 },
              apiKeyEnvVar: null,
              apiKeyStatus: 'not_required',
              enabled: true
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(await within(governancePanel).findByText('模型配置：API Key 已配置')).toBeTruthy();
    expect(within(governancePanel).getByText('能力：结构化导演分析、最终提示词包')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'mock' } });

    expect(await within(governancePanel).findByText('模型配置：无需 API Key')).toBeTruthy();
    expect(within(governancePanel).getByText('能力：本地占位分析')).toBeTruthy();
  });

  it('shows shot package readiness and missing director fields in the governance panel', () => {
    const incompleteShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_quality_gap',
      sections: {
        ...sampleShotPackage.sections,
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '停'
        },
        lightingPlan: {
          ...sampleShotPackage.sections.lightingPlan,
          content: ''
        },
        axisPlan: {
          ...sampleShotPackage.sections.axisPlan,
          content: ' '
        }
      },
      completenessScore: 54
    };

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" shotPackage={incompleteShotPackage} />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(within(governancePanel).getByText('镜头质量治理')).toBeTruthy();
    expect(within(governancePanel).getByText('不可生成完整提示词')).toBeTruthy();
    expect(within(governancePanel).getByText('需补齐 3 项')).toBeTruthy();
    expect(within(governancePanel).getByText('表演调度')).toBeTruthy();
    expect(within(governancePanel).getByText('光影设计')).toBeTruthy();
    expect(within(governancePanel).getByText('轴线连续性')).toBeTruthy();
    expect(within(governancePanel).getByText('先补齐表演调度、光影设计、轴线连续性')).toBeTruthy();
  });

  it('replenishes missing director fields from the governance panel and updates readiness', async () => {
    const incompleteShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_quality_gap',
      sections: {
        ...sampleShotPackage.sections,
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '停'
        },
        lightingPlan: {
          ...sampleShotPackage.sections.lightingPlan,
          content: ''
        },
        axisPlan: {
          ...sampleShotPackage.sections.axisPlan,
          content: ' '
        }
      },
      completenessScore: 54
    };
    const replenishedShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_quality_gap',
      packageId: 'pkg_replenished_shot_quality_gap',
      sections: {
        ...sampleShotPackage.sections,
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '演员先停住呼吸，肩膀微微收紧，手指在门把手前三指距离悬停。'
        },
        lightingPlan: {
          ...sampleShotPackage.sections.lightingPlan,
          content: '窗光从画左进入，走廊实用灯从画右下泄出，所有高光都来自真实光源。'
        },
        axisPlan: {
          ...sampleShotPackage.sections.axisPlan,
          content: '人物始终面向画右，门保持画面右侧，视线和运动方向不反转。'
        }
      },
      completenessScore: 91
    };
    const governedShotPackage = {
      ...replenishedShotPackage,
      qaReportId: 'qa_pkg_replenished_shot_quality_gap',
      status: 'reviewed'
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/shots?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/shots/shot_quality_gap/generate-package') {
        expect(body.providerId).toBe('openai');
        expect(body.modelName).toBe('gpt-5.4');
        expect(body.skillIds).toEqual(['skill_actor_blocking', 'skill_camera_light_axis', 'skill_prompt_package']);
        expect(body.parameters).toMatchObject({
          workflow: 'governance_replenish_missing_fields',
          missingItems: ['表演调度', '光影设计', '轴线连续性']
        });
        expect(body.inputSnapshotId).toBe('snapshot_replenish_shot_quality_gap');
        expect(body.shot.shotId).toBe('shot_quality_gap');

        return new Response(
          JSON.stringify({
            jobId: 'job_replenish_missing_fields',
            status: 'queued',
            generationRunId: 'run_replenish_missing_fields',
            inputHash: 'input_hash_replenish',
            outputHash: 'output_hash_replenish',
            package: replenishedShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_quality_gap/governance') {
        expect(body.workspaceId).toBe('workspace_demo');
        expect(body.projectId).toBe('project_demo');
        expect(body.createdBy).toBe('user_demo');
        expect(body.generationRunId).toBe('run_replenish_missing_fields');
        expect(body.reason).toBe('governance after missing field replenish');

        return new Response(
          JSON.stringify({
            qaReport: {
              qaReportId: 'qa_pkg_replenished_shot_quality_gap',
              targetType: 'package',
              targetId: 'pkg_replenished_shot_quality_gap',
              status: 'passed',
              checks: [
                {
                  ruleCode: 'motivated_light',
                  title: 'Light has motivated source',
                  result: 'pass',
                  severity: 'low',
                  evidence: '窗光从画左进入',
                  suggestion: 'No action required'
                }
              ],
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            version: {
              versionId: 'version_package_pkg_replenished_shot_quality_gap_1',
              entityType: 'package',
              entityId: 'pkg_replenished_shot_quality_gap',
              versionNumber: 1,
              snapshot: governedShotPackage,
              reason: 'governance after missing field replenish',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            package: governedShotPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" shotPackage={incompleteShotPackage} />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(within(governancePanel).getByText('不可生成完整提示词')).toBeTruthy();

    fireEvent.click(within(governancePanel).getByRole('button', { name: '补齐缺失字段' }));

    expect(await within(governancePanel).findByText('可生成完整提示词')).toBeTruthy();
    expect(within(governancePanel).getByText('字段齐备')).toBeTruthy();
    expect(within(governancePanel).getByText('run_replenish_missing_fields · gpt-5.4')).toBeTruthy();
    expect(within(governancePanel).getByText('缺失字段已补齐')).toBeTruthy();
    expect(within(governancePanel).getByText('QA passed · Version 1 · qa_pkg_replenished_shot_quality_gap')).toBeTruthy();
    expect(within(governancePanel).getByText('治理来源：run_replenish_missing_fields')).toBeTruthy();
    expect(within(governancePanel).getByText('版本快照：version_package_pkg_replenished_shot_quality_gap_1')).toBeTruthy();
    expect(within(governancePanel).getByText('QA目标：package/pkg_replenished_shot_quality_gap')).toBeTruthy();
    expect(within(governancePanel).getByText('QA检查：1')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_quality_gap/generate-package',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_quality_gap/governance',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('selects a shot from the project structure before generating its final prompt', async () => {
    const selectedShotPackage = {
      ...sampleShotPackage,
      packageId: 'pkg_shot_002',
      shotId: 'shot_002',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '硬币落地让人物失去控制，观众必须看见隐藏信息变成可听见的证据。'
        },
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '演员先冻结呼吸，右手本能压向袖口，眼神追随硬币滚向画面右下。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '低机位近景跟随硬币滚动半步，再抬到人物僵住的手部。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(selectedShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:snapshot_001',
      targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/shots/shot_002/generate-package') {
        expect(body.shot.shotId).toBe('shot_002');
        expect(body.shot.primaryAction).toContain('硬币滚落');
        expect(body.scriptExcerpt).toContain('硬币撞击地面');

        return new Response(
          JSON.stringify({
            jobId: 'job_selected_shot_package',
            status: 'queued',
            generationRunId: 'run_selected_shot_package',
            inputHash: 'input_hash_selected',
            outputHash: 'output_hash_selected',
            package: selectedShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_002/prompt-package') {
        expect(body.parameters.sourceGenerationRunId).toBe('run_selected_shot_package');
        expect(body.shotContext).toMatchObject({
          primaryAction: '硬币滚落到画面右下，人物冻结后压住袖口',
          dramaticQuestion: '硬币是否会暴露人物藏起的证据？'
        });
        expect(body.shotContext.scriptExcerpt).toContain('硬币撞击地面');

        return new Response(
          JSON.stringify({
            jobId: 'job_selected_shot_prompt',
            generationRunId: 'run_selected_shot_prompt',
            inputHash: 'prompt_input_hash_selected',
            outputHash: 'prompt_output_hash_selected',
            promptPackage: apiPromptPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts') {
        expect(body.shotId).toBe('shot_002');
        expect(body.chinesePrompt).toContain('硬币落地让人物失去控制');

        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_selected_shot',
            projectId: 'project_demo',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.click(screen.getByRole('button', { name: 'S01-02 硬币落地' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    expectRegionText(finalPromptRegion, /【完整提示词｜shot_002】/);
    expectRegionText(finalPromptRegion, /硬币落地让人物失去控制/);
    expect(within(screen.getByLabelText('镜头治理栏')).getByText('S01-02')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '生成完整提示词' }));

    await expectRegionTextAsync(finalPromptRegion, /低机位近景跟随硬币滚动半步/);
    expect(await screen.findByText('generated_prompt_selected_shot')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/shots/shot_002/generate-package', expect.objectContaining({ method: 'POST' }));
  });

  it('loads the project shot structure from the API before rendering the director workspace', async () => {
    const apiShotPackage = {
      ...sampleShotPackage,
      packageId: 'pkg_api_shot_010',
      shotId: 'shot_api_010',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '电梯门开暴露人物的第二目标，观众必须看见他选择留下而不是逃走。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '电梯门缝打开时从中景压到手部，停在按钮没有被按下的一刻。'
        }
      }
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/shots?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              sceneId: 'scene_api_002',
              beatId: 'beat_api_004',
              shotId: 'shot_api_010',
              navLabel: 'S02-04 电梯门开',
              title: 'S02-04 电梯门开',
              summary: '电梯门打开，人物选择留下。',
              scriptExcerpt: '电梯门打开后，人物没有按下离开按钮，而是把手慢慢收回。',
              primaryAction: '人物把手从电梯按钮前收回',
              dramaticQuestion: '人物会离开现场还是留下承担后果？',
              shotProductionPackage: apiShotPackage
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    expect(await screen.findByRole('button', { name: 'S02-04 电梯门开' })).toBeTruthy();
    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /【完整提示词｜shot_api_010】/);
    expectRegionText(finalPromptRegion, /电梯门开暴露人物的第二目标/);
    expect(within(screen.getByLabelText('镜头治理栏')).getByText('S02-04')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/shots?workspaceId=workspace_demo',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('imports script text, parses it into shots, and refreshes the director shot workspace', async () => {
    const parsedShotPackage = {
      ...sampleShotPackage,
      packageId: 'pkg_parsed_script_001',
      shotId: 'shot_parsed_001',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '解析后的镜头必须让观众看见证据从对白变成可见动作。'
        },
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '演员先停顿半拍，再把信封翻面，视线避开对方。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '从桌面信封的近景横移到角色收紧的手指。'
        }
      }
    };
    let hasParsedScript = false;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/shots?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify(
            hasParsedScript
              ? [
                  {
                    workspaceId: 'workspace_demo',
                    projectId: 'project_demo',
                    sceneId: 'scene_parsed_001',
                    beatId: 'beat_parsed_001',
                    shotId: 'shot_parsed_001',
                    navLabel: 'S03-01 证据翻面',
                    title: 'S03-01 证据翻面',
                    summary: '人物把信封翻面，证据变成画面动作。',
                    scriptExcerpt: 'INT. 办公室 - 夜。人物把信封翻面，看见背后的签名。',
                    primaryAction: '人物把信封翻面并压住呼吸',
                    dramaticQuestion: '证据会不会被对方立刻看见？',
                    shotProductionPackage: parsedShotPackage
                  }
                ]
              : []
          ),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/scripts/import') {
        expect(body.projectId).toBe('project_demo');
        expect(body.title).toBe('沉痕试写');
        expect(body.sourceFormat).toBe('plain_text');
        expect(body.canonicalText).toContain('信封翻面');

        return new Response(
          JSON.stringify({
            scriptId: 'script_imported_001',
            projectId: 'project_demo',
            title: body.title,
            sourceFormat: body.sourceFormat,
            canonicalText: body.canonicalText
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/scripts/script_imported_001/parse') {
        hasParsedScript = true;

        return new Response(
          JSON.stringify({
            scriptId: 'script_imported_001',
            projectId: 'project_demo',
            scenes: [],
            beats: [],
            shots: [{ shotId: 'shot_parsed_001' }]
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.change(screen.getByLabelText('剧本标题'), { target: { value: '沉痕试写' } });
    fireEvent.change(screen.getByLabelText('剧本文本导入'), {
      target: {
        value: 'INT. 办公室 - 夜\n人物把信封翻面，看见背后的签名。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '解析成镜头' }));

    expect(await screen.findByRole('button', { name: 'S03-01 证据翻面' })).toBeTruthy();
    const structureSummary = screen.getByLabelText('项目结构摘要');
    expect(within(structureSummary).getByText('场次 1')).toBeTruthy();
    expect(within(structureSummary).getByText('节拍 1')).toBeTruthy();
    expect(within(structureSummary).getByText('镜头 1')).toBeTruthy();
    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /【完整提示词｜shot_parsed_001】/);
    expectRegionText(finalPromptRegion, /解析后的镜头必须让观众看见证据从对白变成可见动作/);
    expect(screen.getByText('已解析 1 个镜头，并刷新项目结构')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/scripts/import', expect.objectContaining({ method: 'POST' }));
    expect(fetchMock).toHaveBeenCalledWith('/api/scripts/script_imported_001/parse', expect.objectContaining({ method: 'POST' }));
  });

  it('loads generated prompt history for the current shot into the right governance panel', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_history_2',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_002',
              promptPackageId: 'prompt_shot_002',
              generationRunId: 'run_history_2',
              providerId: 'deepseek',
              modelName: 'deepseek-v3',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt: '历史版本二：角色在门前停顿。',
              modelFormats: [],
              skillIds: ['skill_performance_breath', 'skill_camera_axis'],
              qaStatus: 'pending',
              deliveryStatus: 'draft',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            {
              generatedPromptId: 'generated_prompt_history_1',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_shot_001',
              generationRunId: 'run_history_1',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt: '历史版本一：雨夜办公室辞职信。',
              modelFormats: [],
              skillIds: ['skill_film_language'],
              qaStatus: 'passed',
              deliveryStatus: 'final',
              createdBy: 'user_demo',
              createdAt: '2026-07-04T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const historyRegion = screen.getByLabelText('提示词历史版本');
    expect(await within(historyRegion).findByText('generated_prompt_history_1')).toBeTruthy();
    expect(within(historyRegion).getByText(/shot_001 · gpt-5.4 · passed · 最终版/)).toBeTruthy();
    expect(within(historyRegion).getByText('Skill：skill_film_language')).toBeTruthy();
    expect(within(historyRegion).queryByText('generated_prompt_history_2')).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('switches the visible prompt history with the selected shot', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_history_shot_002',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_002',
              promptPackageId: 'prompt_shot_002',
              generationRunId: 'run_history_shot_002',
              providerId: 'deepseek',
              modelName: 'deepseek-v3',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt: 'S01-02 历史版本：硬币滚落后人物冻结。',
              modelFormats: [],
              skillIds: ['skill_camera_axis'],
              qaStatus: 'pending',
              deliveryStatus: 'draft',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            {
              generatedPromptId: 'generated_prompt_history_shot_001',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_shot_001',
              generationRunId: 'run_history_shot_001',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt: 'S01-01 历史版本：雨夜办公室辞职信。',
              modelFormats: [],
              skillIds: ['skill_film_language'],
              qaStatus: 'passed',
              deliveryStatus: 'final',
              createdBy: 'user_demo',
              createdAt: '2026-07-04T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/model-profiles'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const historyRegion = screen.getByLabelText('提示词历史版本');
    expect(await within(historyRegion).findByText('generated_prompt_history_shot_001')).toBeTruthy();
    expect(within(historyRegion).queryByText('generated_prompt_history_shot_002')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'S01-02 硬币落地' }));

    expect(await within(historyRegion).findByText('generated_prompt_history_shot_002')).toBeTruthy();
    expect(within(historyRegion).queryByText('generated_prompt_history_shot_001')).toBeNull();
  });

  it('compares and restores generated prompt history versions into the final prompt', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_history_restore',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_history_restore',
              generationRunId: 'run_history_restore',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【完整提示词｜shot_001】\n历史恢复版本：角色在门前停顿，听见钥匙声后收回手。\nSubject / 主体：门前角色和钥匙声压力。\nNegative Prompt / 避免项：禁止无动机光源。',
              modelFormats: [],
              skillIds: ['skill_restore_performance', 'skill_restore_camera'],
              lockedPromptFields: ['subject', 'camera'],
              qaStatus: 'passed',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/model-profiles'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const historyRegion = screen.getByLabelText('提示词历史版本');
    expect(await within(historyRegion).findByText('generated_prompt_history_restore')).toBeTruthy();

    fireEvent.click(within(historyRegion).getByRole('button', { name: '对比 generated_prompt_history_restore' }));

    const comparePanel = screen.getByLabelText('提示词版本对比');
    expect(within(comparePanel).getByText('历史版本：generated_prompt_history_restore')).toBeTruthy();
    const diffSummary = within(comparePanel).getByLabelText('版本差异摘要');
    expect(within(diffSummary).getByText('QA：passed → pending')).toBeTruthy();
    expect(within(diffSummary).getByText('模型：gpt-5.4 → gpt-5.4')).toBeTruthy();
    expect(within(diffSummary).getByText('锁定字段：Subject / 主体、Camera / 摄影机运动 → 未锁定')).toBeTruthy();
    expect(within(diffSummary).getByText(/正文长度：/)).toBeTruthy();
    expect(within(diffSummary).getByText(/历史新增关键行：历史恢复版本：角色在门前停顿/)).toBeTruthy();
    expect(within(diffSummary).getByText(/当前新增关键行：目标模型：text_to_video_prompt_package \/ gpt-5.4/)).toBeTruthy();
    expect(within(comparePanel).getAllByText(/历史恢复版本：角色在门前停顿/).length).toBeGreaterThan(0);
    expect(within(comparePanel).getByText('当前版本')).toBeTruthy();
    expect(within(comparePanel).getAllByText(/目标模型：text_to_video_prompt_package \/ gpt-5.4/).length).toBeGreaterThan(0);

    fireEvent.click(within(comparePanel).getByRole('button', { name: '恢复此版本' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    expect(within(finalPromptRegion).getByText(/历史恢复版本：角色在门前停顿/)).toBeTruthy();
    expect(screen.getAllByText('已恢复历史版本 generated_prompt_history_restore').length).toBeGreaterThan(0);
    expect(screen.getByText('已恢复历史版本 Skill 快照：skill_restore_performance、skill_restore_camera')).toBeTruthy();

    const studioVersionRegion = await screen.findByLabelText('Prompt Studio版本');
    expect(within(studioVersionRegion).getAllByText('generated_prompt_history_restore').length).toBeGreaterThan(0);

    fireEvent.click(within(studioVersionRegion).getByRole('button', { name: '对比 Prompt Studio 版本 generated_prompt_history_restore' }));

    const studioComparePanel = screen.getByLabelText('Prompt Studio版本对比');
    expect(within(studioComparePanel).getByText('历史版本：generated_prompt_history_restore')).toBeTruthy();
    const studioDiffSummary = within(studioComparePanel).getByLabelText('版本差异摘要');
    expect(within(studioDiffSummary).getByText('QA：passed → passed')).toBeTruthy();
    expect(
      within(studioDiffSummary).getByText('锁定字段：Subject / 主体、Camera / 摄影机运动 → Subject / 主体、Camera / 摄影机运动')
    ).toBeTruthy();
    expect(within(studioDiffSummary).getByText('历史新增关键行：无明显历史独有关键行')).toBeTruthy();
    expect(within(studioDiffSummary).getByText('当前新增关键行：无明显当前独有关键行')).toBeTruthy();
    expect(within(studioComparePanel).getAllByText(/历史恢复版本：角色在门前停顿/).length).toBeGreaterThan(0);
    expect(within(studioComparePanel).getByText('当前版本')).toBeTruthy();

    fireEvent.click(within(studioComparePanel).getByRole('button', { name: '恢复 Prompt Studio 版本' }));

    expect(screen.getAllByText('已恢复历史版本 generated_prompt_history_restore').length).toBeGreaterThan(0);
    expect(within(screen.getByLabelText('最终完整提示词')).getByText(/历史恢复版本：角色在门前停顿/)).toBeTruthy();
  });

  it('restores a model-specific prompt history version into the matching model format tab', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_restore_kling',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_restore_kling_kling',
              generationRunId: 'run_restore_kling',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【Kling 风格】\n单镜头执行：角色停在门前，听见钥匙声后收回手。\n负面约束：禁止无动机光源。',
              modelFormats: [
                {
                  format: 'kling',
                  label: 'Kling 风格',
                  prompt:
                    '【Kling 风格】\n单镜头执行：角色停在门前，听见钥匙声后收回手。\n负面约束：禁止无动机光源。',
                  notes: ['强调单镜头、动作终点、人物调度和负面约束。']
                }
              ],
              lockedPromptFields: [],
              qaStatus: 'pending',
              deliveryStatus: 'draft',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/model-profiles'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const historyRegion = screen.getByLabelText('提示词历史版本');
    expect(await within(historyRegion).findByText('generated_prompt_restore_kling')).toBeTruthy();
    expect(within(historyRegion).getByText('模型格式版本 · Kling 风格')).toBeTruthy();

    fireEvent.click(within(historyRegion).getByRole('button', { name: '对比 generated_prompt_restore_kling' }));
    const comparePanel = screen.getByLabelText('提示词版本对比');
    fireEvent.click(within(comparePanel).getByRole('button', { name: '恢复此版本' }));

    const formatPanel = screen.getByLabelText('视频提示词生成区');
    expect(await within(formatPanel).findByText('已恢复模型格式版本 · Kling 风格')).toBeTruthy();
    expect(within(formatPanel).getByRole('button', { name: 'Kling 风格' }).getAttribute('aria-pressed')).toBe('true');
    expect(within(formatPanel).getByText(/单镜头执行：角色停在门前/)).toBeTruthy();
  });

  it('generates the final prompt from the current shot through the API workflow', async () => {
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_001',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: 'API 生成镜头必须表现角色听见钥匙声后的防御反应。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: 'API 镜头采用门框前的中近景缓慢推进，并在手指触门前停住。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(apiShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:snapshot_001',
      targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
    });
    const apiPromptPackageWithQa = {
      ...apiPromptPackage,
      qaStatus: 'passed' as const
    };
    const apiPromptQaReport = runPromptPackageQa(apiPromptPackageWithQa);
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/shots/shot_001/generate-package') {
        return new Response(
          JSON.stringify({
            jobId: 'job_ui_package',
            status: 'queued',
            generationRunId: 'run_ui_package',
            inputHash: 'input_hash',
            outputHash: 'output_hash',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/prompt-package') {
        return new Response(
          JSON.stringify({
            jobId: 'job_ui_prompt',
            generationRunId: 'run_ui_prompt',
            inputHash: 'prompt_input_hash',
            outputHash: 'prompt_output_hash',
            promptPackage: apiPromptPackageWithQa,
            promptQaReport: apiPromptQaReport
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.click(screen.getByRole('button', { name: '生成完整提示词' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /API 生成镜头必须表现角色听见钥匙声后的防御反应/);
    expectRegionText(finalPromptRegion, /API 镜头采用门框前的中近景缓慢推进/);
    expect(within(finalPromptRegion).getByText('提示词QA: passed')).toBeTruthy();
    expect(within(finalPromptRegion).getByText('最终提示词QA明细')).toBeTruthy();
    expect(within(finalPromptRegion).getByText('Final video prompt fields are complete')).toBeTruthy();
    expect(within(finalPromptRegion).getByText('Final video prompt fields are specific and executable')).toBeTruthy();
    expect(within(finalPromptRegion).getByText('Blender previz is executable')).toBeTruthy();
    expect(screen.getAllByText('run_ui_prompt').length).toBeGreaterThan(0);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_001/generate-package',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_001/prompt-package',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('uses the final-prompt endpoint as the current-shot delivery and shows the saved prompt id', async () => {
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_001',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '最终交付端点必须按当前镜头输出可复制的完整提示词。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '摄影机沿门框缓慢推进，停在角色收回手指的动作终点。'
        }
      }
    };
    const apiPromptPackage = {
      ...compilePromptPackage(apiShotPackage, {
        targetModelName: 'gpt-5.4',
        seedHint: 'snapshot:snapshot_001',
        targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
      }),
      qaStatus: 'passed' as const
    };
    const apiPromptQaReport = runPromptPackageQa(apiPromptPackage);
    let savedPrompt: Record<string, unknown> | null = null;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify(savedPrompt ? [savedPrompt] : []), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/model-profiles'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/shots/shot_001/generate-package') {
        return new Response(
          JSON.stringify({
            jobId: 'job_final_delivery_package',
            status: 'queued',
            generationRunId: 'run_final_delivery_package',
            inputHash: 'input_hash_final_delivery_package',
            outputHash: 'output_hash_final_delivery_package',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/final-prompt') {
        expect(body.parameters.workflow).toBe('shot_to_final_prompt');
        expect(body.parameters.sourceGenerationRunId).toBe('run_final_delivery_package');
        expect(body.productionPackage.sections.directorAnalysis.content).toContain('最终交付端点');

        savedPrompt = {
          generatedPromptId: 'generated_prompt_final_delivery',
          workspaceId: 'workspace_demo',
          projectId: 'project_demo',
          shotId: 'shot_001',
          promptPackageId: apiPromptPackage.promptPackageId,
          generationRunId: 'run_final_delivery_prompt',
          providerId: 'openai',
          modelName: 'gpt-5.4',
          targetModelFamily: apiPromptPackage.targetModelFamily,
          chinesePrompt: apiPromptPackage.chinesePrompt,
          modelFormats: apiPromptPackage.modelFormats,
          skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
          lockedPromptFields: [],
          qaStatus: 'passed',
          qaReportId: apiPromptQaReport.qaReportId,
          qaSummary: apiPromptQaReport.checks.map((check) => ({
            ruleCode: check.ruleCode,
            title: check.title,
            result: check.result,
            severity: check.severity
          })),
          deliveryStatus: 'final',
          createdAt: '2026-07-05T00:00:00.000Z'
        };

        return new Response(
          JSON.stringify({
            jobId: 'job_final_delivery_prompt',
            generationRunId: 'run_final_delivery_prompt',
            inputHash: 'input_hash_final_delivery_prompt',
            outputHash: 'output_hash_final_delivery_prompt',
            promptPackage: apiPromptPackage,
            promptQaReport: apiPromptQaReport,
            generatedPrompt: savedPrompt
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        return new Response(JSON.stringify({ error: 'final_prompt_endpoint_should_save' }), { status: 500 });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.click(screen.getByRole('button', { name: '生成完整提示词' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /最终交付端点必须按当前镜头输出可复制的完整提示词/);
    expectRegionText(finalPromptRegion, /摄影机沿门框缓慢推进/);
    expectRegionText(finalPromptRegion, /交付ID：generated_prompt_final_delivery/);
    const historyRegion = screen.getByLabelText('提示词历史版本');
    expect(await within(historyRegion).findByText(`QA报告：${apiPromptQaReport.qaReportId}`)).toBeTruthy();
    expect(within(historyRegion).getByText(/QA摘要：.*video_prompt_fields_complete=pass/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_001/final-prompt',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fetchMock).not.toHaveBeenCalledWith(
      '/api/shots/shot_001/prompt-package',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('loads current shot generation_run history into the right governance panel', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/generation-runs?workspaceId=workspace_demo&projectId=project_demo&targetType=shot&targetId=shot_001') {
        return new Response(
          JSON.stringify([
            {
              generationRunId: 'run_history_final_prompt',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'shot',
              targetId: 'shot_001',
              taskType: 'final_prompt',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              promptTemplateId: 'template_prompt_package_v1',
              inputSnapshotId: 'input_content_history_prompt',
              skillIds: ['skill_film_language', 'skill_prompt_package'],
              parameters: {
                workflow: 'shot_to_final_prompt'
              },
              inputHash: 'input_hash_history_prompt',
              outputHash: 'output_hash_history_prompt',
              status: 'succeeded',
              tokenInput: 120,
              tokenOutput: 640,
              estimatedCost: 0,
              latencyMs: 42,
              createdBy: 'user_demo'
            },
            {
              generationRunId: 'run_history_shot_package',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'shot',
              targetId: 'shot_001',
              taskType: 'shot_package',
              providerId: 'mock',
              modelName: 'mock-director-v1',
              promptTemplateId: 'shot-package-v1',
              inputSnapshotId: 'input_content_history_package',
              skillIds: ['skill_actor_blocking'],
              parameters: {
                workflow: 'shot_to_production_package'
              },
              inputHash: 'input_hash_history_package',
              outputHash: 'output_hash_history_package',
              status: 'succeeded',
              tokenInput: 90,
              tokenOutput: 420,
              estimatedCost: 0,
              latencyMs: 20,
              createdBy: 'user_demo'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/model-profiles' ||
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const runHistory = await within(screen.getByLabelText('镜头治理栏')).findByLabelText('generation_run 历史');
    expect(within(runHistory).getByRole('heading', { name: 'generation_run 历史' })).toBeTruthy();
    expect(within(runHistory).getByText('run_history_final_prompt')).toBeTruthy();
    expect(within(runHistory).getByText('final_prompt · openai / gpt-5.4 · succeeded')).toBeTruthy();
    expect(within(runHistory).getByText('run_history_shot_package')).toBeTruthy();
    expect(within(runHistory).getByText('shot_package · mock / mock-director-v1 · succeeded')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/generation-runs?workspaceId=workspace_demo&projectId=project_demo&targetType=shot&targetId=shot_001',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('outputs the current shot final prompt from the right governance panel', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_001',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '右侧最终提示词出口必须输出当前镜头的完整执行提示词。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '从角色肩后缓慢推进到门把手，停在手指收回的一刻。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(apiShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:snapshot_001',
      targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/shots?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/shots/shot_001/generate-package') {
        expect(body.providerId).toBe('openai');
        expect(body.modelName).toBe('gpt-5.4');
        expect(body.parameters.workflow).toBe('shot_to_production_package');

        return new Response(
          JSON.stringify({
            jobId: 'job_right_final_package',
            status: 'queued',
            generationRunId: 'run_right_final_package',
            inputHash: 'input_hash',
            outputHash: 'output_hash',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/prompt-package') {
        expect(body.parameters.workflow).toBe('shot_to_final_prompt');
        expect(body.parameters.sourceGenerationRunId).toBe('run_right_final_package');

        return new Response(
          JSON.stringify({
            jobId: 'job_right_final_prompt',
            generationRunId: 'run_right_final_prompt',
            inputHash: 'prompt_input_hash',
            outputHash: 'prompt_output_hash',
            promptPackage: apiPromptPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts') {
        expect(body.shotId).toBe('shot_001');
        expect(body.generationRunId).toBe('run_right_final_prompt');
        expect(body.chinesePrompt).toContain('右侧最终提示词出口必须输出当前镜头的完整执行提示词');

        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_right_final',
            projectId: 'project_demo',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    fireEvent.click(within(governancePanel).getByRole('button', { name: '重跑镜头包并输出完整提示词' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /右侧最终提示词出口必须输出当前镜头的完整执行提示词/);
    expectRegionText(finalPromptRegion, /从角色肩后缓慢推进到门把手/);
    expect(
      await within(governancePanel).findByText(/右侧最终提示词出口必须输出当前镜头的完整执行提示词/)
    ).toBeTruthy();
    expect(within(governancePanel).getByText(/从角色肩后缓慢推进到门把手/)).toBeTruthy();
    fireEvent.click(within(governancePanel).getByRole('button', { name: '复制右侧完整提示词' }));
    expect(writeText).toHaveBeenCalledWith(apiPromptPackage.chinesePrompt);
    expect(await within(governancePanel).findByText('右侧提示词已复制')).toBeTruthy();
    expect(await screen.findByText('generated_prompt_right_final')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/shots/shot_001/prompt-package', expect.objectContaining({ method: 'POST' }));
  });

  it('links final prompt generation to generation_run, QA version governance, and rerun controls', async () => {
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_prompt_governed',
      packageId: 'pkg_prompt_governed',
      status: 'generated' as const,
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '治理链路镜头必须在最终提示词生成后自动记录 QA 和版本。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '从门缝漏光处缓慢推进到角色收回手指的动作终点。'
        }
      }
    };
    const apiPromptPackage = {
      ...compilePromptPackage(apiShotPackage, {
        targetModelName: 'gpt-5.4',
        seedHint: 'snapshot:input_content_prompt_governed',
        targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
      }),
      qaStatus: 'passed' as const
    };
    const apiPromptQaReport = runPromptPackageQa(apiPromptPackage);
    const governedShotPackage = {
      ...apiShotPackage,
      qaReportId: 'qa_pkg_prompt_governed',
      status: 'reviewed' as const,
      updatedFromRunId: 'run_prompt_governed_prompt'
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.metadata).toMatchObject({
          shotId: 'shot_prompt_governed',
          source: 'shot_final_prompt'
        });

        return new Response(
          JSON.stringify({ inputContentId: 'input_content_prompt_governed' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_prompt_governed/generate-package') {
        return new Response(
          JSON.stringify({
            jobId: 'job_prompt_governed_package',
            status: 'queued',
            generationRunId: 'run_prompt_governed_package',
            inputHash: 'input_hash_prompt_governed_package',
            outputHash: 'output_hash_prompt_governed_package',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_prompt_governed/prompt-package') {
        expect(body.parameters).toMatchObject({
          workflow: 'shot_to_final_prompt',
          sourceGenerationRunId: 'run_prompt_governed_package'
        });

        return new Response(
          JSON.stringify({
            jobId: 'job_prompt_governed_prompt',
            generationRunId: 'run_prompt_governed_prompt',
            inputHash: 'input_hash_prompt_governed_prompt',
            outputHash: 'output_hash_prompt_governed_prompt',
            promptPackage: apiPromptPackage,
            promptQaReport: apiPromptQaReport
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_prompt_governed/governance') {
        expect(body).toMatchObject({
          workspaceId: 'workspace_demo',
          projectId: 'project_demo',
          createdBy: 'user_demo',
          generationRunId: 'run_prompt_governed_prompt',
          reason: 'governance after final prompt generation'
        });

        return new Response(
          JSON.stringify({
            qaReport: {
              qaReportId: 'qa_pkg_prompt_governed',
              targetType: 'package',
              targetId: 'pkg_prompt_governed',
              status: 'passed',
              checks: [
                {
                  ruleCode: 'motivated_light',
                  title: 'Light has motivated source',
                  result: 'pass',
                  severity: 'low',
                  evidence: '门缝漏光',
                  suggestion: 'No action required'
                }
              ],
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            version: {
              versionId: 'version_pkg_prompt_governed_1',
              entityType: 'package',
              entityId: 'pkg_prompt_governed',
              versionNumber: 1,
              snapshot: governedShotPackage,
              reason: 'governance after final prompt generation',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            package: governedShotPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/generation-runs/run_prompt_governed_prompt') {
        return new Response(
          JSON.stringify({
            generationRunId: 'run_prompt_governed_prompt',
            providerId: 'openai',
            modelName: 'gpt-5.4',
            promptTemplateId: 'template_prompt_package_v1',
            inputSnapshotId: 'input_content_prompt_governed',
            skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
            parameters: {
              workflow: 'shot_to_final_prompt',
              temperature: 0.25,
              sourceGenerationRunId: 'run_prompt_governed_package'
            },
            inputHash: 'input_hash_prompt_governed_prompt',
            outputHash: 'output_hash_prompt_governed_prompt',
            status: 'succeeded',
            tokenInput: 160,
            tokenOutput: 720,
            estimatedCost: 0,
            latencyMs: 48,
            targetType: 'shot',
            targetId: 'shot_prompt_governed',
            taskType: 'prompt_package'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        expect(body.generationRunId).toBe('run_prompt_governed_prompt');
        expect(body.qaStatus).toBe('passed');

        return new Response(
          JSON.stringify({ generatedPromptId: 'generated_prompt_governed_final' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_prompt_governed"
        shotPackage={apiShotPackage}
      />
    );

    const governancePanel = screen.getByLabelText('镜头治理栏');
    fireEvent.click(within(governancePanel).getByRole('button', { name: '重跑镜头包并输出完整提示词' }));

    await expectRegionTextAsync(screen.getByLabelText('最终完整提示词'), /治理链路镜头必须在最终提示词生成后自动记录 QA 和版本/);
    expect(await within(governancePanel).findByText('generated_prompt_governed_final')).toBeTruthy();
    expect(await within(governancePanel).findByText('QA passed · Version 1 · qa_pkg_prompt_governed')).toBeTruthy();
    expect(within(governancePanel).getByText('治理来源：run_prompt_governed_prompt')).toBeTruthy();
    expect(within(governancePanel).getByText('版本快照：version_pkg_prompt_governed_1')).toBeTruthy();
    expect(within(governancePanel).getByText('QA目标：package/pkg_prompt_governed')).toBeTruthy();
    expect(within(governancePanel).getByText('任务：prompt_package -> shot/shot_prompt_governed')).toBeTruthy();
    expect(within(governancePanel).getByText('输入快照：input_content_prompt_governed')).toBeTruthy();
    expect(within(governancePanel).getByText('Hash：input_hash_prompt_governed_prompt -> output_hash_prompt_governed_prompt')).toBeTruthy();
    expect(within(governancePanel).getByRole('button', { name: '重跑当前镜头完整提示词' })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_prompt_governed/governance',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/generation-runs/run_prompt_governed_prompt',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('exports the current shot package as Markdown from the workspace topbar', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/shots?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/shots/shot_001/package/export') {
        expect(body.workspaceId).toBe('workspace_demo');
        expect(body.projectId).toBe('project_demo');
        expect(body.format).toBe('markdown');
        expect(body.package).toMatchObject({
          packageId: 'pkg_shot_001',
          shotId: 'shot_001',
          updatedFromRunId: 'run_001'
        });

        return new Response(
          '# Shot Package shot_001\n\n## directorAnalysis\n\n当前镜头导出的是门前停顿的完整导演包。',
          { status: 200, headers: { 'content-type': 'text/markdown' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.click(screen.getByRole('button', { name: '导出' }));

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(await within(governancePanel).findByText('导出完成 · markdown')).toBeTruthy();
    expect(within(governancePanel).getByText(/当前镜头导出的是门前停顿的完整导演包/)).toBeTruthy();
    expect(within(governancePanel).getByText('导出来源：run_001')).toBeTruthy();
    expect(within(governancePanel).getByText('导出包状态：generated')).toBeTruthy();
    expect(within(governancePanel).getByText('导出QA：未治理')).toBeTruthy();
    expect(within(governancePanel).getByText('导出版本：未生成')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_001/package/export',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('uses the right governance model settings when running director analysis', async () => {
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_001',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '右侧治理栏触发 DeepSeek 后生成当前镜头的导演分析。'
        }
      }
    };
    const governedShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_001',
      packageId: 'pkg_shot_001_governed',
      status: 'locked' as const,
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '治理回写只负责 QA 和版本，不应覆盖右侧治理栏生成的最终提示词正文。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(apiShotPackage, {
      targetModelName: 'deepseek-v3',
      seedHint: 'snapshot:input_content_right_panel',
      targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
    });
    const { blenderPreviz: _omittedBlenderPreviz, ...apiPromptPackageWithoutBlenderPreviz } = apiPromptPackage;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.providerId).toBeUndefined();
        expect(body.metadata).toMatchObject({
          shotId: 'shot_001',
          providerId: 'deepseek',
          modelName: 'deepseek-v3',
          source: 'shot_final_prompt'
        });

        return new Response(
          JSON.stringify({ inputContentId: 'input_content_right_panel' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/generate-package') {
        expect(body.providerId).toBe('deepseek');
        expect(body.modelName).toBe('deepseek-v3');
        expect(body.inputSnapshotId).toBe('input_content_right_panel');

        return new Response(
          JSON.stringify({
            jobId: 'job_right_panel_package',
            status: 'queued',
            generationRunId: 'run_right_panel_package',
            inputHash: 'input_hash',
            outputHash: 'output_hash',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/final-prompt') {
        expect(body.providerId).toBe('deepseek');
        expect(body.modelName).toBe('deepseek-v3');
        expect(body.inputSnapshotId).toBe('input_content_right_panel');
        expect(body.parameters.sourceGenerationRunId).toBe('run_right_panel_package');

        return new Response(
          JSON.stringify({
            jobId: 'job_right_panel_prompt',
            generationRunId: 'run_right_panel_prompt',
            inputHash: 'prompt_input_hash',
            outputHash: 'prompt_output_hash',
            promptPackage: apiPromptPackageWithoutBlenderPreviz,
            generatedPrompt: {
              generatedPromptId: 'generated_prompt_right_panel'
            }
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts') {
        expect(body.providerId).toBe('deepseek');
        expect(body.modelName).toBe('deepseek-v3');
        expect(body.generationRunId).toBe('run_right_panel_prompt');

        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_right_panel',
            projectId: 'project_demo',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/generation-runs/run_right_panel_prompt') {
        return new Response(
          JSON.stringify({
            generationRunId: 'run_right_panel_prompt',
            providerId: 'deepseek',
            modelName: 'deepseek-v3',
            promptTemplateId: 'template_prompt_package_v1',
            inputSnapshotId: 'input_content_right_panel',
            skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
            parameters: {
              workflow: 'shot_to_final_prompt',
              temperature: 0.25,
              sourceGenerationRunId: 'run_right_panel_package',
              providerExecutionMode: 'missing_key_fallback',
              providerStatus: 'fallback',
              providerErrorClass: 'missing_api_key',
              providerSafeMessage: 'DeepSeek API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。',
              providerRetryable: false,
              providerUsage: { inputTokens: 0, outputTokens: 0 },
              providerCost: { estimatedUsd: 0 },
              providerAdapterName: 'deepseek-compatible-adapter',
              providerAdapterProtocol: 'openai_chat_completions',
              providerEndpointUrl: 'https://api.deepseek.com/chat/completions',
              providerResponseId: null,
              providerApiKeyEnvVar: 'DEEPSEEK_API_KEY',
              providerWarnings: [
                'DEEPSEEK_API_KEY 未配置；已使用确定性 Mock 输出，并保留 provider 溯源。'
              ]
            },
            inputHash: 'prompt_input_hash',
            outputHash: 'prompt_output_hash',
            status: 'succeeded',
            tokenInput: 160,
            tokenOutput: 720,
            estimatedCost: 0,
            latencyMs: 58,
            targetType: 'shot',
            targetId: 'shot_001',
            taskType: 'final_prompt'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/governance') {
        expect(body).toMatchObject({
          workspaceId: 'workspace_demo',
          projectId: 'project_demo',
          createdBy: 'user_demo',
          generationRunId: 'run_right_panel_prompt',
          reason: 'governance after final prompt generation'
        });

        return new Response(
          JSON.stringify({
            qaReport: {
              qaReportId: 'qa_pkg_shot_001_governed',
              targetType: 'package',
              targetId: 'pkg_shot_001_governed',
              status: 'passed',
              checks: [
                {
                  ruleCode: 'final_prompt_governance_preserves_delivery',
                  title: 'Governance preserves final prompt delivery',
                  result: 'pass',
                  severity: 'low',
                  evidence: '提示词交付由 final-prompt 响应决定',
                  suggestion: 'No action required'
                }
              ],
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            version: {
              versionId: 'version_pkg_shot_001_governed_1',
              entityType: 'package',
              entityId: 'pkg_shot_001_governed',
              versionNumber: 1,
              snapshot: governedShotPackage,
              reason: 'governance after final prompt generation',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            package: governedShotPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'deepseek' } });
    fireEvent.click(screen.getByRole('button', { name: '运行导演分析' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /右侧治理栏触发 DeepSeek 后生成当前镜头的导演分析/);
    expectRegionText(finalPromptRegion, /目标模型：text_to_video_prompt_package \/ deepseek-v3/);
    expect(screen.getAllByText('run_right_panel_prompt').length).toBeGreaterThan(0);
    expect(await screen.findByText('generated_prompt_right_panel')).toBeTruthy();
    expect(await screen.findByText('skillIds: 3 · inputSnapshotId: input_content_right_panel')).toBeTruthy();
    const generationEvidence = await within(screen.getByLabelText('镜头治理栏')).findByLabelText('generation_run 运行证据');
    expect(await within(screen.getByLabelText('镜头治理栏')).findByText('QA passed · Version 1 · qa_pkg_shot_001_governed')).toBeTruthy();
    expectRegionText(finalPromptRegion, /右侧治理栏触发 DeepSeek 后生成当前镜头的导演分析/);
    expect(finalPromptRegion.textContent).not.toContain('治理回写只负责 QA 和版本');
    expect(
      within(generationEvidence).getByText(
        '模型执行：missing_key_fallback · deepseek-compatible-adapter · openai_chat_completions'
      )
    ).toBeTruthy();
    expect(within(generationEvidence).getByText('Provider 状态：fallback · missing_api_key')).toBeTruthy();
    expect(
      within(generationEvidence).getByText('DeepSeek API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。')
    ).toBeTruthy();
    expect(within(generationEvidence).getByText('Endpoint：https://api.deepseek.com/chat/completions')).toBeTruthy();
    expect(within(generationEvidence).getByText('Response ID：未返回')).toBeTruthy();
    expect(within(generationEvidence).getByText('API Key：DEEPSEEK_API_KEY')).toBeTruthy();
    expect(within(generationEvidence).getByText(/DEEPSEEK_API_KEY 未配置/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_001/final-prompt',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_001/governance',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('keeps a manual provider selection when saved preferences resolve later', async () => {
    let resolvePreference!: (response: Response) => void;
    let preferenceRequested = false;
    const delayedPreference = new Promise<Response>((resolve) => {
      resolvePreference = resolve;
    });

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/user-preferences?workspaceId=workspace_demo&userId=user_demo') {
        preferenceRequested = true;
        return delayedPreference;
      }

      if (url === '/api/model-profiles') {
        return new Response(
          JSON.stringify([
            {
              modelProfileId: 'model_openai_gpt_54',
              providerId: 'openai',
              providerLabel: 'GPT',
              modelName: 'gpt-5.4',
              displayName: 'GPT 5.4',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['结构化导演分析', '最终提示词包'],
              supportedParameters: ['temperature'],
              defaultParameters: { temperature: 0.35 },
              apiKeyEnvVar: 'OPENAI_API_KEY',
              apiKeyStatus: 'missing',
              enabled: true
            },
            {
              modelProfileId: 'model_deepseek_v3',
              providerId: 'deepseek',
              providerLabel: 'DeepSeek',
              modelName: 'deepseek-v3',
              displayName: 'DeepSeek V3',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['中文导演分析', '最终提示词包'],
              supportedParameters: ['temperature'],
              defaultParameters: { temperature: 0.2 },
              apiKeyEnvVar: 'DEEPSEEK_API_KEY',
              apiKeyStatus: 'missing',
              enabled: true
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active' ||
        url === '/api/skills?workspaceId=workspace_demo&status=active' ||
        url === '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=project&targetId=project_demo' ||
        url === '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_001'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    await waitFor(() => expect(preferenceRequested).toBe(true));
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'deepseek' } });
    expect((screen.getByLabelText('Provider') as HTMLSelectElement).value).toBe('deepseek');
    expect((screen.getByLabelText('Model') as HTMLSelectElement).value).toBe('deepseek-v3');

    await act(async () => {
      resolvePreference(
        new Response(
          JSON.stringify({
            userPreferenceId: 'pref_workspace_demo_user_demo',
            workspaceId: 'workspace_demo',
            userId: 'user_demo',
            locale: 'zh-CN',
            defaultProviderId: 'openai',
            defaultModelName: 'gpt-5.4',
            defaultPromptFormat: 'kling',
            settings: {},
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect((screen.getByLabelText('Provider') as HTMLSelectElement).value).toBe('deepseek');
    expect((screen.getByLabelText('Model') as HTMLSelectElement).value).toBe('deepseek-v3');
  });

  it('keeps a manual governance model selection when project defaults resolve later', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/model-profiles') {
        return new Response(
          JSON.stringify([
            {
              modelProfileId: 'model_openai_gpt_54',
              providerId: 'openai',
              providerLabel: 'GPT',
              modelName: 'gpt-5.4',
              displayName: 'GPT 5.4',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['结构化导演分析', '最终提示词包'],
              supportedParameters: ['temperature'],
              defaultParameters: { temperature: 0.35 },
              apiKeyEnvVar: 'OPENAI_API_KEY',
              apiKeyStatus: 'missing',
              enabled: true
            },
            {
              modelProfileId: 'model_deepseek_v3',
              providerId: 'deepseek',
              providerLabel: 'DeepSeek',
              modelName: 'deepseek-v3',
              displayName: 'DeepSeek V3',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['中文导演分析', '最终提示词包'],
              supportedParameters: ['temperature'],
              defaultParameters: { temperature: 0.3 },
              apiKeyEnvVar: 'DEEPSEEK_API_KEY',
              apiKeyStatus: 'missing',
              enabled: true
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
    });

    const { rerender } = render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'deepseek' } });
    expect((screen.getByLabelText('Provider') as HTMLSelectElement).value).toBe('deepseek');
    expect((screen.getByLabelText('Model') as HTMLSelectElement).value).toBe('deepseek-v3');

    rerender(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        initialProviderId="openai"
        initialModelName="gpt-5.4"
      />
    );

    await waitFor(() => expect((screen.getByLabelText('Provider') as HTMLSelectElement).value).toBe('deepseek'));
    expect((screen.getByLabelText('Model') as HTMLSelectElement).value).toBe('deepseek-v3');
  });

  it('passes edited right-panel model parameters into final prompt generation and generation_run evidence', async () => {
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_param_prompt',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '模型参数测试镜头必须把右侧温度和输出长度写入 generation_run。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(apiShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:input_content_param_prompt',
      targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/model-profiles') {
        return new Response(
          JSON.stringify([
            {
              modelProfileId: 'model_openai_gpt_54',
              providerId: 'openai',
              providerLabel: 'GPT',
              modelName: 'gpt-5.4',
              displayName: 'GPT 5.4',
              taskTypes: ['director_analysis', 'prompt_package'],
              capabilities: ['结构化导演分析', '最终提示词包'],
              supportedParameters: ['temperature', 'maxOutputTokens'],
              defaultParameters: { temperature: 0.35, maxOutputTokens: 2400 },
              apiKeyEnvVar: 'OPENAI_API_KEY',
              apiKeyStatus: 'configured',
              enabled: true
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ inputContentId: 'input_content_param_prompt' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_param_prompt/generate-package') {
        expect(body.parameters).toMatchObject({
          workflow: 'shot_to_production_package',
          temperature: 0.62,
          maxOutputTokens: 3600
        });

        return new Response(
          JSON.stringify({
            jobId: 'job_param_package',
            status: 'queued',
            generationRunId: 'run_param_package',
            inputHash: 'input_hash_param_package',
            outputHash: 'output_hash_param_package',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_param_prompt/prompt-package') {
        expect(body.parameters).toMatchObject({
          workflow: 'shot_to_final_prompt',
          temperature: 0.62,
          maxOutputTokens: 3600,
          sourceGenerationRunId: 'run_param_package'
        });

        return new Response(
          JSON.stringify({
            jobId: 'job_param_prompt',
            generationRunId: 'run_param_prompt',
            inputHash: 'input_hash_param_prompt',
            outputHash: 'output_hash_param_prompt',
            promptPackage: apiPromptPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_param_prompt/governance') {
        return new Response(
          JSON.stringify({
            qaReport: {
              qaReportId: 'qa_pkg_param_prompt',
              targetType: 'package',
              targetId: 'pkg_shot_001',
              status: 'passed',
              checks: [],
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            version: {
              versionId: 'version_pkg_param_prompt_1',
              entityType: 'package',
              entityId: 'pkg_shot_001',
              versionNumber: 1,
              snapshot: apiShotPackage,
              reason: 'governance after final prompt generation',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            package: apiShotPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/generation-runs/run_param_prompt') {
        return new Response(
          JSON.stringify({
            generationRunId: 'run_param_prompt',
            providerId: 'openai',
            modelName: 'gpt-5.4',
            promptTemplateId: 'template_prompt_package_v1',
            inputSnapshotId: 'input_content_param_prompt',
            skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
            parameters: {
              workflow: 'shot_to_final_prompt',
              temperature: 0.62,
              maxOutputTokens: 3600,
              sourceGenerationRunId: 'run_param_package'
            },
            inputHash: 'input_hash_param_prompt',
            outputHash: 'output_hash_param_prompt',
            status: 'succeeded',
            tokenInput: 180,
            tokenOutput: 700,
            estimatedCost: 0,
            latencyMs: 52,
            targetType: 'shot',
            targetId: 'shot_param_prompt',
            taskType: 'prompt_package'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ generatedPromptId: 'generated_prompt_param_prompt' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <WorkspaceShell
        locale="zh-CN"
        projectTitle="TRACE（沉痕）"
        shotId="shot_param_prompt"
        shotPackage={apiShotPackage}
      />
    );

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(await within(governancePanel).findByText('模型参数')).toBeTruthy();
    fireEvent.change(within(governancePanel).getByLabelText('Temperature'), { target: { value: '0.62' } });
    fireEvent.change(within(governancePanel).getByLabelText('Max Output Tokens'), { target: { value: '3600' } });

    fireEvent.click(within(governancePanel).getByRole('button', { name: '重跑镜头包并输出完整提示词' }));

    await expectRegionTextAsync(screen.getByLabelText('最终完整提示词'), /模型参数测试镜头/);
    expect(await within(governancePanel).findByText('generated_prompt_param_prompt')).toBeTruthy();
    expect(
      await within(governancePanel).findByText(
        '参数：workflow=shot_to_final_prompt · temperature=0.62 · maxOutputTokens=3600 · sourceGenerationRunId=run_param_package'
      )
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_param_prompt/prompt-package',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('saves generated prompts to history and copies the final prompt', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const apiShotPackage = {
      ...sampleShotPackage,
      shotId: 'shot_001',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '复制历史镜头必须保存最终提示词并允许复制。'
        }
      }
    };
    const apiPromptPackage = compilePromptPackage(apiShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:snapshot_001',
      targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/shots/shot_001/generate-package') {
        return new Response(
          JSON.stringify({
            jobId: 'job_history_package',
            status: 'queued',
            generationRunId: 'run_history_package',
            inputHash: 'input_hash',
            outputHash: 'output_hash',
            package: apiShotPackage
          }),
          { status: 202, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/prompt-package') {
        return new Response(
          JSON.stringify({
            jobId: 'job_history_prompt',
            generationRunId: 'run_history_prompt',
            inputHash: 'prompt_input_hash',
            outputHash: 'prompt_output_hash',
            promptPackage: apiPromptPackage
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts') {
        expect(body.generationRunId).toBe('run_history_prompt');
        expect(body.promptPackageId).toBe(apiPromptPackage.promptPackageId);
        expect(body.chinesePrompt).toContain('复制历史镜头必须保存最终提示词并允许复制');

        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_ui_1',
            projectId: 'project_demo',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.click(screen.getByRole('button', { name: '生成完整提示词' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    await expectRegionTextAsync(finalPromptRegion, /复制历史镜头必须保存最终提示词并允许复制/);
    expect(await screen.findByText('generated_prompt_ui_1')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '复制提示词' }));

    expect(writeText).toHaveBeenCalledWith(apiPromptPackage.chinesePrompt);
    expect(await screen.findByText('已复制')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/generated-prompts',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('analyzes user creative input inside the project workspace', async () => {
    let savedIntakePrompt: Record<string, unknown> | null = null;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/intake/analyze') {
        expect(body.workspaceId).toBe('workspace_demo');
        expect(body.projectId).toBe('project_demo');
        expect(body.text).toContain('镜头1');
        expect(body.targetModel).toBe('gpt-5.4');

        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'gpt-5.4',
            structure: {
              storyPremise: '女主在雨夜办公室发现辞职信。',
              theme: '被压住的决定成为可见证据。',
              characters: ['女主'],
              conflict: '女主必须面对被隐藏的离职决定。',
              scene: '雨夜空办公室',
              emotion: '压抑、悬疑',
              actions: ['发现桌上的辞职信'],
              camera: '慢慢推进',
              characterRelationships: ['女主与男主存在被辞职信触发的关系裂缝。'],
              characterGoals: ['确认辞职信来源并压住关系失控的恐惧。'],
              dialogue: ['本镜头优先用动作和视线承载信息，不依赖解释性台词。'],
              time: '雨夜',
              space: '雨夜空办公室，门在画面右侧，桌面辞职信在中景。',
              rhythm: '慢节奏推进，停在动作终点。',
              visualStyle: '写实悬疑短剧质感，冷色真实光源。',
              videoConstraints: ['单镜头执行', '动作终点清楚', '真实光源', '轴线连续']
            },
            diagnosis: {
              strengths: ['已经提供了可拍摄的主要动作或核心事件。'],
              problems: ['人物目标和阻碍还不够明确'],
              risks: ['如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。'],
              missingInfo: ['缺少明确的镜头终点', '缺少轴线和银幕方向'],
              priorityFixes: ['先锁定本镜头的动作终点，再补齐角色目标、阻碍和情绪变化。'],
              suggestions: ['把本镜头压缩为一个主要动作。']
            },
            performancePlan: {
              actingObjective: '女主要确认桌上辞职信是否来自男主。',
              emotionalArc: '从压住疑心到看见证据后身体重量下沉。',
              breath: '进入办公室前呼吸短暂停住，看到信纸后慢慢压低。',
              eyeLine: '视线先避开信纸，再落回桌面。',
              pauseAndGesture: '手停在信纸上方，停顿半拍后不立刻触碰。',
              bodyBehavior: '肩颈重量下沉，脚步收住。',
              distanceShift: '从门口到桌前保持一段犹豫距离。',
              movementPath: '女主从门口进入，沿左侧走到桌前。',
              cameraRelationship: '镜头慢慢推进到手停住的位置。'
            },
            shotStoryboardPlan: {
              shotType: '中景到中近景',
              framing: '门和桌面证据保持同画面关系。',
              cameraPosition: '眼平机位，略偏桌面方向。',
              cameraMovement: '慢慢推进，在手停住时停机。',
              shotRhythm: '先建立空间压力，再让动作终点落在信纸前。',
              editPoint: '手停在信纸上方且呼吸压住时剪出。',
              continuityRisk: '保持门在右侧，避免轴线反转。',
              generationNote: '单镜头执行，不加入第二事件。'
            },
            professionalAdvice: professionalAdviceFixture,
            skillMatches: [
              {
                skillId: 'skill_storyboard_analysis',
                name: '分镜分析 Skill',
                category: 'storyboard',
                reason: '输入包含镜头或分镜语言。',
                confidence: 0.93
              },
              {
                skillId: 'skill_ai_video_prompt',
                name: 'AI视频提示词 Skill',
                category: 'prompt',
                reason: '最终输出需要稳定、字段化提示词。',
                confidence: 0.86
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜空办公室里的女主和辞职信。',
              character: '女主',
              action: '发现桌上的辞职信',
              performance: '压住呼吸，视线停在纸面。',
              blocking: '女主从门口走到桌前。',
              camera: '慢慢推进',
              shotType: '中景',
              lens: '自然透视。',
              lighting: '冷色窗光。',
              environment: '雨夜空办公室',
              mood: '压抑、悬疑',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '保持轴线。',
              negativePrompt: '禁止无动机光源。',
              modelSpecificNotes: '保持单镜头。'
            },
            copyReadyPrompt:
              '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nCamera / 摄影机运动：慢慢推进\nNegative Prompt / 避免项：禁止无动机光源。'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify(savedIntakePrompt ? [savedIntakePrompt] : []), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        expect(body.promptPackageId).toContain('prompt_intake_shot_001');
        expect(body.chinesePrompt).toContain('【完整提示词｜shot_001】');
        expect(body.editSummary).toContain('内容输入生成：分镜/镜头描述');

        savedIntakePrompt = {
          generatedPromptId: 'generated_prompt_workspace_intake',
          projectId: 'project_demo',
          createdAt: '2026-07-05T00:00:00.000Z',
          ...body
        };

        return new Response(JSON.stringify(savedIntakePrompt), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.change(screen.getByLabelText('创作内容输入'), {
      target: {
        value: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    const analysisRegion = screen.getByLabelText('输入分析结果');
    expect(await within(analysisRegion).findByText('分镜/镜头描述')).toBeTruthy();
    expect(within(analysisRegion).getByText('优点')).toBeTruthy();
    expect(within(analysisRegion).getByText('已经提供了可拍摄的主要动作或核心事件。')).toBeTruthy();
    expect(within(analysisRegion).getByText('人物目标和阻碍还不够明确')).toBeTruthy();
    expect(within(analysisRegion).getByText('风险')).toBeTruthy();
    expect(within(analysisRegion).getByText('如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。')).toBeTruthy();
    expect(within(analysisRegion).getByText('优先优化项')).toBeTruthy();
    expect(within(analysisRegion).getByText('先锁定本镜头的动作终点，再补齐角色目标、阻碍和情绪变化。')).toBeTruthy();
    expect(within(analysisRegion).getByText('内容结构化解析')).toBeTruthy();
    expect(within(analysisRegion).getByText('人物关系')).toBeTruthy();
    expect(within(analysisRegion).getByText('女主与男主存在被辞职信触发的关系裂缝。')).toBeTruthy();
    expect(within(analysisRegion).getByText('人物目标')).toBeTruthy();
    expect(within(analysisRegion).getByText('确认辞职信来源并压住关系失控的恐惧。')).toBeTruthy();
    expect(within(analysisRegion).getByText('潜在视频生成约束')).toBeTruthy();
    expect(within(analysisRegion).getByText('单镜头执行；动作终点清楚；真实光源；轴线连续')).toBeTruthy();
    expect(within(analysisRegion).getByText('表演与调度区')).toBeTruthy();
    expect(within(analysisRegion).getByText('呼吸控制')).toBeTruthy();
    expect(within(analysisRegion).getByText('进入办公室前呼吸短暂停住，看到信纸后慢慢压低。')).toBeTruthy();
    expect(within(analysisRegion).getByText('镜头与分镜区')).toBeTruthy();
    expect(within(analysisRegion).getByText('剪辑点建议')).toBeTruthy();
    expect(within(analysisRegion).getByText('手停在信纸上方且呼吸压住时剪出。')).toBeTruthy();
    expect(within(analysisRegion).getByText(/分镜分析 Skill/)).toBeTruthy();
    expect(within(analysisRegion).getByText(/雨夜空办公室里的女主和辞职信/)).toBeTruthy();
    expect(within(analysisRegion).getByText('专业建议')).toBeTruthy();
    expect(within(analysisRegion).getByText('编剧角度')).toBeTruthy();
    expect(within(analysisRegion).getByText('导演角度')).toBeTruthy();
    expect(within(analysisRegion).getByText('摄影角度')).toBeTruthy();
    expect(within(analysisRegion).getByText('表演指导')).toBeTruthy();
    expect(within(analysisRegion).getByText('分镜设计')).toBeTruthy();
    expect(within(analysisRegion).getByText('AI视频生成')).toBeTruthy();
    expect(within(analysisRegion).getByText(/呼吸、视线停顿、手部微动作/)).toBeTruthy();
    expect(screen.getAllByText(/【稳定视频提示词】/).length).toBeGreaterThan(0);
    const governancePanel = screen.getByLabelText('镜头治理栏');
    const analysisGovernance = await within(governancePanel).findByLabelText('输入分析治理');
    expect(within(analysisGovernance).getByRole('heading', { name: '输入分析治理' })).toBeTruthy();
    expect(within(analysisGovernance).getByText('分镜/镜头描述 · gpt-5.4')).toBeTruthy();
    expect(within(analysisGovernance).getByText('缺失信息')).toBeTruthy();
    expect(within(analysisGovernance).getByText('缺少明确的镜头终点')).toBeTruthy();
    expect(within(analysisGovernance).getByText('缺少轴线和银幕方向')).toBeTruthy();
    expect(within(analysisGovernance).getByText('优先修正项')).toBeTruthy();
    expect(within(analysisGovernance).getByText('先锁定本镜头的动作终点，再补齐角色目标、阻碍和情绪变化。')).toBeTruthy();
    expect(within(analysisGovernance).getByText('匹配 Skill')).toBeTruthy();
    expect(within(analysisGovernance).getByText('分镜分析 Skill · storyboard · 93%')).toBeTruthy();
    expect(within(analysisGovernance).getByText('专业建议快照')).toBeTruthy();
    expect(within(analysisGovernance).getByText('导演角度')).toBeTruthy();
    expect(within(analysisGovernance).getByText('镜头只保留一个主要动作，让观众看见情绪从压住到暴露的变化。')).toBeTruthy();
    expect(within(analysisGovernance).getByText('表演指导')).toBeTruthy();
    expect(within(analysisGovernance).getByText('用呼吸、视线停顿、手部微动作表达压力，不用解释性台词。')).toBeTruthy();
    const promptStudioContext = await screen.findByLabelText('Prompt Studio上下文');
    expect(within(promptStudioContext).getByRole('heading', { name: 'Prompt Studio上下文' })).toBeTruthy();
    expect(within(promptStudioContext).getByText('原始输入')).toBeTruthy();
    expect(within(promptStudioContext).getByText(/女主在雨夜走进空办公室，发现桌上的辞职信/)).toBeTruthy();
    expect(within(promptStudioContext).getByText('分析摘要')).toBeTruthy();
    expect(within(promptStudioContext).getByText('女主在雨夜办公室发现辞职信。')).toBeTruthy();
    expect(within(promptStudioContext).getByText('Skill匹配结果')).toBeTruthy();
    expect(within(promptStudioContext).getByText('分镜分析 Skill · storyboard · 93%')).toBeTruthy();
    expect(within(promptStudioContext).getByText('缺失信息')).toBeTruthy();
    expect(within(promptStudioContext).getByText('缺少明确的镜头终点')).toBeTruthy();
    const governancePromptHistory = await within(governancePanel).findByLabelText('提示词历史版本');
    expect(await within(governancePromptHistory).findByText('generated_prompt_workspace_intake')).toBeTruthy();
    expect(within(governancePromptHistory).getByText('内容输入稳定提示词')).toBeTruthy();
    expect(await screen.findByText('Prompt Studio版本')).toBeTruthy();
    expect(screen.getAllByText('内容输入稳定提示词').length).toBeGreaterThanOrEqual(2);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/intake/analyze',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('lets creative intake auto-match Skills when no shot Skill is explicitly bound', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (
        url === '/api/model-profiles' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active' ||
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo' ||
        url === '/api/skills?workspaceId=workspace_demo&status=active' ||
        url ===
          '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_001'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.metadata.skillIds).toEqual([]);
        expect(body.metadata.skillLabels).toEqual([]);
        expect(body.metadata.source).toBe('director_workspace');

        return new Response(JSON.stringify({ inputContentId: 'input_content_auto_skill_intake' }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (url === '/api/intake/analyze' && init?.method === 'POST') {
        expect(body.skillIds).toEqual([]);
        expect(body.inputSnapshotId).toBe('input_content_auto_skill_intake');

        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'gpt-5.4',
            classification: {
              inputKind: 'storyboard',
              confidence: 0.92,
              reason: '输入包含镜头和分镜语言。',
              requiresClarification: false,
              clarificationQuestions: []
            },
            structure: {
              storyPremise: '女主在雨夜办公室发现辞职信。',
              theme: '证据让压住的情绪显形。',
              characters: ['女主'],
              conflict: '女主必须面对被隐藏的离职决定。',
              scene: '雨夜空办公室',
              emotion: '压抑、悬疑',
              actions: ['发现桌上的辞职信'],
              camera: '慢慢推进',
              characterRelationships: ['女主与男主存在被辞职信触发的关系裂缝。'],
              characterGoals: ['确认辞职信来源并压住关系失控的恐惧。'],
              dialogue: ['本镜头优先用动作和视线承载信息。'],
              time: '雨夜',
              space: '雨夜空办公室',
              rhythm: '慢节奏推进',
              visualStyle: '写实悬疑短剧质感',
              videoConstraints: ['单镜头执行', '轴线连续']
            },
            diagnosis: {
              strengths: ['已经提供了可拍摄的主要动作或核心事件。'],
              problems: ['人物目标和阻碍还不够明确'],
              risks: ['如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。'],
              missingInfo: ['缺少明确的镜头终点'],
              priorityFixes: ['先锁定本镜头的动作终点。'],
              suggestions: ['把本镜头压缩为一个主要动作。']
            },
            performancePlan: {
              actingObjective: '女主要确认桌上辞职信是否来自男主。',
              emotionalArc: '从压住疑心到身体重量下沉。',
              breath: '进入办公室前呼吸短暂停住。',
              eyeLine: '视线先避开信纸，再落回桌面。',
              pauseAndGesture: '手停在信纸上方。',
              bodyBehavior: '肩颈重量下沉。',
              distanceShift: '从门口到桌前保持犹豫距离。',
              movementPath: '女主从门口进入，走到桌前。',
              cameraRelationship: '镜头慢慢推进到手停住的位置。'
            },
            shotStoryboardPlan: {
              shotType: '中景到中近景',
              framing: '门和桌面证据保持同画面关系。',
              cameraPosition: '眼平机位，略偏桌面方向。',
              cameraMovement: '慢慢推进，在手停住时停机。',
              shotRhythm: '先建立空间压力，再让动作终点落在信纸前。',
              editPoint: '手停在信纸上方且呼吸压住时剪出。',
              continuityRisk: '保持门在右侧，避免轴线反转。',
              generationNote: '单镜头执行，不加入第二事件。'
            },
            professionalAdvice: professionalAdviceFixture,
            skillMatches: [
              {
                skillId: 'skill_auto_storyboard_axis',
                name: '自动匹配分镜轴线 Skill',
                category: 'storyboard',
                reason: '后端根据镜头、分镜、推进和轴线词自动匹配。',
                confidence: 0.94
              },
              {
                skillId: 'skill_auto_performance_breath',
                name: '自动匹配气息表演 Skill',
                category: 'performance',
                reason: '后端根据压住情绪和动作终点自动匹配。',
                confidence: 0.9
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜空办公室里的女主和辞职信。',
              character: '女主',
              action: '发现桌上的辞职信',
              performance: '压住呼吸，视线停在纸面。',
              blocking: '女主从门口走到桌前。',
              camera: '慢慢推进',
              shotType: '中景',
              lens: '自然透视。',
              lighting: '冷色窗光。',
              environment: '雨夜空办公室',
              mood: '压抑、悬疑',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '保持轴线。',
              negativePrompt: '禁止无动机光源。',
              modelSpecificNotes: '保持单镜头。'
            },
            copyReadyPrompt:
              '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nSkill Guidance / Skill指导：自动匹配分镜轴线 Skill、自动匹配气息表演 Skill',
            generationRun: {
              generationRunId: 'run_auto_skill_intake',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'creative_intake',
              targetId: 'input_content_auto_skill_intake',
              taskType: 'creative_intake_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              promptTemplateId: 'creative-intake-analysis-v1',
              inputSnapshotId: 'input_content_auto_skill_intake',
              skillIds: ['skill_auto_storyboard_axis', 'skill_auto_performance_breath'],
              parameters: {},
              inputHash: 'input_hash_auto_skill_intake',
              outputHash: 'output_hash_auto_skill_intake',
              status: 'succeeded',
              tokenInput: 40,
              tokenOutput: 120,
              estimatedCost: 0,
              latencyMs: 4,
              createdBy: 'user_demo'
            },
            analysisResult: {
              analysisResultId: 'analysis_result_auto_skill_intake',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              inputSnapshotId: 'input_content_auto_skill_intake',
              generationRunId: 'run_auto_skill_intake',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              inputKind: 'storyboard',
              summary: '女主在雨夜办公室发现辞职信。',
              structure: {
                storyPremise: '女主在雨夜办公室发现辞职信。',
                theme: '证据让压住的情绪显形。',
                characters: ['女主'],
                conflict: '女主必须面对被隐藏的离职决定。',
                scene: '雨夜空办公室',
                emotion: '压抑、悬疑',
                actions: ['发现桌上的辞职信'],
                camera: '慢慢推进',
                characterRelationships: ['女主与男主存在被辞职信触发的关系裂缝。'],
                characterGoals: ['确认辞职信来源并压住关系失控的恐惧。'],
                dialogue: ['本镜头优先用动作和视线承载信息。'],
                time: '雨夜',
                space: '雨夜空办公室',
                rhythm: '慢节奏推进',
                visualStyle: '写实悬疑短剧质感',
                videoConstraints: ['单镜头执行', '轴线连续']
              },
              strengths: ['已经提供了可拍摄的主要动作或核心事件。'],
              problems: ['人物目标和阻碍还不够明确'],
              risks: ['如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。'],
              missingInfo: ['缺少明确的镜头终点'],
              priorityFixes: ['先锁定本镜头的动作终点。'],
              suggestions: ['把本镜头压缩为一个主要动作。'],
              professionalAdvice: professionalAdviceFixture,
              performancePlan: {
                actingObjective: '女主要确认桌上辞职信是否来自男主。',
                emotionalArc: '从压住疑心到身体重量下沉。',
                breath: '进入办公室前呼吸短暂停住。',
                eyeLine: '视线先避开信纸，再落回桌面。',
                pauseAndGesture: '手停在信纸上方。',
                bodyBehavior: '肩颈重量下沉。',
                distanceShift: '从门口到桌前保持犹豫距离。',
                movementPath: '女主从门口进入，走到桌前。',
                cameraRelationship: '镜头慢慢推进到手停住的位置。'
              },
              shotStoryboardPlan: {
                shotType: '中景到中近景',
                framing: '门和桌面证据保持同画面关系。',
                cameraPosition: '眼平机位，略偏桌面方向。',
                cameraMovement: '慢慢推进，在手停住时停机。',
                shotRhythm: '先建立空间压力，再让动作终点落在信纸前。',
                editPoint: '手停在信纸上方且呼吸压住时剪出。',
                continuityRisk: '保持门在右侧，避免轴线反转。',
                generationNote: '单镜头执行，不加入第二事件。'
              },
              skillIds: ['skill_auto_storyboard_axis', 'skill_auto_performance_breath'],
              skillMatches: [
                {
                  skillId: 'skill_auto_storyboard_axis',
                  name: '自动匹配分镜轴线 Skill',
                  category: 'storyboard',
                  reason: '后端根据镜头、分镜、推进和轴线词自动匹配。',
                  confidence: 0.94
                },
                {
                  skillId: 'skill_auto_performance_breath',
                  name: '自动匹配气息表演 Skill',
                  category: 'performance',
                  reason: '后端根据压住情绪和动作终点自动匹配。',
                  confidence: 0.9
                }
              ],
              copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        return new Response(JSON.stringify({ generatedPromptId: 'generated_prompt_auto_skill_intake' }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    expect(await screen.findByText('输入分析将自动匹配 Skill')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('创作内容输入'), {
      target: {
        value: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进，需要压住情绪。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    const analysisRegion = screen.getByLabelText('输入分析结果');
    expect(await within(analysisRegion).findByText('自动匹配分镜轴线 Skill')).toBeTruthy();
    expect(within(analysisRegion).getByText('自动匹配气息表演 Skill')).toBeTruthy();
    expect(await screen.findByText('generated_prompt_auto_skill_intake')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/intake/analyze', expect.objectContaining({ method: 'POST' }));
  });

  it('uses current shot Skill bindings when analyzing creative input', async () => {
    const boundSkillIds = ['skill_performance_breath', 'skill_camera_axis'];
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_performance_breath',
              workspaceId: 'workspace_demo',
              name: '表演气息 Skill',
              category: 'performance',
              description: '把角色气息、停顿和身体重量转译为可拍动作。',
              prompt: '输出 Performance / Blocking / Pace。',
              status: 'active',
              version: 1,
              createdBy: 'system',
              updatedAt: '2026-07-05T00:00:00.000Z'
            },
            {
              skillId: 'skill_camera_axis',
              workspaceId: 'workspace_demo',
              name: '摄影轴线 Skill',
              category: 'camera',
              description: '检查机位、轴线和摄影机运动是否可执行。',
              prompt: '输出 Camera / Lens / Continuity。',
              status: 'active',
              version: 1,
              createdBy: 'system',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url ===
        '/api/projects/project_demo/skill-bindings?workspaceId=workspace_demo&targetType=shot&targetId=shot_001'
      ) {
        return new Response(
          JSON.stringify([
            {
              bindingId: 'binding_performance_breath',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              skillId: 'skill_performance_breath',
              targetType: 'shot',
              targetId: 'shot_001',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            {
              bindingId: 'binding_camera_axis',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              skillId: 'skill_camera_axis',
              targetType: 'shot',
              targetId: 'shot_001',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/model-profiles' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active' ||
        url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo' ||
        url === '/api/projects/project_demo/shots?workspaceId=workspace_demo'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.metadata.skillIds).toEqual(boundSkillIds);
        expect(body.metadata.skillLabels).toEqual(['表演气息 Skill', '摄影轴线 Skill']);

        return new Response(JSON.stringify({ inputContentId: 'input_content_bound_intake' }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (url === '/api/intake/analyze' && init?.method === 'POST') {
        expect(body.skillIds).toEqual(boundSkillIds);
        expect(body.inputSnapshotId).toBe('input_content_bound_intake');

        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'gpt-5.4',
            classification: {
              inputKind: 'storyboard',
              confidence: 0.91,
              reason: '输入包含镜头描述。',
              requiresClarification: false,
              clarificationQuestions: []
            },
            structure: {
              storyPremise: '女主在雨夜办公室发现辞职信。',
              theme: '被压住的决定成为可见证据。',
              characters: ['女主'],
              conflict: '女主必须面对被隐藏的离职决定。',
              scene: '雨夜空办公室',
              emotion: '压抑、悬疑',
              actions: ['发现桌上的辞职信'],
              camera: '慢慢推进',
              characterRelationships: ['女主与男主存在被辞职信触发的关系裂缝。'],
              characterGoals: ['确认辞职信来源并压住关系失控的恐惧。'],
              dialogue: ['本镜头优先用动作和视线承载信息。'],
              time: '雨夜',
              space: '雨夜空办公室',
              rhythm: '慢节奏推进',
              visualStyle: '写实悬疑短剧质感',
              videoConstraints: ['单镜头执行', '轴线连续']
            },
            diagnosis: {
              strengths: ['已经提供了可拍摄的主要动作或核心事件。'],
              problems: ['人物目标和阻碍还不够明确'],
              risks: ['如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。'],
              missingInfo: ['缺少明确的镜头终点'],
              priorityFixes: ['先锁定本镜头的动作终点。'],
              suggestions: ['把本镜头压缩为一个主要动作。']
            },
            performancePlan: {
              actingObjective: '女主要确认桌上辞职信是否来自男主。',
              emotionalArc: '从压住疑心到身体重量下沉。',
              breath: '进入办公室前呼吸短暂停住。',
              eyeLine: '视线先避开信纸，再落回桌面。',
              pauseAndGesture: '手停在信纸上方。',
              bodyBehavior: '肩颈重量下沉。',
              distanceShift: '从门口到桌前保持犹豫距离。',
              movementPath: '女主从门口进入，走到桌前。',
              cameraRelationship: '镜头慢慢推进到手停住的位置。'
            },
            shotStoryboardPlan: {
              shotType: '中景到中近景',
              framing: '门和桌面证据保持同画面关系。',
              cameraPosition: '眼平机位，略偏桌面方向。',
              cameraMovement: '慢慢推进，在手停住时停机。',
              shotRhythm: '先建立空间压力，再让动作终点落在信纸前。',
              editPoint: '手停在信纸上方且呼吸压住时剪出。',
              continuityRisk: '保持门在右侧，避免轴线反转。',
              generationNote: '单镜头执行，不加入第二事件。'
            },
            professionalAdvice: professionalAdviceFixture,
            skillMatches: [
              {
                skillId: 'skill_performance_breath',
                name: '表演气息 Skill',
                category: 'performance',
                reason: '用户选择的 Skill 已参与本次分析。',
                confidence: 0.98
              },
              {
                skillId: 'skill_camera_axis',
                name: '摄影轴线 Skill',
                category: 'camera',
                reason: '用户选择的 Skill 已参与本次分析。',
                confidence: 0.98
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜空办公室里的女主和辞职信。',
              character: '女主',
              action: '发现桌上的辞职信',
              performance: '压住呼吸，视线停在纸面。',
              blocking: '女主从门口走到桌前。',
              camera: '慢慢推进',
              shotType: '中景',
              lens: '自然透视。',
              lighting: '冷色窗光。',
              environment: '雨夜空办公室',
              mood: '压抑、悬疑',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '保持轴线。',
              negativePrompt: '禁止无动机光源。',
              modelSpecificNotes: '保持单镜头。'
            },
            copyReadyPrompt:
              '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nSkill Guidance / Skill指导：表演气息 Skill、摄影轴线 Skill',
            generationRun: {
              generationRunId: 'run_bound_intake',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'creative_intake',
              targetId: 'input_content_bound_intake',
              taskType: 'creative_intake_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              promptTemplateId: 'creative-intake-analysis-v1',
              inputSnapshotId: 'input_content_bound_intake',
              skillIds: boundSkillIds,
              parameters: {},
              inputHash: 'input_hash',
              outputHash: 'output_hash',
              status: 'succeeded',
              tokenInput: 40,
              tokenOutput: 120,
              estimatedCost: 0,
              latencyMs: 4,
              createdBy: 'user_demo'
            },
            analysisResult: {
              analysisResultId: 'analysis_result_bound_intake',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              inputSnapshotId: 'input_content_bound_intake',
              generationRunId: 'run_bound_intake',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              inputKind: 'storyboard',
              summary: '女主在雨夜办公室发现辞职信。',
              structure: {
                storyPremise: '女主在雨夜办公室发现辞职信。',
                theme: '被压住的决定成为可见证据。',
                characters: ['女主'],
                conflict: '女主必须面对被隐藏的离职决定。',
                scene: '雨夜空办公室',
                emotion: '压抑、悬疑',
                actions: ['发现桌上的辞职信'],
                camera: '慢慢推进',
                characterRelationships: ['女主与男主存在被辞职信触发的关系裂缝。'],
                characterGoals: ['确认辞职信来源并压住关系失控的恐惧。'],
                dialogue: ['本镜头优先用动作和视线承载信息。'],
                time: '雨夜',
                space: '雨夜空办公室',
                rhythm: '慢节奏推进',
                visualStyle: '写实悬疑短剧质感',
                videoConstraints: ['单镜头执行', '轴线连续']
              },
              strengths: ['已经提供了可拍摄的主要动作或核心事件。'],
              problems: ['人物目标和阻碍还不够明确'],
              risks: ['如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。'],
              missingInfo: ['缺少明确的镜头终点'],
              priorityFixes: ['先锁定本镜头的动作终点。'],
              suggestions: ['把本镜头压缩为一个主要动作。'],
              professionalAdvice: professionalAdviceFixture,
              performancePlan: {
                actingObjective: '女主要确认桌上辞职信是否来自男主。',
                emotionalArc: '从压住疑心到身体重量下沉。',
                breath: '进入办公室前呼吸短暂停住。',
                eyeLine: '视线先避开信纸，再落回桌面。',
                pauseAndGesture: '手停在信纸上方。',
                bodyBehavior: '肩颈重量下沉。',
                distanceShift: '从门口到桌前保持犹豫距离。',
                movementPath: '女主从门口进入，走到桌前。',
                cameraRelationship: '镜头慢慢推进到手停住的位置。'
              },
              shotStoryboardPlan: {
                shotType: '中景到中近景',
                framing: '门和桌面证据保持同画面关系。',
                cameraPosition: '眼平机位，略偏桌面方向。',
                cameraMovement: '慢慢推进，在手停住时停机。',
                shotRhythm: '先建立空间压力，再让动作终点落在信纸前。',
                editPoint: '手停在信纸上方且呼吸压住时剪出。',
                continuityRisk: '保持门在右侧，避免轴线反转。',
                generationNote: '单镜头执行，不加入第二事件。'
              },
              skillIds: boundSkillIds,
              skillMatches: [],
              copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        return new Response(JSON.stringify({ generatedPromptId: 'generated_prompt_bound_intake' }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    expect(await within(governancePanel).findByText('已绑定 Skill：表演气息 Skill')).toBeTruthy();
    expect(within(governancePanel).getByText('已绑定 Skill：摄影轴线 Skill')).toBeTruthy();
    expect(await screen.findByText('当前输入分析使用 Skill')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('创作内容输入'), {
      target: {
        value: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    const analysisRegion = screen.getByLabelText('输入分析结果');
    expect(await within(analysisRegion).findByText('表演气息 Skill')).toBeTruthy();
    expect(within(analysisRegion).getByText('摄影轴线 Skill')).toBeTruthy();
    expect(await screen.findByText('generated_prompt_bound_intake')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/intake/analyze', expect.objectContaining({ method: 'POST' }));
  });

  it('surfaces clarification questions when creative input type is ambiguous', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/intake/analyze') {
        expect(body.text).toBe('帮我优化一下这个内容。');

        return new Response(
          JSON.stringify({
            inputKind: 'mixed_creative_text',
            targetModel: 'gpt-5.4',
            classification: {
              inputKind: 'mixed_creative_text',
              confidence: 0.35,
              reason: '缺少剧本、分镜、人物设定、场景设定或提示词等明确标记。',
              requiresClarification: true,
              clarificationQuestions: [
                '请补充这段内容属于剧本、分镜、人物设定、场景设定、拍摄需求还是已有视频提示词。',
                '请补充主要角色、场景、目标模型和本次想优化的具体结果。'
              ]
            },
            structure: {
              storyPremise: 'mixed_creative_text 输入需要被整理为可拍摄的单镜头戏剧动作。',
              theme: '信息需要被整理成可见动作。',
              characters: ['当前镜头中的主要人物'],
              conflict: '人物目标、阻碍和情绪转折需要补齐。',
              scene: '未指定空间',
              emotion: '压抑、悬疑',
              actions: ['完成一个可见的主要动作，动作终点清楚'],
              camera: '固定中景，等待补充摄影机运动'
            },
            diagnosis: {
              problems: ['人物目标和阻碍还不够明确'],
              missingInfo: ['缺少明确的输入类型', '缺少明确的镜头终点'],
              suggestions: ['补充内容类型和目标输出。']
            },
            skillMatches: [
              {
                skillId: 'skill_film_language',
                name: '电影视听语言 Skill',
                category: 'director',
                reason: '需要把戏剧目的落实为构图、光影、声音和节奏。',
                confidence: 0.88
              },
              {
                skillId: 'skill_ai_video_prompt',
                name: 'AI视频提示词 Skill',
                category: 'prompt',
                reason: '最终输出需要稳定、字段化、可复制的视频模型提示词。',
                confidence: 0.86
              }
            ],
            stableVideoPrompt: {
              subject: '当前输入需要先补齐主体。',
              character: '当前镜头中的主要人物',
              action: '完成一个可见的主要动作，动作终点清楚',
              performance: '等待补充人物情绪和行为。',
              blocking: '等待补充人物站位。',
              camera: '固定中景，等待补充摄影机运动',
              shotType: '中景',
              lens: '自然透视。',
              lighting: '等待补充真实光源。',
              environment: '未指定空间',
              mood: '压抑、悬疑',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '保持人物视线、行动方向、道具位置和光源方向连续。',
              negativePrompt: '避免抽象堆词。',
              modelSpecificNotes: '保持单镜头执行。'
            },
            copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：当前输入需要先补齐主体。'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.change(screen.getByLabelText('创作内容输入'), {
      target: {
        value: '帮我优化一下这个内容。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    const analysisRegion = screen.getByLabelText('输入分析结果');
    expect(await within(analysisRegion).findByText('混合创作文本')).toBeTruthy();
    expect(within(analysisRegion).getByText('需要补充信息')).toBeTruthy();
    expect(
      within(analysisRegion).getByText('请补充这段内容属于剧本、分镜、人物设定、场景设定、拍摄需求还是已有视频提示词。')
    ).toBeTruthy();
    expect(within(analysisRegion).getByText('分类置信度 35%')).toBeTruthy();
  });

  it('saves creative input as an input snapshot before running analysis', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/shots?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body).toMatchObject({
          workspaceId: 'workspace_demo',
          createdBy: 'user_demo',
          contentKind: 'storyboard',
          title: '内容输入 · shot_001',
          rawText: expect.stringContaining('辞职信'),
          metadata: {
            shotId: 'shot_001',
            targetModel: 'gpt-5.4',
            providerId: 'openai',
            modelName: 'gpt-5.4',
            source: 'director_workspace'
          }
        });

        return new Response(
          JSON.stringify({
            inputContentId: 'input_content_ui_1',
            workspaceId: 'workspace_demo',
            projectId: 'project_demo',
            contentKind: 'storyboard',
            title: '内容输入 · shot_001',
            rawText: body.rawText,
            metadata: body.metadata,
            analysisStatus: 'pending',
            createdBy: 'user_demo',
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/intake/analyze' && init?.method === 'POST') {
        expect(body.inputSnapshotId).toBe('input_content_ui_1');

        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'gpt-5.4',
            structure: {
              storyPremise: '女主在雨夜办公室发现辞职信。',
              theme: '被压住的决定成为可见证据。',
              characters: ['女主'],
              conflict: '女主必须面对被隐藏的离职决定。',
              scene: '雨夜空办公室',
              emotion: '压抑、悬疑',
              actions: ['发现桌上的辞职信'],
              camera: '慢慢推进'
            },
            diagnosis: {
              problems: ['人物目标和阻碍还不够明确'],
              missingInfo: ['缺少明确的镜头终点'],
              suggestions: ['把本镜头压缩为一个主要动作。']
            },
            skillMatches: [
              {
                skillId: 'skill_storyboard_analysis',
                name: '分镜分析 Skill',
                category: 'storyboard',
                reason: '输入包含镜头或分镜语言。',
                confidence: 0.93
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜空办公室里的女主和辞职信。',
              character: '女主',
              action: '发现桌上的辞职信',
              performance: '压住呼吸，视线停在纸面。',
              blocking: '女主从门口走到桌前。',
              camera: '慢慢推进',
              shotType: '中景',
              lens: '自然透视。',
              lighting: '冷色窗光。',
              environment: '雨夜空办公室',
              mood: '压抑、悬疑',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '保持轴线。',
              negativePrompt: '禁止无动机光源。',
              modelSpecificNotes: '保持单镜头。'
            },
            copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。',
            generationRun: {
              generationRunId: 'run_snapshot_analysis',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'creative_intake',
              targetId: 'input_content_ui_1',
              taskType: 'creative_intake_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              promptTemplateId: 'creative-intake-analysis-v1',
              inputSnapshotId: 'input_content_ui_1',
              skillIds: ['skill_storyboard_analysis'],
              parameters: {},
              inputHash: 'input_hash',
              outputHash: 'output_hash',
              status: 'succeeded',
              tokenInput: 40,
              tokenOutput: 100,
              estimatedCost: 0,
              latencyMs: 4,
              createdBy: 'user_demo'
            },
            analysisResult: {
              analysisResultId: 'analysis_result_snapshot',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              inputSnapshotId: 'input_content_ui_1',
              generationRunId: 'run_snapshot_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              inputKind: 'storyboard',
              summary: '女主在雨夜办公室发现辞职信。',
              problems: ['人物目标和阻碍还不够明确'],
              missingInfo: ['缺少明确的镜头终点'],
              suggestions: ['把本镜头压缩为一个主要动作。'],
              professionalAdvice: professionalAdviceFixture,
              skillIds: ['skill_storyboard_analysis'],
              skillMatches: [],
              copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        expect(body.generationRunId).toBe('run_snapshot_analysis');

        return new Response(
          JSON.stringify({ generatedPromptId: 'generated_prompt_snapshot' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.change(screen.getByLabelText('创作内容输入'), {
      target: {
        value: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    expect(await screen.findByText('generated_prompt_snapshot')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/input-contents',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('saves creative analysis results into project history', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/shots?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              analysisResultId: 'analysis_result_existing',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              inputSnapshotId: 'snapshot_existing',
              generationRunId: 'run_existing_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              inputKind: 'script',
              summary: '旧剧本分析历史。',
              problems: ['旧问题'],
              missingInfo: ['旧缺失'],
              suggestions: ['旧建议'],
              professionalAdvice: professionalAdviceFixture,
              skillIds: ['skill_script_diagnosis'],
              skillMatches: [],
              copyReadyPrompt: '旧提示词。',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/intake/analyze' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'gpt-5.4',
            structure: {
              storyPremise: '女主在雨夜办公室发现辞职信。',
              theme: '被压住的决定成为可见证据。',
              characters: ['女主'],
              conflict: '女主必须面对被隐藏的离职决定。',
              scene: '雨夜空办公室',
              emotion: '压抑、悬疑',
              actions: ['发现桌上的辞职信'],
              camera: '慢慢推进'
            },
            diagnosis: {
              problems: ['人物目标和阻碍还不够明确'],
              missingInfo: ['缺少明确的镜头终点', '缺少轴线和银幕方向'],
              suggestions: ['把本镜头压缩为一个主要动作。']
            },
            skillMatches: [
              {
                skillId: 'skill_storyboard_analysis',
                name: '分镜分析 Skill',
                category: 'storyboard',
                reason: '输入包含镜头或分镜语言。',
                confidence: 0.93
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜空办公室里的女主和辞职信。',
              character: '女主',
              action: '发现桌上的辞职信',
              performance: '压住呼吸，视线停在纸面。',
              blocking: '女主从门口走到桌前。',
              camera: '慢慢推进',
              shotType: '中景',
              lens: '自然透视。',
              lighting: '冷色窗光。',
              environment: '雨夜空办公室',
              mood: '压抑、悬疑',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '保持轴线。',
              negativePrompt: '禁止无动机光源。',
              modelSpecificNotes: '保持单镜头。'
            },
            copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。',
            generationRun: {
              generationRunId: 'run_analysis_history_new',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'creative_intake',
              targetId: 'snapshot_intake_shot_001',
              taskType: 'creative_intake_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              promptTemplateId: 'creative-intake-analysis-v1',
              inputSnapshotId: 'snapshot_intake_shot_001',
              skillIds: ['skill_storyboard_analysis'],
              parameters: {},
              inputHash: 'input_hash',
              outputHash: 'output_hash',
              status: 'succeeded',
              tokenInput: 40,
              tokenOutput: 100,
              estimatedCost: 0,
              latencyMs: 4,
              createdBy: 'user_demo'
            },
            analysisResult: {
              analysisResultId: 'analysis_result_new',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              inputSnapshotId: 'snapshot_intake_shot_001',
              generationRunId: 'run_analysis_history_new',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              inputKind: 'storyboard',
              summary: '女主在雨夜办公室发现辞职信。',
              problems: ['人物目标和阻碍还不够明确'],
              missingInfo: ['缺少明确的镜头终点', '缺少轴线和银幕方向'],
              suggestions: ['把本镜头压缩为一个主要动作。'],
              professionalAdvice: professionalAdviceFixture,
              skillIds: ['skill_storyboard_analysis'],
              skillMatches: [],
              copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ generatedPromptId: 'generated_prompt_after_analysis_history' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    const governancePanel = screen.getByLabelText('镜头治理栏');
    const historyRegion = await within(governancePanel).findByLabelText('分析历史版本');
    expect(await within(historyRegion).findByText('analysis_result_existing')).toBeTruthy();
    fireEvent.click(within(historyRegion).getByRole('button', { name: '查看分析 analysis_result_existing' }));
    const detailPanel = within(governancePanel).getByLabelText('分析历史详情');
    expect(within(detailPanel).getByText('输入快照：snapshot_existing')).toBeTruthy();
    expect(within(detailPanel).getByText('generation_run：run_existing_analysis')).toBeTruthy();
    expect(within(detailPanel).getByText('旧缺失')).toBeTruthy();
    expect(within(detailPanel).getByText('skill_script_diagnosis')).toBeTruthy();
    expect(within(detailPanel).getByText('编剧角度')).toBeTruthy();
    expect(within(detailPanel).getByText('表演指导')).toBeTruthy();
    expect(within(detailPanel).getByText(/用呼吸、视线停顿、手部微动作/)).toBeTruthy();
    expect(within(detailPanel).getByText('旧提示词。')).toBeTruthy();
    fireEvent.click(within(detailPanel).getByRole('button', { name: '复制分析提示词 analysis_result_existing' }));
    expect(writeText).toHaveBeenCalledWith('旧提示词。');
    expect(await within(detailPanel).findByText('已复制分析提示词 analysis_result_existing')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('创作内容输入'), {
      target: {
        value: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    expect(await within(historyRegion).findByText('analysis_result_new')).toBeTruthy();
    expect(within(historyRegion).getByText(/女主在雨夜办公室发现辞职信。/)).toBeTruthy();
    fireEvent.click(within(historyRegion).getByRole('button', { name: '查看分析 analysis_result_new' }));
    expect(within(governancePanel).getByLabelText('分析历史详情').textContent).toContain(
      'generation_run：run_analysis_history_new'
    );
    expect(within(governancePanel).getByText('已保存分析历史')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('promotes analyzed creative input into the final prompt package and copy flow', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    let generatedPromptPostBody: Record<string, unknown> | null = null;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/intake/analyze') {
        expect(body.text).toContain('镜头1');
        expect(body.providerId).toBe('openai');
        expect(body.modelName).toBe('gpt-5.4');
        expect(body.inputSnapshotId).toBe('snapshot_intake_shot_001');
        expect(body.parameters).toMatchObject({
          workflow: 'creative_intake_analysis',
          source: 'director_workspace'
        });

        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'gpt-5.4',
            structure: {
              storyPremise: '女主在雨夜办公室发现辞职信。',
              theme: '被压住的决定成为可见证据。',
              characters: ['女主'],
              conflict: '女主必须面对被隐藏的离职决定。',
              scene: '雨夜空办公室',
              emotion: '压抑、悬疑',
              actions: ['发现桌上的辞职信'],
              camera: '慢慢推进'
            },
            diagnosis: {
              problems: ['人物目标和阻碍还不够明确'],
              missingInfo: ['缺少明确的镜头终点', '缺少轴线和银幕方向'],
              suggestions: ['把本镜头压缩为一个主要动作。']
            },
            skillMatches: [
              {
                skillId: 'skill_storyboard_analysis',
                name: '分镜分析 Skill',
                category: 'storyboard',
                reason: '输入包含镜头或分镜语言。',
                confidence: 0.93
              },
              {
                skillId: 'skill_ai_video_prompt',
                name: 'AI视频提示词 Skill',
                category: 'prompt',
                reason: '最终输出需要稳定、字段化提示词。',
                confidence: 0.86
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜空办公室里的女主和辞职信。',
              character: '女主',
              action: '发现桌上的辞职信',
              performance: '压住呼吸，视线停在纸面。',
              blocking: '女主从门口走到桌前。',
              camera: '慢慢推进',
              shotType: '中景',
              lens: '自然透视。',
              lighting: '冷色窗光。',
              environment: '雨夜空办公室',
              mood: '压抑、悬疑',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '保持轴线。',
              negativePrompt: '禁止无动机光源。',
              modelSpecificNotes: '保持单镜头。'
            },
            copyReadyPrompt:
              '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nCamera / 摄影机运动：慢慢推进\nNegative Prompt / 避免项：禁止无动机光源。',
            generationRun: {
              generationRunId: 'run_api_intake_analysis',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'creative_intake',
              targetId: 'snapshot_intake_shot_001',
              taskType: 'creative_intake_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              promptTemplateId: 'creative-intake-analysis-v1',
              inputSnapshotId: 'snapshot_intake_shot_001',
              skillIds: ['skill_storyboard_analysis', 'skill_ai_video_prompt'],
              parameters: {
                workflow: 'creative_intake_analysis',
                source: 'director_workspace'
              },
              inputHash: 'input_hash',
              outputHash: 'output_hash',
              status: 'succeeded',
              tokenInput: 42,
              tokenOutput: 120,
              estimatedCost: 0,
              latencyMs: 3,
              createdBy: 'user_demo'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts') {
        generatedPromptPostBody = body;

        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_intake_1',
            projectId: 'project_demo',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.change(screen.getByLabelText('创作内容输入'), {
      target: {
        value: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    expect(await within(finalPromptRegion).findByText(/【完整提示词｜shot_001】/)).toBeTruthy();
    expect(within(finalPromptRegion).getByText(/镜头目的：女主在雨夜办公室发现辞职信。/)).toBeTruthy();
    expect(within(finalPromptRegion).getByText(/Subject \/ 主体：雨夜空办公室里的女主和辞职信。/)).toBeTruthy();
    expect(within(finalPromptRegion).getByText(/Camera \/ 摄影机运动：慢慢推进/)).toBeTruthy();
    expect(screen.getByText('已根据输入分析输出完整提示词')).toBeTruthy();
    expect(screen.getAllByText(/run_api_intake_analysis/).length).toBeGreaterThan(0);
    expect((await screen.findAllByText('generated_prompt_intake_1')).length).toBeGreaterThan(0);
    const generatedPromptPost = generatedPromptPostBody as Record<string, unknown> | null;
    expect(generatedPromptPost).toMatchObject({
      generationRunId: 'run_api_intake_analysis',
      promptPackageId: 'prompt_intake_shot_001',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      skillIds: ['skill_storyboard_analysis', 'skill_ai_video_prompt']
    });
    expect(String(generatedPromptPost?.chinesePrompt)).toContain('Subject / 主体：雨夜空办公室里的女主和辞职信。');
    const analysisRegion = screen.getByLabelText('输入分析结果');
    expect(within(analysisRegion).getByText('分镜分析 Skill')).toBeTruthy();
    expect(within(analysisRegion).getByText('storyboard · 93%')).toBeTruthy();
    expect(within(analysisRegion).getByText('输入包含镜头或分镜语言。')).toBeTruthy();
    expect(within(analysisRegion).getByText('AI视频提示词 Skill')).toBeTruthy();
    expect(within(analysisRegion).getByText('prompt · 86%')).toBeTruthy();
    expect(within(analysisRegion).getByText('最终输出需要稳定、字段化提示词。')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '复制提示词' }));

    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('Subject / 主体：雨夜空办公室里的女主和辞职信。')
    );
    expect(await screen.findByText('已复制')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/generated-prompts',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('treats the existing prompt template as video prompt input in the workspace', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/intake/analyze') {
        expect(body.text).toContain('已有视频提示词');

        return new Response(
          JSON.stringify({
            inputKind: 'video_prompt',
            targetModel: 'gpt-5.4',
            classification: {
              inputKind: 'video_prompt',
              confidence: 0.93,
              reason: '文本包含已有视频提示词、字段化提示词或 Negative Prompt 标记。',
              requiresClarification: false,
              clarificationQuestions: []
            },
            structure: {
              storyPremise: '已有提示词需要被整理为可拍摄的单镜头戏剧动作。',
              theme: '人物在压力下做出可见选择。',
              characters: ['女主'],
              conflict: '已有提示词缺少可见动作终点和导演目的。',
              scene: '雨夜办公室',
              emotion: '压抑、悬疑',
              actions: ['发现桌上的辞职信'],
              camera: '慢慢推进'
            },
            diagnosis: {
              problems: ['已有提示词缺少导演目的和连续性约束'],
              missingInfo: ['缺少明确的镜头终点', '缺少轴线和银幕方向'],
              suggestions: ['把已有提示词重写为字段化视频提示词。']
            },
            skillMatches: [
              {
                skillId: 'skill_ai_video_prompt',
                name: 'AI视频提示词 Skill',
                category: 'prompt',
                reason: '最终输出需要稳定、字段化提示词。',
                confidence: 0.86
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜办公室里的女主和辞职信。',
              character: '女主',
              action: '发现桌上的辞职信',
              performance: '压住呼吸，视线停在纸面。',
              blocking: '女主从门口走到桌前。',
              camera: '慢慢推进',
              shotType: '中景',
              lens: '自然透视。',
              lighting: '冷色窗光。',
              environment: '雨夜办公室',
              mood: '压抑、悬疑',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '保持轴线。',
              negativePrompt: '禁止无动机光源。',
              modelSpecificNotes: '保持单镜头。'
            },
            copyReadyPrompt:
              '【稳定视频提示词】\nSubject / 主体：雨夜办公室里的女主和辞职信。\nNegative Prompt / 避免项：禁止无动机光源。',
            generationRun: {
              generationRunId: 'run_existing_prompt_analysis',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'creative_intake',
              targetId: 'snapshot_intake_shot_001',
              taskType: 'creative_intake_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              promptTemplateId: 'creative-intake-analysis-v1',
              inputSnapshotId: 'snapshot_intake_shot_001',
              skillIds: ['skill_ai_video_prompt'],
              parameters: {},
              inputHash: 'input_hash',
              outputHash: 'output_hash',
              status: 'succeeded',
              tokenInput: 42,
              tokenOutput: 120,
              estimatedCost: 0,
              latencyMs: 3,
              createdBy: 'user_demo'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        expect(body.generationRunId).toBe('run_existing_prompt_analysis');

        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_existing_prompt',
            projectId: 'project_demo',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<WorkspaceShell locale="zh-CN" projectTitle="TRACE（沉痕）" />);

    fireEvent.click(screen.getByRole('button', { name: '已有提示词模板' }));
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    const analysisRegion = screen.getByLabelText('输入分析结果');
    expect(await within(analysisRegion).findByText('视频提示词')).toBeTruthy();
    expect(within(analysisRegion).getByText('AI视频提示词 Skill')).toBeTruthy();
    expect(within(analysisRegion).getByText('prompt · 86%')).toBeTruthy();
    expect((await screen.findAllByText('generated_prompt_existing_prompt')).length).toBeGreaterThan(0);
    expect(fetchMock).toHaveBeenCalledWith('/api/intake/analyze', expect.objectContaining({ method: 'POST' }));
  });
});
