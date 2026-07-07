import { SectionKeys } from './domain';
import type { PromptPackage } from './prompt-package';
import type { ShotProductionPackage } from './schemas';

export function exportShotPackageMarkdown(pkg: ShotProductionPackage): string {
  const sections = SectionKeys.map((key) => `## ${key}\n\n${pkg.sections[key].content}`).join('\n\n');

  return `# Shot Package ${pkg.shotId}\n\nStatus: ${pkg.status}\nCompleteness: ${pkg.completenessScore}\n\n${sections}\n`;
}

export function exportShotPackageJson(pkg: ShotProductionPackage): string {
  return JSON.stringify(pkg, null, 2);
}

export function exportPromptPackageMarkdown(promptPackage: PromptPackage): string {
  const fields = promptPackage.videoPromptFields;
  const fieldLines = [
    ['Subject / 主体', fields.subject],
    ['Character / 角色', fields.character],
    ['Action / 动作', fields.action],
    ['Performance / 表演方式', fields.performance],
    ['Blocking / 演员调度', fields.blocking],
    ['Camera / 摄影机运动', fields.camera],
    ['Shot Type / 景别', fields.shotType],
    ['Lens / 镜头语言', fields.lens],
    ['Lighting / 灯光', fields.lighting],
    ['Environment / 场景', fields.environment],
    ['Mood / 情绪', fields.mood],
    ['Visual Style / 视觉风格', fields.visualStyle],
    ['Pace / 节奏', fields.pace],
    ['Continuity / 连贯性', fields.continuity],
    ['Negative Prompt / 避免项', fields.negativePrompt],
    ['Model-specific Notes / 模型适配说明', fields.modelSpecificNotes]
  ]
    .map(([label, value]) => `- **${label}:** ${value}`)
    .join('\n');
  const blenderPreviz = [
    `coordinateSystem: ${promptPackage.blenderPreviz.coordinateSystem}`,
    `unit: ${promptPackage.blenderPreviz.unit}`,
    `originDefinition: ${promptPackage.blenderPreviz.originDefinition}`,
    `scaleReference: ${promptPackage.blenderPreviz.scaleReference}`,
    `sceneObjects: ${promptPackage.blenderPreviz.sceneObjects.join('、')}`,
    `characters: ${promptPackage.blenderPreviz.characters.join('、')}`,
    `cameras: ${promptPackage.blenderPreviz.cameras.join('、')}`,
    `lights: ${promptPackage.blenderPreviz.lights.join('、')}`,
    `keyframes: ${promptPackage.blenderPreviz.keyframes.join('；')}`,
    `constraints: ${promptPackage.blenderPreviz.constraints.join('；')}`,
    `validationStatus: ${promptPackage.blenderPreviz.validationStatus}`
  ].join('\n');
  const modelFormats = promptPackage.modelFormats
    .map((format) => `### ${format.label}\n\n${format.prompt}\n\nNotes: ${format.notes.join('；')}`)
    .join('\n\n');

  return [
    `# 最终完整提示词 ${promptPackage.promptPackageId}`,
    '',
    `Shot ID: ${promptPackage.shotId}`,
    `Target: ${promptPackage.targetModelFamily} / ${promptPackage.targetModelName}`,
    `QA: ${promptPackage.qaStatus}`,
    `Adapter: ${promptPackage.adapterVersion}`,
    promptPackage.seedHint ? `Seed Hint: ${promptPackage.seedHint}` : 'Seed Hint: none',
    '',
    '## 完整提示词正文',
    '',
    promptPackage.chinesePrompt,
    '',
    '## 字段化视频提示词',
    '',
    fieldLines,
    '',
    '## Blender 预演合同',
    '',
    '```yaml',
    blenderPreviz,
    '```',
    '',
    '## 约束',
    '',
    `- Continuity: ${promptPackage.continuityConstraints.join('；')}`,
    `- Camera: ${promptPackage.cameraConstraints.join('；')}`,
    `- Lighting: ${promptPackage.lightingConstraints.join('；')}`,
    `- Actor: ${promptPackage.actorConstraints.join('；')}`,
    `- Forbidden: ${promptPackage.forbiddenElements.join('；')}`,
    '',
    '## 模型格式',
    '',
    modelFormats,
    ''
  ].join('\n');
}

export function exportPromptPackageJson(promptPackage: PromptPackage): string {
  return JSON.stringify(promptPackage, null, 2);
}
