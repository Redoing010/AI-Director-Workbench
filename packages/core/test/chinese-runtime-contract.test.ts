import { describe, expect, it } from 'vitest';
import { compileModelPromptPackages, sampleDirectorModelProfiles, sampleShotExecutionPackage } from '../src';

describe('Chinese runtime contract', () => {
  it('keeps human-facing model prompt output Chinese-first by default', () => {
    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: sampleDirectorModelProfiles,
      requestedFormats: ['seedance']
    });

    expect(compiled?.promptText).toContain('模型格式：seedance');
    expect(compiled?.promptText).toContain('戏剧意图：');
    expect(compiled?.promptText).toContain('表演：');
    expect(compiled?.negativePrompt).toContain('禁止新增剧情事件');
  });

  it('keeps machine-readable structured field keys in English', () => {
    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: sampleDirectorModelProfiles,
      requestedFormats: ['seedance']
    });

    expect(Object.keys(compiled?.structuredFields ?? {})).toEqual([
      'dramatic_intent',
      'shot_function',
      'performance',
      'camera',
      'lighting',
      'continuity',
      'ai_feasibility'
    ]);
  });
});
