// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { compilePromptPackage, sampleShotPackage } from '@aidir/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '../src/app/page';
import HistoryPage from '../src/app/history/page';
import { CreativeIntakePanel } from '../src/components/intake/CreativeIntakePanel';
import { PromptStudioPanel } from '../src/components/prompt-studio/PromptStudioPanel';
import ProjectWorkspacePage from '../src/app/projects/[projectId]/page';
import RecentPage from '../src/app/recent/page';
import SettingsPage from '../src/app/settings/page';
import SkillLibraryPage from '../src/app/skills/page';

function readBlobAsText(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('Blob 读取失败'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });
}

describe('Chinese entry pages', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders the new-project entry in Chinese', () => {
    render(<HomePage />);

    expect(screen.getByText('下午好，导演')).toBeTruthy();
    expect(screen.getByText('帮您处理剧本、镜头或从新想法开始？')).toBeTruthy();
    expect(screen.getByText('整理格式')).toBeTruthy();
    expect(screen.getByText('导演分析')).toBeTruthy();
    expect(screen.getByText('角色调度')).toBeTruthy();
    expect(screen.getByText('内容输入区')).toBeTruthy();
    expect(screen.getByText('自动判断输入类型')).toBeTruthy();
    expect(screen.getByText('Skill匹配结果')).toBeTruthy();
    expect(screen.getByText('稳定视频提示词')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Prompt Studio' }).getAttribute('href')).toBe('/prompt-studio');
  });

  it('copies and saves the stable prompt from the content intake workflow', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const savedPromptBodies: Array<Record<string, unknown>> = [];
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/input-contents' && init?.method === 'POST') {
        expect(body.rawText).toContain('辞职信');
        return new Response(JSON.stringify({ inputContentId: 'input_content_intake_copy_save' }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (url === '/api/intake/analyze' && init?.method === 'POST') {
        expect(body.inputSnapshotId).toBe('input_content_intake_copy_save');
        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'Kling',
            structure: {
              storyPremise: '女主在雨夜办公室发现辞职信。',
              theme: '被压住的关系证据。',
              characters: ['女主'],
              characterRelationships: ['女主与缺席男主的关系已经破裂'],
              characterGoals: ['确认辞职信是否真实'],
              conflict: '她想保持镇定，但信纸暴露关系已经失控。',
              scene: '雨夜办公室',
              emotion: '压抑、悬疑',
              actions: ['走到桌前', '手停在信纸上方'],
              dialogue: [],
              camera: '缓慢推进',
              time: '夜晚',
              space: '办公室门口到桌前',
              rhythm: '慢到中速',
              visualStyle: '写实悬疑',
              videoConstraints: ['单镜头', '禁止第二事件']
            },
            diagnosis: {
              strengths: ['动作目标清楚'],
              problems: ['缺少明确停机点'],
              risks: ['容易生成无动机冷光'],
              missingInfo: ['缺少轴线说明'],
              priorityFixes: ['补充起幅、止幅和停机点'],
              suggestions: ['把镜头压缩为一个主要动作。']
            },
            professionalAdvice: {
              screenwriting: ['明确辞职信对人物目标的阻碍。'],
              directing: ['镜头只保留发现信纸这一件事。'],
              cinematography: ['用平视推进压近人物。'],
              performance: ['压住呼吸，视线先避开信纸再落回纸面。'],
              storyboard: ['补充起幅、止幅和剪辑点。'],
              aiVideo: ['拆成稳定视频提示词字段。']
            },
            performancePlan: {
              actingObjective: '确认信纸来源但不让情绪失控。',
              emotionalArc: '克制到短暂停滞。',
              breath: '进门后短暂停住呼吸。',
              eyeLine: '先避开信纸再落回桌面。',
              pauseAndGesture: '手停在信纸上方。',
              bodyBehavior: '肩颈重量下沉。',
              distanceShift: '从门口到桌前。',
              movementPath: '沿桌边直线靠近。',
              cameraRelationship: '推进停在手停住的瞬间。'
            },
            shotStoryboardPlan: {
              shotType: '中景到中近景',
              framing: '门在右侧，桌面居中偏左。',
              cameraPosition: '平视。',
              cameraMovement: '缓慢推进。',
              shotRhythm: '慢到中速。',
              editPoint: '手停住后停机。',
              continuityRisk: '不要反转门和桌子的方向。',
              generationNote: '单镜头执行。'
            },
            skillMatches: [
              {
                skillId: 'skill_storyboard_analysis',
                name: '分镜分析 Skill',
                category: 'storyboard',
                reason: '输入包含镜头动作。',
                confidence: 0.93
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜办公室里的女主和桌上辞职信。',
              character: '女主，压住情绪，不直接崩溃。',
              action: '她走到桌前发现辞职信，手停在信纸上方。',
              performance: '压住呼吸，视线先避开信纸再落回纸面。',
              blocking: '从门口走到桌前，在桌边停住。',
              camera: '中景平视缓慢推进，在手停住时停机。',
              shotType: '中景到中近景',
              lens: '自然透视。',
              lighting: '冷色窗光为主，走廊漏光为辅。',
              environment: '雨夜办公室，桌面只有辞职信。',
              mood: '压抑、悬疑、克制。',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '门在画面右侧，人物从左向右接近，不反转轴线。',
              negativePrompt: '禁止无动机轮廓光，禁止多人物，禁止第二事件。',
              modelSpecificNotes: '单镜头，动作终点清楚。'
            },
            copyReadyPrompt:
              '【稳定视频提示词】\nSubject / 主体：雨夜办公室里的女主和桌上辞职信。\nCamera / 摄影机运动：中景平视缓慢推进。\nNegative Prompt / 避免项：禁止无动机轮廓光。',
            generationRun: {
              generationRunId: 'run_intake_copy_save',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'creative_intake',
              targetId: 'input_content_intake_copy_save',
              taskType: 'creative_intake_analysis',
              providerId: 'mock',
              modelName: 'Kling',
              promptTemplateId: 'creative-intake-analysis-v1',
              inputSnapshotId: 'input_content_intake_copy_save',
              skillIds: ['skill_storyboard_analysis'],
              parameters: { workflow: 'creative_intake_analysis' },
              inputHash: 'input_hash',
              outputHash: 'output_hash',
              status: 'succeeded',
              tokenInput: 42,
              tokenOutput: 120,
              estimatedCost: 0,
              latencyMs: 4,
              createdBy: 'user_demo'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        savedPromptBodies.push(body);
        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_intake_copy_save',
            projectId: 'project_demo',
            createdAt: '2026-07-05T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<CreativeIntakePanel targetModel="Kling" modelName="Kling" />);

    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));
    expect(await screen.findByText('已根据当前镜头输出稳定提示词')).toBeTruthy();
    expect(screen.getByText(/Subject \/ 主体：雨夜办公室里的女主和桌上辞职信/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '复制稳定提示词' }));
    expect(await screen.findByText('稳定提示词已复制')).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Negative Prompt / 避免项：禁止无动机轮廓光。'));

    fireEvent.click(screen.getByRole('button', { name: '保存到历史记录' }));
    expect(await screen.findByText('已保存到历史记录 generated_prompt_intake_copy_save')).toBeTruthy();
    const savedPrompt = savedPromptBodies[0] ?? {};
    expect(savedPrompt).toMatchObject({
      workspaceId: 'workspace_demo',
      shotId: 'shot_001',
      promptPackageId: 'prompt_intake_shot_001',
      generationRunId: 'run_intake_copy_save',
      providerId: 'mock',
      modelName: 'Kling',
      targetModelFamily: 'text_to_video_prompt_package',
      skillIds: ['skill_storyboard_analysis'],
      qaStatus: 'pending',
      deliveryStatus: 'draft',
      versionSource: 'model_generated'
    });
    expect(String(savedPrompt.chinesePrompt)).toContain('【稳定视频提示词】');
    expect(fetchMock).toHaveBeenCalledWith('/api/intake/analyze', expect.objectContaining({ method: 'POST' }));
  });

  it('renders a standalone Prompt Studio page for final prompt delivery', async () => {
    const { default: PromptStudioPage } = await import('../src/app/prompt-studio/page');

    render(await PromptStudioPage({}));

    expect(screen.getByRole('heading', { name: 'Prompt Studio' })).toBeTruthy();
    expect(screen.getByText('原始输入')).toBeTruthy();
    expect(screen.getByText('分析摘要')).toBeTruthy();
    expect(screen.getByText('Skill匹配结果')).toBeTruthy();
    expect(screen.getByText('可编辑提示词结构')).toBeTruthy();
    expect(screen.getByText('最终提示词')).toBeTruthy();
    expect(screen.getByText('Negative Prompt')).toBeTruthy();
    expect(screen.getByText('质量检查')).toBeTruthy();
    expect(screen.getByRole('button', { name: '复制最终提示词' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '保存为历史版本' })).toBeTruthy();
    expect(screen.getByLabelText('版本对比')).toBeTruthy();
    expect(screen.getAllByText(/Subject \/ 主体/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Camera \/ 摄影机运动/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Negative Prompt \/ 避免项/).length).toBeGreaterThan(0);
  });

  it('connects Prompt Studio to project prompt history and saves edited versions', async () => {
    const { default: PromptStudioPage } = await import('../src/app/prompt-studio/page');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_studio_history',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_studio_history',
              generationRunId: 'run_studio_history',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【完整提示词｜shot_001】\nSubject / 主体：历史版本里的雨夜办公室女主。\nCamera / 摄影机运动：历史版本缓慢推进。\nNegative Prompt / 避免项：禁止无动机光源。',
              modelFormats: [],
              qaStatus: 'passed',
              deliveryStatus: 'final',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        expect(body.workspaceId).toBe('workspace_demo');
        expect(body.shotId).toBe('shot_001');
        expect(body.generationRunId).toBe('manual_prompt_studio_2');
        expect(body.versionSource).toBe('manual_edit');
        expect(body.chinesePrompt).toContain('【Prompt Studio 最终提示词】');
        expect(body.chinesePrompt).toContain('Subject / 主体');
        expect(body.deliveryStatus).toBe('final');

        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_studio_saved',
            projectId: 'project_demo',
            createdAt: '2026-07-05T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(await PromptStudioPage({}));

    expect(await screen.findByText('项目历史已连接：1 个提示词版本')).toBeTruthy();
    expect(screen.getByText('历史版本里的雨夜办公室女主。')).toBeTruthy();
    expect(screen.getByText('最新版本：generated_prompt_studio_history')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '保存为历史版本' }));

    expect(await screen.findByText('已保存为历史版本 generated_prompt_studio_saved')).toBeTruthy();
    expect(screen.getByText('最新版本：generated_prompt_studio_saved')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/generated-prompts',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('compares Prompt Studio current edits against a selected project prompt version', async () => {
    const { default: PromptStudioPage } = await import('../src/app/prompt-studio/page');
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_studio_compare_a',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_studio_compare_a',
              generationRunId: 'run_studio_compare_a',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【完整提示词｜shot_001】\nSubject / 主体：OpenAI历史版本里的女主。\nCamera / 摄影机运动：历史版本缓慢推进。\nNegative Prompt / 避免项：禁止无动机光源。',
              modelFormats: [],
              qaStatus: 'passed',
              deliveryStatus: 'final',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            {
              generatedPromptId: 'generated_prompt_studio_compare_b',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_studio_compare_b',
              generationRunId: 'run_studio_compare_b',
              providerId: 'deepseek',
              modelName: 'deepseek-v3',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【完整提示词｜shot_001】\nSubject / 主体：DeepSeek历史版本里的雨夜办公室女主。\nCamera / 摄影机运动：历史版本低速横移。\nNegative Prompt / 避免项：禁止漂浮轮廓光。',
              modelFormats: [],
              qaStatus: 'passed',
              deliveryStatus: 'final',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(await PromptStudioPage({}));

    const compareRegion = await screen.findByLabelText('版本对比');
    fireEvent.change(within(compareRegion).getByLabelText('选择对比版本'), {
      target: { value: 'generated_prompt_studio_compare_b' }
    });

    expect(within(compareRegion).getByText('对比版本：generated_prompt_studio_compare_b')).toBeTruthy();
    expect(within(compareRegion).getByText('来源模型：deepseek / deepseek-v3 · QA：passed')).toBeTruthy();
    expect(within(compareRegion).getByText(/DeepSeek历史版本里的雨夜办公室女主/)).toBeTruthy();

    fireEvent.change(within(screen.getByLabelText('可编辑提示词结构')).getByLabelText('Subject / 主体'), {
      target: { value: '当前编辑里的雨夜办公室女主和辞职信。' }
    });

    expect(within(compareRegion).getByText(/当前编辑里的雨夜办公室女主和辞职信/)).toBeTruthy();
  });

  it('runs Prompt Studio quality checks against the current editable final prompt fields', async () => {
    const { default: PromptStudioPage } = await import('../src/app/prompt-studio/page');
    let savedPromptBody: Record<string, unknown> | null = null;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        savedPromptBody = body;
        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_studio_failed_qa',
            projectId: 'project_demo',
            createdAt: '2026-07-05T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(await PromptStudioPage({}));

    fireEvent.change(within(screen.getByLabelText('可编辑提示词结构')).getByLabelText('Subject / 主体'), {
      target: { value: '' }
    });

    const qualityRegion = screen.getByLabelText('质量检查');
    expect(qualityRegion.textContent).toContain('QA状态：failed');
    expect(qualityRegion.textContent).toContain('Final video prompt fields are complete · fail');

    fireEvent.click(screen.getByRole('button', { name: '保存为历史版本' }));

    expect(await screen.findByText('已保存为历史版本 generated_prompt_studio_failed_qa')).toBeTruthy();
    const savedPrompt = savedPromptBody as Record<string, unknown> | null;
    expect(savedPrompt).toMatchObject({
      qaStatus: 'failed',
      deliveryStatus: 'final'
    });
    expect(savedPrompt?.qaSummary).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Final video prompt fields are complete',
          result: 'fail'
        })
      ])
    );
  });

  it('lets Prompt Studio switch model output formats and saves all format prompts', async () => {
    const { default: PromptStudioPage } = await import('../src/app/prompt-studio/page');
    let savedPromptBody: Record<string, unknown> | null = null;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        savedPromptBody = body;
        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_studio_sora_format',
            projectId: 'project_demo',
            createdAt: '2026-07-05T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(await PromptStudioPage({}));

    const formatRegion = await screen.findByLabelText('Prompt Studio输出格式');
    expect(within(formatRegion).getByRole('button', { name: 'Runway 风格' })).toBeTruthy();
    expect(within(formatRegion).getByRole('button', { name: 'Kling 风格' })).toBeTruthy();
    expect(within(formatRegion).getByRole('button', { name: 'Pika 风格' })).toBeTruthy();
    expect(within(formatRegion).getByRole('button', { name: 'Sora 风格' })).toBeTruthy();
    expect(within(formatRegion).getByRole('button', { name: 'Midjourney 视频风格' })).toBeTruthy();
    expect(within(formatRegion).getByRole('button', { name: '自定义模型风格' })).toBeTruthy();

    fireEvent.click(within(formatRegion).getByRole('button', { name: 'Sora 风格' }));

    expect(within(formatRegion).getByText('当前格式：Sora 风格')).toBeTruthy();
    expect(screen.getByLabelText('最终提示词').textContent).toContain('【Sora 风格】');

    fireEvent.click(screen.getByRole('button', { name: '保存为历史版本' }));

    expect(await screen.findByText('已保存为历史版本 generated_prompt_studio_sora_format')).toBeTruthy();
    const savedPrompt = savedPromptBody as { modelFormats?: Array<{ format: string; prompt: string }> } | null;
    expect(savedPrompt?.modelFormats?.map((format) => format.format)).toEqual([
      'general',
      'runway',
      'kling',
      'pika',
      'sora',
      'midjourney_video',
      'custom'
    ]);
    expect(savedPrompt?.modelFormats?.find((format) => format.format === 'sora')?.prompt).toContain('【Sora 风格】');
  });

  it('lets Prompt Studio select active Skills and saves their ids with the final prompt', async () => {
    const { default: PromptStudioPage } = await import('../src/app/prompt-studio/page');
    let savedPromptBody: Record<string, unknown> | null = null;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_performance_breath',
              workspaceId: 'workspace_demo',
              name: '表演气息 Skill',
              category: 'performance',
              description: '把情绪转成呼吸、视线和停顿。',
              prompt: '每个动作必须包含呼吸、视线停顿和身体重量变化。',
              status: 'active',
              version: 1,
              applicableScenes: ['表演指导'],
              inputRequirements: ['人物目标', '情绪变化'],
              analysisMethods: ['先拆目标和阻碍', '再设计呼吸和停顿'],
              outputFormats: ['Performance', 'Blocking'],
              promptTemplate: 'Performance / Blocking / Pace',
              qualityStandards: ['呼吸可表演', '动作终点明确'],
              negativeExamples: ['不要只写情绪饱满'],
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            },
            {
              skillId: 'skill_camera_axis',
              workspaceId: 'workspace_demo',
              name: '摄影轴线 Skill',
              category: 'shot-directing',
              description: '校验轴线、景别和摄影机运动。',
              prompt: '必须写清楚摄影机起止点、轴线关系和停机点。',
              status: 'active',
              version: 1,
              applicableScenes: ['镜头设计'],
              inputRequirements: ['空间关系', '摄影机运动'],
              analysisMethods: ['先锁轴线', '再设计起止幅'],
              outputFormats: ['Camera', 'Continuity'],
              promptTemplate: 'Camera / Continuity / Negative Prompt',
              qualityStandards: ['轴线连续', '停机点明确'],
              negativeExamples: ['不要无目的环绕'],
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        savedPromptBody = body;
        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_studio_skill_selected',
            projectId: 'project_demo',
            createdAt: '2026-07-05T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(await PromptStudioPage({}));

    const skillRegion = await screen.findByLabelText('Prompt Studio Skill选择');
    expect(await within(skillRegion).findByText('表演气息 Skill')).toBeTruthy();
    expect(within(skillRegion).getByText('把情绪转成呼吸、视线和停顿。')).toBeTruthy();
    expect(within(skillRegion).getByText('摄影轴线 Skill')).toBeTruthy();

    fireEvent.click(within(skillRegion).getByLabelText('选择 Skill 摄影轴线 Skill'));
    expect(screen.getByLabelText('最终提示词').textContent).toContain(
      '表演气息 Skill：每个动作必须包含呼吸、视线停顿和身体重量变化。'
    );
    expect(screen.getByLabelText('最终提示词').textContent).not.toContain('摄影轴线 Skill：必须写清楚摄影机起止点');

    fireEvent.click(screen.getByRole('button', { name: '保存为历史版本' }));

    expect(await screen.findByText('已保存为历史版本 generated_prompt_studio_skill_selected')).toBeTruthy();
    const savedPrompt = savedPromptBody as Record<string, unknown> | null;
    expect(savedPrompt).toMatchObject({
      skillIds: ['skill_performance_breath']
    });
    expect(String(savedPrompt?.chinesePrompt)).toContain(
      '表演气息 Skill：每个动作必须包含呼吸、视线停顿和身体重量变化。'
    );
    expect(String(savedPrompt?.chinesePrompt)).not.toContain('摄影轴线 Skill：必须写清楚摄影机起止点');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/skills?workspaceId=workspace_demo&status=active',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('analyzes creative input inside Prompt Studio and saves the analyzed final prompt provenance', async () => {
    const { default: PromptStudioPage } = await import('../src/app/prompt-studio/page');
    let savedPromptBody: Record<string, unknown> | null = null;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_storyboard_analysis',
              workspaceId: 'workspace_demo',
              name: '分镜分析 Skill',
              category: 'storyboard',
              description: '识别镜头目的、景别、轴线和剪辑点。',
              prompt: '必须输出镜头目的、起止幅、轴线、动作终点。',
              status: 'active',
              version: 1,
              applicableScenes: ['分镜分析'],
              inputRequirements: ['镜头文本', '场景空间'],
              analysisMethods: ['先判断镜头目的', '再校验轴线和动作终点'],
              outputFormats: ['Storyboard', 'Camera', 'Continuity'],
              promptTemplate: 'Camera / Continuity / Negative Prompt',
              qualityStandards: ['轴线连续', '动作终点明确'],
              negativeExamples: ['不要只写电影感'],
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            },
            {
              skillId: 'skill_ai_video_prompt',
              workspaceId: 'workspace_demo',
              name: 'AI视频提示词 Skill',
              category: 'prompt',
              description: '把导演分析转成稳定字段化提示词。',
              prompt: '必须包含 Subject、Performance、Blocking、Camera、Lighting、Negative Prompt。',
              status: 'active',
              version: 1,
              applicableScenes: ['AI 视频提示词'],
              inputRequirements: ['导演分析', '字段化提示词'],
              analysisMethods: ['先拆字段', '再压缩冲突描述'],
              outputFormats: ['Stable Video Prompt'],
              promptTemplate:
                'Subject / Character / Action / Performance / Blocking / Camera / Lighting / Negative Prompt',
              qualityStandards: ['字段完整', '约束不冲突'],
              negativeExamples: ['不要堆砌形容词'],
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/intake/analyze' && init?.method === 'POST') {
        expect(body.text).toContain('镜头1');
        expect(body.skillIds).toEqual(['skill_storyboard_analysis', 'skill_ai_video_prompt']);
        expect(body.parameters).toMatchObject({
          workflow: 'prompt_studio_analysis',
          source: 'prompt_studio'
        });

        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'Kling',
            structure: {
              storyPremise: '女主在雨夜办公室发现辞职信。',
              theme: '被压住的决定成为可见证据。',
              characters: ['女主'],
              conflict: '女主必须面对被隐藏的离职决定。',
              scene: '雨夜办公室',
              emotion: '压抑、悬疑',
              actions: ['发现桌上的辞职信'],
              camera: '慢慢推进'
            },
            diagnosis: {
              strengths: ['动作目标清楚'],
              problems: ['缺少明确停机点'],
              risks: ['容易生成无动机冷光'],
              missingInfo: ['缺少轴线说明'],
              priorityFixes: ['补充起幅、止幅和停机点'],
              suggestions: ['把镜头压缩为一个主要动作。']
            },
            professionalAdvice: {
              screenwriting: ['明确辞职信对人物目标的阻碍。'],
              directing: ['镜头只保留发现信纸这一件事。'],
              cinematography: ['用平视推进压近人物。'],
              performance: ['压住呼吸，视线先避开信纸再落回纸面。'],
              storyboard: ['补充起幅、止幅和剪辑点。'],
              aiVideo: ['拆成稳定视频提示词字段。']
            },
            skillMatches: [
              {
                skillId: 'skill_storyboard_analysis',
                name: '分镜分析 Skill',
                category: 'storyboard',
                reason: '输入包含镜头、景别和运镜。',
                confidence: 0.93
              },
              {
                skillId: 'skill_ai_video_prompt',
                name: 'AI视频提示词 Skill',
                category: 'prompt',
                reason: '最终输出需要字段化视频提示词。',
                confidence: 0.86
              }
            ],
            stableVideoPrompt: {
              subject: '雨夜办公室里的女主和桌上辞职信。',
              character: '女主，压住情绪，不直接崩溃。',
              action: '她走到桌前发现辞职信，手停在信纸上方。',
              performance: '压住呼吸，视线先避开信纸再落回纸面。',
              blocking: '从门口走到桌前，在桌边停住。',
              camera: '中景平视缓慢推进，在手停住时停机。',
              shotType: '中景到中近景',
              lens: '自然透视，轻微空间压缩。',
              lighting: '冷色窗光为主，走廊漏光为辅。',
              environment: '雨夜办公室，桌面只有辞职信。',
              mood: '压抑、悬疑、克制。',
              visualStyle: '写实电影质感。',
              pace: '慢到中速。',
              continuity: '门在画面右侧，人物从左向右接近，不反转轴线。',
              negativePrompt: '禁止无动机轮廓光，禁止多人物，禁止第二事件。',
              modelSpecificNotes: '单镜头，动作终点清楚。'
            },
            copyReadyPrompt:
              '【稳定视频提示词】\nSubject / 主体：雨夜办公室里的女主和桌上辞职信。\nNegative Prompt / 避免项：禁止无动机轮廓光。',
            generationRun: {
              generationRunId: 'run_prompt_studio_analysis',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              targetType: 'creative_intake',
              targetId: 'snapshot_prompt_studio',
              taskType: 'creative_intake_analysis',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              promptTemplateId: 'creative-intake-analysis-v1',
              inputSnapshotId: 'snapshot_prompt_studio',
              skillIds: ['skill_storyboard_analysis', 'skill_ai_video_prompt'],
              parameters: {
                workflow: 'prompt_studio_analysis',
                source: 'prompt_studio'
              },
              inputHash: 'input_hash',
              outputHash: 'output_hash',
              status: 'succeeded',
              tokenInput: 42,
              tokenOutput: 120,
              estimatedCost: 0,
              latencyMs: 4,
              createdBy: 'user_demo'
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts' && init?.method === 'POST') {
        savedPromptBody = body;
        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_studio_analyzed',
            projectId: 'project_demo',
            createdAt: '2026-07-05T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(await PromptStudioPage({}));

    await screen.findByLabelText('Prompt Studio Skill选择');
    fireEvent.change(screen.getByLabelText('Prompt Studio创作输入'), {
      target: {
        value: '镜头1：女主在雨夜办公室发现桌上的辞职信，镜头慢慢推进。'
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));

    expect(await screen.findByText('已根据输入分析更新 Prompt Studio')).toBeTruthy();
    const analysisSummary = screen.getByLabelText('分析摘要');
    expect(within(analysisSummary).getByText('分镜/镜头描述')).toBeTruthy();
    expect(within(analysisSummary).getByText('女主在雨夜办公室发现辞职信。')).toBeTruthy();
    expect(within(analysisSummary).getByText('缺少明确停机点')).toBeTruthy();
    expect(within(analysisSummary).getByText('压住呼吸，视线先避开信纸再落回纸面。')).toBeTruthy();

    expect(screen.getByDisplayValue('雨夜办公室里的女主和桌上辞职信。')).toBeTruthy();
    expect(screen.getByLabelText('最终提示词').textContent).toContain(
      'Subject / 主体：雨夜办公室里的女主和桌上辞职信。'
    );
    expect(screen.getByLabelText('最终提示词').textContent).toContain(
      'Negative Prompt / 避免项：禁止无动机轮廓光，禁止多人物，禁止第二事件。'
    );
    const provenanceRegion = screen.getByLabelText('生成溯源');
    expect(provenanceRegion.textContent).toContain('generation_run：run_prompt_studio_analysis');
    expect(provenanceRegion.textContent).toContain('input_snapshot：snapshot_prompt_studio');
    expect(provenanceRegion.textContent).toContain('模型：openai / gpt-5.4');
    expect(provenanceRegion.textContent).toContain('Skill：skill_storyboard_analysis、skill_ai_video_prompt');
    expect(provenanceRegion.textContent).toContain('prompt_package：prompt_studio_current');
    expect(provenanceRegion.textContent).toContain('qa_report：qa_prompt_studio_current');
    expect(provenanceRegion.textContent).toContain('QA：passed');
    expect(provenanceRegion.textContent).toContain('生成提示词：待保存');

    fireEvent.click(screen.getByRole('button', { name: '保存为历史版本' }));

    expect(await screen.findByText('已保存为历史版本 generated_prompt_studio_analyzed')).toBeTruthy();
    expect(screen.getByLabelText('生成溯源').textContent).toContain(
      '生成提示词：generated_prompt_studio_analyzed'
    );
    const savedPrompt = savedPromptBody as Record<string, unknown> | null;
    expect(savedPrompt).toMatchObject({
      generationRunId: 'run_prompt_studio_analysis',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      skillIds: ['skill_storyboard_analysis', 'skill_ai_video_prompt']
    });
    expect(String(savedPrompt?.chinesePrompt)).toContain('Subject / 主体：雨夜办公室里的女主和桌上辞职信。');
    expect(fetchMock).toHaveBeenCalledWith('/api/intake/analyze', expect.objectContaining({ method: 'POST' }));
  });

  it('scopes standalone Prompt Studio history, analysis, and saves to the selected project context', async () => {
    let savedPromptBody: Record<string, unknown> | null = null;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_alive/generated-prompts?workspaceId=workspace_alive') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_alive_history',
              workspaceId: 'workspace_alive',
              projectId: 'project_alive',
              shotId: 'shot_alive_001',
              promptPackageId: 'prompt_alive_history',
              generationRunId: 'run_alive_history',
              providerId: 'deepseek',
              modelName: 'deepseek-r1',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt: '【Prompt Studio 最终提示词】\nSubject / 主体：ALIVE 项目历史提示词。',
              modelFormats: [],
              qaStatus: 'passed',
              deliveryStatus: 'final',
              createdBy: 'user_alive',
              createdAt: '2026-07-06T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skills?workspaceId=workspace_alive&status=active') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_alive_axis',
              workspaceId: 'workspace_alive',
              name: 'ALIVE轴线 Skill',
              category: 'shot-directing',
              description: '为 ALIVE 项目锁定轴线和停机点。',
              prompt: '保存和分析必须使用 ALIVE 项目的 Skill 上下文。',
              status: 'active',
              version: 1,
              applicableScenes: ['分镜分析'],
              inputRequirements: ['项目镜头文本'],
              analysisMethods: ['先锁项目上下文', '再输出最终提示词'],
              outputFormats: ['Camera', 'Continuity'],
              promptTemplate: 'Camera / Continuity / Negative Prompt',
              qualityStandards: ['项目上下文正确', '轴线连续'],
              negativeExamples: ['不要落回 demo 项目'],
              createdBy: 'user_alive',
              updatedAt: '2026-07-06T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/intake/analyze' && init?.method === 'POST') {
        expect(body).toMatchObject({
          workspaceId: 'workspace_alive',
          projectId: 'project_alive',
          createdBy: 'user_alive',
          providerId: 'deepseek',
          modelName: 'deepseek-r1',
          skillIds: ['skill_alive_axis'],
          targetModel: 'deepseek-r1'
        });

        return new Response(
          JSON.stringify({
            inputKind: 'storyboard',
            targetModel: 'deepseek-r1',
            structure: {
              storyPremise: 'ALIVE 项目镜头分析。',
              theme: '项目上下文必须保持隔离。',
              characters: ['女主'],
              conflict: '角色必须在门前做出选择。',
              scene: '雨夜走廊',
              emotion: '压抑',
              actions: ['停在门前'],
              camera: '缓慢推进'
            },
            diagnosis: {
              strengths: ['项目上下文明确'],
              problems: ['需要锁定停机点'],
              risks: ['历史可能写错项目'],
              missingInfo: ['缺少动作终点'],
              priorityFixes: ['补足停机点'],
              suggestions: ['保持单镜头。']
            },
            professionalAdvice: {
              screenwriting: ['明确人物目标。'],
              directing: ['只保留一个动作。'],
              cinematography: ['低速推进。'],
              performance: ['压住呼吸。'],
              storyboard: ['补起止幅。'],
              aiVideo: ['拆字段。']
            },
            skillMatches: [
              {
                skillId: 'skill_alive_axis',
                name: 'ALIVE轴线 Skill',
                category: 'shot-directing',
                reason: '项目绑定 Skill。',
                confidence: 0.95
              }
            ],
            stableVideoPrompt: {
              subject: 'ALIVE 项目门前停住的女主。',
              character: '女主压住情绪。',
              action: '她停在门前，没有立刻推门。',
              performance: '压住呼吸。',
              blocking: '从走廊左侧走到门前停住。',
              camera: '缓慢推进到手停住。',
              shotType: '中近景',
              lens: '自然透视。',
              lighting: '走廊顶灯与门缝漏光。',
              environment: '雨夜走廊。',
              mood: '压抑。',
              visualStyle: '写实。',
              pace: '慢。',
              continuity: '门在右侧，不反轴。',
              negativePrompt: '禁止写入 demo 项目。',
              modelSpecificNotes: 'deepseek-r1 项目上下文。'
            },
            copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：ALIVE 项目门前停住的女主。',
            generationRun: {
              generationRunId: 'run_alive_prompt_studio',
              providerId: 'deepseek',
              modelName: 'deepseek-r1',
              inputSnapshotId: 'snapshot_alive_prompt_studio',
              skillIds: ['skill_alive_axis']
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_alive/generated-prompts' && init?.method === 'POST') {
        savedPromptBody = body;
        return new Response(
          JSON.stringify({
            generatedPromptId: 'generated_prompt_alive_saved',
            projectId: 'project_alive',
            createdAt: '2026-07-06T00:00:00.000Z',
            ...body
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      <PromptStudioPanel
        createdBy="user_alive"
        modelName="deepseek-r1"
        projectId="project_alive"
        projectTitle="ALIVE（生/爱）"
        providerId="deepseek"
        shotId="shot_alive_001"
        workspaceId="workspace_alive"
      />
    );

    expect(await screen.findByText('项目历史已连接：1 个提示词版本')).toBeTruthy();
    expect(screen.getByText('项目：ALIVE（生/爱） · 镜头：shot_alive_001 · 模型：deepseek-r1')).toBeTruthy();
    expect(await screen.findByLabelText('Prompt Studio Skill选择')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '分析输入' }));
    expect(await screen.findByText('已根据输入分析更新 Prompt Studio')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '保存为历史版本' }));
    expect(await screen.findByText('已保存为历史版本 generated_prompt_alive_saved')).toBeTruthy();
    const savedPrompt = savedPromptBody as Record<string, unknown> | null;
    expect(savedPrompt).toMatchObject({
      workspaceId: 'workspace_alive',
      shotId: 'shot_alive_001',
      generationRunId: 'run_alive_prompt_studio',
      providerId: 'deepseek',
      modelName: 'deepseek-r1',
      skillIds: ['skill_alive_axis'],
      createdBy: 'user_alive'
    });
    expect(String(savedPrompt?.chinesePrompt)).toContain('ALIVE 项目门前停住的女主。');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_alive/generated-prompts?workspaceId=workspace_alive',
      expect.objectContaining({ cache: 'no-store' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/skills?workspaceId=workspace_alive&status=active',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('reads project and shot context from Prompt Studio route search params', async () => {
    const { default: PromptStudioPage } = await import('../src/app/prompt-studio/page');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_alive/generated-prompts?workspaceId=workspace_alive') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_alive&status=active') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(
      await PromptStudioPage({
        searchParams: Promise.resolve({
          createdBy: 'user_alive',
          modelName: 'deepseek-r1',
          projectId: 'project_alive',
          projectTitle: 'ALIVE（生/爱）',
          providerId: 'deepseek',
          shotId: 'shot_alive_001',
          workspaceId: 'workspace_alive'
        })
      })
    );

    expect(await screen.findByText('项目：ALIVE（生/爱） · 镜头：shot_alive_001 · 模型：deepseek-r1')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_alive/generated-prompts?workspaceId=workspace_alive',
      expect.objectContaining({ cache: 'no-store' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/skills?workspaceId=workspace_alive&status=active',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('creates a director project from the new-project entry', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          projectId: 'project_new_1',
          workspaceId: 'workspace_demo',
          title: '雨夜办公室',
          logline: '女主在空办公室发现辞职信。',
          projectType: '短剧',
          visualStyle: '冷峻悬疑',
          targetPlatform: '抖音短剧',
          videoDuration: '8分钟',
          targetAudience: '悬疑短剧观众',
          defaultModel: 'Kling',
          language: 'zh-CN',
          aspectRatio: '16:9',
          productionStage: '导演制片',
          updatedAt: '2026-07-05T00:00:00.000Z'
        }),
        { status: 201, headers: { 'content-type': 'application/json' } }
      )
    );

    render(<HomePage />);

    fireEvent.change(screen.getByLabelText('项目名称'), { target: { value: '雨夜办公室' } });
    fireEvent.change(screen.getByLabelText('故事一句话'), {
      target: { value: '女主在空办公室发现辞职信。' }
    });
    fireEvent.change(screen.getByLabelText('项目类型'), { target: { value: '短剧' } });
    fireEvent.change(screen.getByLabelText('风格'), { target: { value: '冷峻悬疑' } });
    fireEvent.change(screen.getByLabelText('目标平台'), { target: { value: '抖音短剧' } });
    fireEvent.change(screen.getByLabelText('视频时长'), { target: { value: '8分钟' } });
    fireEvent.change(screen.getByLabelText('目标受众'), { target: { value: '悬疑短剧观众' } });
    fireEvent.change(screen.getByLabelText('使用的视频模型'), { target: { value: 'Kling' } });
    fireEvent.click(screen.getByRole('button', { name: '创建导演项目' }));

    const createdProject = await screen.findByLabelText('已创建项目');
    expect(within(createdProject).getByText('已创建项目')).toBeTruthy();
    expect(within(createdProject).getByText('project_new_1')).toBeTruthy();
    expect(within(createdProject).getByText('短剧 · 冷峻悬疑 · 抖音短剧')).toBeTruthy();
    expect(within(createdProject).getByText('8分钟 · 悬疑短剧观众 · Kling')).toBeTruthy();
    expect(screen.getByRole('link', { name: '进入项目' }).getAttribute('href')).toBe('/projects/project_new_1');
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/projects',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            workspaceId: 'workspace_demo',
            title: '雨夜办公室',
            logline: '女主在空办公室发现辞职信。',
            projectType: '短剧',
            visualStyle: '冷峻悬疑',
            targetPlatform: '抖音短剧',
            videoDuration: '8分钟',
            targetAudience: '悬疑短剧观众',
            defaultModel: 'Kling'
          })
        })
      );
    });
  });

  it('renders recent project cards and creation entries in Chinese', () => {
    render(<RecentPage />);

    expect(screen.getByRole('heading', { name: '最近' })).toBeTruthy();
    expect(screen.getByText('新剧本')).toBeTruthy();
    expect(screen.getByText('新建导演制片项目')).toBeTruthy();
    expect(screen.getByText('正在读取最近项目')).toBeTruthy();
  });

  it('renders a standalone history page in Chinese', () => {
    render(<HistoryPage />);

    expect(screen.getByRole('heading', { name: '历史记录' })).toBeTruthy();
    expect(screen.getByText('分析历史')).toBeTruthy();
    expect(screen.getByText('提示词历史')).toBeTruthy();
    expect(screen.getByText('正在读取历史记录')).toBeTruthy();
    expect(screen.getByRole('link', { name: '历史' }).getAttribute('href')).toBe('/history');
  });

  it('loads analysis and generated prompt history into the standalone history page', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const createObjectUrl = vi.fn(() => 'blob:history-export');
    const revokeObjectUrl = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectUrl });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectUrl });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              analysisResultId: 'analysis_result_history_1',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              inputSnapshotId: 'snapshot_history_1',
              generationRunId: 'run_history_analysis_1',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              inputKind: 'storyboard',
              summary: '女主在雨夜办公室发现辞职信。',
              problems: ['人物目标和阻碍还不够明确'],
              missingInfo: ['缺少明确的镜头终点'],
              suggestions: ['把本镜头压缩为一个主要动作。'],
              professionalAdvice: {
                screenwriting: ['明确角色此刻想要什么、被什么阻碍，并把冲突落到一个可见动作终点。'],
                directing: ['镜头只保留一个主要动作。'],
                cinematography: ['先确定光源方向。'],
                performance: ['用呼吸、视线停顿、手部微动作表达压力。'],
                storyboard: ['补充起幅、止幅和剪辑点。'],
                aiVideo: ['把主体、动作、镜头、光源和负面约束拆成稳定字段。']
              },
              skillIds: ['skill_storyboard_analysis', 'skill_ai_video_prompt'],
              skillMatches: [],
              copyReadyPrompt:
                '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nNegative Prompt / 避免项：禁止无动机光源。',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_history_1',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_history_1',
              generationRunId: 'run_history_prompt_1',
              providerId: 'deepseek',
              modelName: 'deepseek-v3',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【完整提示词｜shot_001】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nCamera / 摄影机运动：慢慢推进。\nNegative Prompt / 避免项：禁止无动机光源。',
              modelFormats: [],
              qaStatus: 'pending',
              deliveryStatus: 'draft',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<HistoryPage />);

    const analysisPanel = screen.getByLabelText('分析历史面板');
    expect(await within(analysisPanel).findByText('analysis_result_history_1')).toBeTruthy();
    expect(within(analysisPanel).getByText('输入快照：snapshot_history_1')).toBeTruthy();
    expect(within(analysisPanel).getByText('generation_run：run_history_analysis_1')).toBeTruthy();
    expect(within(analysisPanel).getByText('表演指导')).toBeTruthy();
    expect(within(analysisPanel).getByText(/用呼吸、视线停顿、手部微动作/)).toBeTruthy();
    expect(within(analysisPanel).getByText('skill_ai_video_prompt')).toBeTruthy();
    fireEvent.click(within(analysisPanel).getByRole('button', { name: '导出 Markdown analysis_result_history_1' }));
    fireEvent.click(within(analysisPanel).getByRole('button', { name: '导出 JSON analysis_result_history_1' }));
    expect(createObjectUrl).toHaveBeenCalledTimes(2);
    expect(clickSpy).toHaveBeenCalledTimes(2);
    expect(await screen.findByText('已导出 analysis_result_history_1 · json')).toBeTruthy();

    const promptPanel = screen.getByLabelText('提示词历史面板');
    expect(await within(promptPanel).findByText('generated_prompt_history_1')).toBeTruthy();
    expect(within(promptPanel).getByText(/shot_001 · deepseek \/ deepseek-v3 · pending · 草稿/)).toBeTruthy();
    expect(within(promptPanel).getByText('prompt_history_1 · run_history_prompt_1')).toBeTruthy();
    expect(within(promptPanel).getByText(/Subject \/ 主体：雨夜空办公室里的女主和辞职信/)).toBeTruthy();

    fireEvent.click(within(promptPanel).getByRole('button', { name: '复制提示词 generated_prompt_history_1' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Negative Prompt / 避免项：禁止无动机光源。'));
    expect(await screen.findByText('已复制 generated_prompt_history_1')).toBeTruthy();
    fireEvent.click(within(promptPanel).getByRole('button', { name: '导出 Markdown generated_prompt_history_1' }));
    fireEvent.click(within(promptPanel).getByRole('button', { name: '导出 JSON generated_prompt_history_1' }));
    expect(createObjectUrl).toHaveBeenCalledTimes(4);
    expect(createObjectUrl).toHaveBeenCalledWith(expect.any(Blob));
    expect(clickSpy).toHaveBeenCalledTimes(4);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:history-export');
    expect(await screen.findByText('已导出 generated_prompt_history_1 · json')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo',
      expect.objectContaining({ cache: 'no-store' })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('shows final prompt provenance and edit metadata in standalone history exports', async () => {
    const createObjectUrl = vi.fn((blob: Blob) => {
      void blob;
      return 'blob:prompt-history-provenance';
    });
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectUrl });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_edited_history',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_shot_001_edited',
              generationRunId: 'run_history_prompt_edited',
              providerId: 'openai',
              modelName: 'gpt-5.4',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【完整提示词｜shot_001】\nSubject / 主体：雨夜办公室里握着辞职信的女主。\nCamera / 摄影机运动：缓慢环绕到她的侧后方。\nNegative Prompt / 避免项：禁止无动机光源。',
              modelFormats: [],
              skillIds: ['skill_film_language', 'skill_prompt_package'],
              lockedPromptFields: ['lighting', 'continuity'],
              versionSource: 'manual_edit',
              editedFromPromptPackageId: 'prompt_shot_001',
              editedPromptFields: ['subject', 'camera', 'negativePrompt'],
              editSummary: [
                'Subject / 主体：补充辞职信作为视觉锚点。',
                'Camera / 摄影机运动：由推轨改为缓慢环绕。'
              ],
              qaStatus: 'passed',
              qaSummary: [
                {
                  ruleCode: 'PROMPT_FIELD_COMPLETENESS',
                  title: '提示词字段完整性',
                  result: 'passed',
                  severity: 'high'
                }
              ],
              deliveryStatus: 'final',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<HistoryPage />);

    const promptPanel = screen.getByLabelText('提示词历史面板');
    expect(await within(promptPanel).findByText('generated_prompt_edited_history')).toBeTruthy();
    expect(within(promptPanel).getByText('来源：人工编辑版本')).toBeTruthy();
    expect(within(promptPanel).getByText('编辑来源：prompt_shot_001')).toBeTruthy();
    expect(
      within(promptPanel).getByText('编辑字段：Subject / 主体、Camera / 摄影机运动、Negative Prompt / 避免项')
    ).toBeTruthy();
    expect(within(promptPanel).getByText('修改摘要：Subject / 主体：补充辞职信作为视觉锚点。；Camera / 摄影机运动：由推轨改为缓慢环绕。')).toBeTruthy();
    expect(within(promptPanel).getByText('Skill：skill_film_language、skill_prompt_package')).toBeTruthy();
    expect(within(promptPanel).getByText('锁定字段：Lighting / 灯光、Continuity / 连贯性')).toBeTruthy();
    expect(within(promptPanel).getByText('QA摘要：PROMPT_FIELD_COMPLETENESS=passed')).toBeTruthy();

    fireEvent.click(within(promptPanel).getByRole('button', { name: '导出 Markdown generated_prompt_edited_history' }));
    const exportedBlob = createObjectUrl.mock.calls[0]?.[0] as Blob;
    const exportedMarkdown = await readBlobAsText(exportedBlob);
    expect(exportedMarkdown).toContain('Version Source: 人工编辑版本');
    expect(exportedMarkdown).toContain('Edited Fields: Subject / 主体、Camera / 摄影机运动、Negative Prompt / 避免项');
  });

  it('labels content-intake stable prompt saves clearly in history', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_demo/analysis-results?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_demo/generated-prompts?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              generatedPromptId: 'generated_prompt_intake_history',
              workspaceId: 'workspace_demo',
              projectId: 'project_demo',
              shotId: 'shot_001',
              promptPackageId: 'prompt_intake_shot_001',
              generationRunId: 'run_intake_history',
              providerId: 'mock',
              modelName: 'Kling',
              targetModelFamily: 'text_to_video_prompt_package',
              chinesePrompt:
                '【稳定视频提示词】\nSubject / 主体：雨夜办公室里的女主和桌上辞职信。\nCamera / 摄影机运动：中景平视缓慢推进。\nNegative Prompt / 避免项：禁止无动机轮廓光。',
              modelFormats: [],
              skillIds: ['skill_storyboard_analysis'],
              lockedPromptFields: [],
              versionSource: 'model_generated',
              editedFromPromptPackageId: null,
              editedPromptFields: [],
              editSummary: ['内容输入生成：分镜/镜头描述'],
              qaStatus: 'pending',
              qaSummary: [],
              deliveryStatus: 'draft',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<HistoryPage />);

    const promptPanel = screen.getByLabelText('提示词历史面板');
    expect(await within(promptPanel).findByText('generated_prompt_intake_history')).toBeTruthy();
    expect(within(promptPanel).getByText('内容输入稳定提示词')).toBeTruthy();
    expect(within(promptPanel).getByText('生成摘要：内容输入生成：分镜/镜头描述')).toBeTruthy();
    expect(within(promptPanel).getByText('prompt_intake_shot_001 · run_intake_history')).toBeTruthy();
    expect(within(promptPanel).getByText(/Subject \/ 主体：雨夜办公室里的女主和桌上辞职信/)).toBeTruthy();
  });

  it('loads recent projects from the projects API with real project links', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            projectId: 'project_alive',
            workspaceId: 'workspace_demo',
            title: 'ALIVE（生/爱）',
            logline: '一个男孩发现全世界都忘记了他的恋人。',
            projectType: '短片',
            visualStyle: '蓝白冷调',
            targetPlatform: 'Seedance',
            videoDuration: '60秒',
            targetAudience: 'AI视频导演',
            defaultModel: 'DeepSeek',
            language: 'zh-CN',
            aspectRatio: '16:9',
            productionStage: '导演制片',
            updatedAt: '2026-07-05T00:00:00.000Z'
          },
          {
            projectId: 'project_trace',
            workspaceId: 'workspace_demo',
            title: 'TRACE（沉痕）',
            logline: '一个硬币把男人带回无法逃避的过去。',
            language: 'zh-CN',
            aspectRatio: '16:9',
            productionStage: '导演制片',
            updatedAt: '2026-07-04T00:00:00.000Z'
          }
        ]),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );

    render(<RecentPage />);

    const aliveCard = await screen.findByRole('link', { name: /ALIVE（生\/爱）/ });
    expect(aliveCard.getAttribute('href')).toBe('/projects/project_alive');
    expect(screen.getByRole('link', { name: /TRACE（沉痕）/ }).getAttribute('href')).toBe('/projects/project_trace');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects?workspaceId=workspace_demo',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('loads the workspace title from the current project id', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_alive') {
        return new Response(
          JSON.stringify({
            projectId: 'project_alive',
            workspaceId: 'workspace_alive',
            title: 'ALIVE（生/爱）',
            logline: '一个男孩发现全世界都忘记了他的恋人。',
            projectType: '短片',
            visualStyle: '蓝白冷调',
            targetPlatform: 'Seedance',
            videoDuration: '60秒',
            targetAudience: 'AI视频导演',
            defaultModel: 'DeepSeek',
            language: 'zh-CN',
            aspectRatio: '16:9',
            productionStage: '导演制片',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(await ProjectWorkspacePage({ params: Promise.resolve({ projectId: 'project_alive' }) }));

    expect(await screen.findByRole('heading', { name: 'ALIVE（生/爱）' })).toBeTruthy();
    expect(screen.getByText('项目数据已连接')).toBeTruthy();
    expect(await screen.findByText('短片 · 蓝白冷调 · Seedance')).toBeTruthy();
    expect(await screen.findByText('60秒 · AI视频导演 · DeepSeek')).toBeTruthy();
    await waitFor(() => {
      expect((screen.getByLabelText('Provider') as HTMLSelectElement).value).toBe('deepseek');
      expect((screen.getByLabelText('Model') as HTMLSelectElement).value).toBe('deepseek-v3');
    });
    expect(within(screen.getByLabelText('全局入口')).getByRole('link', { name: '项目' }).getAttribute('href')).toBe(
      '/projects/project_alive'
    );
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/projects/project_alive/shots?workspaceId=workspace_alive',
        expect.objectContaining({ cache: 'no-store' })
      );
    });
  });

  it('uses a concrete project default model id in final-prompt generation_run provenance', async () => {
    const apiPromptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'deepseek-r1',
      seedHint: 'snapshot:input_content_project_deepseek_r1'
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/projects/project_deepseek_r1') {
        return new Response(
          JSON.stringify({
            projectId: 'project_deepseek_r1',
            workspaceId: 'workspace_deepseek',
            title: 'DeepSeek R1 试镜',
            logline: '用具体模型 ID 验证逐镜头提示词生成。',
            projectType: 'AI视频',
            visualStyle: '蓝白写实',
            targetPlatform: 'DeepSeek',
            videoDuration: '8秒',
            targetAudience: '导演测试',
            defaultModel: 'deepseek-r1',
            language: 'zh-CN',
            aspectRatio: '16:9',
            productionStage: '导演制片',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (
        url === '/api/model-profiles' ||
        url === '/api/prompt-templates?taskType=prompt_package&status=active' ||
        url === '/api/skills?workspaceId=workspace_deepseek&status=active' ||
        url === '/api/projects/project_deepseek_r1/generated-prompts?workspaceId=workspace_deepseek' ||
        url === '/api/projects/project_deepseek_r1/analysis-results?workspaceId=workspace_deepseek' ||
        url === '/api/projects/project_deepseek_r1/shots?workspaceId=workspace_deepseek' ||
        url === '/api/projects/project_deepseek_r1/skill-bindings?workspaceId=workspace_deepseek&targetType=shot&targetId=shot_001'
      ) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/projects/project_deepseek_r1/input-contents' && init?.method === 'POST') {
        expect(body.metadata).toMatchObject({
          providerId: 'deepseek',
          modelName: 'deepseek-r1',
          source: 'shot_final_prompt'
        });

        return new Response(
          JSON.stringify({ inputContentId: 'input_content_project_deepseek_r1' }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/generate-package') {
        expect(body.providerId).toBe('deepseek');
        expect(body.modelName).toBe('deepseek-r1');
        expect(body.inputSnapshotId).toBe('input_content_project_deepseek_r1');

        return new Response(
          JSON.stringify({
            jobId: 'job_project_deepseek_r1_package',
            status: 'succeeded',
            generationRunId: 'run_project_deepseek_r1_package',
            inputHash: 'input_hash_project_deepseek_r1_package',
            outputHash: 'output_hash_project_deepseek_r1_package',
            package: sampleShotPackage
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/shots/shot_001/final-prompt') {
        expect(body.providerId).toBe('deepseek');
        expect(body.modelName).toBe('deepseek-r1');
        expect(body.parameters.sourceGenerationRunId).toBe('run_001');
        expect(body.parameters.directFinalPrompt).toBe(true);
        expect(body.parameters.sourcePackageId).toBe('pkg_001');

        return new Response(
          JSON.stringify({
            jobId: 'job_project_deepseek_r1_prompt',
            generationRunId: 'run_project_deepseek_r1_prompt',
            inputHash: 'input_hash_project_deepseek_r1_prompt',
            outputHash: 'output_hash_project_deepseek_r1_prompt',
            promptPackage: apiPromptPackage,
            generatedPrompt: {
              generatedPromptId: 'generated_prompt_project_deepseek_r1'
            }
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/generation-runs/run_project_deepseek_r1_prompt') {
        return new Response(
          JSON.stringify({
            generationRunId: 'run_project_deepseek_r1_prompt',
            providerId: 'deepseek',
            modelName: 'deepseek-r1',
            promptTemplateId: 'template_prompt_package_v1',
            inputSnapshotId: 'input_content_project_deepseek_r1',
            skillIds: ['skill_film_language', 'skill_actor_blocking', 'skill_prompt_package'],
            parameters: {
              workflow: 'shot_to_final_prompt',
              sourceGenerationRunId: 'run_project_deepseek_r1_package'
            },
            inputHash: 'input_hash_project_deepseek_r1_prompt',
            outputHash: 'output_hash_project_deepseek_r1_prompt',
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

    render(await ProjectWorkspacePage({ params: Promise.resolve({ projectId: 'project_deepseek_r1' }) }));

    expect(await screen.findByRole('heading', { name: 'DeepSeek R1 试镜' })).toBeTruthy();
    await waitFor(() => {
      expect((screen.getByLabelText('Model') as HTMLSelectElement).value).toBe('deepseek-r1');
    });

    fireEvent.click(within(screen.getByLabelText('镜头治理栏')).getByRole('button', { name: '输出当前镜头完整提示词' }));

    await waitFor(() => {
      expect(screen.getByLabelText('镜头治理栏').textContent).toContain('deepseek-r1');
    });
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/shots/shot_001/final-prompt',
        expect.objectContaining({ method: 'POST' })
      );
    });
    expect(fetchMock).not.toHaveBeenCalledWith(
      '/api/shots/shot_001/generate-package',
      expect.objectContaining({ method: 'POST' })
    );
    expect(screen.getByLabelText('最终完整提示词').textContent).toContain('deepseek-r1');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/shots/shot_001/final-prompt',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('uses the project default video model as the initial final-prompt format', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/projects/project_sora') {
        return new Response(
          JSON.stringify({
            projectId: 'project_sora',
            workspaceId: 'workspace_demo',
            title: 'Sora 试镜',
            logline: '女主在雨夜办公室发现辞职信。',
            projectType: 'AI视频',
            visualStyle: '蓝白写实',
            targetPlatform: 'Sora',
            videoDuration: '8秒',
            targetAudience: '导演测试',
            defaultModel: 'Sora',
            language: 'zh-CN',
            aspectRatio: '16:9',
            productionStage: '导演制片',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(await ProjectWorkspacePage({ params: Promise.resolve({ projectId: 'project_sora' }) }));

    expect(await screen.findByRole('heading', { name: 'Sora 试镜' })).toBeTruthy();
    const formatPanel = screen.getByLabelText('视频提示词生成区');
    await waitFor(() => {
      expect(within(formatPanel).getByRole('button', { name: 'Sora 风格' }).getAttribute('aria-pressed')).toBe('true');
    });
    const finalPromptRegion = screen.getByLabelText('最终完整提示词');
    expect(within(finalPromptRegion).getByText(/【当前模型格式｜Sora 风格】/)).toBeTruthy();
  });

  it('renders the Skill library management page in Chinese', () => {
    render(<SkillLibraryPage />);

    expect(screen.getByRole('heading', { name: 'Skill库' })).toBeTruthy();
    expect(screen.getByText('搜索 Skill')).toBeTruthy();
    expect(screen.getByText('按类型筛选')).toBeTruthy();
    expect(screen.getByText('查看 Skill 内容')).toBeTruthy();
    expect(screen.getByText('评估 Skill 质量')).toBeTruthy();
    expect(screen.getByText('自动优化 Skill')).toBeTruthy();
    expect(screen.getByText('新建 Skill')).toBeTruthy();
    expect(screen.getByText('版本管理')).toBeTruthy();
    expect(screen.getByText('启用 / 禁用')).toBeTruthy();
    expect(screen.getAllByText('电影感镜头 Skill').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/版本\s*2/).length).toBeGreaterThan(0);
  });

  it('filters the Skill library immediately when selecting a Skill type', async () => {
    const skillKnowledge = {
      applicableScenes: ['分镜分析'],
      inputRequirements: ['剧本文本'],
      analysisMethods: ['判断镜头目的'],
      outputFormats: ['镜头建议'],
      promptTemplate: 'Camera / Lighting',
      qualityStandards: ['具体'],
      negativeExamples: ['不要空泛']
    };
    const shotSkill = {
      skillId: 'skill_filter_shot',
      workspaceId: 'workspace_demo',
      name: '筛选测试镜头 Skill',
      category: 'shot-directing',
      status: 'active',
      version: 1,
      description: '用于测试镜头类型筛选。',
      prompt: '输出镜头建议。',
      ...skillKnowledge,
      createdBy: 'user_demo',
      updatedAt: '2026-07-05T00:00:00.000Z'
    };
    const performanceSkill = {
      skillId: 'skill_filter_performance',
      workspaceId: 'workspace_demo',
      name: '筛选测试表演 Skill',
      category: 'performance',
      status: 'active',
      version: 1,
      description: '用于测试表演类型筛选。',
      prompt: '输出表演建议。',
      ...skillKnowledge,
      applicableScenes: ['表演指导'],
      analysisMethods: ['拆解呼吸、视线和动作节奏'],
      outputFormats: ['表演动作', '走位路径'],
      promptTemplate: 'Performance / Blocking',
      createdBy: 'user_demo',
      updatedAt: '2026-07-05T00:00:00.000Z'
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/skills?workspaceId=workspace_demo') {
        return new Response(JSON.stringify([shotSkill]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&category=performance') {
        return new Response(JSON.stringify([performanceSkill]), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      }

      if (url === '/api/skills/skill_filter_shot/versions' || url === '/api/skills/skill_filter_performance/versions') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<SkillLibraryPage />);

    const skillList = screen.getByLabelText('Skill 列表');
    expect(await within(skillList).findByText('筛选测试镜头 Skill')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('按类型筛选'), { target: { value: 'performance' } });

    expect(await within(skillList).findByText('筛选测试表演 Skill')).toBeTruthy();
    expect(within(skillList).queryByText('筛选测试镜头 Skill')).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/skills?workspaceId=workspace_demo&category=performance',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('manages skills through the skills API from the Skill library page', async () => {
    const shotSkillKnowledge = {
      applicableScenes: ['分镜分析', 'AI 视频提示词优化'],
      inputRequirements: ['剧本文本', '已有视频提示词'],
      analysisMethods: ['先判断戏剧目的', '再检查轴线和光源动机'],
      outputFormats: ['问题诊断', '镜头语言', '稳定视频提示词'],
      promptTemplate: 'Subject / Performance / Camera / Lighting / Negative Prompt',
      qualityStandards: ['具体可执行', '光源动机可验证'],
      negativeExamples: ['不要只写更电影感', '不要添加无来源轮廓光']
    };
    const apiSkills = [
      {
        skillId: 'skill_api_shot',
        workspaceId: 'workspace_demo',
        name: 'API 电影感镜头 Skill',
        category: 'shot-directing',
        status: 'active',
        version: 2,
        description: '根据戏剧目的判断景别、机位、运镜、轴线和真实光源。',
        prompt: '先判断镜头为什么存在，再决定摄影、光影、表演调度与稳定提示词字段。',
        ...shotSkillKnowledge,
        createdBy: 'user_demo',
        updatedAt: '2026-07-05T00:00:00.000Z'
      },
      {
        skillId: 'skill_api_commercial',
        workspaceId: 'workspace_demo',
        name: 'API 广告片提示词 Skill',
        category: 'commercial',
        status: 'archived',
        version: 1,
        description: '用于广告片产品卖点和节奏提示词。',
        prompt: '输出产品主体、卖点动作、镜头节奏和品牌语气。',
        applicableScenes: ['广告片提示词'],
        inputRequirements: ['产品卖点', '目标受众'],
        analysisMethods: ['先锁定卖点', '再设计镜头节奏'],
        outputFormats: ['产品主体', '卖点动作', '品牌语气'],
        promptTemplate: 'Subject / Product / Action / Camera / Brand Tone',
        qualityStandards: ['卖点清楚', '动作可执行'],
        negativeExamples: ['不要堆砌形容词'],
        createdBy: 'user_demo',
        updatedAt: '2026-07-05T00:00:00.000Z'
      }
    ];
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/skills?workspaceId=workspace_demo') {
        return new Response(JSON.stringify(apiSkills), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills?workspaceId=workspace_demo&q=%E8%A1%A8%E6%BC%94') {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
      }

      if (url === '/api/skills/skill_api_shot/evaluate') {
        expect(body.sampleInput).toContain('雨夜办公室');
        return new Response(
          JSON.stringify({
            skillId: 'skill_api_shot',
            qualityScore: 62,
            level: 'needs_upgrade',
            gaps: ['缺少输出格式'],
            upgradeSuggestions: ['补充提示词模板：让 Skill 能直接参与最终视频提示词生成。'],
            optimizedSkillVersion: {
              name: 'API 电影感镜头 Skill',
              category: 'shot-directing',
              version: 3,
              description: '优化后的镜头 Skill。',
              prompt: '输出格式：问题诊断、镜头语言、稳定视频提示词。\n质量标准：具体、可执行。',
              ...shotSkillKnowledge,
              qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证']
            }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skills/skill_api_shot/versions') {
        return new Response(
          JSON.stringify([
            {
              skillVersionId: 'skill_version_skill_api_shot_v2',
              skillId: 'skill_api_shot',
              workspaceId: 'workspace_demo',
              version: 2,
              name: 'API 电影感镜头 Skill',
              category: 'shot-directing',
              description: '根据戏剧目的判断景别、机位、运镜、轴线和真实光源。',
              prompt: '先判断镜头为什么存在，再决定摄影、光影、表演调度与稳定提示词字段。',
              ...shotSkillKnowledge,
              status: 'active',
              changeReason: 'updated',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            },
            {
              skillVersionId: 'skill_version_skill_api_shot_v1',
              skillId: 'skill_api_shot',
              workspaceId: 'workspace_demo',
              version: 1,
              name: 'API 电影感镜头 Skill',
              category: 'shot-directing',
              description: '基础镜头 Skill。',
              prompt: '判断镜头。',
              applicableScenes: ['分镜分析'],
              inputRequirements: ['剧本文本'],
              analysisMethods: ['判断镜头目的'],
              outputFormats: ['镜头建议'],
              promptTemplate: 'Camera / Lighting',
              qualityStandards: ['具体'],
              negativeExamples: ['不要空泛'],
              status: 'active',
              changeReason: 'created',
              createdBy: 'user_demo',
              createdAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skills/skill_api_shot/optimize') {
        return new Response(
          JSON.stringify({
            skill: {
              ...apiSkills[0],
              version: 3,
              prompt: '输出格式：问题诊断、镜头语言、稳定视频提示词。\n质量标准：具体、可执行。',
              qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证']
            },
            skillVersion: {
              skillVersionId: 'skill_version_skill_api_shot_v3',
              skillId: 'skill_api_shot',
              workspaceId: 'workspace_demo',
              version: 3,
              name: 'API 电影感镜头 Skill',
              category: 'shot-directing',
              description: '优化后的镜头 Skill。',
              prompt: '输出格式：问题诊断、镜头语言、稳定视频提示词。\n质量标准：具体、可执行。',
              ...shotSkillKnowledge,
              qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证'],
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

      if (url === '/api/skills' && init?.method === 'POST') {
        expect(body).toMatchObject({
          workspaceId: 'workspace_demo',
          name: '新建动作 Skill',
          category: 'performance',
          createdBy: 'user_demo',
          applicableScenes: ['表演指导', '演员调度'],
          inputRequirements: ['人物目标', '情绪变化'],
          analysisMethods: ['先拆情绪层次', '再设计呼吸和动作'],
          outputFormats: ['表演动作', '走位路径'],
          promptTemplate: 'Performance / Blocking / Pace / Continuity',
          qualityStandards: ['呼吸可表演', '走位终点明确'],
          negativeExamples: ['不要只写情绪饱满']
        });
        return new Response(
          JSON.stringify({
            skillId: 'skill_api_new',
            workspaceId: 'workspace_demo',
            name: body.name,
            category: body.category,
            status: 'active',
            version: 1,
            description: body.description,
            prompt: body.prompt,
            applicableScenes: body.applicableScenes,
            inputRequirements: body.inputRequirements,
            analysisMethods: body.analysisMethods,
            outputFormats: body.outputFormats,
            promptTemplate: body.promptTemplate,
            qualityStandards: body.qualityStandards,
            negativeExamples: body.negativeExamples,
            createdBy: 'user_demo',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skills/skill_api_shot' && init?.method === 'PATCH') {
        expect(body.status).toBe('archived');
        return new Response(
          JSON.stringify({
            ...apiSkills[0],
            status: 'archived',
            version: 3
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skills/skill_api_new' && init?.method === 'PATCH') {
        expect(body.status).toBe('archived');
        return new Response(
          JSON.stringify({
            skillId: 'skill_api_new',
            workspaceId: 'workspace_demo',
            name: '新建动作 Skill',
            category: 'performance',
            status: 'archived',
            version: 1,
            description: '把表演拆成呼吸、视线和动作。',
            prompt: '输出动作节奏和表演层次。',
            applicableScenes: ['表演指导', '演员调度'],
            inputRequirements: ['人物目标', '情绪变化'],
            analysisMethods: ['先拆情绪层次', '再设计呼吸和动作'],
            outputFormats: ['表演动作', '走位路径'],
            promptTemplate: 'Performance / Blocking / Pace / Continuity',
            qualityStandards: ['呼吸可表演', '走位终点明确'],
            negativeExamples: ['不要只写情绪饱满'],
            createdBy: 'user_demo',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<SkillLibraryPage />);

    const skillList = screen.getByLabelText('Skill 列表');
    expect(await within(skillList).findByText('API 电影感镜头 Skill')).toBeTruthy();
    expect(within(skillList).getByText('API 广告片提示词 Skill')).toBeTruthy();
    const detailPanel = screen.getByLabelText('Skill 详情');
    expect(within(detailPanel).getByText('分镜分析、AI 视频提示词优化')).toBeTruthy();
    expect(within(detailPanel).getByText('剧本文本、已有视频提示词')).toBeTruthy();
    expect(within(detailPanel).getByText('先判断戏剧目的、再检查轴线和光源动机')).toBeTruthy();
    expect(within(detailPanel).getByText('Subject / Performance / Camera / Lighting / Negative Prompt')).toBeTruthy();
    expect(within(detailPanel).getByText('不要只写更电影感、不要添加无来源轮廓光')).toBeTruthy();
    const versionHistory = await screen.findByLabelText('Skill 版本历史');
    expect(within(versionHistory).getByText('v2 · updated')).toBeTruthy();
    expect(within(versionHistory).getByText(/先判断镜头为什么存在/)).toBeTruthy();
    expect(within(versionHistory).getByText(/Subject \/ Performance \/ Camera/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText('搜索 Skill'), { target: { value: '表演' } });
    fireEvent.click(screen.getByRole('button', { name: '搜索' }));
    expect(await within(skillList).findByText('没有匹配的 Skill')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('搜索 Skill'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: '搜索' }));
    expect(await within(skillList).findByText('API 电影感镜头 Skill')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '评估当前 Skill' }));
    expect(await screen.findByText('质量分 62')).toBeTruthy();
    expect(screen.getByText('补充提示词模板：让 Skill 能直接参与最终视频提示词生成。')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '保存优化版本' }));
    expect(await within(skillList).findByText('版本 3')).toBeTruthy();
    expect(await within(versionHistory).findByText('v3 · optimized')).toBeTruthy();
    expect(
      within(screen.getByLabelText('Skill 质量与优化')).getByText(/输出格式：问题诊断、镜头语言、稳定视频提示词/)
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '新建 Skill' }));
    fireEvent.change(screen.getByLabelText('Skill 名称'), { target: { value: '新建动作 Skill' } });
    fireEvent.change(screen.getByLabelText('Skill 类型'), { target: { value: 'performance' } });
    fireEvent.change(screen.getByLabelText('Skill 描述'), { target: { value: '把表演拆成呼吸、视线和动作。' } });
    fireEvent.change(screen.getByLabelText('Skill 提示词'), { target: { value: '输出动作节奏和表演层次。' } });
    fireEvent.change(screen.getByLabelText('适用场景'), { target: { value: '表演指导\n演员调度' } });
    fireEvent.change(screen.getByLabelText('输入要求'), { target: { value: '人物目标\n情绪变化' } });
    fireEvent.change(screen.getByLabelText('分析方法'), { target: { value: '先拆情绪层次\n再设计呼吸和动作' } });
    fireEvent.change(screen.getByLabelText('输出格式'), { target: { value: '表演动作\n走位路径' } });
    fireEvent.change(screen.getByLabelText('提示词模板'), {
      target: { value: 'Performance / Blocking / Pace / Continuity' }
    });
    fireEvent.change(screen.getByLabelText('质量标准'), { target: { value: '呼吸可表演\n走位终点明确' } });
    fireEvent.change(screen.getByLabelText('反例'), { target: { value: '不要只写情绪饱满' } });
    fireEvent.click(screen.getByRole('button', { name: '保存新 Skill' }));
    expect(await within(skillList).findByText('新建动作 Skill')).toBeTruthy();
    expect(within(screen.getByLabelText('Skill 详情')).getByText('表演指导、演员调度')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '禁用当前 Skill' }));
    expect(await within(screen.getByLabelText('Skill 详情')).findByText('已禁用')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/skills/skill_api_new', expect.objectContaining({ method: 'PATCH' }));
  });

  it('edits an existing Skill from the Skill library page', async () => {
    let hasSavedSkillEdit = false;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url === '/api/skills?workspaceId=workspace_demo') {
        return new Response(
          JSON.stringify([
            {
              skillId: 'skill_edit_target',
              workspaceId: 'workspace_demo',
              name: '待编辑镜头 Skill',
              category: 'shot-directing',
              status: 'active',
              version: 1,
              description: '旧描述。',
              prompt: '旧提示词。',
              applicableScenes: ['分镜分析'],
              inputRequirements: ['剧本文本'],
              analysisMethods: ['判断镜头目的'],
              outputFormats: ['镜头建议'],
              promptTemplate: 'Camera / Lighting',
              qualityStandards: ['具体'],
              negativeExamples: ['不要空泛'],
              createdBy: 'user_demo',
              updatedAt: '2026-07-05T00:00:00.000Z'
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skills/skill_edit_target/versions') {
        return new Response(
          JSON.stringify(
            hasSavedSkillEdit
              ? [
                  {
                    skillVersionId: 'skill_version_skill_edit_target_v2',
                    skillId: 'skill_edit_target',
                    workspaceId: 'workspace_demo',
                    version: 2,
                    name: '已编辑镜头 Skill',
                    category: 'shot-directing',
                    description: '用导演逻辑重写镜头分析。',
                    prompt: '输出导演分析、镜头语言、光影轴线和稳定提示词。',
                    applicableScenes: ['分镜分析', '镜头提示词优化'],
                    inputRequirements: ['剧本文本', '镜头描述'],
                    analysisMethods: ['先判断戏剧目的', '再校验镜头和光源'],
                    outputFormats: ['导演分析', '稳定提示词'],
                    promptTemplate: 'Subject / Camera / Lighting / Negative Prompt',
                    qualityStandards: ['动作终点明确', '光源动机可验证'],
                    negativeExamples: ['不要只写电影感'],
                    status: 'active',
                    changeReason: 'updated',
                    createdBy: 'user_demo',
                    createdAt: '2026-07-05T00:01:00.000Z'
                  },
                  {
                    skillVersionId: 'skill_version_skill_edit_target_v1',
                    skillId: 'skill_edit_target',
                    workspaceId: 'workspace_demo',
                    version: 1,
                    name: '待编辑镜头 Skill',
                    category: 'shot-directing',
                    description: '旧描述。',
                    prompt: '旧提示词。',
                    applicableScenes: ['分镜分析'],
                    inputRequirements: ['剧本文本'],
                    analysisMethods: ['判断镜头目的'],
                    outputFormats: ['镜头建议'],
                    promptTemplate: 'Camera / Lighting',
                    qualityStandards: ['具体'],
                    negativeExamples: ['不要空泛'],
                    status: 'active',
                    changeReason: 'created',
                    createdBy: 'user_demo',
                    createdAt: '2026-07-05T00:00:00.000Z'
                  }
                ]
              : []
          ),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/skills/skill_edit_target' && init?.method === 'PATCH') {
        expect(body).toMatchObject({
          name: '已编辑镜头 Skill',
          category: 'shot-directing',
          description: '用导演逻辑重写镜头分析。',
          prompt: '输出导演分析、镜头语言、光影轴线和稳定提示词。',
          applicableScenes: ['分镜分析', '镜头提示词优化'],
          inputRequirements: ['剧本文本', '镜头描述'],
          analysisMethods: ['先判断戏剧目的', '再校验镜头和光源'],
          outputFormats: ['导演分析', '稳定提示词'],
          promptTemplate: 'Subject / Camera / Lighting / Negative Prompt',
          qualityStandards: ['动作终点明确', '光源动机可验证'],
          negativeExamples: ['不要只写电影感']
        });
        hasSavedSkillEdit = true;

        return new Response(
          JSON.stringify({
            skillId: 'skill_edit_target',
            workspaceId: 'workspace_demo',
            status: 'active',
            version: 2,
            createdBy: 'user_demo',
            updatedAt: '2026-07-05T00:01:00.000Z',
            ...body
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<SkillLibraryPage />);

    const detailPanel = await screen.findByLabelText('Skill 详情');
    expect(await within(detailPanel).findByText('待编辑镜头 Skill')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '编辑当前 Skill' }));
    fireEvent.change(screen.getByLabelText('编辑 Skill 名称'), { target: { value: '已编辑镜头 Skill' } });
    fireEvent.change(screen.getByLabelText('编辑 Skill 描述'), { target: { value: '用导演逻辑重写镜头分析。' } });
    fireEvent.change(screen.getByLabelText('编辑 Skill 提示词'), {
      target: { value: '输出导演分析、镜头语言、光影轴线和稳定提示词。' }
    });
    fireEvent.change(screen.getByLabelText('编辑适用场景'), { target: { value: '分镜分析\n镜头提示词优化' } });
    fireEvent.change(screen.getByLabelText('编辑输入要求'), { target: { value: '剧本文本\n镜头描述' } });
    fireEvent.change(screen.getByLabelText('编辑分析方法'), { target: { value: '先判断戏剧目的\n再校验镜头和光源' } });
    fireEvent.change(screen.getByLabelText('编辑输出格式'), { target: { value: '导演分析\n稳定提示词' } });
    fireEvent.change(screen.getByLabelText('编辑提示词模板'), {
      target: { value: 'Subject / Camera / Lighting / Negative Prompt' }
    });
    fireEvent.change(screen.getByLabelText('编辑质量标准'), { target: { value: '动作终点明确\n光源动机可验证' } });
    fireEvent.change(screen.getByLabelText('编辑反例'), { target: { value: '不要只写电影感' } });
    fireEvent.click(screen.getByRole('button', { name: '保存 Skill 修改' }));

    expect(await screen.findByText('Skill 修改已保存')).toBeTruthy();
    expect(within(detailPanel).getByText('已编辑镜头 Skill')).toBeTruthy();
    expect(within(detailPanel).getByText('用导演逻辑重写镜头分析。')).toBeTruthy();
    expect(within(detailPanel).getByText('分镜分析、镜头提示词优化')).toBeTruthy();
    expect(within(detailPanel).getByText('Subject / Camera / Lighting / Negative Prompt')).toBeTruthy();
    expect(within(screen.getByLabelText('Skill 列表')).getByText('版本 2')).toBeTruthy();
    const versionHistory = screen.getByLabelText('Skill 版本历史');
    expect(await within(versionHistory).findByText('v2 · updated')).toBeTruthy();
    expect(within(versionHistory).getByText('v1 · created')).toBeTruthy();
    expect(within(versionHistory).getByText(/输出导演分析、镜头语言、光影轴线和稳定提示词/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/skills/skill_edit_target', expect.objectContaining({ method: 'PATCH' }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/skills/skill_edit_target/versions',
        expect.objectContaining({ cache: 'no-store' })
      );
    });
  });

  it('keeps Skill library actions usable with Chinese fallback messages when the API action fails', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'api_unavailable' }), {
        status: 503,
        headers: { 'content-type': 'application/json' }
      })
    );

    render(<SkillLibraryPage />);

    expect(await screen.findByText('Skill API 暂不可用，已使用内置 Skill')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '评估当前 Skill' }));
    expect(await screen.findByText('Skill API 暂不可用，已使用本地评估')).toBeTruthy();
    expect(screen.getByText(/质量分/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '保存优化版本' }));
    expect(await screen.findByText('优化保存失败，已保留本地建议')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '新建 Skill' }));
    fireEvent.change(screen.getByLabelText('Skill 名称'), { target: { value: '失败保存 Skill' } });
    fireEvent.change(screen.getByLabelText('Skill 描述'), { target: { value: '用于验证失败反馈。' } });
    fireEvent.change(screen.getByLabelText('Skill 提示词'), { target: { value: '输出失败反馈。' } });
    fireEvent.click(screen.getByRole('button', { name: '保存新 Skill' }));
    expect(await screen.findByText('新 Skill 保存失败，请检查 API 或稍后重试')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '禁用当前 Skill' }));
    expect(await screen.findByText('状态更新失败，已保留当前状态')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/skills/skill_fallback_shot/evaluate', expect.objectContaining({ method: 'POST' }));
  });

  it('renders model settings with provider key requirements and Aliyun deployment notes', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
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
            baseUrlEnvVar: 'OPENAI_BASE_URL',
            defaultBaseUrl: 'https://api.openai.com/v1',
            endpointPath: '/responses',
            liveModeEnvVar: 'AIDIR_LLM_LIVE_MODE',
            enabled: true
          },
          {
            modelProfileId: 'model_deepseek_v3',
            providerId: 'deepseek',
            providerLabel: 'DeepSeek',
            modelName: 'deepseek-v3',
            displayName: 'DeepSeek V3',
            taskTypes: ['director_analysis', 'prompt_package'],
            capabilities: ['中文导演分析', '长文本结构化拆解'],
            supportedParameters: ['temperature', 'maxOutputTokens'],
            defaultParameters: { temperature: 0.3 },
            apiKeyEnvVar: 'DEEPSEEK_API_KEY',
            apiKeyStatus: 'configured',
            baseUrlEnvVar: 'DEEPSEEK_BASE_URL',
            defaultBaseUrl: 'https://api.deepseek.com',
            endpointPath: '/chat/completions',
            liveModeEnvVar: 'AIDIR_LLM_LIVE_MODE',
            enabled: true
          },
          {
            modelProfileId: 'model_mock_director_v1',
            providerId: 'mock',
            providerLabel: 'MockProvider',
            modelName: 'mock-director-v1',
            displayName: 'Mock Director v1',
            taskTypes: ['director_analysis', 'prompt_package'],
            capabilities: ['本地占位分析'],
            supportedParameters: ['temperature'],
            defaultParameters: { temperature: 0.2 },
            apiKeyEnvVar: null,
            apiKeyStatus: 'not_required',
            baseUrlEnvVar: null,
            defaultBaseUrl: null,
            endpointPath: null,
            liveModeEnvVar: null,
            enabled: true
          }
        ]),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );

    render(<SettingsPage />);

    expect(screen.getByRole('heading', { name: '设置' })).toBeTruthy();
    expect(await screen.findByText('GPT 5.4')).toBeTruthy();
    expect(screen.getByText('OPENAI_API_KEY')).toBeTruthy();
    expect(screen.getByText('API Key 未配置')).toBeTruthy();
    expect(screen.getByText('OPENAI_BASE_URL')).toBeTruthy();
    expect(screen.getByText('https://api.openai.com/v1')).toBeTruthy();
    expect(screen.getByText('/responses')).toBeTruthy();
    expect(screen.getByText('DEEPSEEK_API_KEY')).toBeTruthy();
    expect(screen.getByText('API Key 已配置')).toBeTruthy();
    expect(screen.getByText('DEEPSEEK_BASE_URL')).toBeTruthy();
    expect(screen.getByText('https://api.deepseek.com')).toBeTruthy();
    expect(screen.getByText('/chat/completions')).toBeTruthy();
    expect(screen.getByText('无需 API Key')).toBeTruthy();
    expect(screen.getAllByText('AIDIR_LLM_LIVE_MODE').length).toBeGreaterThan(0);
    expect(screen.getByText('阿里云部署需求清单')).toBeTruthy();
    expect(screen.getByText('ECS + Docker Compose')).toBeTruthy();
    expect(screen.getByText('RDS PostgreSQL')).toBeTruthy();
    expect(screen.getByText('模型接入策略')).toBeTruthy();
    expect(screen.getByText('无 API Key 时')).toBeTruthy();
    expect(
      screen.getByText('未配置 API Key 时，系统会使用 MockProvider，但仍记录 provider、model、参数和 generation_run。')
    ).toBeTruthy();
    expect(screen.getByText(/missing_key_fallback/)).toBeTruthy();
    expect(screen.getAllByText('真实调用开关').length).toBeGreaterThan(0);
    expect(screen.getByText(/AIDIR_LLM_LIVE_MODE=true/)).toBeTruthy();
    expect(screen.getByText('兼容端点')).toBeTruthy();
    expect(screen.getByText(/OPENAI_BASE_URL、DEEPSEEK_BASE_URL/)).toBeTruthy();
  });

  it('renders saved user preferences on the settings page', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/model-profiles') {
        return new Response(
          JSON.stringify([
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

      if (url === '/api/user-preferences?workspaceId=workspace_demo&userId=user_demo') {
        return new Response(
          JSON.stringify({
            userPreferenceId: 'pref_workspace_demo_user_demo',
            workspaceId: 'workspace_demo',
            userId: 'user_demo',
            locale: 'zh-CN',
            defaultProviderId: 'deepseek',
            defaultModelName: 'deepseek-v3',
            defaultPromptFormat: 'kling',
            settings: {
              rightPanelPinned: true
            },
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<SettingsPage />);

    const preferenceRegion = await screen.findByLabelText('用户偏好');
    const preferenceSummary = within(preferenceRegion).getByLabelText('当前偏好摘要');
    expect(within(preferenceSummary).getByText('默认模型')).toBeTruthy();
    expect(within(preferenceSummary).getByText('DeepSeek · deepseek-v3')).toBeTruthy();
    expect(within(preferenceSummary).getByText('默认输出格式')).toBeTruthy();
    expect(within(preferenceSummary).getByText('Kling 风格')).toBeTruthy();
    expect(within(preferenceSummary).getByText('界面语言')).toBeTruthy();
    expect(within(preferenceSummary).getByText('zh-CN')).toBeTruthy();
  });

  it('saves model preferences from the settings page', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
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
              apiKeyStatus: 'configured',
              enabled: true
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/user-preferences?workspaceId=workspace_demo&userId=user_demo') {
        return new Response(
          JSON.stringify({
            userPreferenceId: 'pref_workspace_demo_user_demo',
            workspaceId: 'workspace_demo',
            userId: 'user_demo',
            locale: 'zh-CN',
            defaultProviderId: 'openai',
            defaultModelName: 'gpt-5.4',
            defaultPromptFormat: 'general',
            settings: {},
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/user-preferences' && init?.method === 'PATCH') {
        expect(JSON.parse(String(init.body))).toEqual({
          workspaceId: 'workspace_demo',
          userId: 'user_demo',
          locale: 'zh-CN',
          defaultProviderId: 'deepseek',
          defaultModelName: 'deepseek-v3',
          defaultPromptFormat: 'kling'
        });

        return new Response(
          JSON.stringify({
            userPreferenceId: 'pref_workspace_demo_user_demo',
            workspaceId: 'workspace_demo',
            userId: 'user_demo',
            locale: 'zh-CN',
            defaultProviderId: 'deepseek',
            defaultModelName: 'deepseek-v3',
            defaultPromptFormat: 'kling',
            settings: {},
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:01:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<SettingsPage />);

    expect(await screen.findByText('GPT · gpt-5.4')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('默认 Provider'), { target: { value: 'deepseek' } });
    fireEvent.change(screen.getByLabelText('默认 Model'), { target: { value: 'deepseek-v3' } });
    fireEvent.change(screen.getByLabelText('默认输出格式'), { target: { value: 'kling' } });
    fireEvent.click(screen.getByRole('button', { name: '保存模型偏好' }));

    expect(await screen.findByText('模型偏好已保存')).toBeTruthy();
    const preferenceRegion = screen.getByLabelText('用户偏好');
    const preferenceSummary = within(preferenceRegion).getByLabelText('当前偏好摘要');
    expect(within(preferenceSummary).getByText('DeepSeek · deepseek-v3')).toBeTruthy();
    expect(within(preferenceSummary).getByText('Kling 风格')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/user-preferences',
      expect.objectContaining({
        method: 'PATCH'
      })
    );
  });

  it('keeps and saves a custom default model name that is not in model profiles', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url === '/api/model-profiles') {
        return new Response(
          JSON.stringify([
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
              apiKeyStatus: 'configured',
              enabled: true
            }
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/user-preferences?workspaceId=workspace_demo&userId=user_demo') {
        return new Response(
          JSON.stringify({
            userPreferenceId: 'pref_workspace_demo_user_demo',
            workspaceId: 'workspace_demo',
            userId: 'user_demo',
            locale: 'zh-CN',
            defaultProviderId: 'deepseek',
            defaultModelName: 'deepseek-r1',
            defaultPromptFormat: 'sora',
            settings: {},
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:00:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url === '/api/user-preferences' && init?.method === 'PATCH') {
        expect(JSON.parse(String(init.body))).toMatchObject({
          defaultProviderId: 'deepseek',
          defaultModelName: 'deepseek-r1',
          defaultPromptFormat: 'sora'
        });

        return new Response(
          JSON.stringify({
            userPreferenceId: 'pref_workspace_demo_user_demo',
            workspaceId: 'workspace_demo',
            userId: 'user_demo',
            locale: 'zh-CN',
            defaultProviderId: 'deepseek',
            defaultModelName: 'deepseek-r1',
            defaultPromptFormat: 'sora',
            settings: {},
            createdAt: '2026-07-05T00:00:00.000Z',
            updatedAt: '2026-07-05T00:01:00.000Z'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ error: 'unexpected_url', url }), { status: 404 });
    });

    render(<SettingsPage />);

    await waitFor(() => {
      expect((screen.getByLabelText('默认 Model') as HTMLInputElement).value).toBe('deepseek-r1');
    });
    fireEvent.click(screen.getByRole('button', { name: '保存模型偏好' }));
    expect(await screen.findByText('模型偏好已保存')).toBeTruthy();
    const preferenceSummary = within(screen.getByLabelText('用户偏好')).getByLabelText('当前偏好摘要');
    expect(within(preferenceSummary).getByText('deepseek · deepseek-r1')).toBeTruthy();
  });
});
