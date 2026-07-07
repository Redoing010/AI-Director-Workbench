import { describe, expect, it } from 'vitest';
import { compilePromptPackageFromExecutionPackage, sampleShotExecutionPackage } from '../src';

describe('execution package PromptPackage adapter', () => {
  it('bridges director execution packages into the existing prompt package surface', () => {
    const promptPackage = compilePromptPackageFromExecutionPackage(sampleShotExecutionPackage, {
      targetModelName: 'seedance-director',
      targetFormats: ['general', 'kling', 'custom']
    });

    expect(promptPackage.shotId).toBe(sampleShotExecutionPackage.shotId);
    expect(promptPackage.videoPromptFields.performance).toContain('浅吸');
    expect(promptPackage.videoPromptFields.blocking).toContain('门前停住');
    expect(promptPackage.videoPromptFields.camera).toContain('平视慢推');
    expect(promptPackage.continuityConstraints.join(' ')).toContain('左到右');
    expect(promptPackage.modelFormats.map((format) => format.format)).toEqual(['general', 'kling', 'custom']);
  });

  it('lets caller shotContext override execution-package defaults', () => {
    const promptPackage = compilePromptPackageFromExecutionPackage(sampleShotExecutionPackage, {
      shotContext: {
        primaryAction: '调用方动作'
      }
    });

    expect(promptPackage.videoPromptFields.action).toContain('调用方动作');
  });

  it('preserves current PromptPackage QA behavior', () => {
    const promptPackage = compilePromptPackageFromExecutionPackage(sampleShotExecutionPackage);

    expect(promptPackage.modelFormats.map((format) => format.format)).toEqual(['general', 'runway', 'kling', 'custom']);
    expect(promptPackage.modelFormats.map((format) => format.format)).not.toContain('pika');
    expect(promptPackage.modelFormats.map((format) => format.format)).not.toContain('sora');
    expect(promptPackage.modelFormats.map((format) => format.format)).not.toContain('midjourney_video');

    expect(promptPackage.forbiddenElements).toContain('禁止额外剧情信息');
    expect(promptPackage.actorConstraints.join(' ')).toContain('表演');
    expect(promptPackage.adapterVersion).toBe('shot-execution-package-v1');
  });

  it('falls back to compatible formats when options are omitted', () => {
    const promptPackage = compilePromptPackageFromExecutionPackage(sampleShotExecutionPackage);
    const formats = promptPackage.modelFormats.map((format) => format.format);

    expect(formats).toEqual(['general', 'runway', 'kling', 'custom']);
    expect(formats).not.toContain('seedance');
    expect(formats).not.toContain('veo');
  });
});
