import { describe, expect, it } from 'vitest';
import { evaluateSkillQuality } from '../src/skill-quality';

describe('skill quality evaluator', () => {
  it('diagnoses weak director skills and produces an upgraded skill version', () => {
    const result = evaluateSkillQuality({
      skill: {
        name: '镜头优化',
        category: 'shot-directing',
        description: '帮我优化镜头。',
        prompt: '让画面更电影感。'
      },
      sampleInput: '女主在雨夜办公室发现辞职信，需要输出视频提示词。'
    });

    expect(result.qualityScore).toBeLessThan(80);
    expect(result.level).toBe('needs_upgrade');
    expect(result.gaps).toContain('缺少输入要求');
    expect(result.gaps).toContain('缺少输出格式');
    expect(result.gaps).toContain('缺少质量标准');
    expect(result.upgradeSuggestions).toContain('补充输入要求：说明 Skill 需要读取剧本、分镜、人物、场景或已有提示词中的哪些字段。');
    expect(result.optimizedSkillVersion.prompt).toContain('输出格式');
    expect(result.optimizedSkillVersion.prompt).toContain('质量标准');
    expect(result.optimizedSkillVersion.prompt).toContain('反例');
  });
});
