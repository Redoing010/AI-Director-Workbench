import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('generated prompt history', () => {
  it('saves and lists generated prompts for a project history', async () => {
    const app = createServer({ useMemoryStore: true });
    const saveResponse = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/generated-prompts',
      payload: {
        workspaceId: 'workspace_001',
        createdBy: 'user_001',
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
        skillIds: ['skill_actor_blocking', 'skill_camera_light_axis'],
        lockedPromptFields: ['subject', 'camera'],
        versionSource: 'manual_edit',
        editedFromPromptPackageId: 'prompt_shot_001',
        editedPromptFields: ['subject', 'camera'],
        editSummary: ['Subject / 主体：门前人物 -> 门前人物和门把手'],
        qaReportId: 'qa_prompt_001',
        qaSummary: [
          {
            ruleCode: 'video_prompt_fields_complete',
            title: 'Final video prompt fields are complete',
            result: 'pass',
            severity: 'low'
          }
        ],
        qaStatus: 'pending'
      }
    });

    expect(saveResponse.statusCode).toBe(201);
    expect(saveResponse.json()).toMatchObject({
      generatedPromptId: 'generated_prompt_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      generationRunId: 'run_prompt_001',
      providerId: 'deepseek',
      modelName: 'deepseek-v3',
      qaStatus: 'pending',
      deliveryStatus: 'draft',
      qaReportId: 'qa_prompt_001',
      qaSummary: [
        expect.objectContaining({
          ruleCode: 'video_prompt_fields_complete',
          result: 'pass'
        })
      ],
      skillIds: ['skill_actor_blocking', 'skill_camera_light_axis'],
      lockedPromptFields: ['subject', 'camera'],
      versionSource: 'manual_edit',
      editedFromPromptPackageId: 'prompt_shot_001',
      editedPromptFields: ['subject', 'camera'],
      editSummary: ['Subject / 主体：门前人物 -> 门前人物和门把手'],
      chinesePrompt: expect.stringContaining('Subject / 主体')
    });
    expect(Number.isNaN(Date.parse(saveResponse.json().createdAt))).toBe(false);
    expect(saveResponse.json().createdAt).not.toBe('2026-07-05T00:00:00.000Z');

    const listResponse = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/generated-prompts?workspaceId=workspace_001'
    });

    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.json()).toHaveLength(1);
    expect(listResponse.json()[0]).toMatchObject({
      generatedPromptId: 'generated_prompt_1',
      promptPackageId: 'prompt_shot_001',
      generationRunId: 'run_prompt_001',
      deliveryStatus: 'draft',
      qaReportId: 'qa_prompt_001',
      qaSummary: [
        expect.objectContaining({
          ruleCode: 'video_prompt_fields_complete',
          result: 'pass'
        })
      ],
      skillIds: ['skill_actor_blocking', 'skill_camera_light_axis'],
      lockedPromptFields: ['subject', 'camera'],
      versionSource: 'manual_edit',
      editedFromPromptPackageId: 'prompt_shot_001',
      editedPromptFields: ['subject', 'camera'],
      editSummary: ['Subject / 主体：门前人物 -> 门前人物和门把手'],
      modelFormats: [
        {
          format: 'kling',
          label: 'Kling 风格'
        }
      ]
    });
  });

  it('marks passed generated prompts as final versions', async () => {
    const app = createServer({ useMemoryStore: true });
    const saveResponse = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/generated-prompts',
      payload: {
        workspaceId: 'workspace_001',
        createdBy: 'user_001',
        shotId: 'shot_002',
        promptPackageId: 'prompt_shot_002',
        generationRunId: 'run_prompt_002',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        targetModelFamily: 'text_to_video_prompt_package',
        chinesePrompt: '【完整提示词｜shot_002】\nSubject / 主体：硬币和袖口。',
        modelFormats: [],
        qaStatus: 'passed'
      }
    });

    expect(saveResponse.statusCode).toBe(201);
    expect(saveResponse.json()).toMatchObject({
      generatedPromptId: 'generated_prompt_1',
      qaStatus: 'passed',
      deliveryStatus: 'final'
    });
  });
});
