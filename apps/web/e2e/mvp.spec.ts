import { expect, type Locator, type Page, test } from '@playwright/test';
import { buildDefaultDirectorWorkspaceShots, sampleShotPackage } from '@aidir/core';

const realApiBaseUrl = 'http://127.0.0.1:3211';

const professionalAdviceE2e = {
  screenwriting: ['明确角色此刻想要什么、被什么阻碍，并把冲突落到一个可见动作终点。'],
  directing: ['镜头只保留一个主要动作，让观众看见情绪从压住到暴露的变化。'],
  cinematography: ['先确定光源方向和银幕方向，再选择推进、横移或静止观察。'],
  performance: ['用呼吸、视线停顿、手部微动作表达压力，不用解释性台词。'],
  storyboard: ['补充起幅、止幅、景别、运动路径、剪辑点和动作终点。'],
  aiVideo: ['把主体、动作、镜头、光源、空间、节奏、负面约束拆成稳定字段。']
};

function promptQaReport(promptPackageId: string) {
  return {
    qaReportId: `qa_${promptPackageId}`,
    targetType: 'prompt_package',
    targetId: promptPackageId,
    status: 'passed',
    checks: [
      {
        ruleCode: 'video_prompt_fields_complete',
        title: 'Final video prompt fields are complete',
        result: 'pass',
        severity: 'low',
        evidence: 'All required final prompt fields are filled',
        suggestion: 'No action required'
      },
      {
        ruleCode: 'video_prompt_fields_specific',
        title: 'Final video prompt fields are specific and executable',
        result: 'pass',
        severity: 'low',
        evidence: 'Core prompt fields contain executable production detail',
        suggestion: 'No action required'
      }
    ],
    createdAt: '2026-07-05T00:00:00.000Z'
  };
}

