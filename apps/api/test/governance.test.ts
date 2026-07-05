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
});
