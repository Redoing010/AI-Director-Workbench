import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('phase 2 persistence routes', () => {
  it('creates and lists shot execution packages through the public API', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/execution-packages',
      payload: {
        workspaceId: 'workspace_001',
        sourceShot: {
          shotId: 'shot_001',
          primaryAction: '角色停在门前，没有立刻进入。'
        },
        directorIntelligence: {
          dramaticIntent: {
            shotFunction: 'pressure'
          }
        },
        executionNotes: ['先停顿半秒，再让右手靠近门把手'],
        continuityNotes: ['保持左到右银幕方向'],
        qaStatus: 'pending'
      }
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      executionPackageId: 'execution_package_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      qaStatus: 'pending',
      continuityNotes: ['保持左到右银幕方向']
    });
    expect(created.json().createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    const listed = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/shots/shot_001/execution-packages'
    });

    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toHaveLength(1);
    expect(listed.json()[0]).toMatchObject({
      executionPackageId: 'execution_package_1',
      executionNotes: ['先停顿半秒，再让右手靠近门把手']
    });

    const fetched = await app.inject({
      method: 'GET',
      url: '/api/execution-packages/execution_package_1'
    });

    expect(fetched.statusCode).toBe(200);
    expect(fetched.json()).toMatchObject({
      executionPackageId: 'execution_package_1',
      projectId: 'project_001',
      shotId: 'shot_001'
    });
  });

  it('rejects invalid execution package input', async () => {
    const app = createServer({ useMemoryStore: true });

    const response = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/execution-packages',
      payload: {
        workspaceId: '',
        executionNotes: ['missing required workspace']
      }
    });

    expect(response.statusCode).toBe(400);
  });

  it('creates and lists model prompt packages for a shot', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/model-prompt-packages',
      payload: {
        workspaceId: 'workspace_001',
        executionPackageId: 'execution_package_1',
        modelName: 'seedance',
        promptFields: {
          subject: '门前停住的角色',
          camera: '中景，缓慢推进'
        },
        finalPrompt: '中景，角色停在门前，先浅吸气再靠近门把手。',
        negativePrompt: '不要快速环绕，不要反转轴线',
        modelNotes: ['Seedance 版本保持单一运动'],
        compilerVersion: 'shot-execution-package-v1',
        qaWarnings: ['需要保持门把手位置连续']
      }
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      modelPromptPackageId: 'model_prompt_package_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      executionPackageId: 'execution_package_1',
      modelName: 'seedance',
      finalPrompt: '中景，角色停在门前，先浅吸气再靠近门把手。',
      qaWarnings: ['需要保持门把手位置连续']
    });

    const listed = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/shots/shot_001/model-prompt-packages'
    });

    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toHaveLength(1);
    expect(listed.json()[0]).toMatchObject({
      modelPromptPackageId: 'model_prompt_package_1',
      modelName: 'seedance'
    });
  });

  it('creates and lists review results including failing-only review history', async () => {
    const app = createServer({ useMemoryStore: true });

    await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/review-results',
      payload: {
        workspaceId: 'workspace_001',
        executionPackageId: 'execution_package_1',
        modelPromptPackageId: 'model_prompt_package_1',
        resultType: 'director_qa',
        severity: 'medium',
        passed: true,
        findings: [],
        recommendations: ['当前版本可作为基线。']
      }
    });
    const failed = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/review-results',
      payload: {
        workspaceId: 'workspace_001',
        executionPackageId: 'execution_package_1',
        modelPromptPackageId: 'model_prompt_package_2',
        resultType: 'director_qa',
        severity: 'high',
        passed: false,
        findings: [{ code: 'wrong_performance', message: '缺少压抑后的停顿。' }],
        recommendations: ['只调整表演停顿，不改变镜头运动。']
      }
    });

    expect(failed.statusCode).toBe(201);
    expect(failed.json()).toMatchObject({
      reviewResultId: 'review_result_2',
      passed: false,
      severity: 'high',
      recommendations: ['只调整表演停顿，不改变镜头运动。']
    });

    const failing = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/shots/shot_001/review-results/failing'
    });

    expect(failing.statusCode).toBe(200);
    expect(failing.json()).toHaveLength(1);
    expect(failing.json()[0]).toMatchObject({
      reviewResultId: 'review_result_2',
      passed: false
    });
  });

  it('records Chinese review findings for prompt iteration without changing the shot package', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/review-results',
      payload: {
        workspaceId: 'workspace_001',
        executionPackageId: 'execution_package_1',
        modelPromptPackageId: 'model_prompt_package_1',
        resultType: 'retake_review',
        severity: 'high',
        passed: false,
        findings: [{ code: 'wrong_performance', label: '表演不对', message: '缺少压抑后的呼吸停顿。' }],
        recommendations: ['只重写表演字段，不改变镜头运动和轴线。']
      }
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      resultType: 'retake_review',
      passed: false,
      findings: [{ code: 'wrong_performance', label: '表演不对', message: '缺少压抑后的呼吸停顿。' }],
      recommendations: ['只重写表演字段，不改变镜头运动和轴线。']
    });
  });

  it('creates review results through the phase 2 top-level alias', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/review-results',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        shotId: 'shot_001',
        executionPackageId: 'execution_package_1',
        modelPromptPackageId: 'model_prompt_package_1',
        resultType: 'director_qa',
        severity: 'medium',
        passed: false,
        findings: [{ code: 'wrong_camera', message: '镜头运动过度复杂。' }],
        recommendations: ['保留中景推进，去掉环绕。']
      }
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      reviewResultId: 'review_result_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      modelPromptPackageId: 'model_prompt_package_1',
      passed: false
    });
  });

  it('creates and lists skill invocation traces as dry-run evidence only', async () => {
    const app = createServer({ useMemoryStore: true });

    await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/skill-invocation-traces',
      payload: {
        workspaceId: 'workspace_001',
        executionPackageId: 'execution_package_1',
        skillId: 'cinematic-director',
        skillName: 'cinematic-director',
        skillVersion: '6.1.1',
        sourceType: 'obsidian_kb',
        sourcePath: 'docs/obsidian-skill-knowledge-base/10_Skills/cinematic-director-skill-object.md',
        invocationMode: 'manual',
        matchedReasons: ['人工绑定到当前镜头'],
        score: 0.7
      }
    });
    const dryRun = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/skill-invocation-traces',
      payload: {
        workspaceId: 'workspace_001',
        executionPackageId: 'execution_package_1',
        skillId: 'cinematic-deoil',
        skillName: 'cinematic-deoil',
        skillVersion: '6.1.1',
        sourceType: 'obsidian_kb',
        sourcePath: null,
        invocationMode: 'dry_run',
        matchedReasons: ['检测到非动机化油光风险'],
        score: 0.91
      }
    });

    expect(dryRun.statusCode).toBe(201);
    expect(dryRun.json()).toMatchObject({
      skillInvocationTraceId: 'skill_invocation_trace_2',
      invocationMode: 'dry_run',
      matchedReasons: ['检测到非动机化油光风险']
    });

    const dryRuns = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/shots/shot_001/skill-invocation-traces/dry-runs'
    });

    expect(dryRuns.statusCode).toBe(200);
    expect(dryRuns.json()).toHaveLength(1);
    expect(dryRuns.json()[0]).toMatchObject({
      skillInvocationTraceId: 'skill_invocation_trace_2',
      invocationMode: 'dry_run'
    });
  });

  it('creates skill invocation traces through the phase 2 top-level alias', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/skill-invocation-traces',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        shotId: 'shot_001',
        executionPackageId: 'execution_package_1',
        skillId: 'cinematic-director',
        skillName: 'cinematic-director',
        skillVersion: '6.1.1',
        sourceType: 'obsidian_kb',
        sourcePath: null,
        invocationMode: 'imported',
        matchedReasons: ['从 KB manifest 只读导入'],
        score: 0.79
      }
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      skillInvocationTraceId: 'skill_invocation_trace_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      invocationMode: 'imported',
      matchedReasons: ['从 KB manifest 只读导入']
    });
  });

  it('creates and lists generation runs by project and shot', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/generation-runs',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        executionPackageId: 'execution_package_1',
        modelPromptPackageId: 'model_prompt_package_1',
        targetType: 'shot',
        targetId: 'shot_001',
        taskType: 'final_prompt',
        providerId: 'mock',
        modelName: 'mock-director',
        mode: 'mock',
        promptTemplateId: 'template_final_prompt_v1',
        inputSnapshotId: 'snapshot_001',
        skillIds: ['cinematic-director'],
        parameters: { temperature: 0.2 },
        requestPayload: { source: 'shot_lab_final_prompt' },
        responsePayload: null,
        inputHash: 'input_hash_001',
        outputHash: null,
        status: 'pending',
        tokenInput: 0,
        tokenOutput: 0,
        estimatedCost: 0,
        latencyMs: 0,
        createdBy: 'user_001'
      }
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      generationRunId: 'run_1',
      projectId: 'project_001',
      targetType: 'shot',
      targetId: 'shot_001',
      modelPromptPackageId: 'model_prompt_package_1',
      status: 'pending'
    });

    const byProject = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/generation-runs'
    });
    const byShot = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/shots/shot_001/generation-runs'
    });

    expect(byProject.statusCode).toBe(200);
    expect(byProject.json()).toHaveLength(1);
    expect(byShot.statusCode).toBe(200);
    expect(byShot.json()).toHaveLength(1);
    expect(byShot.json()[0]).toMatchObject({
      generationRunId: 'run_1',
      targetId: 'shot_001'
    });
  });

  it('creates generated prompts through the phase 2 alias and lists them by shot', async () => {
    const app = createServer({ useMemoryStore: true });

    const created = await app.inject({
      method: 'POST',
      url: '/api/generated-prompts',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        shotId: 'shot_001',
        promptPackageId: 'prompt_package_001',
        modelPromptPackageId: 'model_prompt_package_1',
        generationRunId: 'run_1',
        providerId: 'mock',
        modelName: 'mock-director',
        targetModelFamily: 'text_to_video_prompt_package',
        chinesePrompt: '【完整提示词｜shot_001】中景，角色停在门前。',
        finalPrompt: '中景，角色停在门前，先浅吸气再靠近门把手。',
        negativePrompt: '不要快速环绕，不要反转轴线',
        promptStructure: {
          subject: '门前角色',
          camera: '中景缓慢推进'
        },
        qualityWarnings: ['保持门把手位置连续'],
        modelFormats: [],
        qaStatus: 'pending'
      }
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      generatedPromptId: 'generated_prompt_1',
      projectId: 'project_001',
      shotId: 'shot_001',
      modelPromptPackageId: 'model_prompt_package_1',
      finalPrompt: '中景，角色停在门前，先浅吸气再靠近门把手。',
      qualityWarnings: ['保持门把手位置连续']
    });

    const byShot = await app.inject({
      method: 'GET',
      url: '/api/projects/project_001/shots/shot_001/generated-prompts'
    });

    expect(byShot.statusCode).toBe(200);
    expect(byShot.json()).toHaveLength(1);
    expect(byShot.json()[0]).toMatchObject({
      generatedPromptId: 'generated_prompt_1',
      generationRunId: 'run_1'
    });
  });
});
