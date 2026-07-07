import { describe, expect, it } from 'vitest';
import {
  createDirectorCoreServices,
  DirectorCoreServiceNames,
  sampleShotPackage,
  type Skill
} from '../src';

function makeSkill(input: Partial<Skill> = {}): Skill {
  return {
    skillId: input.skillId ?? 'skill_storyboard_axis',
    workspaceId: input.workspaceId ?? 'workspace_001',
    name: input.name ?? '分镜轴线检查 Skill',
    category: input.category ?? 'storyboard',
    description: input.description ?? '检查分镜里的景别、轴线、运镜和动作终点。',
    prompt: input.prompt ?? '输出镜头连续性问题、Camera、Continuity 和 Negative Prompt。',
    applicableScenes: input.applicableScenes ?? ['分镜分析', '镜头连续性检查'],
    inputRequirements: input.inputRequirements ?? ['分镜文本', '镜头描述'],
    analysisMethods: input.analysisMethods ?? ['先判断动作终点', '再检查轴线和摄影机运动'],
    outputFormats: input.outputFormats ?? ['分镜连续性问题', '镜头建议', '稳定视频提示词'],
    promptTemplate: input.promptTemplate ?? 'Camera / Continuity / Negative Prompt',
    qualityStandards: input.qualityStandards ?? ['轴线连续', '动作终点明确'],
    negativeExamples: input.negativeExamples ?? ['不要让摄影机运动和人物走位互相冲突'],
    status: input.status ?? 'active',
    version: input.version ?? 1,
    createdBy: input.createdBy ?? 'user_001',
    updatedAt: input.updatedAt ?? '2026-07-05T00:00:00.000Z'
  };
}

describe('director core services facade', () => {
  it('exposes the named services from the product architecture', () => {
    expect(DirectorCoreServiceNames).toEqual([
      'ContentClassifier',
      'ScriptAnalyzer',
      'StoryboardAnalyzer',
      'PerformanceDirector',
      'BlockingAdvisor',
      'CameraAdvisor',
      'SkillSearchEngine',
      'SkillOptimizer',
      'PromptComposer',
      'PromptValidator',
      'VersionManager'
    ]);
  });

  it('runs the MVP analysis and prompt chain through stable service boundaries', () => {
    const services = createDirectorCoreServices();
    const text = '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。摄影机慢慢推进，需要压住情绪。';
    const classification = services.contentClassifier.classify(text);

    expect(classification).toMatchObject({
      inputKind: 'storyboard',
      requiresClarification: false
    });

    const scriptAnalysis = services.scriptAnalyzer.analyze({
      text: '第1场 内景 办公室 夜。女主看见辞职信。台词：你还是走了。',
      targetModel: 'Sora'
    });
    expect(scriptAnalysis.inputKind).toBe('script');
    expect(scriptAnalysis.professionalAdvice.screenwriting[0]).toContain('角色此刻想要什么');

    const storyboardAnalysis = services.storyboardAnalyzer.analyze({
      text,
      targetModel: 'Kling',
      skillContexts: [
        {
          skillId: 'skill_actor_breath',
          name: '气息表演 Skill',
          category: 'performance',
          version: 1,
          description: '把情绪转译为呼吸和视线停顿。',
          prompt: '先短促吸气，再视线回避，最后用手部停顿结束动作。'
        }
      ]
    });
    expect(storyboardAnalysis.inputKind).toBe('storyboard');
    expect(storyboardAnalysis.copyReadyPrompt).toContain('Skill Guidance / Skill指导：气息表演 Skill');

    expect(services.performanceDirector.plan(storyboardAnalysis).breath).toContain('呼吸');
    expect(services.blockingAdvisor.advise(storyboardAnalysis).movementPath).toContain('辞职信');
    expect(services.cameraAdvisor.advise(storyboardAnalysis).generationNote).toContain('单镜头执行');

    const skillMatches = services.skillSearchEngine.match({
      inputKind: classification.inputKind,
      text,
      skills: [makeSkill()],
      limit: 1
    });
    expect(skillMatches[0]).toMatchObject({
      skillId: 'skill_storyboard_axis',
      category: 'storyboard'
    });

    const skillEvaluation = services.skillOptimizer.evaluate({
      skill: {
        name: '粗糙提示词 Skill',
        category: 'prompt',
        description: '帮我优化提示词。',
        prompt: '让画面更电影感。'
      },
      sampleInput: text
    });
    expect(skillEvaluation.upgradeSuggestions).toContain(
      '补充输入要求：说明 Skill 需要读取剧本、分镜、人物、场景或已有提示词中的哪些字段。'
    );

    const promptPackage = services.promptComposer.composeShotPrompt(sampleShotPackage, {
      targetModelName: 'Kling',
      targetFormats: ['kling']
    });
    expect(promptPackage.chinesePrompt).toContain('【完整提示词｜shot_001】');
    expect(promptPackage.modelFormats[0]).toMatchObject({ format: 'kling' });

    const promptQa = services.promptValidator.validate(promptPackage);
    expect(promptQa.status).toBe('passed');
  });

  it('creates and restores service-level version snapshots', () => {
    const services = createDirectorCoreServices();
    const version = services.versionManager.createVersion({
      entityType: 'generated_prompt',
      entityId: 'generated_prompt_001',
      snapshot: { chinesePrompt: '第一版提示词' },
      reason: 'manual save',
      createdBy: 'user_001'
    });

    services.versionManager.createVersion({
      entityType: 'generated_prompt',
      entityId: 'generated_prompt_001',
      snapshot: { chinesePrompt: '第二版提示词' },
      reason: 'qa passed',
      createdBy: 'user_001'
    });

    expect(
      services.versionManager
        .listVersions({ entityType: 'generated_prompt', entityId: 'generated_prompt_001' })
        .map((item) => item.versionNumber)
    ).toEqual([2, 1]);
    expect(services.versionManager.restoreVersion(version.versionId)).toEqual({ chinesePrompt: '第一版提示词' });
    expect(services.versionManager.restoreVersion('version_missing')).toBeNull();
  });
});