async function selectNativeOption(locator: Locator, value: string) {
  await locator.evaluate((element, nextValue) => {
    const select = element as HTMLSelectElement;
    select.value = nextValue;
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

async function mockAnalysisResults(page: Page, projectId: string, results: unknown[] = []) {
  await page.route(`**/api/projects/${projectId}/analysis-results**`, async (route) => {
    expect(route.request().method()).toBe('GET');

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(results)
    });
  });
}

test('shows the Chinese director production workspace', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-write'], { origin: 'http://127.0.0.1:3209' });
  const exportedPromptFormats: string[] = [];
  await page.route('**/api/user-preferences?workspaceId=workspace_demo&userId=user_demo', async (route) => {
    expect(route.request().method()).toBe('GET');

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        userPreferenceId: 'pref_workspace_demo_user_demo',
        workspaceId: 'workspace_demo',
        userId: 'user_demo',
        locale: 'zh-CN',
        defaultProviderId: 'openai',
        defaultModelName: 'gpt-5.4',
        defaultPromptFormat: 'kling',
        settings: {},
        createdAt: '2026-07-05T00:00:00.000Z',
        updatedAt: '2026-07-05T00:00:00.000Z'
      })
    });
  });
  await mockAnalysisResults(page, 'project_demo', [
    {
      analysisResultId: 'analysis_result_e2e_existing',
      workspaceId: 'workspace_demo',
      projectId: 'project_demo',
      inputSnapshotId: 'snapshot_existing',
      generationRunId: 'run_existing_analysis',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      inputKind: 'script',
      summary: '已有剧本分析历史。',
      problems: ['缺少镜头终点'],
      missingInfo: ['缺少轴线'],
      suggestions: ['把动作压缩为单镜头。'],
      professionalAdvice: professionalAdviceE2e,
      skillIds: ['skill_script_diagnosis'],
      skillMatches: [],
      copyReadyPrompt: '已有稳定提示词。',
      createdBy: 'user_demo',
      createdAt: '2026-07-05T00:00:00.000Z'
    }
  ]);
  await page.route('**/api/projects/project_demo/shots**', async (route) => {
    expect(route.request().method()).toBe('GET');

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(
        buildDefaultDirectorWorkspaceShots().map((shot) => ({
          workspaceId: 'workspace_demo',
          projectId: 'project_demo',
          ...shot
        }))
      )
    });
  });
  await page.route('**/api/shots/shot_001/generate-package', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.inputSnapshotId).toBe('input_content_e2e_prompt_shot_001');

    await route.fulfill({
      status: 202,
      contentType: 'application/json',
      body: JSON.stringify({
        jobId: 'job_e2e_package',
        status: 'queued',
        generationRunId: 'run_e2e_package',
        inputHash: 'input_hash',
        outputHash: 'output_hash',
        package: {
          ...sampleShotPackage,
          shotId: 'shot_001',
          sections: {
            ...sampleShotPackage.sections,
            directorAnalysis: {
              ...sampleShotPackage.sections.directorAnalysis,
              content: 'API E2E 生成镜头必须表现角色听见钥匙声后的防御反应。'
            }
          }
        }
      })
    });
  });
  await page.route('**/api/shots/shot_001/final-prompt', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.inputSnapshotId).toBe('input_content_e2e_prompt_shot_001');

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        jobId: 'job_e2e_prompt',
        generationRunId: 'run_e2e_prompt',
        inputHash: 'prompt_input_hash',
        outputHash: 'prompt_output_hash',
        promptPackage: {
          promptPackageId: 'prompt_shot_001',
          shotId: 'shot_001',
          targetModelFamily: 'text_to_video_prompt_package',
          targetModelName: 'gpt-5.4',
          chinesePrompt:
            '【完整提示词｜shot_001】\nAPI E2E 生成镜头必须表现角色听见钥匙声后的防御反应。\nSubject / 主体：门前人物与钥匙声压力。\nCamera / 摄影机运动：中近景缓慢推进，停在触门前。\nNegative Prompt / 避免项：禁止无动机光源。',
          videoPromptFields: {
            subject: '门前人物与钥匙声压力。',
            character: '当前镜头主要人物。',
            action: '角色在门前停顿。',
            performance: '压住呼吸，视线下落。',
            blocking: '门保持画面右侧。',
            camera: '中近景缓慢推进，停在触门前。',
            shotType: '中近景',
            lens: '自然透视。',
            lighting: '窗光来自画左。',
            environment: '门前走廊。',
            mood: '被钥匙声触发的防御反应。',
            visualStyle: '写实电影质感。',
            pace: '慢到中速。',
            continuity: '保持轴线。',
            negativePrompt: '禁止无动机光源。',
            modelSpecificNotes: '保持单镜头。'
          },
          modelFormats: [
            {
              format: 'general',
              label: '通用视频提示词',
              prompt: '通用：API E2E 生成镜头必须表现角色听见钥匙声后的防御反应。',
              notes: ['通用格式']
            },
            {
              format: 'kling',
              label: 'Kling 风格',
              prompt: '【Kling 风格】API E2E 生成镜头必须表现角色听见钥匙声后的防御反应。',
              notes: ['强调单镜头']
            },
            {
              format: 'sora',
              label: 'Sora 风格',
              prompt: '【Sora 风格】A coherent single cinematic shot showing the defensive reaction.',
              notes: ['强调空间连续性']
            }
          ],
          englishStableFields: {},
          negativePrompt: '禁止无动机光源。',
          continuityConstraints: ['保持轴线。'],
          cameraConstraints: ['一个主要摄影运动。'],
          lightingConstraints: ['真实光源。'],
          actorConstraints: ['气息与视线变化。'],
          forbiddenElements: ['禁止无动机光源。'],
          seedHint: 'snapshot:input_content_e2e_prompt_shot_001',
          adapterVersion: 'prompt-package-v1',
          qaStatus: 'pending'
        },
        promptQaReport: promptQaReport('prompt_shot_001'),
        generatedPrompt: {
          generatedPromptId: 'generated_prompt_e2e_1'
        }
      })
    });
  });
  await page.route('**/api/projects/project_demo/shots/*/execution-packages', async (route) => {
    const body = route.request().postDataJSON();
    const shotId = body.sourceShot?.shotId ?? 'shot_001';

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        executionPackageId: `execution_package_${shotId}`,
        workspaceId: body.workspaceId,
        projectId: 'project_demo',
        shotId,
        sourceShot: body.sourceShot,
        directorIntelligence: body.directorIntelligence,
        executionNotes: body.executionNotes,
        continuityNotes: body.continuityNotes,
        qaStatus: body.qaStatus,
        createdAt: '2026-07-07T00:00:00.000Z',
        updatedAt: '2026-07-07T00:00:00.000Z'
      })
    });
  });
  await page.route('**/api/projects/project_demo/shots/*/model-prompt-packages', async (route) => {
    const body = route.request().postDataJSON();
    const shotId = route.request().url().includes('shot_002') ? 'shot_002' : 'shot_001';

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        modelPromptPackageId: `model_prompt_package_${shotId}`,
        workspaceId: body.workspaceId,
        projectId: 'project_demo',
        shotId,
        executionPackageId: body.executionPackageId,
        modelName: body.modelName,
        promptFields: body.promptFields,
        finalPrompt: body.finalPrompt,
        negativePrompt: body.negativePrompt,
        modelNotes: body.modelNotes,
        compilerVersion: body.compilerVersion,
        qaWarnings: body.qaWarnings,
        createdAt: '2026-07-07T00:00:00.000Z',
        updatedAt: '2026-07-07T00:00:00.000Z'
      })
    });
  });
  await page.route('**/api/generation-runs', async (route) => {
    const body = route.request().postDataJSON();
    const generationRunId =
      body.modelPromptPackageId === 'model_prompt_package_shot_002' ? 'run_e2e_phase2_shot_002' : 'run_e2e_phase2';

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        generationRunId,
        ...body
      })
    });
  });
  await page.route('**/api/generated-prompts', async (route) => {
    const body = route.request().postDataJSON();
    const generatedPromptId =
      body.modelPromptPackageId === 'model_prompt_package_shot_002'
        ? 'generated_prompt_2'
        : 'generated_prompt_1';

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        generatedPromptId,
        ...body
      })
    });
  });
  await page.route('**/api/shots/shot_001/prompt-package/export', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.promptPackage.promptPackageId).toContain('prompt_shot_001');
    expect(body.promptPackage.chinesePrompt).toContain('API E2E 生成镜头必须表现角色听见钥匙声后的防御反应');
    exportedPromptFormats.push(body.format);

    if (body.format === 'json') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          promptPackageId: body.promptPackage.promptPackageId,
          shotId: body.promptPackage.shotId
        })
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'text/markdown',
      body: `# 最终完整提示词 ${body.promptPackage.promptPackageId}\n\nSubject / 主体：门前人物与钥匙声压力。`
    });
  });
  await page.route('**/api/shots/shot_002/generate-package', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.shot.shotId).toBe('shot_002');
    expect(body.shot.primaryAction).toContain('硬币滚落');
    expect(body.scriptExcerpt).toContain('硬币撞击地面');
    expect(body.inputSnapshotId).toBe('input_content_e2e_prompt_shot_002');

    await route.fulfill({
      status: 202,
      contentType: 'application/json',
      body: JSON.stringify({
        jobId: 'job_e2e_package_shot_002',
        status: 'queued',
        generationRunId: 'run_e2e_package_shot_002',
        inputHash: 'input_hash_shot_002',
        outputHash: 'output_hash_shot_002',
        package: {
          ...sampleShotPackage,
          shotId: 'shot_002',
          sections: {
            ...sampleShotPackage.sections,
            directorAnalysis: {
              ...sampleShotPackage.sections.directorAnalysis,
              content: '硬币落地让人物失去控制，观众必须看见隐藏信息变成可听见的证据。'
            },
            actorBlocking: {
              ...sampleShotPackage.sections.actorBlocking,
              content: '演员冻结呼吸并压住袖口，视线追随硬币停住。'
            },
            cameraPlan: {
              ...sampleShotPackage.sections.cameraPlan,
              content: '低机位近景跟随硬币滚动半步，再抬到人物僵住的手部。'
            }
          }
        }
      })
    });
  });
  await page.route('**/api/shots/shot_002/final-prompt', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.parameters.sourceGenerationRunId).toBe('run_e2e_package_shot_002');
    expect(body.inputSnapshotId).toBe('input_content_e2e_prompt_shot_002');

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        jobId: 'job_e2e_prompt_shot_002',
        generationRunId: 'run_e2e_prompt_shot_002',
        inputHash: 'prompt_input_hash_shot_002',
        outputHash: 'prompt_output_hash_shot_002',
        promptPackage: {
          promptPackageId: 'prompt_shot_002',
          shotId: 'shot_002',
          targetModelFamily: 'text_to_video_prompt_package',
          targetModelName: 'gpt-5.4',
          chinesePrompt:
            '【完整提示词｜shot_002】\n硬币落地让人物失去控制，观众必须看见隐藏信息变成可听见的证据。\nSubject / 主体：硬币、袖口与人物冻结反应。\nCamera / 摄影机运动：低机位近景跟随硬币滚动半步。\nNegative Prompt / 避免项：禁止无动机光源。',
          videoPromptFields: {
            subject: '硬币、袖口与人物冻结反应。',
            character: '当前镜头主要人物。',
            action: '硬币滚落后人物压住袖口。',
            performance: '冻结呼吸，眼神追随硬币。',
            blocking: '人物在画左，硬币停在画面右下。',
            camera: '低机位近景跟随硬币滚动半步。',
            shotType: '近景',
            lens: '自然透视。',
            lighting: '走廊顶灯和地面反射。',
            environment: '空走廊地面。',
            mood: '隐藏信息被暴露。',
            visualStyle: '写实电影质感。',
            pace: '慢到中速。',
            continuity: '保持左右轴线。',
            negativePrompt: '禁止无动机光源。',
            modelSpecificNotes: '保持单镜头。'
          },
          modelFormats: [
            {
              format: 'general',
              label: '通用视频提示词',
              prompt: '通用：硬币落地让人物失去控制。',
              notes: ['通用格式']
            },
            {
              format: 'kling',
              label: 'Kling 风格',
              prompt: '【Kling 风格】硬币落地让人物失去控制。',
              notes: ['强调单镜头']
            },
            {
              format: 'sora',
              label: 'Sora 风格',
              prompt: '【Sora 风格】A coherent single cinematic shot of the coin exposing the secret.',
              notes: ['强调空间连续性']
            }
          ],
          englishStableFields: {},
          negativePrompt: '禁止无动机光源。',
          continuityConstraints: ['保持轴线。'],
          cameraConstraints: ['一个主要摄影运动。'],
          lightingConstraints: ['真实光源。'],
          actorConstraints: ['气息与视线变化。'],
          forbiddenElements: ['禁止无动机光源。'],
          seedHint: 'snapshot:input_content_e2e_prompt_shot_002',
          adapterVersion: 'prompt-package-v1',
          qaStatus: 'pending'
        },
        promptQaReport: promptQaReport('prompt_shot_002'),
        generatedPrompt: {
          generatedPromptId: 'generated_prompt_e2e_shot_002'
        }
      })
    });
  });
  await page.route('**/api/projects/project_demo/generated-prompts**', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            generatedPromptId: 'generated_prompt_e2e_existing',
            workspaceId: 'workspace_demo',
            projectId: 'project_demo',
            shotId: 'shot_001',
            promptPackageId: 'prompt_existing',
            generationRunId: 'run_existing',
            providerId: 'openai',
            modelName: 'gpt-5.4',
            targetModelFamily: 'text_to_video_prompt_package',
            chinesePrompt: '已有历史版本：门前停顿。',
            modelFormats: [],
            qaStatus: 'passed',
            createdBy: 'user_demo',
            createdAt: '2026-07-05T00:00:00.000Z'
          }
        ])
      });
      return;
    }

    const body = route.request().postDataJSON();
    const generatedPromptId =
      body.generationRunId === 'run_e2e_intake_analysis'
        ? 'generated_prompt_e2e_intake'
        : body.generationRunId === 'run_e2e_prompt_shot_002'
          ? 'generated_prompt_e2e_shot_002'
        : 'generated_prompt_e2e_1';

    if (body.generationRunId === 'run_e2e_intake_analysis') {
      expect(body.promptPackageId).toBe('prompt_intake_shot_001');
      expect(body.chinesePrompt).toContain('Subject / 主体：雨夜空办公室里的女主和辞职信。');
    } else if (body.generationRunId === 'run_e2e_prompt_shot_002') {
      expect(body.shotId).toBe('shot_002');
      expect(body.chinesePrompt).toContain('硬币落地让人物失去控制');
    } else {
      expect(body.generationRunId).toBe('run_e2e_prompt');
      expect(body.chinesePrompt).toContain('API E2E 生成镜头必须表现角色听见钥匙声后的防御反应');
    }

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        generatedPromptId,
        projectId: 'project_demo',
        ...body
      })
    });
  });
  await page.route('**/api/projects/project_demo/input-contents', async (route) => {
    const body = route.request().postDataJSON();
    expect(route.request().method()).toBe('POST');

    if (body.metadata?.source === 'shot_final_prompt') {
      expect(body).toMatchObject({
        workspaceId: 'workspace_demo',
        createdBy: 'user_demo',
        contentKind: 'storyboard',
        title: `当前镜头生成依据 · ${body.metadata.shotId}`,
        metadata: {
          providerId: 'openai',
          modelName: 'gpt-5.4',
          source: 'shot_final_prompt'
        }
      });
      expect(body.rawText).toContain(`镜头ID：${body.metadata.shotId}`);

      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          inputContentId: `input_content_e2e_prompt_${body.metadata.shotId}`,
          workspaceId: 'workspace_demo',
          projectId: 'project_demo',
          contentKind: 'storyboard',
          title: body.title,
          rawText: body.rawText,
          metadata: body.metadata,
          analysisStatus: 'pending',
          createdBy: 'user_demo',
          createdAt: '2026-07-05T00:00:00.000Z',
          updatedAt: '2026-07-05T00:00:00.000Z'
        })
      });
      return;
    }

    expect(body).toMatchObject({
      workspaceId: 'workspace_demo',
      createdBy: 'user_demo',
      contentKind: 'storyboard',
      title: '内容输入 · shot_001',
      metadata: {
        shotId: 'shot_001',
        targetModel: 'gpt-5.4',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        source: 'director_workspace'
      }
    });
    expect(body.rawText).toContain('镜头1');

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        inputContentId: 'input_content_e2e_1',
        workspaceId: 'workspace_demo',
        projectId: 'project_demo',
        contentKind: 'storyboard',
        title: '内容输入 · shot_001',
        rawText: body.rawText,
        metadata: body.metadata,
        analysisStatus: 'pending',
        createdBy: 'user_demo',
        createdAt: '2026-07-05T00:00:00.000Z',
        updatedAt: '2026-07-05T00:00:00.000Z'
      })
    });
  });
  await page.route('**/api/intake/analyze', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.workspaceId).toBe('workspace_demo');
    expect(body.projectId).toBe('project_demo');
    expect(body.text).toContain('镜头1');
    expect(body.targetModel).toBe('gpt-5.4');
    expect(body.providerId).toBe('openai');
    expect(body.modelName).toBe('gpt-5.4');
    expect(body.inputSnapshotId).toBe('input_content_e2e_1');
    expect(body.parameters).toMatchObject({
      workflow: 'creative_intake_analysis',
      source: 'director_workspace'
    });

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        inputKind: 'storyboard',
        targetModel: 'gpt-5.4',
        structure: {
          storyPremise: '女主在雨夜办公室发现辞职信。',
          theme: '被压住的决定成为可见证据。',
          characters: ['女主'],
          conflict: '女主必须面对被隐藏的离职决定。',
          scene: '雨夜空办公室',
          emotion: '压抑、悬疑',
          actions: ['发现桌上的辞职信'],
          camera: '慢慢推进'
        },
        diagnosis: {
          problems: ['人物目标和阻碍还不够明确'],
          missingInfo: ['缺少明确的镜头终点', '缺少轴线和银幕方向'],
          suggestions: ['把本镜头压缩为一个主要动作。']
        },
        skillMatches: [
          {
            skillId: 'skill_storyboard_analysis',
            name: '分镜分析 Skill',
            category: 'storyboard',
            reason: '输入包含镜头或分镜语言。',
            confidence: 0.93
          },
          {
            skillId: 'skill_ai_video_prompt',
            name: 'AI视频提示词 Skill',
            category: 'prompt',
            reason: '最终输出需要稳定、字段化提示词。',
            confidence: 0.86
          }
        ],
        stableVideoPrompt: {
          subject: '雨夜空办公室里的女主和辞职信。',
          character: '女主',
          action: '发现桌上的辞职信',
          performance: '压住呼吸，视线停在纸面。',
          blocking: '女主从门口走到桌前。',
          camera: '慢慢推进',
          shotType: '中景',
          lens: '自然透视。',
          lighting: '冷色窗光。',
          environment: '雨夜空办公室',
          mood: '压抑、悬疑',
          visualStyle: '写实电影质感。',
          pace: '慢到中速。',
          continuity: '保持轴线。',
          negativePrompt: '禁止无动机光源。',
          modelSpecificNotes: '保持单镜头。'
        },
        copyReadyPrompt:
          '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nCamera / 摄影机运动：慢慢推进\nNegative Prompt / 避免项：禁止无动机光源。',
        generationRun: {
          generationRunId: 'run_e2e_intake_analysis',
          workspaceId: 'workspace_demo',
          projectId: 'project_demo',
          targetType: 'creative_intake',
          targetId: 'input_content_e2e_1',
          taskType: 'creative_intake_analysis',
          providerId: 'openai',
          modelName: 'gpt-5.4',
          promptTemplateId: 'creative-intake-analysis-v1',
          inputSnapshotId: 'input_content_e2e_1',
          skillIds: ['skill_storyboard_analysis', 'skill_ai_video_prompt'],
          parameters: {
            workflow: 'creative_intake_analysis',
            source: 'director_workspace'
          },
          inputHash: 'input_hash',
          outputHash: 'output_hash',
          status: 'succeeded',
          tokenInput: 42,
          tokenOutput: 120,
          estimatedCost: 0,
          latencyMs: 3,
          createdBy: 'user_demo'
        },
        analysisResult: {
          analysisResultId: 'analysis_result_e2e_intake',
          workspaceId: 'workspace_demo',
          projectId: 'project_demo',
          inputSnapshotId: 'input_content_e2e_1',
          generationRunId: 'run_e2e_intake_analysis',
          providerId: 'openai',
          modelName: 'gpt-5.4',
          inputKind: 'storyboard',
          summary: '女主在雨夜办公室发现辞职信。',
          problems: ['人物目标和阻碍还不够明确'],
          missingInfo: ['缺少明确的镜头终点', '缺少轴线和银幕方向'],
          suggestions: ['把本镜头压缩为一个主要动作。'],
          professionalAdvice: professionalAdviceE2e,
          skillIds: ['skill_storyboard_analysis', 'skill_ai_video_prompt'],
          skillMatches: [
            {
              skillId: 'skill_storyboard_analysis',
              name: '分镜分析 Skill',
              category: 'storyboard',
              reason: '输入包含镜头或分镜语言。',
              confidence: 0.93
            }
          ],
          copyReadyPrompt:
            '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nCamera / 摄影机运动：慢慢推进\nNegative Prompt / 避免项：禁止无动机光源。',
          createdBy: 'user_demo',
          createdAt: '2026-07-05T00:00:00.000Z'
        }
      })
    });
  });

  await page.goto('/projects/demo');

  await expect(page.getByLabel('导演制片工作区').getByRole('button', { name: '导演制片' })).toBeVisible();
  await expect(page.getByLabel('导演制片工作区').getByRole('heading', { name: '剧本依据' })).toBeVisible();
  await expect(page.getByText('通用模型')).toBeVisible();
  await expect(page.getByLabel('镜头治理栏').getByRole('heading', { name: 'generation_run', exact: true })).toBeVisible();
  await expect(
    page.getByLabel('当前镜头完整提示词出口').getByRole('heading', { name: '最后一步：根据当前镜头输出完整提示词' })
  ).toBeVisible();
  await expect(page.getByLabel('当前镜头完整提示词出口').getByText(/不生成图片或视频/)).toBeVisible();
  await expect(
    page.getByLabel('镜头最终提示词交付').getByRole('heading', { name: '最后根据镜头输出完整提示词' })
  ).toBeVisible();
  await expect(page.getByText('复制提示词')).toBeVisible();
  await expect(page.getByLabel('提示词历史版本').getByText('generated_prompt_e2e_existing')).toBeVisible();
  await expect(page.getByLabel('分析历史版本').getByText('analysis_result_e2e_existing')).toBeVisible();
  await page.getByRole('button', { name: '查看分析 analysis_result_e2e_existing' }).click();
  await expect(page.getByLabel('分析历史详情').getByText('输入快照：snapshot_existing')).toBeVisible();
  await expect(page.getByLabel('分析历史详情').getByText('generation_run：run_existing_analysis')).toBeVisible();
  await expect(page.getByLabel('分析历史详情').getByText('表演指导')).toBeVisible();
  await expect(page.getByLabel('分析历史详情').getByText(/用呼吸、视线停顿、手部微动作/)).toBeVisible();
  await expect(page.getByText('视频提示词生成区')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kling 风格' })).toBeVisible();
  const fieldSummary = page.getByLabel('当前镜头字段化完整提示词');
  const finalPromptBody = page.getByLabel('最终完整提示词').locator('pre').first();
  await expect(fieldSummary.getByText('Subject / 主体')).toBeVisible();
  await expect(fieldSummary.getByText('Negative Prompt / 避免项')).toBeVisible();
  await page
    .getByLabel('创作内容输入')
    .fill('镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。镜头慢慢推进。');
  await page.getByRole('button', { name: '分析输入' }).click();
  await expect(page.getByLabel('输入分析结果').getByText('分镜/镜头描述')).toBeVisible();
  await expect(page.getByLabel('输入分析结果').getByText('分镜分析 Skill')).toBeVisible();
  await expect(page.getByText(/【稳定视频提示词】/)).toBeVisible();
  await expect(page.getByLabel('输入分析结果').getByText(/雨夜空办公室里的女主和辞职信/)).toBeVisible();
  await expect(page.getByLabel('最终完整提示词').getByText(/镜头目的：女主在雨夜办公室发现辞职信。/)).toBeVisible();
  await expect(
    page.getByLabel('最终完整提示词').getByText(/Subject \/ 主体：雨夜空办公室里的女主和辞职信。/)
  ).toBeVisible();
  await expect(page.getByText('已根据输入分析输出完整提示词')).toBeVisible();
  await expect(page.getByLabel('镜头治理栏').getByText('generation_run：run_e2e_intake_analysis')).toBeVisible();
  await expect(page.getByLabel('镜头治理栏').locator('p', { hasText: 'analysis_result_e2e_intake' })).toBeVisible();
  await expect(page.getByLabel('分析历史版本').getByText('analysis_result_e2e_intake')).toBeVisible();
  await expect(page.getByText('已保存分析历史')).toBeVisible();
  await expect(
    page.getByLabel('镜头最终提示词交付').getByText('交付ID：generated_prompt_e2e_intake')
  ).toBeVisible();
  await page.getByRole('button', { name: 'Sora 风格' }).click();
  await expect(page.getByText(/【Sora 风格】/)).toBeVisible();
  await expect(page.getByText(/A coherent single cinematic shot/)).toBeVisible();
  await page.getByLabel('镜头最终提示词交付').getByRole('button', { name: '生成完整提示词', exact: true }).click();
  await expect(finalPromptBody).toContainText('API E2E 生成镜头必须表现角色听见钥匙声后的防御反应');
  await expect(page.getByLabel('最终提示词QA明细').getByText('Final video prompt fields are complete')).toBeVisible();
  await expect(
    page.getByLabel('最终提示词QA明细').getByText('Final video prompt fields are specific and executable')
  ).toBeVisible();
  await expect(page.getByText('run_e2e_prompt').first()).toBeVisible();
  await expect(page.getByLabel('镜头最终提示词交付').getByText(/交付ID：generated_prompt_\d+/)).toBeVisible();
  await expect(page.getByLabel('镜头执行包').getByText('当前镜头主产物')).toBeVisible();
  await expect(page.getByLabel('镜头执行包').getByText('execution_package_shot_001')).toBeVisible();
  await expect(page.getByLabel('镜头执行包').getByText('model_prompt_package_shot_001')).toBeVisible();
  await page.getByRole('button', { name: '复制提示词' }).click();
  await expect(page.getByText('已复制')).toBeVisible();
  await page.getByRole('button', { name: '导出 Markdown' }).click();
  await expect(page.getByLabel('完整提示词导出预览').getByText('Markdown 已导出')).toBeVisible();
  await expect(page.getByLabel('完整提示词导出预览').getByText(/# 最终完整提示词 prompt_shot_001/)).toBeVisible();
  const promptDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: '下载导出文件' }).click();
  await expect.poll(async () => (await promptDownload).suggestedFilename()).toBe('prompt_shot_001.md');
  await page.getByRole('button', { name: '导出 JSON' }).click();
  await expect(page.getByLabel('完整提示词导出预览').getByText('JSON 已导出')).toBeVisible();
  await expect(page.getByLabel('完整提示词导出预览').getByText(/"promptPackageId":"prompt_shot_001"/)).toBeVisible();
  expect(exportedPromptFormats).toEqual(['markdown', 'json']);
  await page.getByRole('button', { name: 'S01-02 硬币落地' }).click();
  await expect(finalPromptBody).toContainText('【完整提示词｜shot_002】');
  await expect(finalPromptBody).toContainText('硬币落地让人物失去控制');
  await page.getByLabel('镜头最终提示词交付').getByRole('button', { name: '生成完整提示词', exact: true }).click();
  await expect(finalPromptBody).toContainText('低机位近景跟随硬币滚动半步');
  await expect(page.getByLabel('镜头最终提示词交付').getByText(/交付ID：generated_prompt_\d+/)).toBeVisible();
});

