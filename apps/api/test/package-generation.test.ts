import { afterEach, describe, expect, it, vi } from 'vitest';
import { compilePromptPackage, sampleShotPackage } from '@aidir/core';
import { createServer } from '../src/server';

describe('package generation', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('creates a job and generation run for a shot package', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/generate-package',
      headers: { 'idempotency-key': 'pkg-shot-001' },
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        scriptExcerpt: 'Mara waits by the door.',
        shot: {
          shotId: 'shot_001',
          primaryAction: 'Mara waits by the door.',
          dramaticQuestion: 'Will she open it?'
        }
      }
    });

    expect(response.statusCode).toBe(202);
    expect(response.json().status).toBe('succeeded');
    expect(response.json().jobId).toMatch(/^job_/);

    const job = await app.inject({ method: 'GET', url: `/api/jobs/${response.json().jobId}` });
    expect(job.statusCode).toBe(200);
    expect(job.json()).toMatchObject({
      status: 'succeeded',
      progress: 100
    });
    expect(job.json().generationRunId).toMatch(/^run_/);

    const run = await app.inject({ method: 'GET', url: `/api/generation-runs/${job.json().generationRunId}` });
    expect(run.statusCode).toBe(200);
    expect(run.json()).toMatchObject({
      status: 'succeeded',
      outputHash: response.json().outputHash
    });
  });

  it('lists generation runs for the current project shot with newest run first', async () => {
    const app = createServer({ useMemoryStore: true });
    const packageResponse = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_run_history/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_run_history',
        createdBy: 'user_001',
        scriptExcerpt: '角色在门前听见钥匙声后收回手。',
        shot: {
          shotId: 'shot_run_history',
          primaryAction: '角色在门前听见钥匙声后收回手。',
          dramaticQuestion: '观众是否能看见角色改变主意的瞬间？'
        }
      }
    });
    const finalPromptResponse = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_run_history/final-prompt',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_run_history',
        createdBy: 'user_001',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        inputSnapshotId: 'snapshot_run_history',
        productionPackage: packageResponse.json().package,
        parameters: {
          workflow: 'shot_to_final_prompt',
          sourceGenerationRunId: packageResponse.json().generationRunId
        }
      }
    });

    expect(packageResponse.statusCode).toBe(202);
    expect(finalPromptResponse.statusCode).toBe(201);

    const history = await app.inject({
      method: 'GET',
      url: '/api/generation-runs?workspaceId=workspace_001&projectId=project_run_history&targetType=shot&targetId=shot_run_history'
    });
    expect(history.statusCode).toBe(200);
    expect(history.json().map((run: { generationRunId: string }) => run.generationRunId)).toEqual([
      finalPromptResponse.json().generationRunId,
      packageResponse.json().generationRunId
    ]);
    expect(history.json()).toEqual([
      expect.objectContaining({
        taskType: 'final_prompt',
        targetId: 'shot_run_history',
        inputSnapshotId: 'snapshot_run_history'
      }),
      expect.objectContaining({
        taskType: 'shot_package',
        targetId: 'shot_run_history'
      })
    ]);

    const finalPromptRuns = await app.inject({
      method: 'GET',
      url: '/api/generation-runs?workspaceId=workspace_001&projectId=project_run_history&targetType=shot&targetId=shot_run_history&taskType=final_prompt'
    });
    expect(finalPromptRuns.statusCode).toBe(200);
    expect(finalPromptRuns.json()).toEqual([
      expect.objectContaining({
        generationRunId: finalPromptResponse.json().generationRunId,
        taskType: 'final_prompt'
      })
    ]);
  });

  it('generates Chinese-first mock director package fields', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_cn_mock/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        scriptExcerpt: '门把手前的停顿是本镜头的戏剧证据。',
        shot: {
          shotId: 'shot_cn_mock',
          primaryAction: '角色在门把手前停顿并压住呼吸。',
          dramaticQuestion: '角色是否会在触门前暴露真实意图？'
        }
      }
    });

    expect(response.statusCode).toBe(202);
    expect(response.json().package.sections.directorAnalysis.content).toContain('这个镜头存在的原因');
    expect(response.json().package.sections.actorBlocking.content).toContain('演员先吸气');
    expect(response.json().package.sections.cameraPlan.content).toContain('中景');
    expect(response.json().package.sections.directorAnalysis.content).not.toContain('This shot exists');
  });

  it('persists the generated shot production package for the current shot', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_persisted/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        scriptExcerpt: 'Mara hears the guard outside the vault.',
        shot: {
          shotId: 'shot_persisted',
          primaryAction: 'Mara hides the coin inside her sleeve.',
          dramaticQuestion: '角色是否会在守卫进门前藏起硬币？'
        }
      }
    });

    expect(response.statusCode).toBe(202);
    expect(response.json().package).toMatchObject({
      packageId: 'pkg_shot_persisted',
      shotId: 'shot_persisted',
      createdFromRunId: response.json().generationRunId,
      updatedFromRunId: response.json().generationRunId
    });
    expect(response.json().package.sections.directorAnalysis.content).toContain('角色是否会在守卫进门前藏起硬币');

    const persisted = await app.inject({
      method: 'GET',
      url: '/api/shots/shot_persisted/package?workspaceId=workspace_001&projectId=project_001'
    });

    expect(persisted.statusCode).toBe(200);
    expect(persisted.json()).toMatchObject({
      packageId: 'pkg_shot_persisted',
      shotId: 'shot_persisted',
      createdFromRunId: response.json().generationRunId
    });
  });

  it('stores provider, model, skill, parameter, and input snapshot metadata on the generation run', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        skillIds: ['skill_film_language', 'skill_actor_blocking'],
        parameters: {
          temperature: 0.4,
          maxOutputTokens: 1800
        },
        inputSnapshotId: 'snapshot_001',
        scriptExcerpt: 'Mara waits by the door.',
        shot: {
          shotId: 'shot_001',
          primaryAction: 'Mara waits by the door.',
          dramaticQuestion: 'Will she open it?'
        }
      }
    });

    expect(response.statusCode).toBe(202);

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json()).toMatchObject({
      providerId: 'openai',
      modelName: 'gpt-5.4',
      skillIds: ['skill_film_language', 'skill_actor_blocking'],
      parameters: {
        temperature: 0.4,
        maxOutputTokens: 1800
      },
      inputSnapshotId: 'snapshot_001'
    });
  });

  it('normalizes generation parameters through the configured model profile', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_model_profile/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_model_profile',
        createdBy: 'user_001',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        parameters: {
          maxOutputTokens: 4000,
          unsupportedControl: 'should be dropped'
        },
        inputSnapshotId: 'snapshot_model_profile_001',
        scriptExcerpt: '角色在空办公室里听见门外钥匙声。',
        shot: {
          shotId: 'shot_model_profile',
          primaryAction: '角色停在门前并压住呼吸。',
          dramaticQuestion: '她是否会在触门前改变主意？'
        }
      }
    });

    expect(response.statusCode).toBe(202);

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json().parameters).toMatchObject({
      temperature: 0.2,
      modelProfile: {
        modelProfileId: 'model_mock_director_v1',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        supportedParameters: ['temperature'],
        defaultParameters: {
          temperature: 0.2
        },
        effectiveParameters: {
          temperature: 0.2
        },
        droppedParameters: {
          maxOutputTokens: 4000,
          unsupportedControl: 'should be dropped'
        }
      }
    });
    expect(run.json().parameters).not.toHaveProperty('maxOutputTokens');
    expect(run.json().parameters).not.toHaveProperty('unsupportedControl');
  });

  it('injects selected Skill context into shot package generation and run provenance', async () => {
    const app = createServer({ useMemoryStore: true });
    const skill = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '表演气息调度 Skill',
        category: 'performance',
        description: '把演员情绪翻译成呼吸、视线、停顿和走位。',
        prompt:
          '输入要求：读取人物目标、情绪变化、场景空间和镜头目的。\n分析方法：先拆目标阻碍，再设计呼吸、视线、停顿和走位。\n输出格式：表演目标、呼吸节奏、动作终点、镜头关系。\n质量标准：呼吸可表演，走位终点明确。\n反例：不要只写情绪饱满。',
        createdBy: 'user_001'
      }
    });

    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_skill_package/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        skillIds: [skill.json().skillId],
        parameters: {
          temperature: 0.25
        },
        inputSnapshotId: 'snapshot_skill_package_001',
        scriptExcerpt: '女主在雨夜办公室发现辞职信。',
        shot: {
          shotId: 'shot_skill_package',
          primaryAction: '女主停在辞职信前，呼吸压住。',
          dramaticQuestion: '她是否能在触碰信纸前压住失控？'
        }
      }
    });

    expect(response.statusCode).toBe(202);
    expect(response.json().package.sections.directorAnalysis.content).toContain('【参与分析Skill】');
    expect(response.json().package.sections.directorAnalysis.content).toContain('表演气息调度 Skill');
    expect(response.json().package.sections.actorBlocking.content).toContain('呼吸可表演，走位终点明确');

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json().skillIds).toEqual([skill.json().skillId]);
    expect(run.json().parameters.skillContextSnapshot).toEqual([
      expect.objectContaining({
        skillId: skill.json().skillId,
        name: '表演气息调度 Skill',
        category: 'performance',
        version: 1
      })
    ]);
  });

  it('routes package generation through a provider adapter and reports missing-key fallback', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_openai_adapter/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        skillIds: ['skill_film_language'],
        parameters: {
          temperature: 0.35
        },
        inputSnapshotId: 'snapshot_openai_adapter_001',
        scriptExcerpt: '门外传来钥匙声，角色停在门把手前。',
        shot: {
          shotId: 'shot_openai_adapter',
          primaryAction: '角色在门把手前停顿并压住呼吸。',
          dramaticQuestion: '角色是否会在触门前暴露真实意图？'
        }
      }
    });

    expect(response.statusCode).toBe(202);
    expect(response.json().providerExecution).toMatchObject({
      providerId: 'openai',
      modelName: 'gpt-5.4',
      adapterName: 'openai-compatible-adapter',
      adapterProtocol: 'openai_responses',
      executionMode: 'missing_key_fallback',
      apiKeyEnvVar: 'OPENAI_API_KEY',
      endpointUrl: 'https://api.openai.com/v1/responses',
      responseId: null
    });
    expect(response.json().providerExecution.warnings).toEqual(
      expect.arrayContaining([expect.stringContaining('OPENAI_API_KEY')])
    );

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json()).toMatchObject({
      providerId: 'openai',
      modelName: 'gpt-5.4',
      taskType: 'shot_package'
    });
    expect(run.json().parameters).toMatchObject({
      temperature: 0.35,
      providerExecutionMode: 'missing_key_fallback',
      providerStatus: 'fallback',
      providerErrorClass: 'missing_api_key',
      providerSafeMessage: 'OpenAI API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。',
      providerRetryable: false,
      providerUsage: { inputTokens: 0, outputTokens: 0 },
      providerCost: { estimatedUsd: 0 },
      providerAdapterName: 'openai-compatible-adapter',
      providerAdapterProtocol: 'openai_responses',
      providerEndpointUrl: 'https://api.openai.com/v1/responses',
      providerResponseId: null
    });
  });

  it('compiles a final prompt package for a shot and records a prompt_package generation run', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/prompt-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        skillIds: ['skill_film_language', 'skill_actor_blocking'],
        parameters: {
          temperature: 0.35
        },
        inputSnapshotId: 'snapshot_prompt_001',
        promptTemplateId: 'template_prompt_package_v1'
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().promptPackage).toMatchObject({
      shotId: 'shot_001',
      targetModelName: 'gpt-5.4',
      qaStatus: 'passed'
    });
    expect(response.json().promptQaReport).toMatchObject({
      targetType: 'prompt_package',
      targetId: 'prompt_shot_001',
      status: 'passed'
    });
    expect(response.json().promptQaReport.checks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: 'blender_executable',
          result: 'pass'
        })
      ])
    );
    expect(response.json().promptPackage.chinesePrompt).toContain('【完整提示词｜shot_001】');
    expect(response.json().promptPackage.chinesePrompt).toContain('负面约束');

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json()).toMatchObject({
      taskType: 'prompt_package',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      inputSnapshotId: 'snapshot_prompt_001',
      promptTemplateId: 'template_prompt_package_v1',
      skillIds: ['skill_film_language', 'skill_actor_blocking']
    });
  });

  it('generates and persists the final prompt history record in one API call', async () => {
    vi.stubEnv('DEEPSEEK_API_KEY', '');
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_final_api/final-prompt',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_final_prompt_api',
        createdBy: 'user_001',
        providerId: 'deepseek',
        modelName: 'deepseek-v3',
        skillIds: ['skill_ai_video_prompt', 'skill_actor_blocking'],
        lockedPromptFields: ['lighting', 'continuity'],
        lockedPromptFieldValues: {
          lighting: '锁定灯光：唯一光源来自桌面台灯，禁止额外轮廓光。',
          continuity: '锁定连续性：辞职信始终保持在画面右侧，角色视线不越轴。'
        },
        projectMetadata: {
          projectType: '电影短片',
          visualStyle: '蓝白冷调',
          targetPlatform: 'Kling',
          videoDuration: '90秒',
          targetAudience: '导演组',
          defaultModel: 'deepseek-v3'
        },
        targetFormats: ['kling', 'sora'],
        parameters: {
          temperature: 0.25
        },
        inputSnapshotId: 'snapshot_final_prompt_api_001',
        productionPackage: {
          ...sampleShotPackage,
          shotId: 'shot_final_api'
        },
        shotContext: {
          primarySubject: '雨夜办公室里的女主和桌面辞职信',
          primaryAction: '女主把辞职信翻面并压住呼吸',
          dramaticQuestion: '辞职信背面的签名是否会暴露真正背叛者？',
          scriptExcerpt: '雨夜办公室，女主发现辞职信背面有一枚湿掉的签名。'
        }
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      generationRunId: expect.stringMatching(/^run_/),
      jobId: expect.stringMatching(/^job_/),
      promptPackage: {
        shotId: 'shot_final_api',
        targetModelName: 'deepseek-v3',
        qaStatus: 'passed'
      },
      generatedPrompt: {
        generatedPromptId: 'generated_prompt_1',
        workspaceId: 'workspace_001',
        projectId: 'project_final_prompt_api',
        shotId: 'shot_final_api',
        modelPromptPackageId: expect.stringMatching(/^model_prompt_package_/),
        providerId: 'deepseek',
        modelName: 'deepseek-v3',
        targetModelFamily: 'text_to_video_prompt_package',
        skillIds: ['skill_ai_video_prompt', 'skill_actor_blocking'],
        lockedPromptFields: ['lighting', 'continuity'],
        qaStatus: 'passed',
        qaReportId: response.json().promptQaReport.qaReportId,
        qaSummary: expect.arrayContaining([
          expect.objectContaining({
            ruleCode: 'video_prompt_fields_complete',
            result: 'pass'
          })
        ]),
        deliveryStatus: 'final'
      }
    });
    expect(response.json().executionPackage).toMatchObject({
      executionPackageId: expect.stringMatching(/^execution_package_/),
      workspaceId: 'workspace_001',
      projectId: 'project_final_prompt_api',
      shotId: 'shot_final_api',
      qaStatus: 'passed'
    });
    expect(response.json().modelPromptPackage).toMatchObject({
      modelPromptPackageId: expect.stringMatching(/^model_prompt_package_/),
      workspaceId: 'workspace_001',
      projectId: 'project_final_prompt_api',
      shotId: 'shot_final_api',
      executionPackageId: response.json().executionPackage.executionPackageId,
      modelName: 'deepseek-v3',
      finalPrompt: expect.stringContaining('【完整提示词｜shot_final_api】')
    });
    expect(response.json().generatedPrompt.modelPromptPackageId).toBe(
      response.json().modelPromptPackage.modelPromptPackageId
    );
    expect(response.json().generatedPrompt.generationRunId).toBe(response.json().generationRunId);
    expect(response.json().generatedPrompt.promptPackageId).toBe(response.json().promptPackage.promptPackageId);
    expect(response.json().generatedPrompt.chinesePrompt).toContain('【完整提示词｜shot_final_api】');
    expect(response.json().generatedPrompt.chinesePrompt).toContain('【项目上下文】');
    expect(response.json().generatedPrompt.chinesePrompt).toContain('项目类型：电影短片');
    expect(response.json().generatedPrompt.chinesePrompt).toContain('锁定灯光：唯一光源来自桌面台灯');
    expect(response.json().generatedPrompt.chinesePrompt).toContain('锁定连续性：辞职信始终保持在画面右侧');
    expect(response.json().generatedPrompt.chinesePrompt).toContain('Subject / 主体');
    expect(response.json().promptPackage.modelFormats.map((format: { format: string }) => format.format)).toEqual([
      'kling',
      'sora'
    ]);
    expect(response.json().providerExecution).toMatchObject({
      providerId: 'deepseek',
      modelName: 'deepseek-v3',
      adapterName: 'deepseek-compatible-adapter',
      adapterProtocol: 'openai_chat_completions',
      executionMode: 'missing_key_fallback',
      apiKeyEnvVar: 'DEEPSEEK_API_KEY',
      endpointUrl: 'https://api.deepseek.com/chat/completions',
      responseId: null
    });
    expect(response.json().providerExecution.warnings).toEqual(
      expect.arrayContaining([expect.stringContaining('DEEPSEEK_API_KEY')])
    );

    const history = await app.inject({
      method: 'GET',
      url: '/api/projects/project_final_prompt_api/generated-prompts?workspaceId=workspace_001'
    });
    expect(history.statusCode).toBe(200);
    expect(history.json()).toEqual([
      expect.objectContaining({
        generatedPromptId: 'generated_prompt_1',
        generationRunId: response.json().generationRunId,
        qaReportId: response.json().promptQaReport.qaReportId,
        qaSummary: expect.arrayContaining([
          expect.objectContaining({
            ruleCode: 'video_prompt_fields_complete',
            result: 'pass'
          })
        ]),
        chinesePrompt: expect.stringContaining('辞职信背面的签名')
      })
    ]);

    const persistedShotPackage = await app.inject({
      method: 'GET',
      url: '/api/shots/shot_final_api/package?workspaceId=workspace_001&projectId=project_final_prompt_api'
    });
    expect(persistedShotPackage.statusCode).toBe(200);
    expect(persistedShotPackage.json()).toMatchObject({
      shotId: 'shot_final_api',
      promptPackageId: response.json().promptPackage.promptPackageId,
      updatedFromRunId: response.json().generationRunId
    });

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });
    expect(run.statusCode).toBe(200);
    expect(run.json().parameters).toMatchObject({
      providerExecutionMode: 'missing_key_fallback',
      providerAdapterName: 'deepseek-compatible-adapter',
      providerAdapterProtocol: 'openai_chat_completions',
      providerEndpointUrl: 'https://api.deepseek.com/chat/completions',
      providerResponseId: null,
      providerApiKeyEnvVar: 'DEEPSEEK_API_KEY'
    });
    expect(run.json().parameters.providerWarnings).toEqual(
      expect.arrayContaining([expect.stringContaining('DEEPSEEK_API_KEY')])
    );
    expect(run.statusCode).toBe(200);
    expect(run.json()).toMatchObject({
      taskType: 'final_prompt',
      targetType: 'shot',
      targetId: 'shot_final_api',
      providerId: 'deepseek',
      modelName: 'deepseek-v3',
      promptTemplateId: 'template_prompt_package_v1',
      inputSnapshotId: 'snapshot_final_prompt_api_001',
      skillIds: ['skill_ai_video_prompt', 'skill_actor_blocking']
    });
    expect(run.json()).toMatchObject({
      executionPackageId: response.json().executionPackage.executionPackageId,
      modelPromptPackageId: response.json().modelPromptPackage.modelPromptPackageId,
      tokenInput: 120,
      tokenOutput: 420
    });
    expect(run.json().parameters).toMatchObject({
      temperature: 0.25,
      providerStatus: 'fallback',
      providerErrorClass: 'missing_api_key',
      providerSafeMessage: 'DeepSeek API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。',
      providerUsage: { inputTokens: 0, outputTokens: 0 },
      providerCost: { estimatedUsd: 0 },
      lockedPromptFields: ['lighting', 'continuity'],
      projectMetadata: {
        projectType: '电影短片',
        visualStyle: '蓝白冷调'
      }
    });
  });

  it('injects selected Skill context into the final prompt package and generation run provenance', async () => {
    const app = createServer({ useMemoryStore: true });
    const skill = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '真实光源审查 Skill',
        category: 'lighting-axis',
        description: '检查镜头里所有高光、轮廓光和反射是否来自真实光源。',
        prompt:
          '输入要求：读取镜头语言、光影计划和轴线计划。\n分析方法：先找主光源，再判断反射和轮廓是否有物理依据。\n输出格式：列出光源依据、风险和提示词约束。\n提示词模板：Lighting / Continuity / Negative Prompt。\n质量标准：禁止无来源蓝光和漂浮轮廓光。\n反例：不要写高级冷光、氛围光。'
      ,
        createdBy: 'user_001'
      }
    });

    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_skill_context/prompt-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        productionPackage: {
          ...sampleShotPackage,
          shotId: 'shot_skill_context'
        },
        skillIds: [skill.json().skillId],
        parameters: {
          temperature: 0.25
        },
        inputSnapshotId: 'snapshot_skill_context_001'
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().promptPackage.chinesePrompt).toContain('【参与生成Skill】');
    expect(response.json().promptPackage.chinesePrompt).toContain('真实光源审查 Skill');
    expect(response.json().promptPackage.chinesePrompt).toContain('lighting-axis · v1');
    expect(response.json().promptPackage.chinesePrompt).toContain('禁止无来源蓝光和漂浮轮廓光');
    expect(response.json().promptPackage.englishStableFields.skill_contexts).toContain('真实光源审查 Skill');

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json().skillIds).toEqual([skill.json().skillId]);
    expect(run.json().parameters.skillContextSnapshot).toEqual([
      expect.objectContaining({
        skillId: skill.json().skillId,
        name: '真实光源审查 Skill',
        category: 'lighting-axis',
        version: 1
      })
    ]);
  });

  it('applies project-level Skill bindings to final prompt generation provenance', async () => {
    const app = createServer({ useMemoryStore: true });
    const skill = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '项目级轴线连续 Skill',
        category: 'continuity',
        description: '项目级约束：所有镜头必须保持银幕方向和角色视线连续。',
        prompt:
          '输入要求：读取项目级风格、镜头轴线和角色视线。\n分析方法：先确定银幕方向，再检查镜头动作是否越轴。\n输出格式：Continuity / Camera / Negative Prompt。\n质量标准：项目内角色行动方向不反转。\n反例：不要在同一场戏无说明地左右反切。',
        createdBy: 'user_001'
      }
    });

    const binding = await app.inject({
      method: 'POST',
      url: '/api/projects/project_skill_binding/skill-bindings',
      payload: {
        workspaceId: 'workspace_001',
        skillId: skill.json().skillId,
        targetType: 'project',
        targetId: 'project_skill_binding',
        createdBy: 'user_001'
      }
    });

    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_project_bound/final-prompt',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_skill_binding',
        createdBy: 'user_001',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        inputSnapshotId: 'snapshot_project_bound_skill',
        productionPackage: {
          ...sampleShotPackage,
          shotId: 'shot_project_bound'
        }
      }
    });

    expect(binding.statusCode).toBe(201);
    expect(response.statusCode).toBe(201);
    expect(response.json().promptPackage.chinesePrompt).toContain('【参与生成Skill】');
    expect(response.json().promptPackage.chinesePrompt).toContain('项目级轴线连续 Skill');
    expect(response.json().promptPackage.chinesePrompt).toContain('项目内角色行动方向不反转');

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json().skillIds).toEqual([skill.json().skillId]);
    expect(run.json().parameters.skillContextSnapshot).toEqual([
      expect.objectContaining({
        skillId: skill.json().skillId,
        name: '项目级轴线连续 Skill',
        category: 'continuity',
        version: 1
      })
    ]);
  });

  it('exports the current final prompt package as Markdown and JSON', async () => {
    const app = createServer({ useMemoryStore: true });
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'deepseek-v3',
      seedHint: 'snapshot:api_export_prompt_001',
      targetFormats: ['general', 'kling']
    });

    const markdown = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/prompt-package/export',
      payload: {
        format: 'markdown',
        promptPackage
      }
    });

    expect(markdown.statusCode).toBe(200);
    expect(markdown.headers['content-type']).toContain('text/markdown');
    expect(markdown.body).toContain('# 最终完整提示词 prompt_shot_001');
    expect(markdown.body).toContain('Subject / 主体');
    expect(markdown.body).toContain('## Blender 预演合同');
    expect(markdown.body).toContain('Kling 风格');

    const json = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/prompt-package/export',
      payload: {
        format: 'json',
        promptPackage
      }
    });

    expect(json.statusCode).toBe(200);
    expect(json.headers['content-type']).toContain('application/json');
    expect(JSON.parse(json.body).promptPackageId).toBe('prompt_shot_001');
  });

  it('returns requested model-specific video prompt formats from the prompt package API', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/prompt-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'deepseek',
        modelName: 'deepseek-v3',
        targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom'],
        skillIds: ['skill_ai_video_prompt'],
        parameters: {
          temperature: 0.25
        },
        inputSnapshotId: 'snapshot_prompt_formats_001'
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().promptPackage.modelFormats.map((format: { format: string }) => format.format)).toEqual([
      'general',
      'runway',
      'kling',
      'pika',
      'sora',
      'midjourney_video',
      'custom'
    ]);
    expect(response.json().promptPackage.modelFormats[2].prompt).toContain('Kling 风格');
    expect(response.json().promptPackage.modelFormats[4].prompt).toContain('Sora 风格');
  });

  it('uses the latest persisted shot production package when compiling the final prompt', async () => {
    const app = createServer({ useMemoryStore: true });
    await app.inject({
      method: 'POST',
      url: '/api/shots/shot_linked/prompt-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        modelName: 'gpt-5.4',
        inputSnapshotId: 'snapshot_before_generation'
      }
    });

    const generated = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_linked/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        scriptExcerpt: 'Mara hears the guard outside the vault.',
        shot: {
          shotId: 'shot_linked',
          primaryAction: 'Mara hides the coin inside her sleeve.',
          dramaticQuestion: '角色是否会在守卫进门前藏起硬币？'
        }
      }
    });

    expect(generated.statusCode).toBe(202);

    const prompt = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_linked/prompt-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        modelName: 'gpt-5.4',
        targetFormats: ['kling'],
        inputSnapshotId: 'snapshot_after_generation'
      }
    });

    expect(prompt.statusCode).toBe(201);
    expect(prompt.json().promptPackage.chinesePrompt).toContain('角色是否会在守卫进门前藏起硬币');
    expect(prompt.json().promptPackage.chinesePrompt).toContain('Mara hides the coin inside her sleeve');
    expect(prompt.json().promptPackage.chinesePrompt).not.toContain('The shot exists to make the hesitation visible');
    expect(prompt.json().promptPackage.modelFormats[0].prompt).toContain('Kling 风格');
  });

  it('compiles the final prompt from the provided current shot production package', async () => {
    const app = createServer({ useMemoryStore: true });
    const currentShotPackage = {
      ...sampleShotPackage,
      packageId: 'pkg_current_shot',
      shotId: 'shot_current',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '当前镜头必须表现角色听见门外钥匙声后的防御反应。'
        },
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '演员先屏住呼吸，右肩收紧，再把手从门把手上慢慢撤回。'
        },
        cameraPlan: {
          ...sampleShotPackage.sections.cameraPlan,
          content: '手持近景从门把手旁横移到角色侧脸，停在眼神失焦的一刻。'
        },
        lightingPlan: {
          ...sampleShotPackage.sections.lightingPlan,
          content: '唯一光源是门缝下方的冷色走廊漏光，禁止额外轮廓光。'
        },
        axisPlan: {
          ...sampleShotPackage.sections.axisPlan,
          content: '门保持画面左侧，角色始终面向画左，不改变轴线。'
        }
      }
    };

    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_current/prompt-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        modelName: 'kling-v1',
        targetFormats: ['kling', 'sora'],
        productionPackage: currentShotPackage,
        inputSnapshotId: 'snapshot_current_package_001'
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().promptPackage.chinesePrompt).toContain('当前镜头必须表现角色听见门外钥匙声后的防御反应');
    expect(response.json().promptPackage.chinesePrompt).toContain('手持近景从门把手旁横移到角色侧脸');
    expect(response.json().promptPackage.chinesePrompt).toContain('唯一光源是门缝下方的冷色走廊漏光');
    expect(response.json().promptPackage.chinesePrompt).not.toContain('The shot exists to make the hesitation visible');
    expect(response.json().promptPackage.modelFormats[0].prompt).toContain('Kling 风格');

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json().inputHash).toBe(response.json().inputHash);
    expect(run.json().outputHash).toBe(response.json().outputHash);
  });

  it('passes current shot context into the final prompt package compiler', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_contextual/prompt-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'deepseek',
        modelName: 'deepseek-v3',
        productionPackage: {
          ...sampleShotPackage,
          shotId: 'shot_contextual'
        },
        shotContext: {
          primarySubject: '雨夜办公室里的女主和桌面辞职信',
          primaryAction: '女主把辞职信翻面并压住呼吸',
          dramaticQuestion: '辞职信背面的签名是否会暴露真正背叛者？',
          scriptExcerpt: '雨夜办公室，女主发现辞职信背面有一枚湿掉的签名。'
        },
        inputSnapshotId: 'snapshot_contextual_prompt_001'
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().promptPackage.videoPromptFields.subject).toContain('雨夜办公室里的女主和桌面辞职信');
    expect(response.json().promptPackage.videoPromptFields.action).toContain('女主把辞职信翻面并压住呼吸');
    expect(response.json().promptPackage.chinesePrompt).toContain(
      '可见变化：辞职信背面的签名是否会暴露真正背叛者？'
    );
    expect(response.json().promptPackage.chinesePrompt).toContain(
      '剧本依据：雨夜办公室，女主发现辞职信背面有一枚湿掉的签名。'
    );
    expect(response.json().promptPackage.blenderPreviz).toMatchObject({
      coordinateSystem: 'blender_default',
      unit: 'meter',
      validationStatus: 'ready_for_manual_previz'
    });
    expect(response.json().promptPackage.chinesePrompt).toContain('【Blender预演合同】');
  });

  it('hashes prompt package inputs and outputs with target formats for generation_run provenance', async () => {
    const app = createServer({ useMemoryStore: true });
    const basePayload = {
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      createdBy: 'user_001',
      modelName: 'gpt-5.4',
      productionPackage: sampleShotPackage,
      inputSnapshotId: 'snapshot_same_package_001'
    };

    const general = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/prompt-package',
      payload: {
        ...basePayload,
        targetFormats: ['general']
      }
    });
    const klingAndSora = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/prompt-package',
      payload: {
        ...basePayload,
        targetFormats: ['kling', 'sora']
      }
    });

    expect(general.statusCode).toBe(201);
    expect(klingAndSora.statusCode).toBe(201);
    expect(general.json().inputHash).not.toBe(klingAndSora.json().inputHash);
    expect(general.json().outputHash).not.toBe(klingAndSora.json().outputHash);
  });
});
