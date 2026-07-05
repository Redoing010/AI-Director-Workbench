import { describe, expect, it } from 'vitest';
import { sampleShot, sampleShotPackage } from '../src/fixtures';
import { ShotProductionPackageSchema, ShotSchema } from '../src/schemas';

describe('core schemas', () => {
  it('validates a shot with film-language fields', () => {
    const parsed = ShotSchema.parse(sampleShot);

    expect(parsed.axisStatus).toBe('clear');
    expect(parsed.packageStatus).toBe('empty');
  });

  it('validates a complete shot production package', () => {
    const parsed = ShotProductionPackageSchema.parse(sampleShotPackage);

    expect(parsed.sections.cameraPlan.status).toBe('generated');
    expect(parsed.status).toBe('generated');
  });
});