test('imports a script through the real API and outputs a copy-ready final prompt from the parsed shot', async ({
  page,
  request
}) => {
  await page.context().grantPermissions(['clipboard-write'], { origin: 'http://127.0.0.1:3209' });
  const uniqueSuffix = `script_e2e_${test.info().workerIndex}_${Date.now()}`;
  const workspaceId = `workspace_${uniqueSuffix}`;
  const projectResponse = await request.post(`${realApiBaseUrl}/api/projects`, {
    data: {
      workspaceId,
      title: '真实链路剧本导入项目',
      logline: '验证剧本导入、镜头解析和最终提示词交付。',
      projectType: '电影短片',
      visualStyle: '蓝白冷调写实',
      targetPlatform: 'MockProvider',
      videoDuration: '60秒',
      targetAudience: '导演组',
      defaultModel: 'mock-director-v1'
    }
  });
  expect(projectResponse.ok()).toBeTruthy();
  const project = (await projectResponse.json()) as { projectId: string };

  await page.goto(`/projects/${project.projectId}`);
  await expect(page.getByRole('heading', { name: '真实链路剧本导入项目' })).toBeVisible();
  await expect(page.getByText('项目数据已连接')).toBeVisible();

  await page.getByLabel('剧本标题').fill('真实链路片段');
  await page.getByLabel('剧本文本导入').fill(
    [
      'INT. 审讯室 - 夜',
      '女主把录音笔推到桌面中央。',
      '',
      'EXT. 天桥 - 清晨',
      '男主在风里撕掉伪造证词。'
    ].join('\n')
  );
  await page.getByRole('button', { name: '解析成镜头' }).click();

  await expect(page.getByText('已解析 2 个镜头，并刷新项目结构')).toBeVisible();
  await expect(page.getByRole('button', { name: 'S01-01 1A' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'S02-01 2A' })).toBeVisible();
  await expect(page.getByLabel('最终完整提示词').locator('pre').first()).toContainText('女主把录音笔推到桌面中央');

  await page
    .getByLabel('当前镜头完整提示词出口')
    .getByRole('button', { name: '只输出当前镜头完整提示词' })
    .click();

  const finalPromptBody = page.getByLabel('最终完整提示词').locator('pre').first();
  await expect(finalPromptBody).toContainText('【完整提示词｜shot_001】');
  await expect(finalPromptBody).toContainText('Subject / 主体');
  await expect(finalPromptBody).toContainText('女主把录音笔推到桌面中央');
  await expect(page.getByLabel('镜头最终提示词交付').getByText(/交付ID：generated_prompt_/)).toBeVisible();

  await page.getByRole('button', { name: '复制提示词' }).click();
  await expect(page.getByText('已复制')).toBeVisible();

  const historyResponse = await request.get(
    `${realApiBaseUrl}/api/projects/${project.projectId}/generated-prompts?workspaceId=${workspaceId}`
  );
  expect(historyResponse.ok()).toBeTruthy();
  const history = (await historyResponse.json()) as Array<{ chinesePrompt: string; shotId: string }>;
  expect(history[0]).toMatchObject({
    shotId: 'shot_001'
  });
  expect(history[0]?.chinesePrompt).toContain('女主把录音笔推到桌面中央');
});

