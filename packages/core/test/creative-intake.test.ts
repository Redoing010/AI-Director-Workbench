import { describe, expect, it } from 'vitest';
import { analyzeCreativeInput, classifyCreativeInput } from '../src/creative-intake';

describe('creative intake analyzer', () => {
  it('detects mixed storyboard input, diagnoses issues, matches skills, and emits a stable video prompt', () => {
    const result = analyzeCreativeInput({
      text: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。需要压抑、悬疑，镜头慢慢推进，灯光要冷。',
      targetModel: 'Sora'
    });

    expect(result.inputKind).toBe('storyboard');
    expect(result.structure.actions).toContain('发现桌上的辞职信');
    expect(result.structure.characterRelationships).toContain('女主与男主存在被辞职信触发的关系裂缝。');
    expect(result.structure.characterGoals).toContain('确认辞职信来源并压住关系失控的恐惧。');
    expect(result.structure.dialogue).toContain('本镜头优先用动作和视线承载信息，不依赖解释性台词。');
    expect(result.structure.time).toBe('雨夜');
    expect(result.structure.space).toContain('雨夜空办公室');
    expect(result.structure.rhythm).toContain('慢节奏');
    expect(result.structure.visualStyle).toContain('写实悬疑');
    expect(result.structure.videoConstraints).toContain('单镜头执行');
    expect(result.diagnosis.strengths).toContain('已经提供了可拍摄的主要动作或核心事件。');
    expect(result.diagnosis.problems).toContain('人物目标和阻碍还不够明确');
    expect(result.diagnosis.risks).toContain('如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。');
    expect(result.diagnosis.priorityFixes[0]).toContain('先锁定本镜头的动作终点');
    expect(result.performancePlan.breath).toContain('屏住呼吸');
    expect(result.performancePlan.eyeLine).toContain('桌面');
    expect(result.performancePlan.movementPath).toContain('门口进入');
    expect(result.performancePlan.cameraRelationship).toContain('慢慢推进');
    expect(result.shotStoryboardPlan.shotType).toContain('中景');
    expect(result.shotStoryboardPlan.cameraMovement).toContain('慢慢推进');
    expect(result.shotStoryboardPlan.continuityRisk).toContain('轴线');
    expect(result.shotStoryboardPlan.generationNote).toContain('单镜头');
    expect(result.skillMatches.map((skill) => skill.name)).toContain('分镜分析 Skill');
    expect(result.stableVideoPrompt.subject).toContain('雨夜空办公室');
    expect(result.stableVideoPrompt.camera).toContain('慢慢推进');
    expect(result.stableVideoPrompt.negativePrompt).toContain('避免抽象堆词');
    expect(result.copyReadyPrompt).toContain('Subject / 主体');
    expect(result.copyReadyPrompt).toContain('Model-specific Notes / 模型适配说明：Sora');
    expect(result.professionalAdvice.screenwriting).toContain(
      '明确角色此刻想要什么、被什么阻碍，并把冲突落到一个可见动作终点。'
    );
    expect(result.professionalAdvice.directing).toContain(
      '镜头只保留一个主要动作，让观众看见情绪从压住到暴露的变化。'
    );
    expect(result.professionalAdvice.cinematography.join('')).toContain('光源方向');
    expect(result.professionalAdvice.performance.join('')).toContain('呼吸');
    expect(result.professionalAdvice.storyboard.join('')).toContain('起幅');
    expect(result.professionalAdvice.aiVideo.join('')).toContain('负面约束');
    expect(result.classification).toMatchObject({
      inputKind: 'storyboard',
      requiresClarification: false
    });
    expect(result.classification.confidence).toBeGreaterThan(0.85);
  });

  it('returns clarification questions when the input kind is ambiguous', () => {
    const classification = classifyCreativeInput('帮我优化一下这个内容。');

    expect(classification).toMatchObject({
      inputKind: 'mixed_creative_text',
      requiresClarification: true
    });
    expect(classification.confidence).toBeLessThan(0.5);
    expect(classification.clarificationQuestions).toContain(
      '请补充这段内容属于剧本、分镜、人物设定、场景设定、拍摄需求还是已有视频提示词。'
    );

    const result = analyzeCreativeInput({
      text: '帮我优化一下这个内容。',
      targetModel: 'Kling'
    });

    expect(result.classification.requiresClarification).toBe(true);
    expect(result.diagnosis.risks).toContain('输入类型不清会导致 Skill 匹配不稳定。');
    expect(result.diagnosis.priorityFixes[0]).toContain('先补充内容类型');
    expect(result.diagnosis.missingInfo).toContain('缺少明确的输入类型');
    expect(result.professionalAdvice.aiVideo.join('')).toContain('先补充内容类型');
  });

  it('classifies shooting requirements and AI video requests as first-class input kinds', () => {
    const shooting = analyzeCreativeInput({
      text: '拍摄需求：广告片需要在室内餐桌完成一镜到底，演员从门口入画，拿起杯子，摄影机轻微横移，现场只用窗光和餐桌 practical light。',
      targetModel: '通用视频模型'
    });

    expect(shooting.inputKind).toBe('shooting_requirement');
    expect(shooting.classification).toMatchObject({
      inputKind: 'shooting_requirement',
      requiresClarification: false
    });
    expect(shooting.diagnosis.strengths).toContain('已经提供了拍摄目标、现场约束或执行需求。');
    expect(shooting.skillMatches.map((skill) => skill.name)).toContain('拍摄执行拆解 Skill');
    expect(shooting.professionalAdvice.directing.join('')).toContain('拍摄需求');

    const aiVideo = analyzeCreativeInput({
      text: 'AI 视频生成需求：制作一个 8 秒单镜头悬疑短剧镜头，主体是雨夜办公室里的女主和桌上辞职信，输出 Kling、Sora 和通用版本。',
      targetModel: 'Kling'
    });

    expect(aiVideo.inputKind).toBe('ai_video_request');
    expect(aiVideo.classification).toMatchObject({
      inputKind: 'ai_video_request',
      requiresClarification: false
    });
    expect(aiVideo.diagnosis.strengths).toContain('已经说明 AI 视频生成目标、模型方向或输出格式。');
    expect(aiVideo.skillMatches.map((skill) => skill.name)).toContain('AI视频生成需求 Skill');
    expect(aiVideo.professionalAdvice.aiVideo.join('')).toContain('目标模型');
    expect(aiVideo.copyReadyPrompt).toContain('Model-specific Notes / 模型适配说明：Kling');
  });

  it('classifies scene settings and routes them through scene art lighting guidance', () => {
    const result = analyzeCreativeInput({
      text: [
        '场景设定：清晨海边公交站，湿冷风，女主站在广告牌背光处。',
        '空间：公交站牌在画面左侧，海面在远景，地面有昨夜雨水反光。',
        '情绪：安静、疏离，需要真实自然光和克制节奏。'
      ].join('\n'),
      targetModel: '通用视频模型'
    });

    expect(result.inputKind).toBe('scene_description');
    expect(result.classification).toMatchObject({
      inputKind: 'scene_description',
      requiresClarification: false
    });
    expect(result.diagnosis.strengths).toContain('已经提供了空间或场景基础信息。');
    expect(result.diagnosis.priorityFixes[0]).toContain('把场景设定转译为可拍摄的空间层次');
    expect(result.skillMatches.map((skill) => skill.name)).toContain('场景美术灯光 Skill');
    expect(result.professionalAdvice.cinematography.join('')).toContain('真实光源');
    expect(result.professionalAdvice.storyboard.join('')).toContain('场景需要画清人物、目标物和出口方向');
    expect(result.stableVideoPrompt.environment).toContain('清晨海边公交站');
    expect(result.copyReadyPrompt).toContain('Lighting / 灯光');
  });

  it('classifies existing video prompts before model names or camera words', () => {
    const result = analyzeCreativeInput({
      text: [
        '已有提示词：',
        'Subject / 主体：雨夜办公室里的女主和辞职信。',
        'Camera / 摄影机运动：Sora 单镜头慢慢推进。',
        'Negative Prompt / 避免项：禁止无动机光源、漂浮轮廓光、第二个主要动作。'
      ].join('\n'),
      targetModel: 'Sora'
    });

    expect(result.inputKind).toBe('video_prompt');
    expect(result.classification).toMatchObject({
      inputKind: 'video_prompt',
      requiresClarification: false
    });
    expect(result.classification.reason).toContain('已有视频提示词');
    expect(result.diagnosis.problems).toContain('已有提示词缺少导演目的和连续性约束');
    expect(result.skillMatches.map((skill) => skill.name)).toContain('AI视频提示词 Skill');
    expect(result.copyReadyPrompt).toContain('Model-specific Notes / 模型适配说明：Sora');
  });

  it('turns selected Skill quality standards and anti-examples into final prompt constraints', () => {
    const result = analyzeCreativeInput({
      text: '分镜：女主在雨夜办公室发现桌上的辞职信。摄影机慢慢推进，需要压住情绪。',
      targetModel: 'Kling',
      skillContexts: [
        {
          skillId: 'skill_axis_quality',
          name: '轴线与真实光源 Skill',
          category: 'film-language',
          version: 2,
          description: '把轴线、真实光源和动作终点转成最终提示词约束。',
          prompt: '输出镜头轴线、光源动机、动作终点和负面约束。',
          promptTemplate: 'Camera / Lighting / Continuity / Negative Prompt',
          qualityStandards: ['动作终点明确', '光源动机可验证', '轴线连续'],
          negativeExamples: ['不要中心构图默认化', '不要无来源轮廓光']
        }
      ]
    });

    expect(result.stableVideoPrompt.modelSpecificNotes).toContain('动作终点明确');
    expect(result.stableVideoPrompt.modelSpecificNotes).toContain('光源动机可验证');
    expect(result.stableVideoPrompt.modelSpecificNotes).toContain('轴线连续');
    expect(result.stableVideoPrompt.negativePrompt).toContain('不要中心构图默认化');
    expect(result.stableVideoPrompt.negativePrompt).toContain('不要无来源轮廓光');
    expect(result.copyReadyPrompt).toContain('Skill Constraints / Skill约束：轴线与真实光源 Skill：动作终点明确、光源动机可验证、轴线连续');
    expect(result.copyReadyPrompt).toContain('Skill Anti-patterns / Skill反例：轴线与真实光源 Skill：不要中心构图默认化、不要无来源轮廓光');
    expect(result.copyReadyPrompt).toContain('Skill Prompt Template / Skill提示词模板：轴线与真实光源 Skill：Camera / Lighting / Continuity / Negative Prompt');
  });
});
