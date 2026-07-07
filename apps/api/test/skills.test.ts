import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

const skillKnowledgePayload = {
  applicableScenes: ['分镜分析', 'AI 视频提示词优化'],
  inputRequirements: ['剧本文本', '分镜文本', '人物目标', '镜头目的'],
  analysisMethods: ['先判断戏剧目的', '再检查轴线和光源动机'],
  outputFormats: ['问题诊断', '镜头语言', '稳定视频提示词'],
  promptTemplate: 'Subject / Performance / Blocking / Camera / Lighting / Continuity / Negative Prompt',
  qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证'],
  negativeExamples: ['不要只写更电影感', '不要添加无来源轮廓光']
};

describe('skills api', () => {
  it('exposes built-in director skills for the demo workspace and optimizes them', async () => {
    const app = createServer({ useMemoryStore: true });

    const list = await app.inject({
      method: 'GET',
      url: '/api/skills?workspaceId=workspace_demo&status=active'
    });

    expect(list.statusCode).toBe(200);
    expect(list.json()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          skillId: 'skill_film_language',
          name: '视听语言判断',
          category: 'film-language',
          status: 'active',
          version: 1,
          applicableScenes: expect.arrayContaining(['分镜分析']),
          inputRequirements: expect.arrayContaining(['剧本文本']),
          promptTemplate: expect.stringContaining('Subject'),
          qualityStandards: expect.arrayContaining(['光源动机可验证']),
          negativeExamples: expect.arrayContaining(['不要只写更电影感'])
        })
      ])
    );

    const optimized = await app.inject({
      method: 'POST',
      url: '/api/skills/skill_film_language/optimize',
      payload: {
        sampleInput: 'S01-01 门前停顿\n角色在门把手前停顿并压住呼吸'
      }
    });

    expect(optimized.statusCode).toBe(200);
    expect(optimized.json().skill).toMatchObject({
      skillId: 'skill_film_language',
      version: 2,
      status: 'active'
    });
    expect(optimized.json().skill.prompt).toContain('质量标准');
    expect(optimized.json().skill.promptTemplate).toContain('Subject');
    expect(optimized.json().skill.qualityStandards).toContain('光源动机可验证');
    expect(optimized.json().skill.negativeExamples).toContain('不要只写更电影感');
    expect(optimized.json().skillVersion).toMatchObject({
      skillId: 'skill_film_language',
      version: 2,
      changeReason: 'optimized',
      outputFormats: expect.arrayContaining(['稳定视频提示词'])
    });
  });

  it('creates, updates, lists, and binds director skills to a project', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '视听语言判断',
        category: 'film-language',
        description: '根据戏剧目的选择构图、景别、轴线和运镜。',
        prompt: '先判断镜头为什么存在，再决定摄影与表演调度。',
        ...skillKnowledgePayload,
        createdBy: 'user_001'
      }
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      name: '视听语言判断',
      category: 'film-language',
      status: 'active',
      version: 1,
      ...skillKnowledgePayload
    });

    const updated = await app.inject({
      method: 'PATCH',
      url: `/api/skills/${created.json().skillId}`,
      payload: {
        description: '根据戏剧目的选择构图、景别、轴线、运镜和光影。',
        prompt: '先判断镜头为什么存在，再决定摄影、光影与表演调度。',
        qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证', '轴线连续'],
        negativeExamples: ['不要只写更电影感', '不要越轴', '不要添加无来源轮廓光']
      }
    });

    expect(updated.statusCode).toBe(200);
    expect(updated.json()).toMatchObject({
      description: '根据戏剧目的选择构图、景别、轴线、运镜和光影。',
      version: 2,
      qualityStandards: expect.arrayContaining(['轴线连续']),
      negativeExamples: expect.arrayContaining(['不要越轴'])
    });

    const list = await app.inject({ method: 'GET', url: '/api/skills?workspaceId=workspace_001' });
    expect(list.statusCode).toBe(200);
    expect(list.json()).toHaveLength(1);
    expect(list.json()[0]).toMatchObject({
      applicableScenes: expect.arrayContaining(['分镜分析']),
      inputRequirements: expect.arrayContaining(['人物目标']),
      analysisMethods: expect.arrayContaining(['先判断戏剧目的']),
      outputFormats: expect.arrayContaining(['稳定视频提示词']),
      promptTemplate: expect.stringContaining('Subject'),
      qualityStandards: expect.arrayContaining(['轴线连续']),
      negativeExamples: expect.arrayContaining(['不要越轴'])
    });

    const binding = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/skill-bindings',
      payload: {
        workspaceId: 'workspace_001',
        skillId: created.json().skillId,
        targetType: 'shot',
        targetId: 'shot_001',
        createdBy: 'user_001'
      }
    });

    expect(binding.statusCode).toBe(201);
    expect(binding.json()).toMatchObject({
      projectId: 'project_001',
      skillId: created.json().skillId,
      targetType: 'shot',
      targetId: 'shot_001'
    });

    const bindings = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/skill-bindings?workspaceId=workspace_001&targetType=shot&targetId=shot_001'
    });

    expect(bindings.statusCode).toBe(200);
    expect(bindings.json()).toHaveLength(1);
    expect(bindings.json()[0]).toMatchObject({
      projectId: 'project_001',
      workspaceId: 'workspace_001',
      skillId: created.json().skillId,
      targetType: 'shot',
      targetId: 'shot_001'
    });

    const deleted = await app.inject({
      method: 'DELETE',
      url: `/api/skill-bindings/${binding.json().bindingId}`
    });
    expect(deleted.statusCode).toBe(204);
  });

  it('evaluates a skill and returns upgrade suggestions with an optimized version', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '镜头优化',
        category: 'shot-directing',
        description: '帮我优化镜头。',
        prompt: '让画面更电影感。',
        createdBy: 'user_001'
      }
    });

    const evaluated = await app.inject({
      method: 'POST',
      url: `/api/skills/${created.json().skillId}/evaluate`,
      payload: {
        sampleInput: '女主在雨夜办公室发现辞职信，需要输出视频提示词。'
      }
    });

    expect(evaluated.statusCode).toBe(200);
    expect(evaluated.json()).toMatchObject({
      skillId: created.json().skillId,
      level: 'needs_upgrade'
    });
    expect(evaluated.json().gaps).toContain('缺少输出格式');
    expect(evaluated.json().upgradeSuggestions).toContain(
      '补充输入要求：说明 Skill 需要读取剧本、分镜、人物、场景或已有提示词中的哪些字段。'
    );
    expect(evaluated.json().optimizedSkillVersion).toMatchObject({
      name: '镜头优化',
      category: 'shot-directing',
      version: 2
    });
    expect(evaluated.json().optimizedSkillVersion.prompt).toContain('质量标准');
  });

  it('filters skills by search text, category, and status', async () => {
    const app = createServer({ useMemoryStore: true });

    await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '电影感镜头 Skill',
        category: 'shot-directing',
        description: '用于镜头语言判断。',
        prompt: '判断景别、机位、运镜和轴线。',
        createdBy: 'user_001'
      }
    });

    const archived = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '广告片提示词 Skill',
        category: 'commercial',
        description: '用于广告片提示词。',
        prompt: '输出产品、卖点和镜头节奏。',
        createdBy: 'user_001'
      }
    });

    await app.inject({
      method: 'PATCH',
      url: `/api/skills/${archived.json().skillId}`,
      payload: { status: 'archived' }
    });

    const filtered = await app.inject({
      method: 'GET',
      url: '/api/skills?workspaceId=workspace_001&q=电影&category=shot-directing&status=active'
    });

    expect(filtered.statusCode).toBe(200);
    expect(filtered.json()).toHaveLength(1);
    expect(filtered.json()[0]).toMatchObject({
      name: '电影感镜头 Skill',
      category: 'shot-directing',
      status: 'active'
    });
  });

  it('optimizes a skill and saves the optimized version as the next skill version', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '镜头优化',
        category: 'shot-directing',
        description: '帮我优化镜头。',
        prompt: '让画面更电影感。',
        createdBy: 'user_001'
      }
    });

    const optimized = await app.inject({
      method: 'POST',
      url: `/api/skills/${created.json().skillId}/optimize`,
      payload: {
        sampleInput: '女主在雨夜办公室发现辞职信，需要输出视频提示词。'
      }
    });

    expect(optimized.statusCode).toBe(200);
    expect(optimized.json().skill).toMatchObject({
      skillId: created.json().skillId,
      version: 2,
      status: 'active'
    });
    expect(optimized.json().skill.prompt).toContain('输出格式');
    expect(optimized.json().skill.prompt).toContain('质量标准');
    expect(optimized.json().evaluation.level).toBe('needs_upgrade');

    const list = await app.inject({ method: 'GET', url: '/api/skills?workspaceId=workspace_001&q=镜头优化' });
    expect(list.statusCode).toBe(200);
    expect(list.json()[0]).toMatchObject({
      skillId: created.json().skillId,
      version: 2
    });
  });

  it('keeps readable SkillVersion history when a skill is created and optimized', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/skills',
      payload: {
        workspaceId: 'workspace_001',
        name: '表演调度 Skill',
        category: 'performance',
        description: '把人物情绪翻译成呼吸、视线和走位。',
        prompt: '输出演员气息、节奏、眼神、手部动作和走位关系。',
        applicableScenes: ['表演指导', '演员调度'],
        inputRequirements: ['人物目标', '情绪变化', '场景空间'],
        analysisMethods: ['先拆情绪层次', '再设计呼吸和走位'],
        outputFormats: ['表演动作', '走位路径', '镜头关系'],
        promptTemplate: 'Performance / Blocking / Pace / Continuity',
        qualityStandards: ['呼吸可表演', '走位终点明确'],
        negativeExamples: ['不要只写情绪饱满', '不要让演员无目的走动'],
        createdBy: 'user_001'
      }
    });

    const initialVersions = await app.inject({
      method: 'GET',
      url: `/api/skills/${created.json().skillId}/versions`
    });

    expect(initialVersions.statusCode).toBe(200);
    expect(initialVersions.json()).toHaveLength(1);
    expect(initialVersions.json()[0]).toMatchObject({
      skillId: created.json().skillId,
      workspaceId: 'workspace_001',
      version: 1,
      name: '表演调度 Skill',
      changeReason: 'created',
      createdBy: 'user_001',
      applicableScenes: expect.arrayContaining(['表演指导']),
      inputRequirements: expect.arrayContaining(['情绪变化']),
      promptTemplate: expect.stringContaining('Performance'),
      negativeExamples: expect.arrayContaining(['不要只写情绪饱满'])
    });

    const optimized = await app.inject({
      method: 'POST',
      url: `/api/skills/${created.json().skillId}/optimize`,
      payload: {
        sampleInput: '角色听见门外钥匙声，必须通过呼吸、视线和身体重量变化暴露防御反应。'
      }
    });

    expect(optimized.statusCode).toBe(200);
    expect(optimized.json().skill.version).toBe(2);
    expect(optimized.json().skillVersion).toMatchObject({
      skillId: created.json().skillId,
      version: 2,
      changeReason: 'optimized',
      createdBy: 'user_001',
      outputFormats: expect.arrayContaining(['走位路径']),
      qualityStandards: expect.arrayContaining(['走位终点明确']),
      negativeExamples: expect.arrayContaining(['不要只写情绪饱满'])
    });

    const versions = await app.inject({
      method: 'GET',
      url: `/api/skills/${created.json().skillId}/versions`
    });

    expect(versions.statusCode).toBe(200);
    expect(versions.json()).toHaveLength(2);
    expect(versions.json().map((version: { version: number }) => version.version)).toEqual([2, 1]);
    expect(versions.json()[0].prompt).toContain('质量标准');
    expect(versions.json()[0].promptTemplate).toContain('Performance');
  });
});