test('shows the Chinese Skill library management page', async ({ page }) => {
  await page.goto('/skills');

  await expect(page.getByRole('heading', { name: 'Skill库' })).toBeVisible();
  await expect(page.getByText('搜索 Skill')).toBeVisible();
  await expect(page.getByText('评估 Skill 质量')).toBeVisible();
  await expect(page.getByText('自动优化 Skill')).toBeVisible();
  await expect(page.getByText('保存优化版本')).toBeVisible();
});

test('shows the Chinese history page with analysis and prompt records', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-write'], { origin: 'http://127.0.0.1:3209' });
  await mockAnalysisResults(page, 'project_demo', [
    {
      analysisResultId: 'analysis_result_e2e_history_page',
      workspaceId: 'workspace_demo',
      projectId: 'project_demo',
      inputSnapshotId: 'snapshot_e2e_history_page',
      generationRunId: 'run_e2e_history_analysis',
      providerId: 'openai',
      modelName: 'gpt-5.4',
      inputKind: 'storyboard',
      summary: '女主在雨夜办公室发现辞职信。',
      problems: ['人物目标和阻碍还不够明确'],
      missingInfo: ['缺少明确的镜头终点'],
      suggestions: ['把本镜头压缩为一个主要动作。'],
      professionalAdvice: professionalAdviceE2e,
      skillIds: ['skill_storyboard_analysis', 'skill_ai_video_prompt'],
      skillMatches: [],
      copyReadyPrompt:
        '【稳定视频提示词】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nNegative Prompt / 避免项：禁止无动机光源。',
      createdBy: 'user_demo',
      createdAt: '2026-07-05T00:00:00.000Z'
    }
  ]);
  await page.route('**/api/projects/project_demo/generated-prompts**', async (route) => {
    expect(route.request().method()).toBe('GET');

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          generatedPromptId: 'generated_prompt_e2e_history_page',
          workspaceId: 'workspace_demo',
          projectId: 'project_demo',
          shotId: 'shot_001',
          promptPackageId: 'prompt_e2e_history_page',
          generationRunId: 'run_e2e_history_prompt',
          providerId: 'deepseek',
          modelName: 'deepseek-v3',
          targetModelFamily: 'text_to_video_prompt_package',
          chinesePrompt:
            '【完整提示词｜shot_001】\nSubject / 主体：雨夜空办公室里的女主和辞职信。\nNegative Prompt / 避免项：禁止无动机光源。',
          modelFormats: [],
          qaStatus: 'pending',
          deliveryStatus: 'draft',
          createdBy: 'user_demo',
          createdAt: '2026-07-05T00:00:00.000Z'
        }
      ])
    });
  });

  await page.goto('/history');

  await expect(page.getByRole('heading', { name: '历史记录' })).toBeVisible();
  await expect(page.getByLabel('分析历史面板').getByText('analysis_result_e2e_history_page')).toBeVisible();
  await expect(page.getByLabel('分析历史面板').getByText('输入快照：snapshot_e2e_history_page')).toBeVisible();
  await expect(page.getByLabel('分析历史面板').getByText('generation_run：run_e2e_history_analysis')).toBeVisible();
  await expect(page.getByLabel('分析历史面板').getByText('表演指导')).toBeVisible();
  const analysisDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 Markdown analysis_result_e2e_history_page' }).click();
  await expect.poll(async () => (await analysisDownload).suggestedFilename()).toBe('analysis_result_e2e_history_page.md');
  await expect(page.getByText('已导出 analysis_result_e2e_history_page · markdown')).toBeVisible();
  await expect(page.getByLabel('提示词历史面板').getByText('generated_prompt_e2e_history_page')).toBeVisible();
  await expect(page.getByLabel('提示词历史面板').getByText(/shot_001 · deepseek \/ deepseek-v3 · pending · 草稿/)).toBeVisible();
  await page.getByRole('button', { name: '复制提示词 generated_prompt_e2e_history_page' }).click();
  await expect(page.getByText('已复制 generated_prompt_e2e_history_page')).toBeVisible();
  const historyDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 Markdown generated_prompt_e2e_history_page' }).click();
  await expect.poll(async () => (await historyDownload).suggestedFilename()).toBe('generated_prompt_e2e_history_page.md');
  await expect(page.getByText('已导出 generated_prompt_e2e_history_page · markdown')).toBeVisible();
});

