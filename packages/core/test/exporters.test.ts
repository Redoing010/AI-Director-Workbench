import { describe, expect, it } from 'vitest';
import { sampleShotPackage } from '../src/fixtures';
import { exportShotPackageJson, exportShotPackageMarkdown } from '../src/exporters';

describe('shot package exporters', () => {
  it('exports Markdown with every required director section', () => {
    const markdown = exportShotPackageMarkdown(sampleShotPackage);

    expect(markdown).toContain('# Shot Package shot_001');
    expect(markdown).toContain('## directorAnalysis');
    expect(markdown).toContain('## cameraPlan');
    expect(markdown).toContain('## axisPlan');
  });

  it('exports stable JSON', () => {
    const json = exportShotPackageJson(sampleShotPackage);

    expect(JSON.parse(json).shotId).toBe('shot_001');
  });
});
