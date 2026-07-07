import { sampleShotPackage } from '@aidir/core';
import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';
import { exportPackageMarkdown } from '../src/services/export';
import { addFieldLock, regenerateUnlockedSection } from '../src/services/locks';
import { runPackageQa } from '../src/services/qa';
import { createVersionSnapshot, restoreVersionSnapshot } from '../src/services/versioning';

describe('governance services', () => {
  it('passes QA for a complete generated package', () => {
    const report = runPackageQa(sampleShotPackage);

    expect(report.status).toBe('passed');
    expect(report.checks.find((check) => check.ruleCode === 'motivated_light')?.result).toBe('pass');
  });

  it('exports Markdown with director sections', () => {
    const markdown = exportPackageMarkdown(sampleShotPackage);

    expect(markdown).toContain('# Shot Package shot_001');
    expect(markdown).toContain('## cameraPlan');
  });

  it('does not regenerate a locked section', () => {
    const locked = addFieldLock(sampleShotPackage, 'sections.cameraPlan', 'director approved camera plan');
    const regenerated = regenerateUnlockedSection(locked, 'cameraPlan', 'new camera plan');

    expect(regenerated.sections.cameraPlan.content).toBe(sampleShotPackage.sections.cameraPlan.content);
  });

  it('locks and regenerates sections on the current persisted shot package', async () => {
    const app = createServer({ useMemoryStore: true });
    const generated = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_section_lock/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        scriptExcerpt: 'Mara stops at the glass door and hears keys outside.',
        shot: {
          shotId: 'shot_section_lock',
          primaryAction: 'Mara freezes before touching the glass door.',
          dramaticQuestion: 'Will Mara reveal that she heard the guard?'
        }
      }
    });
    expect(generated.statusCode).toBe(202);
    const originalCameraPlan = generated.json().package.sections.cameraPlan.content;

    const locked = await app.inject({
      method: 'POST',
      url: '/api/packages/pkg_shot_section_lock/locks',
      payload: {
        fieldPath: 'sections.cameraPlan',
        reason: 'director approved camera plan'
      }
    });
    expect(locked.statusCode).toBe(200);
    expect(locked.json().lockedFields).toContain('sections.cameraPlan');

    const regeneratedActor = await app.inject({
      method: 'POST',
      url: '/api/packages/pkg_shot_section_lock/sections/actorBlocking/regenerate',
      payload: {
        content: '演员调度重生成：Mara先屏住呼吸，再把手从门把上收回。'
      }
    });
    expect(regeneratedActor.statusCode).toBe(200);
    expect(regeneratedActor.json().sections.actorBlocking.content).toBe(
      '演员调度重生成：Mara先屏住呼吸，再把手从门把上收回。'
    );
    expect(regeneratedActor.json().sections.cameraPlan.content).toBe(originalCameraPlan);
    expect(regeneratedActor.json().lockedFields).toContain('sections.cameraPlan');

    const blockedCamera = await app.inject({
      method: 'POST',
      url: '/api/packages/pkg_shot_section_lock/sections/cameraPlan/regenerate',
      payload: {
        content: '错误重生成：这个锁定镜头语言不应该覆盖。'
      }
    });
    expect(blockedCamera.statusCode).toBe(200);
    expect(blockedCamera.json().sections.cameraPlan.content).toBe(originalCameraPlan);

    const persisted = await app.inject({
      method: 'GET',
      url: '/api/shots/shot_section_lock/package?workspaceId=workspace_001&projectId=project_001'
    });
    expect(persisted.statusCode).toBe(200);
    expect(persisted.json().sections.actorBlocking.content).toBe(
      '演员调度重生成：Mara先屏住呼吸，再把手从门把上收回。'
    );
    expect(persisted.json().sections.cameraPlan.content).toBe(originalCameraPlan);
    expect(persisted.json().lockedFields).toContain('sections.cameraPlan');
  });

  it('restores a version snapshot', () => {
    const version = createVersionSnapshot({
      entityType: 'package',
      entityId: sampleShotPackage.packageId,
      versionNumber: 1,
      snapshot: sampleShotPackage,
      reason: 'manual save',
      createdBy: 'user_001'
    });

    expect(restoreVersionSnapshot(version)).toEqual(sampleShotPackage);
  });

  it('exposes governance routes from the server', async () => {
    const app = createServer({ useMemoryStore: true });
    const qa = await app.inject({ method: 'POST', url: '/api/shots/shot_001/qa' });
    expect(qa.statusCode).toBe(200);
    expect(qa.json().status).toBe('passed');

    const exported = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/package/export',
      payload: { format: 'markdown' }
    });
    expect(exported.statusCode).toBe(200);
    expect(exported.body).toContain('# Shot Package shot_001');

    const versions = await app.inject({ method: 'GET', url: '/api/package/pkg_001/versions' });
    expect(versions.statusCode).toBe(200);
    expect(versions.json()[0].versionId).toContain('version_package');
  });

  it('creates a QA report and version snapshot for the current persisted shot package', async () => {
    const app = createServer({ useMemoryStore: true });
    const generated = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_governed/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        providerId: 'openai',
        modelName: 'gpt-5.4',
        scriptExcerpt: 'Mara stops at the door and hides the coin.',
        shot: {
          shotId: 'shot_governed',
          primaryAction: 'Mara hides the coin before opening the door.',
          dramaticQuestion: 'Will the guard see the coin?'
        }
      }
    });
    expect(generated.statusCode).toBe(202);

    const governed = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_governed/governance',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        reason: 'governance after replenish',
        generationRunId: generated.json().generationRunId
      }
    });

    expect(governed.statusCode).toBe(201);
    expect(governed.json().qaReport).toMatchObject({
      targetType: 'package',
      targetId: 'pkg_shot_governed',
      status: 'passed'
    });
    expect(governed.json().version).toMatchObject({
      entityType: 'package',
      entityId: 'pkg_shot_governed',
      versionNumber: 1,
      reason: 'governance after replenish',
      createdBy: 'user_001'
    });
    expect(governed.json().package).toMatchObject({
      shotId: 'shot_governed',
      qaReportId: governed.json().qaReport.qaReportId,
      status: 'reviewed',
      updatedFromRunId: generated.json().generationRunId
    });

    const persisted = await app.inject({
      method: 'GET',
      url: '/api/shots/shot_governed/package?workspaceId=workspace_001&projectId=project_001'
    });
    expect(persisted.statusCode).toBe(200);
    expect(persisted.json().qaReportId).toBe(governed.json().qaReport.qaReportId);
  });

  it('exports the current persisted shot package instead of the sample package', async () => {
    const app = createServer({ useMemoryStore: true });
    const generated = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_export_current/generate-package',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        scriptExcerpt: 'The elevator doors open and Mara chooses to stay.',
        shot: {
          shotId: 'shot_export_current',
          primaryAction: 'Mara pulls her hand back from the elevator button.',
          dramaticQuestion: 'Will Mara leave or stay to face the truth?'
        }
      }
    });
    expect(generated.statusCode).toBe(202);

    const markdown = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_export_current/package/export',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        format: 'markdown'
      }
    });

    expect(markdown.statusCode).toBe(200);
    expect(markdown.headers['content-type']).toContain('text/markdown');
    expect(markdown.body).toContain('# Shot Package shot_export_current');
    expect(markdown.body).toContain('Mara pulls her hand back from the elevator button');
    expect(markdown.body).not.toContain('# Shot Package shot_001');

    const json = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_export_current/package/export',
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        format: 'json'
      }
    });

    expect(json.statusCode).toBe(200);
    expect(json.json()).toMatchObject({
      shotId: 'shot_export_current',
      packageId: 'pkg_shot_export_current'
    });
  });

  it('exports the provided current package when the demo package is not persisted', async () => {
    const app = createServer({ useMemoryStore: true });
    const currentPackage = {
      ...sampleShotPackage,
      shotId: 'shot_demo_fallback',
      packageId: 'pkg_demo_fallback',
      sections: {
        ...sampleShotPackage.sections,
        directorAnalysis: {
          ...sampleShotPackage.sections.directorAnalysis,
          content: '当前浏览器里的 demo 镜头包应该直接作为导出来源。'
        }
      }
    };

    const markdown = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_demo_fallback/package/export',
      payload: {
        workspaceId: 'workspace_demo',
        projectId: 'project_demo',
        format: 'markdown',
        package: currentPackage
      }
    });

    expect(markdown.statusCode).toBe(200);
    expect(markdown.body).toContain('# Shot Package shot_demo_fallback');
    expect(markdown.body).toContain('当前浏览器里的 demo 镜头包应该直接作为导出来源。');
  });
});