test('creates a director project from the Chinese new-project entry', async ({ page }) => {
  await page.route('**/api/projects', async (route) => {
    const body = route.request().postDataJSON();
    expect(body).toEqual({
      workspaceId: 'workspace_demo',
      title: '雨夜办公室',
      logline: '女主在空办公室发现辞职信。',
      projectType: '短剧',
      visualStyle: '冷峻悬疑',
      targetPlatform: '抖音短剧',
      videoDuration: '8分钟',
      targetAudience: '悬疑短剧观众',
      defaultModel: 'Kling'
    });

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        projectId: 'project_e2e_new',
        workspaceId: 'workspace_demo',
        title: '雨夜办公室',
        logline: '女主在空办公室发现辞职信。',
        projectType: '短剧',
        visualStyle: '冷峻悬疑',
        targetPlatform: '抖音短剧',
        videoDuration: '8分钟',
        targetAudience: '悬疑短剧观众',
        defaultModel: 'Kling',
        language: 'zh-CN',
        aspectRatio: '16:9',
        productionStage: '导演制片',
        updatedAt: '2026-07-05T00:00:00.000Z'
      })
    });
  });

  await page.goto('/');

  await page.getByLabel('项目名称').fill('雨夜办公室');
  await page.getByLabel('故事一句话').fill('女主在空办公室发现辞职信。');
  await page.getByLabel('项目类型').fill('短剧');
  await page.getByLabel('风格').fill('冷峻悬疑');
  await page.getByLabel('目标平台').fill('抖音短剧');
  await page.getByLabel('视频时长').fill('8分钟');
  await page.getByLabel('目标受众').fill('悬疑短剧观众');
  await page.getByLabel('使用的视频模型').fill('Kling');
  await page.getByRole('button', { name: '创建导演项目' }).click();

  await expect(page.getByLabel('已创建项目').getByText('project_e2e_new')).toBeVisible();
  await expect(page.getByLabel('已创建项目').getByText('短剧 · 冷峻悬疑 · 抖音短剧')).toBeVisible();
  await expect(page.getByLabel('已创建项目').getByText('8分钟 · 悬疑短剧观众 · Kling')).toBeVisible();
  await expect(page.getByRole('link', { name: '进入项目' })).toHaveAttribute('href', '/projects/project_e2e_new');
});

