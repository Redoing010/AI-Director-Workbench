import { describe, expect, it } from 'vitest';
import {
  compileModelPromptPackages,
  modelPromptFormats,
  sampleDirectorModelProfiles,
  sampleShotExecutionPackage
} from '../src';

describe('ModelPromptPackage compiler', () => {
  it('compiles the six phase-one formats from one execution package', () => {
    const packages = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: sampleDirectorModelProfiles,
      requestedFormats: [...modelPromptFormats],
      createdFromRunId: 'run_compile_001'
    });

    expect(packages.map((pkg) => pkg.format)).toEqual(['general', 'seedance', 'runway', 'veo', 'kling', 'custom']);
    expect(packages.every((pkg) => pkg.shotExecutionPackageId === sampleShotExecutionPackage.packageId)).toBe(true);
    expect(packages[0]?.createdFromRunId).toBe('run_compile_001');
  });

  it('builds prompt text from execution-package decisions, not new story events', () => {
    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: sampleDirectorModelProfiles,
      requestedFormats: ['seedance']
    });

    expect(compiled?.promptText).toContain('手指触碰门把手前停半秒');
    expect(compiled?.promptText).toContain('平视慢推');
    expect(compiled?.promptText).toContain('门缝暖光');
    expect(compiled?.promptText).not.toContain('爆炸');
    expect(compiled?.promptText).not.toContain('追车');
  });

  it('emits warnings from model profile capability gaps', () => {
    const profileWithoutReference = {
      ...sampleDirectorModelProfiles[0]!,
      modelProfileId: 'profile_no_reference',
      supportedFormats: ['seedance' as const],
      referenceSupport: { supported: false, notes: ['当前 profile 不支持参考图。'] },
      firstLastFrameSupport: { supported: false, notes: ['当前 profile 不支持首尾帧。'] },
      motionControlSupport: { supported: false, notes: ['当前 profile 不支持运动控制。'] },
      negativePromptSupport: { supported: false, notes: ['当前 profile 不支持负面提示词。'] }
    };

    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: [profileWithoutReference],
      requestedFormats: ['seedance']
    });

    expect(compiled?.unsupportedFeatureWarnings).toContain('profile_no_reference does not support reference images required by the execution package');
    expect(compiled?.unsupportedFeatureWarnings).toContain('profile_no_reference does not support motion control requested by camera strategy');
    expect(compiled?.negativePrompt).toBeNull();
  });

  it('warns explicitly when falling back from a missing format to a general profile', () => {
    const generalOnlyProfile = {
      ...sampleDirectorModelProfiles[0]!,
      modelProfileId: 'profile_general_only',
      supportedFormats: ['general' as const]
    };

    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: [generalOnlyProfile],
      requestedFormats: ['veo']
    });

    expect(compiled?.targetModelId).toBe('profile_general_only');
    expect(compiled?.unsupportedFeatureWarnings).toContain('profile_general_only does not directly support veo; using general fallback profile');
  });
});
