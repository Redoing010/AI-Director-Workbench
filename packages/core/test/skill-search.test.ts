import { describe, expect, it } from 'vitest';
import { matchSkillsForCreativeInput } from '../src/skill-search';
import type { Skill } from '../src/schemas';

const timestamp = '2026-07-05T00:00:00.000Z';

function buildSkill(input: Partial<Skill> & Pick<Skill, 'skillId' | 'name' | 'category'>): Skill {
  return {
    skillId: input.skillId,
    workspaceId: input.workspaceId ?? 'workspace_001',
    name: input.name,
    category: input.category,
    description: input.description ?? '用于影视创作分析。',
    prompt: input.prompt ?? '输出结构化导演建议。',
    applicableScenes: input.applicableScenes ?? ['影视创作分析'],
    inputRequirements: input.inputRequirements ?? ['剧本文本', '分镜文本'],
    analysisMethods: input.analysisMethods ?? ['先判断戏剧目的', '再输出建议'],
    outputFormats: input.outputFormats ?? ['问题诊断', '稳定视频提示词'],
    promptTemplate: input.promptTemplate ?? 'Subject / Camera / Negative Prompt',
    qualityStandards: input.qualityStandards ?? ['具体可执行'],
    negativeExamples: input.negativeExamples ?? ['不要空泛'],
    status: input.status ?? 'active',
    version: input.version ?? 1,
    createdBy: input.createdBy ?? 'user_001',
    updatedAt: input.updatedAt ?? timestamp
  };
}

describe('skill search engine', () => {
  it('ranks active skills by input kind, text evidence, and structured skill fields', () => {
    const skills = [
      buildSkill({
        skillId: 'skill_storyboard_axis',
        name: '分镜轴线检查 Skill',
        category: 'storyboard',
        description: '检查分镜、镜头、景别、轴线和运镜。',
        applicableScenes: ['分镜分析', '镜头连续性检查'],
        inputRequirements: ['分镜文本', '镜头目的', '轴线方向'],
        analysisMethods: ['先判断镜头目的', '再检查轴线和光源动机'],
        outputFormats: ['分镜连续性问题', '镜头语言', '稳定视频提示词'],
        promptTemplate: 'Camera / Shot Type / Lens / Lighting / Continuity',
        qualityStandards: ['轴线连续', '镜头运动可执行'],
        negativeExamples: ['不要越轴', '不要无动机运镜']
      }),
      buildSkill({
        skillId: 'skill_performance_breath',
        name: '气息表演调度 Skill',
        category: 'performance',
        description: '把人物情绪翻译成呼吸、停顿、视线和身体重量变化。',
        applicableScenes: ['表演指导', '演员调度'],
        inputRequirements: ['人物目标', '情绪变化', '动作终点'],
        analysisMethods: ['先找心理触发', '再设计呼吸和眼神'],
        outputFormats: ['表演目标', '气息', '视线', '动作终点'],
        promptTemplate: 'Performance / Blocking / Continuity',
        qualityStandards: ['表演必须能拍摄'],
        negativeExamples: ['不要只写悲伤、紧张、电影感']
      }),
      buildSkill({
        skillId: 'skill_archived_commercial',
        name: '广告片提示词 Skill',
        category: 'commercial',
        description: '用于广告片产品卖点。',
        applicableScenes: ['广告片提示词'],
        status: 'archived'
      })
    ];

    const matches = matchSkillsForCreativeInput({
      inputKind: 'storyboard',
      text: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进，需要压住情绪，检查轴线。',
      skills,
      limit: 3
    });

    expect(matches.map((match) => match.skillId)).toEqual(['skill_storyboard_axis', 'skill_performance_breath']);
    expect(matches[0]).toMatchObject({
      name: '分镜轴线检查 Skill',
      category: 'storyboard',
      confidence: expect.any(Number)
    });
    expect(matches[0]?.confidence).toBeGreaterThan(matches[1]?.confidence ?? 0);
    expect(matches[0]?.reason).toContain('分镜');
    expect(matches.map((match) => match.skillId)).not.toContain('skill_archived_commercial');
  });
});