test('loads recent projects from API and opens the selected project workspace', async ({ page }) => {
  await mockAnalysisResults(page, 'project_alive');
  await page.route('**/api/projects**', async (route) => {
    const url = new URL(route.request().url());

    if (!url.pathname.endsWith('/api/projects') || url.searchParams.get('workspaceId') !== 'workspace_demo') {
      await route.fallback();
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          projectId: 'project_alive',
          workspaceId: 'workspace_demo',
          title: 'ALIVE（生/爱）',
          logline: '一个男孩发现全世界都忘记了他的恋人。',
          language: 'zh-CN',
          aspectRatio: '16:9',
          productionStage: '导演制片',
          updatedAt: '2026-07-05T00:00:00.000Z'
        }
      ])
    });
  });
  await page.route('**/api/projects/project_alive', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        projectId: 'project_alive',
        workspaceId: 'workspace_demo',
        title: 'ALIVE（生/爱）',
        logline: '一个男孩发现全世界都忘记了他的恋人。',
        language: 'zh-CN',
        aspectRatio: '16:9',
        productionStage: '导演制片',
        updatedAt: '2026-07-05T00:00:00.000Z'
      })
    });
  });
  await page.route('**/api/projects/project_alive/shots**', async (route) => {
    expect(route.request().url()).toContain('workspaceId=workspace_demo');

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          workspaceId: 'workspace_demo',
          projectId: 'project_alive',
          sceneId: 'scene_001',
          beatId: 'beat_001',
          shotId: 'shot_001',
          navLabel: 'S01-01 1A',
          title: 'S01-01 1A',
          summary: 'INT. 咖啡馆 - 夜',
          scriptExcerpt: '男孩发现手机里所有合照都变成空座位。',
          primaryAction: '男孩发现手机里所有合照都变成空座位。',
          dramaticQuestion: '观众必须看见什么变化？',
          shotProductionPackage: {
            ...sampleShotPackage,
            shotId: 'shot_001',
            sections: {
              ...sampleShotPackage.sections,
              directorAnalysis: {
                ...sampleShotPackage.sections.directorAnalysis,
                content: '候选镜头 1A：男孩发现手机里所有合照都变成空座位。观众必须看见动作从意图变成可见证据。'
              }
            }
          }
        },
        {
          workspaceId: 'workspace_demo',
          projectId: 'project_alive',
          sceneId: 'scene_002',
          beatId: 'beat_002',
          shotId: 'shot_002',
          navLabel: 'S02-01 2A',
          title: 'S02-01 2A',
          summary: 'EXT. 海边礁石 - 黎明',
          scriptExcerpt: '男孩在潮声里把戒指放回掌心。',
          primaryAction: '男孩在潮声里把戒指放回掌心。',
          dramaticQuestion: '观众必须看见什么变化？',
          shotProductionPackage: {
            ...sampleShotPackage,
            shotId: 'shot_002',
            sections: {
              ...sampleShotPackage.sections,
              directorAnalysis: {
                ...sampleShotPackage.sections.directorAnalysis,
                content: '候选镜头 2A：男孩在潮声里把戒指放回掌心。观众必须看见动作从意图变成可见证据。'
              }
            }
          }
        }
      ])
    });
  });

  await page.goto('/recent');

  const projectLink = page.getByRole('link', { name: /ALIVE（生\/爱）/ });
  await expect(projectLink).toHaveAttribute('href', '/projects/project_alive');
  await projectLink.click();

  await expect(page.getByRole('heading', { name: 'ALIVE（生/爱）' })).toBeVisible();
  await expect(page.getByText('项目数据已连接')).toBeVisible();
  await expect(page.getByRole('button', { name: 'S02-01 2A' })).toBeVisible();
  await page.getByRole('button', { name: 'S02-01 2A' }).click();
  await expect(page.getByLabel('最终完整提示词').locator('pre').first()).toContainText('男孩在潮声里把戒指放回掌心');
});

