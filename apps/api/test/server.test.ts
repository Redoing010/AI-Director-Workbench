import { describe, expect, it } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../src/server';

describe('api server', () => {
  it('returns health status', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true, service: 'ai-director-os-api' });
  });

  it('creates and reads a project in memory mode', async () => {
    const app = createServer({ useMemoryStore: true });
    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_001',
        title: 'Director Test',
        logline: 'A character hesitates at a threshold.',
        projectType: '短剧',
        visualStyle: '冷峻悬疑',
        targetPlatform: '抖音短剧',
        videoDuration: '8分钟',
        targetAudience: '悬疑短剧观众',
        defaultModel: 'Kling'
      }
    });

    expect(createResponse.statusCode).toBe(201);
    const created = createResponse.json();
    expect(created).toMatchObject({
      projectType: '短剧',
      visualStyle: '冷峻悬疑',
      targetPlatform: '抖音短剧',
      videoDuration: '8分钟',
      targetAudience: '悬疑短剧观众',
      defaultModel: 'Kling'
    });
    const readResponse = await app.inject({ method: 'GET', url: `/api/projects/${created.projectId}` });
    expect(readResponse.statusCode).toBe(200);
    expect(readResponse.json().title).toBe('Director Test');
    expect(readResponse.json()).toMatchObject({
      projectType: '短剧',
      visualStyle: '冷峻悬疑',
      targetPlatform: '抖音短剧',
      videoDuration: '8分钟',
      targetAudience: '悬疑短剧观众',
      defaultModel: 'Kling'
    });
  });

  it('persists projects and generated prompt history across server instances when dataDir is configured', async () => {
    const dataDir = mkdtempSync(join(tmpdir(), 'aidir-api-persist-'));
    const firstApp = createServer({ dataDir });
    const projectResponse = await firstApp.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_persist',
        title: 'Persisted Director Project',
        logline: 'A director saves a shot package for later review.',
        projectType: '电影短片',
        visualStyle: '蓝白冷调',
        targetPlatform: 'Sora',
        videoDuration: '90秒',
        targetAudience: '导演组',
        defaultModel: 'gpt-5.4'
      }
    });
    const project = projectResponse.json();

    const promptResponse = await firstApp.inject({
      method: 'POST',
      url: `/api/projects/${project.projectId}/generated-prompts`,
      payload: {
        workspaceId: 'workspace_persist',
        createdBy: 'user_persist',
        shotId: 'shot_persist_001',
        promptPackageId: 'prompt_shot_persist_001',
        generationRunId: 'run_prompt_persist_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        targetModelFamily: 'text_to_video_prompt_package',
        chinesePrompt: '【完整提示词｜shot_persist_001】\nSubject / 主体：可持久保存的镜头提示词。',
        modelFormats: [],
        skillIds: ['skill_prompt_package'],
        qaStatus: 'passed'
      }
    });

    expect(projectResponse.statusCode).toBe(201);
    expect(promptResponse.statusCode).toBe(201);
    await firstApp.close();

    const secondApp = createServer({ dataDir });
    const restoredProject = await secondApp.inject({
      method: 'GET',
      url: `/api/projects/${project.projectId}`
    });
    const restoredPrompts = await secondApp.inject({
      method: 'GET',
      url: `/api/projects/${project.projectId}/generated-prompts?workspaceId=workspace_persist`
    });

    expect(restoredProject.statusCode).toBe(200);
    expect(restoredProject.json()).toMatchObject({
      projectId: project.projectId,
      title: 'Persisted Director Project',
      workspaceId: 'workspace_persist'
    });
    expect(restoredPrompts.statusCode).toBe(200);
    expect(restoredPrompts.json()).toEqual([
      expect.objectContaining({
        generatedPromptId: 'generated_prompt_1',
        shotId: 'shot_persist_001',
        deliveryStatus: 'final',
        chinesePrompt: expect.stringContaining('可持久保存的镜头提示词')
      })
    ]);
    await secondApp.close();
  });

  it('persists user preferences across server instances when dataDir is configured', async () => {
    const dataDir = mkdtempSync(join(tmpdir(), 'aidir-api-preference-persist-'));
    const firstApp = createServer({ dataDir });

    const updated = await firstApp.inject({
      method: 'PATCH',
      url: '/api/user-preferences',
      payload: {
        workspaceId: 'workspace_persist',
        userId: 'user_persist',
        locale: 'zh-CN',
        defaultProviderId: 'deepseek',
        defaultModelName: 'deepseek-v3',
        defaultPromptFormat: 'kling',
        settings: {
          rightPanelPinned: true,
          defaultTemperature: 0.3
        }
      }
    });

    expect(updated.statusCode).toBe(200);
    await firstApp.close();

    const secondApp = createServer({ dataDir });
    const restored = await secondApp.inject({
      method: 'GET',
      url: '/api/user-preferences?workspaceId=workspace_persist&userId=user_persist'
    });

    expect(restored.statusCode).toBe(200);
    expect(restored.json()).toMatchObject({
      workspaceId: 'workspace_persist',
      userId: 'user_persist',
      locale: 'zh-CN',
      defaultProviderId: 'deepseek',
      defaultModelName: 'deepseek-v3',
      defaultPromptFormat: 'kling',
      settings: {
        rightPanelPinned: true,
        defaultTemperature: 0.3
      }
    });
    await secondApp.close();
  });

  it('persists shot production packages across server instances when dataDir is configured', async () => {
    const dataDir = mkdtempSync(join(tmpdir(), 'aidir-api-shot-package-persist-'));
    const firstApp = createServer({ dataDir });
    const projectResponse = await firstApp.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_package_persist',
        title: 'Shot Package Persistence',
        logline: 'A director needs generated shot package evidence after restart.'
      }
    });
    const project = projectResponse.json();
    const generated = await firstApp.inject({
      method: 'POST',
      url: '/api/shots/shot_package_persist_001/generate-package',
      payload: {
        workspaceId: 'workspace_package_persist',
        projectId: project.projectId,
        createdBy: 'user_package',
        scriptExcerpt: '角色在门前听见钥匙声，停住并把手收回。',
        shot: {
          shotId: 'shot_package_persist_001',
          primaryAction: '角色在门前听见钥匙声，停住并把手收回。',
          dramaticQuestion: '观众是否能看见角色改变主意的瞬间？'
        }
      }
    });

    expect(generated.statusCode).toBe(202);
    await firstApp.close();

    const secondApp = createServer({ dataDir });
    const restoredPackage = await secondApp.inject({
      method: 'GET',
      url: `/api/shots/shot_package_persist_001/package?workspaceId=workspace_package_persist&projectId=${project.projectId}`
    });

    expect(restoredPackage.statusCode).toBe(200);
    expect(restoredPackage.json()).toMatchObject({
      packageId: 'pkg_shot_package_persist_001',
      shotId: 'shot_package_persist_001',
      createdFromRunId: generated.json().generationRunId,
      updatedFromRunId: generated.json().generationRunId,
      sections: {
        directorAnalysis: {
          content: expect.stringContaining('观众是否能看见角色改变主意的瞬间')
        },
        cameraPlan: {
          content: expect.stringContaining('中景')
        }
      }
    });
    await secondApp.close();
  });

  it('generates a complete final prompt from the persisted current shot package after restart', async () => {
    const dataDir = mkdtempSync(join(tmpdir(), 'aidir-api-shot-final-prompt-persist-'));
    const firstApp = createServer({ dataDir });
    const projectResponse = await firstApp.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_final_prompt_persist',
        title: 'Current Shot Final Prompt',
        logline: 'A director needs a final prompt from the current shot after restart.'
      }
    });
    const project = projectResponse.json();
    const generatedPackage = await firstApp.inject({
      method: 'POST',
      url: '/api/shots/shot_final_prompt_persist_001/generate-package',
      payload: {
        workspaceId: 'workspace_final_prompt_persist',
        projectId: project.projectId,
        createdBy: 'user_final_prompt',
        scriptExcerpt: '角色在门前听见钥匙声，停住并把手收回。',
        shot: {
          shotId: 'shot_final_prompt_persist_001',
          primaryAction: '角色在门前听见钥匙声，停住并把手收回。',
          dramaticQuestion: '观众是否能看见角色改变主意的瞬间？'
        }
      }
    });

    expect(generatedPackage.statusCode).toBe(202);
    await firstApp.close();

    const secondApp = createServer({ dataDir });
    const finalPrompt = await secondApp.inject({
      method: 'POST',
      url: '/api/shots/shot_final_prompt_persist_001/final-prompt',
      payload: {
        workspaceId: 'workspace_final_prompt_persist',
        projectId: project.projectId,
        createdBy: 'user_final_prompt',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        inputSnapshotId: 'snapshot_final_prompt_persist',
        parameters: {
          workflow: 'shot_to_final_prompt'
        },
        shotContext: {
          primarySubject: '门前停住的角色',
          primaryAction: '角色听见钥匙声后收回手',
          dramaticQuestion: '观众是否能看见角色改变主意的瞬间？',
          scriptExcerpt: '角色在门前听见钥匙声，停住并把手收回。'
        }
      }
    });

    expect(finalPrompt.statusCode).toBe(201);
    expect(finalPrompt.json()).toMatchObject({
      generationRunId: expect.stringMatching(/^run_/),
      promptPackage: {
        promptPackageId: 'prompt_shot_final_prompt_persist_001',
        shotId: 'shot_final_prompt_persist_001',
        chinesePrompt: expect.stringContaining('【完整提示词｜shot_final_prompt_persist_001】'),
        qaStatus: expect.stringMatching(/passed|warning/)
      },
      generatedPrompt: {
        generatedPromptId: 'generated_prompt_1',
        shotId: 'shot_final_prompt_persist_001',
        generationRunId: finalPrompt.json().generationRunId,
        chinesePrompt: expect.stringContaining('观众是否能看见角色改变主意的瞬间')
      }
    });
    expect(finalPrompt.json().promptPackage.chinesePrompt).toContain('【视频模型执行包】');
    expect(finalPrompt.json().promptPackage.chinesePrompt).toContain('Subject / 主体：门前停住的角色');
    expect(finalPrompt.json().promptPackage.chinesePrompt).toContain('Camera / 摄影机运动：');
    expect(finalPrompt.json().promptPackage.chinesePrompt).toContain('Lighting / 灯光：');
    expect(finalPrompt.json().promptPackage.chinesePrompt).toContain('Negative Prompt / 避免项：');

    const savedPrompts = await secondApp.inject({
      method: 'GET',
      url: `/api/projects/${project.projectId}/generated-prompts?workspaceId=workspace_final_prompt_persist`
    });
    expect(savedPrompts.statusCode).toBe(200);
    expect(savedPrompts.json()).toEqual([
      expect.objectContaining({
        generatedPromptId: 'generated_prompt_1',
        promptPackageId: 'prompt_shot_final_prompt_persist_001',
        generationRunId: finalPrompt.json().generationRunId,
        deliveryStatus: expect.stringMatching(/draft|final/)
      })
    ]);
    const executionPackageId = finalPrompt.json().executionPackage.executionPackageId;
    const modelPromptPackageId = finalPrompt.json().modelPromptPackage.modelPromptPackageId;
    await secondApp.close();

    const thirdApp = createServer({ dataDir });
    const persistedExecutionPackage = await thirdApp.inject({
      method: 'GET',
      url: `/api/execution-packages/${executionPackageId}`
    });
    const persistedModelPromptPackages = await thirdApp.inject({
      method: 'GET',
      url: `/api/projects/${project.projectId}/shots/shot_final_prompt_persist_001/model-prompt-packages`
    });

    expect(persistedExecutionPackage.statusCode).toBe(200);
    expect(persistedExecutionPackage.json()).toMatchObject({
      executionPackageId,
      projectId: project.projectId,
      shotId: 'shot_final_prompt_persist_001',
      qaStatus: finalPrompt.json().promptQaReport.status
    });
    expect(persistedModelPromptPackages.statusCode).toBe(200);
    expect(persistedModelPromptPackages.json()).toEqual([
      expect.objectContaining({
        modelPromptPackageId,
        executionPackageId,
        finalPrompt: finalPrompt.json().promptPackage.chinesePrompt
      })
    ]);
    await thirdApp.close();
  });

  it('persists skills, skill versions, and shot skill bindings across server instances', async () => {
    const dataDir = mkdtempSync(join(tmpdir(), 'aidir-api-skill-persist-'));
    const firstApp = createServer({ dataDir });
    const projectResponse = await firstApp.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_skill_persist',
        title: 'Skill Persistence Project',
        logline: 'A director binds a performance Skill to the current shot.'
      }
    });
    const project = projectResponse.json();
    const createdSkill = await firstApp.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_skill_persist',
        name: '门前停顿表演 Skill',
        category: 'performance',
        description: '把角色听见钥匙声后的防御反应翻译成呼吸、视线、手部停顿和身体重量变化。',
        prompt: '输出呼吸节奏、视线目标、手部停顿、身体重量变化、走位终点和镜头关系。',
        applicableScenes: ['表演指导', '演员调度', '门前停顿'],
        inputRequirements: ['人物目标', '阻碍', '场景空间', '镜头目的'],
        analysisMethods: ['先拆人物目标与阻碍', '再设计呼吸、视线、手部和走位', '最后锁定动作终点'],
        outputFormats: ['表演目标', '呼吸节奏', '走位路径', '镜头关系'],
        promptTemplate: 'Performance / Blocking / Pace / Continuity',
        qualityStandards: ['呼吸可表演', '动作终点明确', '镜头关系可执行'],
        negativeExamples: ['不要只写情绪紧张', '不要让演员无目的走动'],
        createdBy: 'user_skill'
      }
    });
    const binding = await firstApp.inject({
      method: 'POST',
      url: `/api/projects/${project.projectId}/skill-bindings`,
      payload: {
        workspaceId: 'workspace_skill_persist',
        skillId: createdSkill.json().skillId,
        targetType: 'shot',
        targetId: 'shot_skill_persist_001',
        createdBy: 'user_skill'
      }
    });
    const optimized = await firstApp.inject({
      method: 'POST',
      url: `/api/skills/${createdSkill.json().skillId}/optimize`,
      payload: {
        sampleInput: '角色在门前听见钥匙声，必须通过呼吸、视线和身体重量变化暴露改变主意。'
      }
    });

    expect(createdSkill.statusCode).toBe(201);
    expect(binding.statusCode).toBe(201);
    expect(optimized.statusCode).toBe(200);
    expect(optimized.json().skill.version).toBe(2);
    await firstApp.close();

    const secondApp = createServer({ dataDir });
    const restoredSkills = await secondApp.inject({
      method: 'GET',
      url: '/api/skills?workspaceId=workspace_skill_persist&q=门前停顿'
    });
    const restoredVersions = await secondApp.inject({
      method: 'GET',
      url: `/api/skills/${createdSkill.json().skillId}/versions`
    });
    const restoredBindings = await secondApp.inject({
      method: 'GET',
      url: `/api/projects/${project.projectId}/skill-bindings?workspaceId=workspace_skill_persist&targetType=shot&targetId=shot_skill_persist_001`
    });

    expect(restoredSkills.statusCode).toBe(200);
    expect(restoredSkills.json()).toEqual([
      expect.objectContaining({
        skillId: createdSkill.json().skillId,
        workspaceId: 'workspace_skill_persist',
        name: '门前停顿表演 Skill',
        category: 'performance',
        version: 2,
        status: 'active',
        prompt: expect.stringContaining('质量标准')
      })
    ]);
    expect(restoredVersions.statusCode).toBe(200);
    expect(restoredVersions.json()).toHaveLength(2);
    expect(restoredVersions.json().map((version: { version: number }) => version.version)).toEqual([2, 1]);
    expect(restoredVersions.json()[0]).toMatchObject({
      skillId: createdSkill.json().skillId,
      workspaceId: 'workspace_skill_persist',
      version: 2,
      changeReason: 'optimized',
      createdBy: 'user_skill'
    });
    expect(restoredBindings.statusCode).toBe(200);
    expect(restoredBindings.json()).toEqual([
      expect.objectContaining({
        bindingId: binding.json().bindingId,
        skillId: createdSkill.json().skillId,
        targetType: 'shot',
        targetId: 'shot_skill_persist_001'
      })
    ]);
    await secondApp.close();
  });

  it('persists input contents, analysis history, and generation runs across server instances', async () => {
    const dataDir = mkdtempSync(join(tmpdir(), 'aidir-api-analysis-persist-'));
    const firstApp = createServer({ dataDir });
    const projectResponse = await firstApp.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_analysis_persist',
        title: 'Analysis Persistence Project',
        logline: 'A writer tests whether analysis evidence survives restart.'
      }
    });
    const project = projectResponse.json();
    const inputResponse = await firstApp.inject({
      method: 'POST',
      url: `/api/projects/${project.projectId}/input-contents`,
      payload: {
        workspaceId: 'workspace_analysis_persist',
        createdBy: 'user_analysis',
        contentKind: 'storyboard',
        title: '雨夜办公室分镜',
        rawText: '镜头1：女主在雨夜办公室发现桌上的辞职信，摄影机缓慢推进。',
        metadata: {
          source: 'server_persistence_test'
        }
      }
    });
    const inputContent = inputResponse.json();
    const analysisResponse = await firstApp.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_analysis_persist',
        projectId: project.projectId,
        createdBy: 'user_analysis',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        inputSnapshotId: inputContent.inputContentId,
        text: inputContent.rawText,
        targetModel: 'Kling'
      }
    });

    expect(inputResponse.statusCode).toBe(201);
    expect(analysisResponse.statusCode).toBe(200);
    expect(analysisResponse.json().generationRun.generationRunId).toBe('run_1');
    await firstApp.close();

    const secondApp = createServer({ dataDir });
    const restoredInputs = await secondApp.inject({
      method: 'GET',
      url: `/api/projects/${project.projectId}/input-contents?workspaceId=workspace_analysis_persist`
    });
    const restoredAnalyses = await secondApp.inject({
      method: 'GET',
      url: `/api/projects/${project.projectId}/analysis-results?workspaceId=workspace_analysis_persist`
    });
    const restoredRun = await secondApp.inject({
      method: 'GET',
      url: '/api/generation-runs/run_1'
    });

    expect(restoredInputs.statusCode).toBe(200);
    expect(restoredInputs.json()).toEqual([
      expect.objectContaining({
        inputContentId: inputContent.inputContentId,
        title: '雨夜办公室分镜',
        rawText: expect.stringContaining('辞职信')
      })
    ]);
    expect(restoredAnalyses.statusCode).toBe(200);
    expect(restoredAnalyses.json()).toEqual([
      expect.objectContaining({
        generationRunId: 'run_1',
        inputSnapshotId: inputContent.inputContentId,
        inputKind: 'storyboard',
        copyReadyPrompt: expect.stringContaining('Subject / 主体')
      })
    ]);
    expect(restoredRun.statusCode).toBe(200);
    expect(restoredRun.json()).toMatchObject({
      generationRunId: 'run_1',
      workspaceId: 'workspace_analysis_persist',
      projectId: project.projectId,
      targetType: 'creative_intake',
      taskType: 'creative_intake_analysis',
      inputSnapshotId: inputContent.inputContentId,
      status: 'succeeded'
    });
    await secondApp.close();
  });

  it('persists version snapshots across server instances when dataDir is configured', async () => {
    const dataDir = mkdtempSync(join(tmpdir(), 'aidir-api-version-persist-'));
    const firstApp = createServer({ dataDir });
    const createdVersion = await firstApp.inject({
      method: 'POST',
      url: '/api/versions',
      payload: {
        entityType: 'generated_prompt',
        entityId: 'generated_prompt_persist_001',
        snapshot: {
          chinesePrompt: '【完整提示词｜shot_persist_001】\nSubject / 主体：重启后仍可恢复的版本。',
          qaStatus: 'passed'
        },
        reason: 'final prompt saved',
        createdBy: 'user_persist'
      }
    });

    expect(createdVersion.statusCode).toBe(201);
    await firstApp.close();

    const secondApp = createServer({ dataDir });
    const listedVersions = await secondApp.inject({
      method: 'GET',
      url: '/api/generated_prompt/generated_prompt_persist_001/versions'
    });
    const restoredVersion = await secondApp.inject({
      method: 'POST',
      url: `/api/versions/${createdVersion.json().versionId}/restore`
    });

    expect(listedVersions.statusCode).toBe(200);
    expect(listedVersions.json()).toEqual([
      expect.objectContaining({
        versionId: createdVersion.json().versionId,
        entityType: 'generated_prompt',
        entityId: 'generated_prompt_persist_001',
        versionNumber: 1,
        reason: 'final prompt saved'
      })
    ]);
    expect(restoredVersion.statusCode).toBe(200);
    expect(restoredVersion.json()).toEqual({
      chinesePrompt: '【完整提示词｜shot_persist_001】\nSubject / 主体：重启后仍可恢复的版本。',
      qaStatus: 'passed'
    });
    await secondApp.close();
  });

  it('serves the built-in demo project for the real workspace preview entry', async () => {
    const app = createServer({ useMemoryStore: true });

    const demoResponse = await app.inject({ method: 'GET', url: '/api/projects/demo' });
    const canonicalResponse = await app.inject({ method: 'GET', url: '/api/projects/project_demo' });
    const listResponse = await app.inject({
      method: 'GET',
      url: '/api/projects?workspaceId=workspace_demo'
    });

    expect(demoResponse.statusCode).toBe(200);
    expect(canonicalResponse.statusCode).toBe(200);
    expect(demoResponse.json()).toMatchObject({
      projectId: 'project_demo',
      workspaceId: 'workspace_demo',
      title: 'TRACE（沉痕）',
      language: 'zh-CN',
      aspectRatio: '16:9',
      productionStage: '导演制片'
    });
    expect(canonicalResponse.json()).toEqual(demoResponse.json());
    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.json()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          projectId: 'project_demo',
          title: 'TRACE（沉痕）'
        })
      ])
    );
  });

  it('lists recent projects with Chinese director workspace metadata', async () => {
    const app = createServer({ useMemoryStore: true });
    await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_001',
        title: 'TRACE（沉痕）',
        logline: '一个硬币把男人带回无法逃避的过去。'
      }
    });
    await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_001',
        title: 'ALIVE（生/爱）',
        logline: '一个男孩发现全世界都忘记了他的恋人。'
      }
    });

    const response = await app.inject({ method: 'GET', url: '/api/projects?workspaceId=workspace_001' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject([
      {
        title: 'ALIVE（生/爱）',
        language: 'zh-CN',
        aspectRatio: '16:9',
        productionStage: '导演制片'
      },
      {
        title: 'TRACE（沉痕）',
        language: 'zh-CN',
        aspectRatio: '16:9',
        productionStage: '导演制片'
      }
    ]);
    expect(response.json()[0].updatedAt).toMatch(/^2026-/);
  });

  it('lists project shots with production packages for the director workspace', async () => {
    const app = createServer({ useMemoryStore: true });
    const projectResponse = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_001',
        title: 'TRACE（沉痕）',
        logline: '一个硬币把男人带回无法逃避的过去。'
      }
    });
    const projectId = projectResponse.json().projectId;

    const response = await app.inject({
      method: 'GET',
      url: `/api/projects/${projectId}/shots?workspaceId=workspace_001`
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveLength(3);
    expect(response.json()[0]).toMatchObject({
      workspaceId: 'workspace_001',
      projectId,
      sceneId: 'scene_001',
      beatId: 'beat_001',
      shotId: 'shot_001',
      navLabel: 'S01-01 门前停顿',
      title: 'S01-01 门前停顿',
      primaryAction: '角色在门把手前停顿并压住呼吸',
      shotProductionPackage: {
        shotId: 'shot_001',
        sections: {
          directorAnalysis: {
            content: expect.stringContaining('门前停顿')
          },
          cameraPlan: {
            content: expect.stringContaining('缓慢推进')
          }
        }
      }
    });
    expect(response.json()[1]).toMatchObject({
      shotId: 'shot_002',
      navLabel: 'S01-02 硬币落地',
      scriptExcerpt: expect.stringContaining('硬币撞击地面'),
      shotProductionPackage: {
        sections: {
          directorAnalysis: {
            content: expect.stringContaining('硬币落地让人物失去控制')
          }
        }
      }
    });
  });

  it('uses parsed script candidate shots for the project shot workspace', async () => {
    const app = createServer({ useMemoryStore: true });
    const projectResponse = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_001',
        title: 'ALIVE（生/爱）',
        logline: '一个男孩发现全世界都忘记了他的恋人。'
      }
    });
    const projectId = projectResponse.json().projectId;
    const scriptResponse = await app.inject({
      method: 'POST',
      url: '/api/scripts/import',
      payload: {
        projectId,
        title: 'ALIVE 片段',
        sourceFormat: 'plain_text',
        canonicalText: [
          'INT. 咖啡馆 - 夜',
          '男孩发现手机里所有合照都变成空座位。',
          '',
          'EXT. 海边礁石 - 黎明',
          '男孩在潮声里把戒指放回掌心。'
        ].join('\n')
      }
    });
    await app.inject({ method: 'POST', url: `/api/scripts/${scriptResponse.json().scriptId}/parse` });

    const response = await app.inject({
      method: 'GET',
      url: `/api/projects/${projectId}/shots?workspaceId=workspace_001`
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveLength(2);
    expect(response.json()[0]).toMatchObject({
      workspaceId: 'workspace_001',
      projectId,
      sceneId: 'scene_001',
      beatId: 'beat_001',
      shotId: 'shot_001',
      navLabel: 'S01-01 1A',
      title: 'S01-01 1A',
      scriptExcerpt: '男孩发现手机里所有合照都变成空座位。',
      primaryAction: '男孩发现手机里所有合照都变成空座位。',
      dramaticQuestion: '观众必须看见什么变化？',
      shotProductionPackage: {
        shotId: 'shot_001',
        sections: {
          directorAnalysis: {
            content: expect.stringContaining('男孩发现手机里所有合照都变成空座位')
          },
          actorBlocking: {
            content: expect.stringContaining('气息')
          },
          cameraPlan: {
            content: expect.stringContaining('中近景')
          }
        }
      }
    });
    expect(response.json()[1]).toMatchObject({
      shotId: 'shot_002',
      navLabel: 'S02-01 2A',
      scriptExcerpt: '男孩在潮声里把戒指放回掌心。',
      shotProductionPackage: {
        sections: {
          directorAnalysis: {
            content: expect.stringContaining('男孩在潮声里把戒指放回掌心')
          }
        }
      }
    });
  });

  it('persists imported and parsed script candidate shots across server instances when dataDir is configured', async () => {
    const dataDir = mkdtempSync(join(tmpdir(), 'aidir-api-script-persist-'));
    const firstApp = createServer({ dataDir });
    const projectResponse = await firstApp.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_script_persist',
        title: '持久化剧本项目',
        logline: '重启后仍然从剧本生成镜头候选。'
      }
    });
    const projectId = projectResponse.json().projectId;
    const scriptResponse = await firstApp.inject({
      method: 'POST',
      url: '/api/scripts/import',
      payload: {
        projectId,
        title: '持久化片段',
        sourceFormat: 'plain_text',
        canonicalText: [
          'INT. 审讯室 - 夜',
          '女主把录音笔推到桌面中央。',
          '',
          'EXT. 天桥 - 清晨',
          '男主在风里撕掉伪造证词。'
        ].join('\n')
      }
    });
    await firstApp.inject({ method: 'POST', url: `/api/scripts/${scriptResponse.json().scriptId}/parse` });
    await firstApp.close();

    const secondApp = createServer({ dataDir });
    const restoredShots = await secondApp.inject({
      method: 'GET',
      url: `/api/projects/${projectId}/shots?workspaceId=workspace_script_persist`
    });

    expect(restoredShots.statusCode).toBe(200);
    expect(restoredShots.json()).toHaveLength(2);
    expect(restoredShots.json()[0]).toMatchObject({
      workspaceId: 'workspace_script_persist',
      projectId,
      sceneId: 'scene_001',
      shotId: 'shot_001',
      scriptExcerpt: '女主把录音笔推到桌面中央。',
      shotProductionPackage: {
        sections: {
          directorAnalysis: {
            content: expect.stringContaining('女主把录音笔推到桌面中央')
          }
        }
      }
    });
    expect(restoredShots.json()[1]).toMatchObject({
      sceneId: 'scene_002',
      shotId: 'shot_002',
      scriptExcerpt: '男主在风里撕掉伪造证词。'
    });
  });
});
