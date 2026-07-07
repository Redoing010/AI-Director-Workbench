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
});
