import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('creative intake analysis api', () => {
  it('analyzes user creative input and returns structured diagnosis, skill matches, and prompt output', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        skillIds: ['skill_script_diagnosis'],
        parameters: {
          temperature: 0.2,
          workflow: 'creative_intake_analysis'
        },
        inputSnapshotId: 'input_snapshot_001',
        text: '人物设定：男主是外卖员，雨夜在天桥下发现失踪女孩的手机。想做短剧悬疑镜头。',
        targetModel: 'Kling'
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      inputKind: 'character_setting',
      targetModel: 'Kling',
      classification: {
        inputKind: 'character_setting',
        requiresClarification: false
      }
    });
    expect(response.json().classification.confidence).toBeGreaterThan(0.8);
    expect(response.json().diagnosis.strengths).toContain('已经提供了人物身份或角色基础信息。');
    expect(response.json().diagnosis.missingInfo).toContain('缺少明确的镜头终点');
    expect(response.json().diagnosis.risks).toContain('人物设定如果不转译为可见动作，会停留在背景资料而不是表演指导。');
    expect(response.json().diagnosis.priorityFixes[0]).toContain('把人物设定转译为当前镜头的可见行为');
    expect(response.json().skillMatches[0].name).toContain('Skill');
    expect(response.json().professionalAdvice.screenwriting).toContain(
      '明确角色此刻想要什么、被什么阻碍，并把冲突落到一个可见动作终点。'
    );
    expect(response.json().professionalAdvice.directing.join('')).toContain('观众看见情绪');
    expect(response.json().professionalAdvice.performance.join('')).toContain('呼吸');
    expect(response.json().professionalAdvice.aiVideo.join('')).toContain('负面约束');
    expect(response.json().performancePlan).toMatchObject({
      breath: expect.stringContaining('雨中疲惫呼吸'),
      movementPath: expect.stringContaining('天桥下'),
      cameraRelationship: expect.stringContaining('缓慢推进')
    });
    expect(response.json().structure).toMatchObject({
      characterRelationships: ['外卖员与失踪女孩通过遗留手机建立事件关系。'],
      characterGoals: ['确认手机归属并判断自己是否卷入失踪事件。'],
      dialogue: ['本镜头优先用动作和视线承载信息，不依赖解释性台词。'],
      time: '雨夜',
      space: expect.stringContaining('天桥下'),
      rhythm: expect.stringContaining('慢节奏'),
      visualStyle: expect.stringContaining('写实悬疑'),
      videoConstraints: expect.arrayContaining(['单镜头执行'])
    });
    expect(response.json().shotStoryboardPlan).toMatchObject({
      shotType: expect.stringContaining('中景'),
      cameraMovement: expect.stringContaining('缓慢推进'),
      continuityRisk: expect.stringContaining('轴线')
    });
    expect(response.json().copyReadyPrompt).toContain('Camera / 摄影机运动');
    expect(response.json().copyReadyPrompt).toContain('Negative Prompt / 避免项');
    expect(response.json().generationRun).toMatchObject({
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      targetType: 'creative_intake',
      targetId: 'input_snapshot_001',
      taskType: 'creative_intake_analysis',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      promptTemplateId: 'creative-intake-analysis-v1',
      inputSnapshotId: 'input_snapshot_001',
      skillIds: ['skill_script_diagnosis'],
      parameters: {
        temperature: 0.2,
        workflow: 'creative_intake_analysis'
      },
      status: 'succeeded',
      createdBy: 'user_001'
    });
    expect(response.json().generationRun.generationRunId).toMatch(/^run_/);
    expect(response.json().generationRun.inputHash).toHaveLength(64);
    expect(response.json().generationRun.outputHash).toHaveLength(64);
    expect(response.json().analysisResult).toMatchObject({
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      inputSnapshotId: 'input_snapshot_001',
      generationRunId: response.json().generationRun.generationRunId,
      providerId: 'openai',
      modelName: 'gpt-5.4',
      inputKind: 'character_setting',
      summary: '普通人物在雨夜发现失踪线索，被迫进入悬疑事件。',
      strengths: ['已经提供了人物身份或角色基础信息。', '已经给出明确类型，系统可以进入结构化分析。'],
      problems: ['人物目标和阻碍还不够明确'],
      risks: [
        '人物设定如果不转译为可见动作，会停留在背景资料而不是表演指导。',
        '如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。'
      ],
      missingInfo: ['缺少明确的镜头终点', '缺少真实光源来源', '缺少轴线和银幕方向'],
      priorityFixes: [
        '把人物设定转译为当前镜头的可见行为、气息、视线和动作终点。',
        '先锁定本镜头的动作终点，再补齐角色目标、阻碍和情绪变化。',
        '补充真实光源、轴线方向和人物/目标物站位，再进入提示词生成。'
      ],
      structure: response.json().structure,
      performancePlan: response.json().performancePlan,
      shotStoryboardPlan: response.json().shotStoryboardPlan,
      professionalAdvice: {
        screenwriting: response.json().professionalAdvice.screenwriting,
        directing: response.json().professionalAdvice.directing,
        cinematography: response.json().professionalAdvice.cinematography,
        performance: response.json().professionalAdvice.performance,
        storyboard: response.json().professionalAdvice.storyboard,
        aiVideo: response.json().professionalAdvice.aiVideo
      },
      skillIds: ['skill_script_diagnosis'],
      createdBy: 'user_001'
    });
    expect(response.json().analysisResult.analysisResultId).toMatch(/^analysis_result_/);

    const run = await app.inject({
      method: 'GET',
      url: `/api/generation-runs/${response.json().generationRun.generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json()).toMatchObject(response.json().generationRun);

    const history = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/analysis-results?workspaceId=workspace_001'
    });

    expect(history.statusCode).toBe(200);
    expect(history.json()).toHaveLength(1);
    expect(history.json()[0]).toMatchObject(response.json().analysisResult);
  });

  it('returns clarification prompts for ambiguous creative input', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'mock',
        modelName: 'mock-director-v1',
        text: '帮我优化一下这个内容。',
        targetModel: 'Kling'
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      inputKind: 'mixed_creative_text',
      classification: {
        inputKind: 'mixed_creative_text',
        requiresClarification: true
      }
    });
    expect(response.json().classification.confidence).toBeLessThan(0.5);
    expect(response.json().classification.clarificationQuestions).toContain(
      '请补充这段内容属于剧本、分镜、人物设定、场景设定、拍摄需求还是已有视频提示词。'
    );
    expect(response.json().diagnosis.risks).toContain('输入类型不清会导致 Skill 匹配不稳定。');
    expect(response.json().diagnosis.priorityFixes[0]).toContain('先补充内容类型');
    expect(response.json().diagnosis.missingInfo).toContain('缺少明确的输入类型');
    expect(response.json().generationRun.skillIds).toContain('skill_ai_video_prompt');
  });

  it('persists AI video generation requests as a first-class creative input kind', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'deepseek',
        modelName: 'deepseek-v3',
        parameters: {
          workflow: 'creative_intake_analysis'
        },
        inputSnapshotId: 'input_snapshot_ai_video_request',
        text: 'AI 视频生成需求：制作一个 8 秒单镜头悬疑短剧镜头，主体是雨夜办公室里的女主和桌上辞职信，输出 Kling、Sora 和通用版本。',
        targetModel: 'Kling'
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      inputKind: 'ai_video_request',
      classification: {
        inputKind: 'ai_video_request',
        requiresClarification: false
      },
      generationRun: {
        inputSnapshotId: 'input_snapshot_ai_video_request',
        providerId: 'deepseek',
        modelName: 'deepseek-v3'
      },
      analysisResult: {
        inputKind: 'ai_video_request',
        inputSnapshotId: 'input_snapshot_ai_video_request',
        providerId: 'deepseek',
        modelName: 'deepseek-v3'
      }
    });
    expect(response.json().diagnosis.strengths).toContain('已经说明 AI 视频生成目标、模型方向或输出格式。');
    expect(response.json().skillMatches.map((skill: { name: string }) => skill.name)).toContain('AI视频生成需求 Skill');
    expect(response.json().copyReadyPrompt).toContain('Model-specific Notes / 模型适配说明：Kling');
  });

  it('persists scene settings with scene art lighting skill provenance', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'deepseek',
        modelName: 'deepseek-v3',
        parameters: {
          workflow: 'creative_intake_analysis'
        },
        inputSnapshotId: 'input_snapshot_scene_setting',
        text: [
          '场景设定：清晨海边公交站，湿冷风，女主站在广告牌背光处。',
          '空间：公交站牌在画面左侧，海面在远景，地面有昨夜雨水反光。',
          '情绪：安静、疏离，需要真实自然光和克制节奏。'
        ].join('\n'),
        targetModel: 'Runway'
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      inputKind: 'scene_description',
      classification: {
        inputKind: 'scene_description',
        requiresClarification: false
      },
      generationRun: {
        inputSnapshotId: 'input_snapshot_scene_setting',
        providerId: 'deepseek',
        modelName: 'deepseek-v3'
      },
      analysisResult: {
        inputKind: 'scene_description',
        inputSnapshotId: 'input_snapshot_scene_setting',
        providerId: 'deepseek',
        modelName: 'deepseek-v3'
      }
    });
    expect(response.json().diagnosis.strengths).toContain('已经提供了空间或场景基础信息。');
    expect(response.json().diagnosis.priorityFixes[0]).toContain('把场景设定转译为可拍摄的空间层次');
    expect(response.json().skillMatches.map((skill: { name: string }) => skill.name)).toContain('场景美术灯光 Skill');
    expect(response.json().analysisResult.skillIds).toContain('skill_scene_art_lighting');
    expect(response.json().copyReadyPrompt).toContain('Lighting / 灯光');

    const history = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/analysis-results?workspaceId=workspace_001'
    });
    expect(history.statusCode).toBe(200);
    expect(history.json()).toEqual([
      expect.objectContaining({
        inputKind: 'scene_description',
        inputSnapshotId: 'input_snapshot_scene_setting',
        skillIds: expect.arrayContaining(['skill_scene_art_lighting']),
        copyReadyPrompt: expect.stringContaining('Model-specific Notes / 模型适配说明：Runway')
      })
    ]);
  });

  it('persists existing video prompts as a first-class creative input kind', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        parameters: {
          workflow: 'creative_intake_analysis'
        },
        inputSnapshotId: 'input_snapshot_existing_video_prompt',
        text: [
          '已有提示词：',
          'Subject / 主体：雨夜办公室里的女主和辞职信。',
          'Camera / 摄影机运动：Sora 单镜头慢慢推进。',
          'Negative Prompt / 避免项：禁止无动机光源、漂浮轮廓光、第二个主要动作。'
        ].join('\n'),
        targetModel: 'Sora'
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      inputKind: 'video_prompt',
      classification: {
        inputKind: 'video_prompt',
        requiresClarification: false
      },
      generationRun: {
        inputSnapshotId: 'input_snapshot_existing_video_prompt',
        providerId: 'openai',
        modelName: 'gpt-5.4'
      },
      analysisResult: {
        inputKind: 'video_prompt',
        inputSnapshotId: 'input_snapshot_existing_video_prompt',
        providerId: 'openai',
        modelName: 'gpt-5.4'
      }
    });
    expect(response.json().classification.reason).toContain('已有视频提示词');
    expect(response.json().diagnosis.problems).toContain('已有提示词缺少导演目的和连续性约束');
    expect(response.json().skillMatches.map((skill: { name: string }) => skill.name)).toContain('AI视频提示词 Skill');

    const history = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/analysis-results?workspaceId=workspace_001'
    });
    expect(history.statusCode).toBe(200);
    expect(history.json()).toEqual([
      expect.objectContaining({
        inputKind: 'video_prompt',
        inputSnapshotId: 'input_snapshot_existing_video_prompt',
        copyReadyPrompt: expect.stringContaining('Model-specific Notes / 模型适配说明：Sora')
      })
    ]);
  });

  it('routes creative intake analysis through the selected provider adapter provenance boundary', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        parameters: {
          workflow: 'creative_intake_analysis',
          temperature: 0.21
        },
        inputSnapshotId: 'input_snapshot_intake_openai_adapter',
        text: '分镜：女主在雨夜办公室发现桌上的辞职信。摄影机慢慢推进到她压住呼吸的侧脸。',
        targetModel: 'Sora'
      }
    });

    expect(response.statusCode).toBe(200);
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
      url: `/api/generation-runs/${response.json().generationRun.generationRunId}`
    });

    expect(run.statusCode).toBe(200);
    expect(run.json()).toMatchObject({
      taskType: 'creative_intake_analysis',
      providerId: 'openai',
      modelName: 'gpt-5.4'
    });
    expect(run.json().parameters).toMatchObject({
      workflow: 'creative_intake_analysis',
      temperature: 0.21,
      providerExecutionMode: 'missing_key_fallback',
      providerAdapterName: 'openai-compatible-adapter',
      providerAdapterProtocol: 'openai_responses',
      providerApiKeyEnvVar: 'OPENAI_API_KEY',
      providerEndpointUrl: 'https://api.openai.com/v1/responses',
      providerResponseId: null
    });
    expect(run.json().parameters.providerWarnings).toEqual(
      expect.arrayContaining([expect.stringContaining('OPENAI_API_KEY')])
    );
  });

  it('injects selected Skill context into creative intake analysis and generation run provenance', async () => {
    const app = createServer({ useMemoryStore: true });
    const skill = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '气息表演调度 Skill',
        category: 'performance',
        description: '把人物情绪翻译成呼吸、停顿、视线和身体重量变化。',
        prompt:
          '输入要求：读取人物目标、情绪和动作终点。\n分析方法：先找心理触发，再设计呼吸、眼神和手部停顿。\n输出格式：表演目标、气息、视线、动作终点。\n提示词模板：Performance / Blocking / Continuity。\n质量标准：表演必须能拍摄，不能只写情绪词。\n反例：不要写悲伤、紧张、电影感。'
      ,
        promptTemplate: 'Performance / Blocking / Continuity',
        qualityStandards: ['表演必须能拍摄', '动作终点明确'],
        negativeExamples: ['不要只写悲伤、紧张、电影感'],
        createdBy: 'user_001'
      }
    });

    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        skillIds: [skill.json().skillId],
        parameters: {
          temperature: 0.2,
          workflow: 'creative_intake_analysis'
        },
        inputSnapshotId: 'input_snapshot_skill_context',
        text: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进，需要压住情绪。',
        targetModel: 'Kling'
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().skillMatches).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          skillId: skill.json().skillId,
          name: '气息表演调度 Skill',
          category: 'performance',
          confidence: 0.97
        })
      ])
    );
    expect(response.json().professionalAdvice.performance.join('')).toContain('气息表演调度 Skill');
    expect(response.json().stableVideoPrompt.modelSpecificNotes).toContain('表演必须能拍摄');
    expect(response.json().stableVideoPrompt.negativePrompt).toContain('不要只写悲伤、紧张、电影感');
    expect(response.json().copyReadyPrompt).toContain(
      'Skill Prompt Template / Skill提示词模板：气息表演调度 Skill：Performance / Blocking / Continuity'
    );
    expect(response.json().copyReadyPrompt).toContain(
      'Skill Constraints / Skill约束：气息表演调度 Skill：表演必须能拍摄、动作终点明确'
    );
    expect(response.json().copyReadyPrompt).toContain(
      'Skill Anti-patterns / Skill反例：气息表演调度 Skill：不要只写悲伤、紧张、电影感'
    );
    expect(response.json().analysisResult.skillIds).toContain(skill.json().skillId);
    expect(response.json().analysisResult.copyReadyPrompt).toContain('Skill Constraints / Skill约束');
    expect(response.json().analysisResult.skillMatches).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          skillId: skill.json().skillId,
          name: '气息表演调度 Skill'
        })
      ])
    );
    expect(response.json().generationRun.parameters.skillContextSnapshot).toEqual([
      expect.objectContaining({
        skillId: skill.json().skillId,
        name: '气息表演调度 Skill',
        category: 'performance',
        version: 1
      })
    ]);
  });

  it('stores only the applied Skill ids on the analysis result when explicit Skills are selected', async () => {
    const app = createServer({ useMemoryStore: true });
    const selectedSkill = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '手部动作控制 Skill',
        category: 'performance',
        description: '只负责把情绪压到手部停顿、抓握力度和动作终点。',
        prompt: '输出手部动作、呼吸停顿、动作终点。',
        applicableScenes: ['表演指导'],
        promptTemplate: 'Performance / Blocking',
        qualityStandards: ['动作终点必须清楚'],
        createdBy: 'user_001'
      }
    });

    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        skillIds: [selectedSkill.json().skillId],
        inputSnapshotId: 'input_snapshot_explicit_skill_only',
        text: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进，需要压住情绪并控制手部动作。',
        targetModel: 'Kling'
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().skillMatches.map((skill: { skillId: string }) => skill.skillId)).toEqual(
      expect.arrayContaining([selectedSkill.json().skillId, 'skill_storyboard_analysis', 'skill_film_language'])
    );
    expect(response.json().generationRun.skillIds).toEqual([selectedSkill.json().skillId]);
    expect(response.json().analysisResult.skillIds).toEqual(response.json().generationRun.skillIds);
  });

  it('automatically matches active Skill library entries when no skillIds are selected', async () => {
    const app = createServer({ useMemoryStore: true });
    const storyboardSkill = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '分镜轴线检查 Skill',
        category: 'storyboard',
        description: '检查分镜、镜头、景别、轴线和运镜。',
        prompt: '输出分镜连续性问题、镜头语言和稳定视频提示词。',
        applicableScenes: ['分镜分析', '镜头连续性检查'],
        inputRequirements: ['分镜文本', '镜头目的', '轴线方向'],
        analysisMethods: ['先判断镜头目的', '再检查轴线和光源动机'],
        outputFormats: ['分镜连续性问题', '镜头语言', '稳定视频提示词'],
        promptTemplate: 'Camera / Shot Type / Lens / Lighting / Continuity',
        qualityStandards: ['轴线连续', '镜头运动可执行'],
        negativeExamples: ['不要越轴', '不要无动机运镜'],
        createdBy: 'user_001'
      }
    });
    const performanceSkill = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '气息表演调度 Skill',
        category: 'performance',
        description: '把人物情绪翻译成呼吸、停顿、视线和身体重量变化。',
        prompt: '输出表演目标、气息、视线和动作终点。',
        applicableScenes: ['表演指导', '演员调度'],
        inputRequirements: ['人物目标', '情绪变化', '动作终点'],
        analysisMethods: ['先找心理触发', '再设计呼吸和眼神'],
        outputFormats: ['表演目标', '气息', '视线', '动作终点'],
        promptTemplate: 'Performance / Blocking / Continuity',
        qualityStandards: ['表演必须能拍摄'],
        negativeExamples: ['不要只写悲伤、紧张、电影感'],
        createdBy: 'user_001'
      }
    });
    await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '禁用广告 Skill',
        category: 'commercial',
        description: '用于广告片产品卖点。',
        prompt: '输出产品卖点。',
        createdBy: 'user_001'
      }
    }).then(async (created) => {
      await app.inject({
        method: 'PATCH',
        url: `/api/skills/${created.json().skillId}`,
        payload: { status: 'archived' }
      });
    });

    const response = await app.inject({
      method: 'POST',
      url: '/api/intake/analyze',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'deepseek',
        modelName: 'deepseek-v3',
        inputSnapshotId: 'input_snapshot_auto_skill',
        text: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进，需要压住情绪，并检查轴线。',
        targetModel: 'Kling'
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().skillMatches).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          skillId: storyboardSkill.json().skillId,
          name: '分镜轴线检查 Skill',
          category: 'storyboard'
        }),
        expect.objectContaining({
          skillId: performanceSkill.json().skillId,
          name: '气息表演调度 Skill',
          category: 'performance'
        })
      ])
    );
    expect(response.json().analysisResult.skillIds).toEqual(
      expect.arrayContaining([storyboardSkill.json().skillId, performanceSkill.json().skillId])
    );
    expect(response.json().generationRun.skillIds).toEqual(
      expect.arrayContaining([storyboardSkill.json().skillId, performanceSkill.json().skillId])
    );
    expect(response.json().generationRun.parameters.skillContextSnapshot).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          skillId: storyboardSkill.json().skillId,
          applicableScenes: ['分镜分析', '镜头连续性检查'],
          inputRequirements: ['分镜文本', '镜头目的', '轴线方向'],
          promptTemplate: 'Camera / Shot Type / Lens / Lighting / Continuity',
          qualityStandards: ['轴线连续', '镜头运动可执行'],
          negativeExamples: ['不要越轴', '不要无动机运镜']
        })
      ])
    );
    expect(response.json().professionalAdvice.storyboard.join('')).toContain('分镜轴线检查 Skill');
    expect(response.json().copyReadyPrompt).toContain('Skill Guidance / Skill指导：分镜轴线检查 Skill、气息表演调度 Skill');
  });
});
