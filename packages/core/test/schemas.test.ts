import { describe, expect, it } from 'vitest';
import { sampleShot, sampleShotPackage } from '../src/fixtures';
import {
  AnalysisResultSchema,
  CreativeInputKindSchema,
  GeneratedPromptSchema,
  InputContentSchema,
  ModelProfileSchema,
  PromptTemplateSchema,
  ShotProductionPackageSchema,
  ShotSchema,
  SkillSchema,
  SkillVersionSchema,
  UserPreferenceSchema
} from '../src/schemas';

describe('core schemas', () => {
  it('validates a shot with film-language fields', () => {
    const parsed = ShotSchema.parse(sampleShot);

    expect(parsed.axisStatus).toBe('clear');
    expect(parsed.packageStatus).toBe('empty');
  });

  it('validates a complete shot production package', () => {
    const parsed = ShotProductionPackageSchema.parse(sampleShotPackage);

    expect(parsed.sections.cameraPlan.status).toBe('generated');
    expect(parsed.status).toBe('generated');
  });

  it('validates model profile deployment endpoint metadata without storing secrets', () => {
    const parsed = ModelProfileSchema.parse({
      modelProfileId: 'model_openai_gpt_54',
      providerId: 'openai',
      providerLabel: 'GPT',
      modelName: 'gpt-5.4',
      displayName: 'GPT 5.4',
      taskTypes: ['director_analysis', 'prompt_package', 'final_prompt'],
      capabilities: ['结构化导演分析', '最终提示词包'],
      supportedParameters: ['temperature', 'maxOutputTokens'],
      defaultParameters: { temperature: 0.35, maxOutputTokens: 2400 },
      apiKeyEnvVar: 'OPENAI_API_KEY',
      apiKeyStatus: 'missing',
      baseUrlEnvVar: 'OPENAI_BASE_URL',
      defaultBaseUrl: 'https://api.openai.com/v1',
      endpointPath: '/responses',
      liveModeEnvVar: 'AIDIR_LLM_LIVE_MODE',
      enabled: true
    });

    expect(parsed.apiKeyEnvVar).toBe('OPENAI_API_KEY');
    expect(parsed.baseUrlEnvVar).toBe('OPENAI_BASE_URL');
    expect(parsed.defaultBaseUrl).toBe('https://api.openai.com/v1');
    expect(parsed.endpointPath).toBe('/responses');
    expect(JSON.stringify(parsed)).not.toContain('sk-');
  });

  it('validates persistent analysis result history records', () => {
    const parsed = AnalysisResultSchema.parse({
      analysisResultId: 'analysis_result_001',
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      inputSnapshotId: 'snapshot_001',
      generationRunId: 'run_001',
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
        dialogue: ['本镜头优先用动作和视线承载信息，不依赖解释性台词。'],
        time: '雨夜',
        space: '雨夜空办公室，门在画面右侧，桌面辞职信在中景。',
        rhythm: '慢节奏推进，停在动作终点。',
        visualStyle: '写实悬疑短剧质感，冷色真实光源。',
        videoConstraints: ['单镜头执行', '动作终点清楚', '真实光源', '轴线连续']
      },
      strengths: ['已经提供了可拍摄的主要动作或核心事件。'],
      problems: ['人物目标和阻碍还不够明确'],
      risks: ['如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。'],
      missingInfo: ['缺少明确的镜头终点'],
      priorityFixes: ['先锁定本镜头的动作终点，再补齐角色目标、阻碍和情绪变化。'],
      suggestions: ['把本镜头压缩为一个主要动作。'],
      professionalAdvice: {
        screenwriting: ['明确角色此刻想要什么。'],
        directing: ['镜头只保留一个主要动作。'],
        cinematography: ['确定光源方向。'],
        performance: ['用呼吸和视线表达压力。'],
        storyboard: ['补充起幅和止幅。'],
        aiVideo: ['拆成稳定字段和负面约束。']
      },
      performancePlan: {
        actingObjective: '确认辞职信是否暴露关系变化。',
        emotionalArc: '从克制到被证据击中。',
        breath: '先屏住呼吸，再慢慢压低。',
        eyeLine: '视线落向桌面信纸。',
        pauseAndGesture: '手停在信纸上方。',
        bodyBehavior: '肩颈重量下沉。',
        distanceShift: '从门口到桌前保持犹豫距离。',
        movementPath: '从门口进入并走到桌前。',
        cameraRelationship: '摄影机推进到手停住的位置。'
      },
      shotStoryboardPlan: {
        shotType: '中景到中近景',
        framing: '门和桌面信纸同画面可读。',
        cameraPosition: '眼平机位。',
        cameraMovement: '慢慢推进。',
        shotRhythm: '先空间压力，再动作终点。',
        editPoint: '手停在信纸上方时剪出。',
        continuityRisk: '避免轴线反转。',
        generationNote: '单镜头执行，不加入第二事件。'
      },
      skillIds: ['skill_storyboard_analysis'],
      skillMatches: [
        {
          skillId: 'skill_storyboard_analysis',
          name: '分镜分析 Skill',
          category: 'storyboard',
          reason: '输入包含镜头或分镜语言。',
          confidence: 0.93
        }
      ],
      copyReadyPrompt: '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。',
      createdBy: 'user_001',
      createdAt: '2026-07-05T00:00:00.000Z'
    });

    expect(parsed.skillMatches[0]?.skillId).toBe('skill_storyboard_analysis');
    expect(parsed.inputKind).toBe('storyboard');
    expect(parsed.priorityFixes[0]).toContain('镜头的动作终点');
    expect(parsed.performancePlan.breath).toContain('屏住呼吸');
    expect(parsed.shotStoryboardPlan.continuityRisk).toContain('轴线');
    expect(parsed.structure?.characterGoals).toContain('确认辞职信来源并压住关系失控的恐惧。');
    expect(parsed.structure?.videoConstraints).toContain('单镜头执行');
    expect(parsed.professionalAdvice.performance).toContain('用呼吸和视线表达压力。');
  });

  it('validates input content snapshots before analysis', () => {
    const parsed = InputContentSchema.parse({
      inputContentId: 'input_content_001',
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      contentKind: 'storyboard',
      title: '内容输入 · shot_001',
      rawText: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。',
      metadata: {
        shotId: 'shot_001',
        targetModel: 'gpt-5.4',
        source: 'director_workspace'
      },
      analysisStatus: 'pending',
      createdBy: 'user_001',
      createdAt: '2026-07-05T00:00:00.000Z',
      updatedAt: '2026-07-05T00:00:00.000Z'
    });

    expect(parsed.contentKind).toBe('storyboard');
    expect(parsed.metadata.shotId).toBe('shot_001');
  });

  it('validates shooting requirement and AI video request input snapshots', () => {
    expect(CreativeInputKindSchema.parse('shooting_requirement')).toBe('shooting_requirement');
    expect(CreativeInputKindSchema.parse('ai_video_request')).toBe('ai_video_request');

    const parsed = InputContentSchema.parse({
      inputContentId: 'input_content_ai_video_request',
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      contentKind: 'ai_video_request',
      title: 'AI 视频生成需求',
      rawText: 'AI 视频生成需求：制作一个 8 秒单镜头。',
      metadata: {
        targetModel: 'Kling',
        source: 'director_workspace'
      },
      analysisStatus: 'pending',
      createdBy: 'user_001',
      createdAt: '2026-07-05T00:00:00.000Z',
      updatedAt: '2026-07-05T00:00:00.000Z'
    });

    expect(parsed.contentKind).toBe('ai_video_request');
  });

  it('validates generated final prompt history records', () => {
    const parsed = GeneratedPromptSchema.parse({
      generatedPromptId: 'generated_prompt_001',
      workspaceId: 'workspace_001',
      projectId: 'project_001',
      shotId: 'shot_001',
      promptPackageId: 'prompt_shot_001',
      generationRunId: 'run_prompt_001',
      providerId: 'deepseek',
      modelName: 'deepseek-v3',
      targetModelFamily: 'text_to_video_prompt_package',
      chinesePrompt: '【完整提示词｜shot_001】\nSubject / 主体：门前人物。',
      modelFormats: [
        {
          format: 'kling',
          label: 'Kling 风格',
          prompt: '【Kling 风格】门前人物。',
          notes: ['强调单镜头']
        }
      ],
      lockedPromptFields: ['subject', 'camera'],
      versionSource: 'manual_edit',
      editedFromPromptPackageId: 'prompt_shot_001',
      editedPromptFields: ['subject', 'character', 'camera'],
      editSummary: ['Subject / 主体：门前人物 -> 门前人物和门把手'],
      qaStatus: 'pending',
      deliveryStatus: 'draft',
      createdBy: 'user_001',
      createdAt: '2026-07-05T00:00:00.000Z'
    });

    expect(parsed.modelFormats[0]?.format).toBe('kling');
    expect(parsed.chinesePrompt).toContain('Subject / 主体');
    expect(parsed.lockedPromptFields).toEqual(['subject', 'camera']);
    expect(parsed.versionSource).toBe('manual_edit');
    expect(parsed.editedFromPromptPackageId).toBe('prompt_shot_001');
    expect(parsed.editedPromptFields).toEqual(['subject', 'character', 'camera']);
    expect(parsed.editSummary[0]).toContain('Subject / 主体');
    expect(parsed.deliveryStatus).toBe('draft');
  });

  it('validates prompt templates used by final shot prompt generation', () => {
    const parsed = PromptTemplateSchema.parse({
      promptTemplateId: 'template_prompt_package_v1',
      workspaceId: 'workspace_001',
      name: '镜头完整提示词模板',
      category: 'prompt_package',
      taskType: 'prompt_package',
      targetModelFamily: 'text_to_video_prompt_package',
      templateText:
        'Subject / 主体：{{subject}}\nPerformance / 表演方式：{{performance}}\nCamera / 摄影机运动：{{camera}}',
      variables: ['subject', 'performance', 'camera', 'lighting', 'continuity', 'negativePrompt'],
      qualityCriteria: ['单镜头', '轴线清晰', '真实光源', '动作终点明确'],
      status: 'active',
      version: 1,
      createdBy: 'system',
      createdAt: '2026-07-05T00:00:00.000Z',
      updatedAt: '2026-07-05T00:00:00.000Z'
    });

    expect(parsed.promptTemplateId).toBe('template_prompt_package_v1');
    expect(parsed.variables).toContain('negativePrompt');
    expect(parsed.qualityCriteria).toContain('真实光源');
  });

  it('validates user preferences for default provider, model, locale, and prompt format', () => {
    const parsed = UserPreferenceSchema.parse({
      userPreferenceId: 'pref_workspace_001_user_001',
      workspaceId: 'workspace_001',
      userId: 'user_001',
      locale: 'zh-CN',
      defaultProviderId: 'deepseek',
      defaultModelName: 'deepseek-v3',
      defaultPromptFormat: 'kling',
      settings: {
        autoplayAnalysis: false,
        rightPanelPinned: true
      },
      createdAt: '2026-07-05T00:00:00.000Z',
      updatedAt: '2026-07-05T00:00:00.000Z'
    });

    expect(parsed.defaultProviderId).toBe('deepseek');
    expect(parsed.defaultPromptFormat).toBe('kling');
    expect(parsed.settings.rightPanelPinned).toBe(true);
  });

  it('validates Skill and SkillVersion records for managed prompt knowledge', () => {
    const skill = SkillSchema.parse({
      skillId: 'skill_001',
      workspaceId: 'workspace_001',
      name: '电影感镜头 Skill',
      category: 'shot-directing',
      description: '根据戏剧目的判断景别、机位、运镜、轴线和真实光源。',
      prompt: '先判断镜头为什么存在，再决定摄影、光影、表演调度与稳定提示词字段。',
      applicableScenes: ['分镜分析', 'AI 视频提示词优化'],
      inputRequirements: ['剧本文本', '分镜文本', '人物目标', '镜头目的'],
      analysisMethods: ['先判断戏剧目的', '再检查轴线和光源动机'],
      outputFormats: ['问题诊断', '镜头语言', '稳定视频提示词'],
      promptTemplate: 'Subject / Performance / Blocking / Camera / Lighting / Continuity / Negative Prompt',
      qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证'],
      negativeExamples: ['不要只写更电影感', '不要添加无来源轮廓光'],
      status: 'active',
      version: 2,
      createdBy: 'user_001',
      updatedAt: '2026-07-05T00:00:00.000Z'
    });

    const version = SkillVersionSchema.parse({
      skillVersionId: 'skill_version_001_v2',
      skillId: 'skill_001',
      workspaceId: 'workspace_001',
      version: 2,
      name: '电影感镜头 Skill',
      category: 'shot-directing',
      description: '根据戏剧目的判断景别、机位、运镜、轴线和真实光源。',
      prompt: '输出格式：问题诊断、镜头语言、稳定视频提示词。\n质量标准：具体、可执行。',
      applicableScenes: ['分镜分析', 'AI 视频提示词优化'],
      inputRequirements: ['剧本文本', '分镜文本', '人物目标', '镜头目的'],
      analysisMethods: ['先判断戏剧目的', '再检查轴线和光源动机'],
      outputFormats: ['问题诊断', '镜头语言', '稳定视频提示词'],
      promptTemplate: 'Subject / Performance / Blocking / Camera / Lighting / Continuity / Negative Prompt',
      qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证'],
      negativeExamples: ['不要只写更电影感', '不要添加无来源轮廓光'],
      status: 'active',
      changeReason: 'optimized',
      createdBy: 'user_001',
      createdAt: '2026-07-05T00:00:00.000Z'
    });

    expect(skill.version).toBe(2);
    expect(skill.applicableScenes).toContain('分镜分析');
    expect(skill.inputRequirements).toContain('人物目标');
    expect(skill.promptTemplate).toContain('Subject');
    expect(skill.qualityStandards).toContain('光源动机可验证');
    expect(skill.negativeExamples).toContain('不要只写更电影感');
    expect(version.changeReason).toBe('optimized');
    expect(version.prompt).toContain('稳定视频提示词');
    expect(version.outputFormats).toContain('稳定视频提示词');
  });
});
