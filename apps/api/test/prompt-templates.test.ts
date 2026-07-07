import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('prompt templates', () => {
  it('lists active prompt templates for final shot prompt generation', async () => {
    const app = createServer({ useMemoryStore: true });

    const response = await app.inject({
      method: 'GET',
      url: '/api/prompt-templates?taskType=prompt_package&status=active'
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          promptTemplateId: 'template_prompt_package_v1',
          name: '镜头完整提示词模板',
          category: 'prompt_package',
          taskType: 'prompt_package',
          targetModelFamily: 'text_to_video_prompt_package',
          variables: expect.arrayContaining(['subject', 'performance', 'camera', 'negativePrompt']),
          qualityCriteria: expect.arrayContaining(['真实光源', '动作终点明确']),
          status: 'active',
          version: 1
        })
      ])
    );
    expect(response.json()[0].templateText).toContain('Subject / 主体');
  });

  it('filters prompt templates by model family', async () => {
    const app = createServer({ useMemoryStore: true });

    const response = await app.inject({
      method: 'GET',
      url: '/api/prompt-templates?taskType=prompt_package&targetModelFamily=text_to_video_prompt_package'
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveLength(1);
    expect(response.json()[0]).toMatchObject({
      promptTemplateId: 'template_prompt_package_v1',
      targetModelFamily: 'text_to_video_prompt_package'
    });
  });
});