test('runs director analysis from the right governance model panel', async ({ page }) => {
  await page.route('**/api/user-preferences?workspaceId=workspace_demo&userId=user_demo', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        userPreferenceId: 'pref_workspace_demo_user_demo',
        workspaceId: 'workspace_demo',
        userId: 'user_demo',
        locale: 'zh-CN',
        defaultProviderId: 'deepseek',
        defaultModelName: 'deepseek-v3',
        defaultPromptFormat: 'kling',
        settings: {},
        createdAt: '2026-07-05T00:00:00.000Z',
        updatedAt: '2026-07-05T00:00:00.000Z'
      })
    });
  });
  await page.route('**/api/model-profiles', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          modelProfileId: 'model_openai_gpt_54',
          providerId: 'openai',
          providerLabel: 'GPT',
          modelName: 'gpt-5.4',
          displayName: 'GPT 5.4',
          taskTypes: ['director_analysis', 'prompt_package'],
          capabilities: ['结构化导演分析', '最终提示词包'],
          supportedParameters: ['temperature', 'maxOutputTokens'],
          defaultParameters: { temperature: 0.35 },
          apiKeyEnvVar: 'OPENAI_API_KEY',
          apiKeyStatus: 'missing',
          enabled: true
        },
        {
          modelProfileId: 'model_deepseek_v3',
          providerId: 'deepseek',
          providerLabel: 'DeepSeek',
          modelName: 'deepseek-v3',
          displayName: 'DeepSeek V3',
          taskTypes: ['director_analysis', 'prompt_package'],
          capabilities: ['中文导演分析', '最终提示词包'],
          supportedParameters: ['temperature', 'maxOutputTokens'],
          defaultParameters: { temperature: 0.3 },
          apiKeyEnvVar: 'DEEPSEEK_API_KEY',
          apiKeyStatus: 'missing',
          enabled: true
        }
      ])
    });
  });
  await mockAnalysisResults(page, 'project_demo');
  await page.route('**/api/projects/project_demo/input-contents', async (route) => {
    const body = route.request().postDataJSON();
    expect(route.request().method()).toBe('POST');
    expect(body.metadata).toMatchObject({
      shotId: 'shot_001',
      providerId: 'deepseek',
      modelName: 'deepseek-v3',
      source: 'shot_final_prompt'
    });

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ inputContentId: 'input_content_e2e_right_panel' })
    });
  });
  await page.route('**/api/shots/shot_001/generate-package', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.providerId).toBe('deepseek');
    expect(body.modelName).toBe('deepseek-v3');
    expect(body.inputSnapshotId).toBe('input_content_e2e_right_panel');

    await route.fulfill({
      status: 202,
      contentType: 'application/json',
      body: JSON.stringify({
        jobId: 'job_e2e_right_package',
        status: 'queued',
        generationRunId: 'run_e2e_right_package',
        inputHash: 'input_hash',
        outputHash: 'output_hash',
        package: {
          ...sampleShotPackage,
          shotId: 'shot_001',
          sections: {
            ...sampleShotPackage.sections,
            directorAnalysis: {
              ...sampleShotPackage.sections.directorAnalysis,
              content: '右侧治理栏触发 DeepSeek 后生成当前镜头的导演分析。'
            }
          }
        }
      })
    });
  });
  await page.route('**/api/shots/shot_001/final-prompt', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.providerId).toBe('deepseek');
    expect(body.modelName).toBe('deepseek-v3');
    expect(body.inputSnapshotId).toBe('input_content_e2e_right_panel');
    expect(body.parameters.sourceGenerationRunId).toBe('run_e2e_right_package');

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        jobId: 'job_e2e_right_prompt',
        generationRunId: 'run_e2e_right_prompt',
        inputHash: 'prompt_input_hash',
        outputHash: 'prompt_output_hash',
        promptPackage: {
          promptPackageId: 'prompt_shot_001',
          shotId: 'shot_001',
          targetModelFamily: 'text_to_video_prompt_package',
          targetModelName: 'deepseek-v3',
          chinesePrompt:
            '【完整提示词｜shot_001】\n右侧治理栏触发 DeepSeek 后生成当前镜头的导演分析。\n目标模型：text_to_video_prompt_package / deepseek-v3\nSubject / 主体：门前人物。\nCamera / 摄影机运动：缓慢推进。\nNegative Prompt / 避免项：禁止无动机光源。',
          videoPromptFields: {
            subject: '门前人物。',
            character: '当前镜头主要人物。',
            action: '角色在门前停顿。',
            performance: '压住呼吸。',
            blocking: '门保持画面右侧。',
            camera: '缓慢推进。',
            shotType: '中近景',
            lens: '自然透视。',
            lighting: '窗光来自画左。',
            environment: '门前走廊。',
            mood: '防御反应。',
            visualStyle: '写实电影质感。',
            pace: '慢到中速。',
            continuity: '保持轴线。',
            negativePrompt: '禁止无动机光源。',
            modelSpecificNotes: '保持单镜头。'
          },
          modelFormats: [
            {
              format: 'kling',
              label: 'Kling 风格',
              prompt: '【Kling 风格】右侧治理栏触发 DeepSeek 后生成当前镜头的导演分析。',
              notes: ['强调单镜头']
            },
            {
              format: 'sora',
              label: 'Sora 风格',
              prompt: '【Sora 风格】DeepSeek configured director analysis.',
              notes: ['强调空间连续性']
            }
          ],
          englishStableFields: {},
          negativePrompt: '禁止无动机光源。',
          continuityConstraints: ['保持轴线。'],
          cameraConstraints: ['一个主要摄影运动。'],
          lightingConstraints: ['真实光源。'],
          actorConstraints: ['气息与视线变化。'],
          forbiddenElements: ['禁止无动机光源。'],
          seedHint: 'snapshot:snapshot_001',
          adapterVersion: 'prompt-package-v1',
          qaStatus: 'pending'
        },
        promptQaReport: promptQaReport('prompt_shot_001'),
        generatedPrompt: {
          generatedPromptId: 'generated_prompt_e2e_right'
        }
      })
    });
  });
  await page.route('**/api/projects/project_demo/generated-prompts**', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([])
      });
      return;
    }

    const body = route.request().postDataJSON();
    expect(body.providerId).toBe('deepseek');
    expect(body.modelName).toBe('deepseek-v3');
    expect(body.generationRunId).toBe('run_e2e_right_prompt');

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        generatedPromptId: 'generated_prompt_e2e_right',
        projectId: 'project_demo',
        ...body
      })
    });
  });

  await page.goto('/projects/demo');
  const governancePanel = page.getByLabel('镜头治理栏');
  await selectNativeOption(governancePanel.getByLabel('Provider', { exact: true }), 'deepseek');
  await expect(governancePanel.getByLabel('Model', { exact: true })).toHaveValue('deepseek-v3');
  await page.getByRole('button', { name: '运行导演分析' }).click();

  const finalPrompt = page.getByLabel('最终完整提示词');
  const finalPromptBody = finalPrompt.getByLabel('当前镜头最终完整提示词正文');
  await expect(finalPromptBody).toContainText(/右侧治理栏触发 DeepSeek 后生成当前镜头的导演分析/);
  await expect(finalPromptBody).toContainText(/目标模型：text_to_video_prompt_package \/ deepseek-v3/);
  await expect(governancePanel.getByLabel('右侧完整提示词预览')).toContainText(
    '右侧治理栏触发 DeepSeek 后生成当前镜头的导演分析'
  );
  await expect(governancePanel.getByRole('button', { name: '复制右侧完整提示词' })).toBeVisible();
  await expect(page.getByText('run_e2e_right_prompt').first()).toBeVisible();
  await expect(page.getByLabel('镜头最终提示词交付').getByText(/交付ID：generated_prompt_\d+/)).toBeVisible();
});
