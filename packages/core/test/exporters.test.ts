import { describe, expect, it } from 'vitest';
import { sampleShotPackage } from '../src/fixtures';
import { compilePromptPackage } from '../src/prompt-package';
import {
  exportPromptPackageJson,
  exportPromptPackageMarkdown,
  exportShotPackageJson,
  exportShotPackageMarkdown
} from '../src/exporters';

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

  it('exports a final prompt package as copy-ready Markdown and stable JSON', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'snapshot:export_prompt_001',
      targetFormats: ['general', 'kling', 'sora']
    });
    const markdown = exportPromptPackageMarkdown(promptPackage);
    const json = exportPromptPackageJson(promptPackage);

    expect(markdown).toContain('# 最终完整提示词 prompt_shot_001');
    expect(markdown).toContain('## 字段化视频提示词');
    expect(markdown).toContain('Subject / 主体');
    expect(markdown).toContain('Performance / 表演方式');
    expect(markdown).toContain('Camera / 摄影机运动');
    expect(markdown).toContain('Negative Prompt / 避免项');
    expect(markdown).toContain('## Blender 预演合同');
    expect(markdown).toContain('coordinateSystem: blender_default');
    expect(markdown).toContain('## 模型格式');
    expect(markdown).toContain('Kling 风格');
    expect(JSON.parse(json).promptPackageId).toBe('prompt_shot_001');
    expect(JSON.parse(json).videoPromptFields.subject).toBeTruthy();
  });
});
