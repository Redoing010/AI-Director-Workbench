import { describe, expect, it } from 'vitest';
import { evaluateShotPackageReadiness, sampleShotPackage } from '../src';

describe('evaluateShotPackageReadiness', () => {
  it('marks a shot package ready when all director sections are usable', () => {
    const readiness = evaluateShotPackageReadiness(sampleShotPackage);

    expect(readiness.readinessLabel).toBe('可生成完整提示词');
    expect(readiness.requiredCoverageScore).toBe(100);
    expect(readiness.requiredMissingItems).toEqual([]);
    expect(readiness.evidenceWarnings).toEqual(['Blender预演', '提示词包', 'QA报告']);
  });

  it('blocks final prompt generation when required director fields are missing', () => {
    const incompletePackage = {
      ...sampleShotPackage,
      sections: {
        ...sampleShotPackage.sections,
        actorBlocking: {
          ...sampleShotPackage.sections.actorBlocking,
          content: '停'
        },
        lightingPlan: {
          ...sampleShotPackage.sections.lightingPlan,
          content: ''
        },
        axisPlan: {
          ...sampleShotPackage.sections.axisPlan,
          content: ' '
        }
      },
      completenessScore: 54
    };

    const readiness = evaluateShotPackageReadiness(incompletePackage);

    expect(readiness.readinessLabel).toBe('不可生成完整提示词');
    expect(readiness.requiredCoverageScore).toBe(57);
    expect(readiness.requiredMissingItems).toEqual(['表演调度', '光影设计', '轴线连续性']);
    expect(readiness.nextAction).toBe('先补齐表演调度、光影设计、轴线连续性');
  });
});
