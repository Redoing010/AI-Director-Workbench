import type { QaReport, ShotProductionPackage } from './schemas';
import type { CreativeIntakeAnalysis } from './creative-intake';

export type PromptPackage = {
  promptPackageId: string;
  shotId: string;
  targetModelFamily: 'internal_text' | 'text_to_video_prompt_package';
  targetModelName: string;
  chinesePrompt: string;
  videoPromptFields: VideoPromptFields;
  blenderPreviz: BlenderPrevizContract;
  modelFormats: PromptModelFormatOutput[];
  englishStableFields: Record<string, string>;
  negativePrompt: string;
  continuityConstraints: string[];
  cameraConstraints: string[];
  lightingConstraints: string[];
  actorConstraints: string[];
  forbiddenElements: string[];
  seedHint: string | null;
  adapterVersion: string;
  qaStatus: 'pending' | 'passed' | 'warning' | 'failed';
};

export type PromptModelFormat =
  | 'general'
  | 'runway'
  | 'kling'
  | 'pika'
  | 'sora'
  | 'midjourney_video'
  | 'custom';

export type PromptModelFormatOutput = {
  format: PromptModelFormat;
  label: string;
  prompt: string;
  notes: string[];
};

export type VideoPromptFields = {
  subject: string;
  character: string;
  action: string;
  performance: string;
  blocking: string;
  camera: string;
  shotType: string;
  lens: string;
  lighting: string;
  environment: string;
  mood: string;
  visualStyle: string;
  pace: string;
  continuity: string;
  negativePrompt: string;
  modelSpecificNotes: string;
};

export type BlenderPrevizContract = {
  coordinateSystem: 'blender_default';
  unit: 'meter';
  originDefinition: string;
  scaleReference: string;
  sceneObjects: string[];
  characters: string[];
  cameras: string[];
  lights: string[];
  keyframes: string[];
  constraints: string[];
  validationStatus: 'ready_for_manual_previz';
};

export type PromptShotContext = {
  primarySubject?: string;
  primaryAction?: string;
  dramaticQuestion?: string;
  scriptExcerpt?: string;
};

export type PromptSkillContext = {
  skillId: string;
  name: string;
  category: string;
  version: number;
  description: string;
  prompt: string;
};

export type PromptPackageQaResult = {
  promptPackage: PromptPackage;
  qaReport: QaReport;
};

export type CompilePromptPackageOptions = {
  targetModelFamily?: PromptPackage['targetModelFamily'];
  targetModelName?: string;
  seedHint?: string;
  adapterVersion?: string;
  qaStatus?: PromptPackage['qaStatus'];
  targetFormats?: PromptModelFormat[];
  shotContext?: PromptShotContext;
  skillContexts?: PromptSkillContext[];
};

export type CompileIntakePromptPackageOptions = CompilePromptPackageOptions & {
  shotId?: string;
};

const defaultForbiddenElements = [
  '禁止无动机光源',
  '禁止默认中心构图',
  '禁止额外剧情信息',
  '禁止第二个主要动作',
  '禁止反转既定轴线',
  '禁止油腻皮肤反光和无来源轮廓光'
];

const defaultTargetFormats: PromptModelFormat[] = [
  'general',
  'runway',
  'kling',
  'pika',
  'sora',
  'midjourney_video',
  'custom'
];

export function compilePromptPackage(
  pkg: ShotProductionPackage,
  options: CompilePromptPackageOptions = {}
): PromptPackage {
  const targetModelName = options.targetModelName ?? 'mock-director-v1';
  const negativePrompt = defaultForbiddenElements.join('；');
  const videoPromptFields = buildVideoPromptFields(pkg, targetModelName, negativePrompt, options.shotContext);
  const blenderPreviz = buildBlenderPrevizContract(pkg, videoPromptFields, options.shotContext);
  const targetFormats = options.targetFormats ?? defaultTargetFormats;
  const skillContexts = options.skillContexts ?? [];
  const skillExecutionConstraints = buildSkillExecutionConstraints(skillContexts);
  const actorSkillConstraints = filterSkillExecutionConstraints(skillContexts, ['performance', 'actor', 'acting', 'blocking']);
  const cameraSkillConstraints = filterSkillExecutionConstraints(skillContexts, [
    'camera',
    'film',
    'film-language',
    'cinematography',
    'storyboard',
    'shot',
    'axis'
  ]);
  const continuitySkillConstraints = filterSkillExecutionConstraints(skillContexts, [
    'axis',
    'continuity',
    'film-language',
    'storyboard',
    'camera',
    'shot'
  ]);

  const promptPackage: PromptPackage = {
    promptPackageId: `prompt_${pkg.shotId}`,
    shotId: pkg.shotId,
    targetModelFamily: options.targetModelFamily ?? 'text_to_video_prompt_package',
    targetModelName,
    chinesePrompt: '',
    videoPromptFields,
    blenderPreviz,
    modelFormats: buildModelFormats(videoPromptFields, targetFormats),
    englishStableFields: {
      shot_id: pkg.shotId,
      dramatic_purpose: pkg.sections.directorAnalysis.content,
      actor_blocking: pkg.sections.actorBlocking.content,
      staging: pkg.sections.staging.content,
      camera_plan: pkg.sections.cameraPlan.content,
      lighting_plan: pkg.sections.lightingPlan.content,
      sound_plan: pkg.sections.soundPlan.content,
      axis_plan: pkg.sections.axisPlan.content,
      skill_contexts: renderSkillContextSnapshot(skillContexts),
      skill_execution_constraints: skillExecutionConstraints.join('\n'),
      blender_previz: JSON.stringify(blenderPreviz)
    },
    negativePrompt,
    continuityConstraints: [
      '保持既定轴线与视线目标，不反转银幕方向。',
      pkg.sections.axisPlan.content,
      ...continuitySkillConstraints
    ],
    cameraConstraints: [
      '只允许一个主要摄影运动。',
      pkg.sections.cameraPlan.content,
      ...cameraSkillConstraints
    ],
    lightingConstraints: [
      '所有光影必须来自可解释的真实光源或场景反射。',
      pkg.sections.lightingPlan.content
    ],
    actorConstraints: [
      '表演以气息、视线、手部和身体重量变化承载情绪，不用夸张表情。',
      pkg.sections.actorBlocking.content,
      ...actorSkillConstraints
    ],
    forbiddenElements: defaultForbiddenElements,
    seedHint: options.seedHint ?? null,
    adapterVersion: options.adapterVersion ?? 'prompt-package-v1',
    qaStatus: options.qaStatus ?? 'pending'
  };

  promptPackage.chinesePrompt = buildChinesePrompt(promptPackage, pkg, options.shotContext, skillContexts);
  return promptPackage;
}

export function compilePromptPackageFromCreativeIntake(
  analysis: CreativeIntakeAnalysis,
  options: CompileIntakePromptPackageOptions = {}
): PromptPackage {
  const shotId = options.shotId ?? 'shot_intake';
  const targetModelName = options.targetModelName ?? analysis.targetModel;
  const targetFormats = options.targetFormats ?? defaultTargetFormats;
  const videoPromptFields: VideoPromptFields = {
    ...analysis.stableVideoPrompt,
    modelSpecificNotes: `${targetModelName}：${analysis.stableVideoPrompt.modelSpecificNotes}`
  };
  const negativePrompt = analysis.stableVideoPrompt.negativePrompt;
  const blenderPreviz = buildIntakeBlenderPrevizContract(shotId, videoPromptFields, analysis);
  const promptPackage: PromptPackage = {
    promptPackageId: `prompt_intake_${shotId}`,
    shotId,
    targetModelFamily: options.targetModelFamily ?? 'text_to_video_prompt_package',
    targetModelName,
    chinesePrompt: '',
    videoPromptFields,
    blenderPreviz,
    modelFormats: buildModelFormats(videoPromptFields, targetFormats),
    englishStableFields: {
      input_kind: analysis.inputKind,
      story_premise: analysis.structure.storyPremise,
      theme: analysis.structure.theme,
      character_relationships: intakeStructureList(
        analysis.structure.characterRelationships,
        '人物关系待补充，需要明确谁推动冲突、谁承受后果。'
      ).join('；'),
      character_goals: intakeStructureList(
        analysis.structure.characterGoals,
        '确认当前镜头里角色想获得什么、害怕失去什么，以及动作终点。'
      ).join('；'),
      scene: analysis.structure.scene,
      emotion: analysis.structure.emotion,
      dialogue: intakeStructureList(
        analysis.structure.dialogue,
        '本镜头优先用动作和视线承载信息，不依赖解释性台词。'
      ).join('；'),
      camera: analysis.structure.camera,
      time: intakeStructureValue(analysis.structure.time, '时间状态待补充'),
      space: intakeStructureValue(analysis.structure.space, analysis.stableVideoPrompt.environment),
      rhythm: intakeStructureValue(analysis.structure.rhythm, analysis.stableVideoPrompt.pace),
      visual_style: intakeStructureValue(analysis.structure.visualStyle, analysis.stableVideoPrompt.visualStyle),
      video_constraints: intakeStructureList(
        analysis.structure.videoConstraints,
        '单镜头执行'
      ).join('；'),
      blender_previz: JSON.stringify(blenderPreviz)
    },
    negativePrompt,
    continuityConstraints: [
      analysis.stableVideoPrompt.continuity,
      ...analysis.diagnosis.missingInfo.map((item) => `补充确认：${item}`)
    ],
    cameraConstraints: [
      '一个镜头只执行一个主要摄影运动。',
      analysis.stableVideoPrompt.camera
    ],
    lightingConstraints: [
      '所有光影必须来自可解释的真实光源或场景反射。',
      analysis.stableVideoPrompt.lighting
    ],
    actorConstraints: [
      analysis.stableVideoPrompt.performance,
      analysis.stableVideoPrompt.blocking
    ],
    forbiddenElements: negativePrompt.split(/[；;]/).map((item) => item.trim()).filter(Boolean),
    seedHint: options.seedHint ?? null,
    adapterVersion: options.adapterVersion ?? 'prompt-package-v1',
    qaStatus: options.qaStatus ?? 'pending'
  };

  promptPackage.chinesePrompt = buildChinesePromptFromIntake(promptPackage, analysis);
  return promptPackage;
}

export function runPromptPackageQa(promptPackage: PromptPackage): QaReport {
  const checks = [
    checkPromptText(promptPackage.chinesePrompt, 'prompt_constraints', 'Prompt contains copy-ready constraints'),
    checkDirectorDeliveryChecklist(promptPackage.chinesePrompt),
    checkVideoModelExecutionPackage(promptPackage.chinesePrompt),
    checkVideoPromptFieldsComplete(promptPackage.videoPromptFields),
    checkVideoPromptFieldsSpecific(promptPackage.videoPromptFields),
    checkBlenderPrevizExecutable(promptPackage.blenderPreviz),
    checkPromptArray(promptPackage.cameraConstraints, 'one_camera_movement', 'Camera constraints are explicit'),
    checkPromptArray(promptPackage.lightingConstraints, 'motivated_light', 'Lighting constraints are explicit'),
    checkPromptArray(promptPackage.actorConstraints, 'performance_filmable', 'Actor constraints are explicit')
  ];
  const hasFail = checks.some((check) => check.result === 'fail');
  const hasWarning = checks.some((check) => check.result === 'warning');

  return {
    qaReportId: `qa_${promptPackage.promptPackageId}`,
    targetType: 'prompt_package',
    targetId: promptPackage.promptPackageId,
    status: hasFail ? 'failed' : hasWarning ? 'warning' : 'passed',
    checks,
    createdAt: new Date().toISOString()
  };
}

export function attachPromptPackageQa(promptPackage: PromptPackage): PromptPackageQaResult {
  const qaReport = runPromptPackageQa(promptPackage);

  return {
    promptPackage: {
      ...promptPackage,
      qaStatus: qaReport.status
    },
    qaReport
  };
}

function buildChinesePrompt(
  promptPackage: PromptPackage,
  pkg: ShotProductionPackage,
  shotContext?: PromptShotContext,
  skillContexts: PromptSkillContext[] = []
): string {
  const fields = promptPackage.videoPromptFields;
  const visibleChange =
    shotContext?.dramaticQuestion ?? '观众必须看到角色状态、空间关系或信息压力在本镜头内发生清晰变化。';
  const scriptContextLines = shotContext?.scriptExcerpt ? [`剧本依据：${shotContext.scriptExcerpt}`, ''] : [];

  return [
    `【完整提示词｜${pkg.shotId}】`,
    `目标模型：${promptPackage.targetModelFamily} / ${promptPackage.targetModelName}`,
    '',
    `镜头目的：${pkg.sections.directorAnalysis.content}`,
    `可见变化：${visibleChange}`,
    ...scriptContextLines,
    '',
    ...renderSkillContextSection(skillContexts),
    ...renderSkillExecutionConstraintSection(skillContexts),
    '【字段化视频提示词】',
    `Subject / 主体：${fields.subject}`,
    `Character / 角色：${fields.character}`,
    `Action / 动作：${fields.action}`,
    `Performance / 表演方式：${fields.performance}`,
    `Blocking / 演员调度：${fields.blocking}`,
    `Camera / 摄影机运动：${fields.camera}`,
    `Shot Type / 景别：${fields.shotType}`,
    `Lens / 镜头语言：${fields.lens}`,
    `Lighting / 灯光：${fields.lighting}`,
    `Environment / 场景：${fields.environment}`,
    `Mood / 情绪：${fields.mood}`,
    `Visual Style / 视觉风格：${fields.visualStyle}`,
    `Pace / 节奏：${fields.pace}`,
    `Continuity / 连贯性：${fields.continuity}`,
    `Negative Prompt / 避免项：${fields.negativePrompt}`,
    `Model-specific Notes / 模型适配说明：${promptPackage.targetModelName}：${fields.modelSpecificNotes}`,
    '',
    renderDirectorDeliveryChecklist(promptPackage),
    '',
    renderVideoModelExecutionPackage(promptPackage, pkg.sections.soundPlan.content),
    '',
    renderCurrentModelFormat(promptPackage),
    '',
    `声音：${pkg.sections.soundPlan.content}`,
    renderBlenderPrevizContract(promptPackage.blenderPreviz),
    '',
    `执行约束：一个镜头只执行一个主要动作和一个主要摄影运动；动作终点必须清楚；不要提前泄露后续情节。`,
    `负面约束：${promptPackage.negativePrompt}`,
    promptPackage.seedHint ? `Seed Hint：${promptPackage.seedHint}` : 'Seed Hint：保持当前镜头连续性即可，不强制固定随机种子。'
  ].join('\n');
}

function renderSkillContextSection(skillContexts: PromptSkillContext[]): string[] {
  if (skillContexts.length === 0) {
    return [];
  }

  return [
    '【参与生成Skill】',
    ...skillContexts.map((skill) =>
      [
        `- ${skill.name}（${skill.category} · v${skill.version}）`,
        `  Skill ID：${skill.skillId}`,
        `  适用说明：${skill.description}`,
        `  生成约束：${skill.prompt}`
      ].join('\n')
    ),
    ''
  ];
}

function renderSkillExecutionConstraintSection(skillContexts: PromptSkillContext[]): string[] {
  const constraints = buildSkillExecutionConstraints(skillContexts);

  if (constraints.length === 0) {
    return [];
  }

  return ['【Skill执行约束】', ...constraints.map((constraint) => `Skill约束：${constraint}`), ''];
}

function renderSkillContextSnapshot(skillContexts: PromptSkillContext[]): string {
  return skillContexts
    .map((skill) => `${skill.skillId} | ${skill.name} | ${skill.category} | v${skill.version} | ${skill.prompt}`)
    .join('\n');
}

function buildSkillExecutionConstraints(skillContexts: PromptSkillContext[]): string[] {
  return skillContexts
    .map((skill) => `${skill.name}：${skill.prompt || skill.description}`)
    .filter((constraint) => constraint.trim().length > 0);
}

function filterSkillExecutionConstraints(skillContexts: PromptSkillContext[], categoryKeywords: string[]): string[] {
  return skillContexts
    .filter((skill) => {
      const searchable = `${skill.category} ${skill.name} ${skill.description}`.toLowerCase();
      return categoryKeywords.some((keyword) => searchable.includes(keyword.toLowerCase()));
    })
    .map((skill) => `${skill.name} Skill约束：${skill.prompt || skill.description}`);
}

function buildChinesePromptFromIntake(
  promptPackage: PromptPackage,
  analysis: CreativeIntakeAnalysis
): string {
  const fields = promptPackage.videoPromptFields;
  const characterRelationships = intakeStructureList(
    analysis.structure.characterRelationships,
    '人物关系待补充，需要明确谁推动冲突、谁承受后果。'
  );
  const characterGoals = intakeStructureList(
    analysis.structure.characterGoals,
    '确认当前镜头里角色想获得什么、害怕失去什么，以及动作终点。'
  );
  const dialogue = intakeStructureList(
    analysis.structure.dialogue,
    '本镜头优先用动作和视线承载信息，不依赖解释性台词。'
  );
  const time = intakeStructureValue(analysis.structure.time, '时间状态待补充');
  const space = intakeStructureValue(analysis.structure.space, fields.environment);
  const rhythm = intakeStructureValue(analysis.structure.rhythm, fields.pace);
  const visualStyle = intakeStructureValue(analysis.structure.visualStyle, fields.visualStyle);
  const videoConstraints = intakeStructureList(analysis.structure.videoConstraints, '单镜头执行');

  return [
    `【完整提示词｜${promptPackage.shotId}】`,
    `目标模型：${promptPackage.targetModelFamily} / ${promptPackage.targetModelName}`,
    '',
    `镜头目的：${analysis.structure.storyPremise}`,
    `可见变化：${analysis.structure.theme}`,
    `问题诊断：${analysis.diagnosis.problems.join('；')}`,
    `匹配Skill：${analysis.skillMatches.map((skill) => skill.name).join('、')}`,
    '',
    '【内容结构化解析】',
    `故事主题：${analysis.structure.theme}`,
    `人物关系：${characterRelationships.join('；')}`,
    `人物目标：${characterGoals.join('；')}`,
    `冲突：${analysis.structure.conflict}`,
    `情绪：${analysis.structure.emotion}`,
    `对白处理：${dialogue.join('；')}`,
    `时间 / 空间：${time} / ${space}`,
    `节奏 / 视觉风格：${rhythm} / ${visualStyle}`,
    `潜在视频生成约束：${videoConstraints.join('；')}`,
    '',
    '【字段化视频提示词】',
    `Subject / 主体：${fields.subject}`,
    `Character / 角色：${fields.character}`,
    `Action / 动作：${fields.action}`,
    `Performance / 表演方式：${fields.performance}`,
    `Blocking / 演员调度：${fields.blocking}`,
    `Camera / 摄影机运动：${fields.camera}`,
    `Shot Type / 景别：${fields.shotType}`,
    `Lens / 镜头语言：${fields.lens}`,
    `Lighting / 灯光：${fields.lighting}`,
    `Environment / 场景：${fields.environment}`,
    `Mood / 情绪：${fields.mood}`,
    `Visual Style / 视觉风格：${fields.visualStyle}`,
    `Pace / 节奏：${fields.pace}`,
    `Continuity / 连贯性：${fields.continuity}`,
    `Negative Prompt / 避免项：${fields.negativePrompt}`,
    `Model-specific Notes / 模型适配说明：${fields.modelSpecificNotes}`,
    '',
    renderDirectorDeliveryChecklist(promptPackage),
    '',
    renderVideoModelExecutionPackage(
      promptPackage,
      '仅保留与动作直接相关的同期声：呼吸、衣料、脚步、道具触碰和场景底噪；不添加解释性配乐。'
    ),
    '',
    renderBlenderPrevizContract(promptPackage.blenderPreviz),
    '',
    `执行约束：${analysis.diagnosis.suggestions.join('；')}`,
    `负面约束：${promptPackage.negativePrompt}`,
    promptPackage.seedHint ? `Seed Hint：${promptPackage.seedHint}` : 'Seed Hint：保持当前镜头连续性即可，不强制固定随机种子。'
  ].join('\n');
}

function intakeStructureList(items: string[] | undefined, fallback: string): string[] {
  return items && items.length > 0 ? items : [fallback];
}

function intakeStructureValue(value: string | undefined, fallback: string): string {
  return value && value.trim().length > 0 ? value : fallback;
}

function renderDirectorDeliveryChecklist(promptPackage: PromptPackage): string {
  const fields = promptPackage.videoPromptFields;

  return [
    '【导演交付核验】',
    `动作终点：${fields.action}`,
    `表演可执行：${fields.performance}`,
    `调度路径：${fields.blocking}`,
    `轴线连续：${fields.continuity}`,
    `真实光源：${fields.lighting}`,
    `Blender预演：${promptPackage.blenderPreviz.validationStatus} / ${promptPackage.blenderPreviz.coordinateSystem}`,
    `模型适配：${promptPackage.targetModelName}；${fields.modelSpecificNotes}`,
    `负面约束：${promptPackage.negativePrompt}`
  ].join('\n');
}

function renderVideoModelExecutionPackage(promptPackage: PromptPackage, soundPlan: string): string {
  const fields = promptPackage.videoPromptFields;
  const skillConstraints = [
    ...promptPackage.actorConstraints,
    ...promptPackage.cameraConstraints,
    ...promptPackage.continuityConstraints,
    ...promptPackage.lightingConstraints
  ].filter((constraint) => constraint.includes('Skill约束'));

  return [
    '【视频模型执行包】',
    '镜头边界：单镜头执行，不拆成蒙太奇，不插入未来剧情。',
    '时长建议：6-10秒；只保留一个主要动作、一个主要摄影运动和一个清楚停机点。',
    `主体/场景：${fields.subject}；${fields.environment}`,
    `表演呼吸与动作终点：${fields.performance}；${fields.action}`,
    `演员调度：${fields.blocking}`,
    `摄影机调度：一个主要摄影运动；${fields.camera}`,
    `同期声：${soundPlan}`,
    `轴线硬约束：${fields.continuity}`,
    `光源硬约束：所有高光、轮廓光、反射和阴影必须来自真实光源或场景反射；${fields.lighting}`,
    ...(skillConstraints.length > 0 ? [`Skill约束：${skillConstraints.join('；')}`] : []),
    `模型执行正文：${fields.subject}；${fields.character}；${fields.action}；${fields.performance}；${fields.blocking}；${fields.camera}；${fields.lighting}；${fields.visualStyle}；${fields.pace}。`,
    `模型适配说明：${promptPackage.targetModelName}：${fields.modelSpecificNotes}`,
    `负面约束：${fields.negativePrompt}`,
    '输出质量门槛：主体清楚、动作终点清楚、摄影机停机点清楚、光源动机清楚、负面约束生效。'
  ].join('\n');
}

function renderCurrentModelFormat(promptPackage: PromptPackage): string {
  const currentFormat = promptPackage.modelFormats[0];

  if (!currentFormat) {
    return '【当前模型格式｜通用视频提示词】\n模型格式注意事项：使用字段化视频提示词作为跨模型基准版本。';
  }

  return [
    `【当前模型格式｜${currentFormat.label}】`,
    currentFormat.prompt,
    `模型格式注意事项：${currentFormat.notes.join('；')}`
  ].join('\n');
}

function buildVideoPromptFields(
  pkg: ShotProductionPackage,
  targetModelName: string,
  negativePrompt: string,
  shotContext?: PromptShotContext
): VideoPromptFields {
  return {
    subject: shotContext?.primarySubject
      ? `${shotContext.primarySubject}；镜头 ${pkg.shotId} 的主要人物、目标物与空间压力关系。`
      : `镜头 ${pkg.shotId} 的主要人物、目标物与空间压力关系。`,
    character: '当前镜头主要人物；表演以气息、视线、手部停顿和身体重量变化为核心。',
    action: shotContext?.primaryAction
      ? `${shotContext.primaryAction}。动作终点必须清楚可见。`
      : '角色在镜头内完成一个主要动作，动作终点必须清楚可见。',
    performance: pkg.sections.actorBlocking.content,
    blocking: pkg.sections.staging.content,
    camera: pkg.sections.cameraPlan.content,
    shotType: inferShotType(pkg.sections.cameraPlan.content),
    lens: '自然透视，镜头选择服务人物压力和空间关系；避免夸张畸变。',
    lighting: pkg.sections.lightingPlan.content,
    environment: shotContext?.scriptExcerpt
      ? `以剧本依据为准：${shotContext.scriptExcerpt}`
      : '以剧本场景为准，保留人物、目标物、门/出口和真实光源的相对位置。',
    mood: pkg.sections.directorAnalysis.content,
    visualStyle: '写实电影质感，低噪声构图，真实光源动机清楚，不做AI式过度磨皮或漂浮高光。',
    pace: '慢到中速，只服务一个戏剧动作和一个摄影运动。',
    continuity: pkg.sections.axisPlan.content,
    negativePrompt,
    modelSpecificNotes: `${targetModelName} 执行时保持单镜头，不拆成蒙太奇；优先稳定动作终点、轴线、光源方向和人物视线。`
  };
}

function buildBlenderPrevizContract(
  pkg: ShotProductionPackage,
  fields: VideoPromptFields,
  shotContext?: PromptShotContext
): BlenderPrevizContract {
  const subject = shotContext?.primarySubject ?? fields.subject;
  const action = shotContext?.primaryAction ?? fields.action;

  return {
    coordinateSystem: 'blender_default',
    unit: 'meter',
    originDefinition: `世界原点放在主要表演区地面中心；${subject} 的动作终点作为 +Y 方向参考。`,
    scaleReference: '角色身高按 1.7m 建立灰模；门、桌、目标物和墙面只用简化盒体校验比例、遮挡和运动距离。',
    sceneObjects: [
      `主体/目标物：${subject}`,
      `场景依据：${fields.environment}`,
      `调度区域：${pkg.sections.staging.content}`
    ],
    characters: [
      `Actor_A：${pkg.sections.actorBlocking.content}`,
      `表演动作：${action}`
    ],
    cameras: [
      `Camera_A：${pkg.sections.cameraPlan.content}`,
      `摄影约束：只保留一个主要摄影运动，停机点必须落在动作终点。`
    ],
    lights: [
      `Motivated_Light_A：${pkg.sections.lightingPlan.content}`,
      `光源校验：所有高光、轮廓和反射必须能从 Motivated_Light_A 或场景反射解释。`
    ],
    keyframes: [
      `Frame 001：建立起始构图、角色起点、目标物和真实光源方向。`,
      `Frame 050：角色执行主动作中段，检查身体重心、视线方向和摄影机路径是否仍在同一轴线内。`,
      `Frame 100：停在动作终点和摄影机停机点，确认观众能读到可见变化。`
    ],
    constraints: [
      '只验证空间、轴线、摄影机路径、遮挡和光源方向，不生成最终画面或视频。',
      `轴线锁定：${pkg.sections.axisPlan.content}`,
      '一个主动作、一个主摄影机运动；不得加入未来情节、额外角色动作或无动机光源。'
    ],
    validationStatus: 'ready_for_manual_previz'
  };
}

function buildIntakeBlenderPrevizContract(
  shotId: string,
  fields: VideoPromptFields,
  analysis: CreativeIntakeAnalysis
): BlenderPrevizContract {
  return {
    coordinateSystem: 'blender_default',
    unit: 'meter',
    originDefinition: `世界原点放在 ${analysis.structure.scene} 的主要表演区地面中心；镜头 ${shotId} 的动作终点作为 +Y 方向参考。`,
    scaleReference: '角色身高按 1.7m 建立灰模；场景、目标物和真实光源使用简化几何做比例和遮挡校验。',
    sceneObjects: [
      `主体/目标物：${fields.subject}`,
      `场景依据：${fields.environment}`,
      `冲突空间：${analysis.structure.conflict}`
    ],
    characters: [
      `Actor_A：${fields.performance}`,
      `调度：${fields.blocking}`
    ],
    cameras: [
      `Camera_A：${fields.camera}`,
      `摄影约束：只保留一个主要摄影运动，停机点必须落在动作终点。`
    ],
    lights: [
      `Motivated_Light_A：${fields.lighting}`,
      `光源校验：所有高光、轮廓和反射必须能从 Motivated_Light_A 或场景反射解释。`
    ],
    keyframes: [
      'Frame 001：建立起始构图、角色起点、目标物和真实光源方向。',
      'Frame 050：角色执行主动作中段，检查身体重心、视线方向和摄影机路径是否仍在同一轴线内。',
      'Frame 100：停在动作终点和摄影机停机点，确认观众能读到可见变化。'
    ],
    constraints: [
      '只验证空间、轴线、摄影机路径、遮挡和光源方向，不生成最终画面或视频。',
      `连续性锁定：${fields.continuity}`,
      '一个主动作、一个主摄影机运动；不得加入未来情节、额外角色动作或无动机光源。'
    ],
    validationStatus: 'ready_for_manual_previz'
  };
}

function renderBlenderPrevizContract(contract: BlenderPrevizContract): string {
  return [
    '【Blender预演合同】',
    `coordinate_system: ${contract.coordinateSystem}`,
    `unit: ${contract.unit}`,
    `origin_definition: ${contract.originDefinition}`,
    `scale_reference: ${contract.scaleReference}`,
    `scene_objects: ${contract.sceneObjects.join('；')}`,
    `characters: ${contract.characters.join('；')}`,
    `cameras: ${contract.cameras.join('；')}`,
    `lights: ${contract.lights.join('；')}`,
    `keyframes: ${contract.keyframes.join('；')}`,
    `constraints: ${contract.constraints.join('；')}`,
    `validation_status: ${contract.validationStatus}`
  ].join('\n');
}

function checkPromptText(content: string, ruleCode: string, title: string): QaReport['checks'][number] {
  const pass = content.trim().length >= 80 && content.includes('Negative Prompt / 避免项');

  return {
    ruleCode,
    title,
    result: pass ? 'pass' : 'fail',
    severity: pass ? 'low' : 'blocking',
    evidence: pass ? content.slice(0, 120) : 'Prompt is missing copy-ready constraints',
    suggestion: pass ? 'No action required' : 'Regenerate the prompt package with full field constraints'
  };
}

function checkPromptArray(items: string[], ruleCode: string, title: string): QaReport['checks'][number] {
  const usableItems = items.filter((item) => item.trim().length >= 8);
  const pass = usableItems.length > 0;

  return {
    ruleCode,
    title,
    result: pass ? 'pass' : 'fail',
    severity: pass ? 'low' : 'blocking',
    evidence: pass ? usableItems.join('；').slice(0, 120) : 'Missing usable constraint entries',
    suggestion: pass ? 'No action required' : 'Regenerate prompt constraints from the current shot package'
  };
}

function checkDirectorDeliveryChecklist(content: string): QaReport['checks'][number] {
  const requiredLabels = [
    '【导演交付核验】',
    '动作终点：',
    '表演可执行：',
    '调度路径：',
    '轴线连续：',
    '真实光源：',
    'Blender预演：',
    '模型适配：',
    '负面约束：'
  ];
  const missingLabels = requiredLabels.filter((label) => !content.includes(label));
  const pass = missingLabels.length === 0;

  return {
    ruleCode: 'director_delivery_checklist',
    title: 'Director delivery checklist is present',
    result: pass ? 'pass' : 'fail',
    severity: pass ? 'low' : 'blocking',
    evidence: pass ? 'Final prompt contains director delivery checklist' : `Missing labels: ${missingLabels.join('、')}`,
    suggestion: pass
      ? 'No action required'
      : 'Regenerate the final prompt with action endpoint, performance, blocking, axis, lighting, Blender, model, and negative constraints'
  };
}

function checkVideoModelExecutionPackage(content: string): QaReport['checks'][number] {
  const requiredLabels = [
    '【视频模型执行包】',
    '镜头边界：',
    '时长建议：',
    '表演呼吸与动作终点：',
    '摄影机调度：',
    '同期声：',
    '轴线硬约束：',
    '光源硬约束：',
    '模型执行正文：',
    '输出质量门槛：'
  ];
  const missingLabels = requiredLabels.filter((label) => !content.includes(label));
  const pass = missingLabels.length === 0;

  return {
    ruleCode: 'video_model_execution_package',
    title: 'Video model execution package is present',
    result: pass ? 'pass' : 'fail',
    severity: pass ? 'low' : 'blocking',
    evidence: pass ? 'Final prompt contains copy-ready video model execution package' : `Missing labels: ${missingLabels.join('、')}`,
    suggestion: pass
      ? 'No action required'
      : 'Regenerate the final prompt with shot boundary, duration, performance endpoint, camera movement, sync sound, axis, motivated light, model body, and quality gates'
  };
}

const videoPromptFieldLabels: Record<keyof VideoPromptFields, string> = {
  subject: 'Subject / 主体',
  character: 'Character / 角色',
  action: 'Action / 动作',
  performance: 'Performance / 表演方式',
  blocking: 'Blocking / 演员调度',
  camera: 'Camera / 摄影机运动',
  shotType: 'Shot Type / 景别',
  lens: 'Lens / 镜头语言',
  lighting: 'Lighting / 灯光',
  environment: 'Environment / 场景',
  mood: 'Mood / 情绪',
  visualStyle: 'Visual Style / 视觉风格',
  pace: 'Pace / 节奏',
  continuity: 'Continuity / 连贯性',
  negativePrompt: 'Negative Prompt / 避免项',
  modelSpecificNotes: 'Model-specific Notes / 模型适配说明'
};

const specificPromptFieldKeys: Array<keyof VideoPromptFields> = [
  'subject',
  'action',
  'performance',
  'blocking',
  'camera',
  'lighting',
  'environment',
  'continuity',
  'negativePrompt'
];

const vaguePromptTerms = [
  '电影感画面',
  '氛围感',
  '高级运镜',
  '高级镜头',
  '好看',
  '大片感',
  '情绪拉满',
  '有质感',
  '唯美',
  '震撼',
  '自然一点'
];

function checkVideoPromptFieldsComplete(fields: VideoPromptFields): QaReport['checks'][number] {
  const missingLabels = (Object.keys(videoPromptFieldLabels) as Array<keyof VideoPromptFields>).filter(
    (key) => fields[key].trim().length === 0
  ).map((key) => videoPromptFieldLabels[key]);
  const pass = missingLabels.length === 0;

  return {
    ruleCode: 'video_prompt_fields_complete',
    title: 'Final video prompt fields are complete',
    result: pass ? 'pass' : 'fail',
    severity: pass ? 'low' : 'blocking',
    evidence: pass ? 'All required final prompt fields are filled' : `Missing fields: ${missingLabels.join('、')}`,
    suggestion: pass ? 'No action required' : 'Regenerate or edit the final prompt package until every required field is filled'
  };
}

function checkVideoPromptFieldsSpecific(fields: VideoPromptFields): QaReport['checks'][number] {
  const vagueLabels = specificPromptFieldKeys.filter((key) => isPromptFieldVague(fields[key])).map(
    (key) => videoPromptFieldLabels[key]
  );
  const pass = vagueLabels.length === 0;

  return {
    ruleCode: 'video_prompt_fields_specific',
    title: 'Final video prompt fields are specific and executable',
    result: pass ? 'pass' : 'warning',
    severity: pass ? 'low' : 'medium',
    evidence: pass ? 'Core prompt fields contain executable production detail' : `Too vague: ${vagueLabels.join('、')}`,
    suggestion: pass
      ? 'No action required'
      : 'Replace abstract style words with visible subject, action endpoint, blocking path, camera movement, motivated lighting, continuity, and negative constraints'
  };
}

function isPromptFieldVague(value: string): boolean {
  const trimmed = value.trim();
  const normalized = trimmed.replace(/[，。；;,.、\s]/g, '');

  if (normalized.length < 4) {
    return true;
  }

  return vaguePromptTerms.some((term) => normalized === term || normalized.includes(term));
}

function checkBlenderPrevizExecutable(contract: BlenderPrevizContract | null | undefined): QaReport['checks'][number] {
  if (!contract) {
    return {
      ruleCode: 'blender_executable',
      title: 'Blender previz is executable',
      result: 'fail',
      severity: 'blocking',
      evidence: 'Blender previz contract is missing',
      suggestion: 'Regenerate Blender previz contract with unit, origin, scene objects, actor, camera, light, keyframes, and constraints'
    };
  }

  const sceneObjects = Array.isArray(contract.sceneObjects) ? contract.sceneObjects : [];
  const characters = Array.isArray(contract.characters) ? contract.characters : [];
  const cameras = Array.isArray(contract.cameras) ? contract.cameras : [];
  const lights = Array.isArray(contract.lights) ? contract.lights : [];
  const keyframes = Array.isArray(contract.keyframes) ? contract.keyframes : [];
  const constraints = Array.isArray(contract.constraints) ? contract.constraints : [];
  const requiredGroups = [
    contract.coordinateSystem === 'blender_default',
    contract.unit === 'meter',
    (contract.originDefinition ?? '').trim().length >= 12,
    (contract.scaleReference ?? '').trim().length >= 12,
    sceneObjects.length > 0,
    characters.length > 0,
    cameras.length > 0,
    lights.length > 0,
    keyframes.length >= 3,
    constraints.length > 0,
    contract.validationStatus === 'ready_for_manual_previz'
  ];
  const pass = requiredGroups.every(Boolean);

  return {
    ruleCode: 'blender_executable',
    title: 'Blender previz is executable',
    result: pass ? 'pass' : 'fail',
    severity: pass ? 'low' : 'blocking',
    evidence: pass
      ? `unit=${contract.unit}; keyframes=${keyframes.length}; cameras=${cameras.length}; lights=${lights.length}`
      : 'Blender previz contract is missing unit, origin, objects, camera, light, keyframes, or constraints',
    suggestion: pass
      ? 'No action required'
      : 'Regenerate Blender previz contract with unit, origin, scene objects, actor, camera, light, keyframes, and constraints'
  };
}

function inferShotType(cameraPlan: string): string {
  if (/close[- ]?up|特写/i.test(cameraPlan)) {
    return '特写';
  }

  if (/medium|中景/i.test(cameraPlan)) {
    return '中景';
  }

  if (/wide|远景/i.test(cameraPlan)) {
    return '远景';
  }

  return '按镜头语言设计执行';
}

function buildModelFormats(fields: VideoPromptFields, formats: PromptModelFormat[]): PromptModelFormatOutput[] {
  return formats.map((format) => ({
    format,
    label: formatLabel(format),
    prompt: renderModelFormatPrompt(format, fields),
    notes: formatNotes(format)
  }));
}

function formatLabel(format: PromptModelFormat): string {
  switch (format) {
    case 'general':
      return '通用视频提示词';
    case 'runway':
      return 'Runway 风格';
    case 'kling':
      return 'Kling 风格';
    case 'pika':
      return 'Pika 风格';
    case 'sora':
      return 'Sora 风格';
    case 'midjourney_video':
      return 'Midjourney 视频风格';
    case 'custom':
      return '自定义模型风格';
  }
}

function renderModelFormatPrompt(format: PromptModelFormat, fields: VideoPromptFields): string {
  const stableCore = [
    `主体：${fields.subject}`,
    `角色：${fields.character}`,
    `动作：${fields.action}`,
    `表演：${fields.performance}`,
    `调度：${fields.blocking}`,
    `摄影机：${fields.camera}`,
    `景别：${fields.shotType}`,
    `镜头语言：${fields.lens}`,
    `灯光：${fields.lighting}`,
    `场景：${fields.environment}`,
    `情绪：${fields.mood}`,
    `视觉风格：${fields.visualStyle}`,
    `节奏：${fields.pace}`,
    `连续性：${fields.continuity}`,
    `避免项：${fields.negativePrompt}`
  ];

  switch (format) {
    case 'general':
      return ['【通用视频提示词】', ...stableCore, `模型适配：${fields.modelSpecificNotes}`].join('\n');
    case 'runway':
      return [
        '【Runway 风格】',
        `${fields.subject}。${fields.action}`,
        `Camera: ${fields.camera}`,
        `Performance and blocking: ${fields.performance} ${fields.blocking}`,
        `Lighting and look: ${fields.lighting} ${fields.visualStyle}`,
        `Continuity: ${fields.continuity}`,
        `Negative: ${fields.negativePrompt}`
      ].join('\n');
    case 'kling':
      return [
        '【Kling 风格】',
        `单镜头执行：${fields.subject}`,
        `人物与动作：${fields.character}；${fields.action}`,
        `表演/走位：${fields.performance}；${fields.blocking}`,
        `镜头：${fields.shotType}，${fields.camera}，${fields.lens}`,
        `光影/环境：${fields.lighting}；${fields.environment}`,
        `节奏/连续性：${fields.pace}；${fields.continuity}`,
        `负面约束：${fields.negativePrompt}`
      ].join('\n');
    case 'pika':
      return [
        '【Pika 风格】',
        `Scene: ${fields.environment}`,
        `Subject: ${fields.subject}`,
        `Action: ${fields.action}`,
        `Camera movement: ${fields.camera}`,
        `Mood and style: ${fields.mood} ${fields.visualStyle}`,
        `Do not include: ${fields.negativePrompt}`
      ].join('\n');
    case 'sora':
      return [
        '【Sora 风格】',
        `A coherent single cinematic shot of ${fields.subject}`,
        `The character action is: ${fields.action}`,
        `Performance is grounded in: ${fields.performance}`,
        `Blocking and camera are locked: ${fields.blocking}; ${fields.camera}`,
        `Lighting and environment: ${fields.lighting}; ${fields.environment}`,
        `Continuity constraints: ${fields.continuity}`,
        `Avoid: ${fields.negativePrompt}`
      ].join('\n');
    case 'midjourney_video':
      return [
        '【Midjourney 视频风格】',
        `${fields.subject}, ${fields.action}, ${fields.shotType}, ${fields.lens}, ${fields.lighting}, ${fields.environment}, ${fields.mood}, ${fields.visualStyle}`,
        `motion: ${fields.camera}; pace: ${fields.pace}; continuity: ${fields.continuity}`,
        `--no ${fields.negativePrompt}`
      ].join('\n');
    case 'custom':
      return [
        '【自定义模型风格】',
        JSON.stringify(
          {
            subject: fields.subject,
            character: fields.character,
            action: fields.action,
            performance: fields.performance,
            blocking: fields.blocking,
            camera: fields.camera,
            shotType: fields.shotType,
            lens: fields.lens,
            lighting: fields.lighting,
            environment: fields.environment,
            mood: fields.mood,
            visualStyle: fields.visualStyle,
            pace: fields.pace,
            continuity: fields.continuity,
            negativePrompt: fields.negativePrompt,
            modelSpecificNotes: fields.modelSpecificNotes
          },
          null,
          2
        )
      ].join('\n');
  }
}

function formatNotes(format: PromptModelFormat): string[] {
  switch (format) {
    case 'general':
      return ['字段完整，适合作为跨模型基准版本。'];
    case 'runway':
      return ['压缩为短段落和显式 Camera / Negative 字段。'];
    case 'kling':
      return ['强调单镜头、动作终点、人物调度和负面约束。', '优先保证主体、动作、镜头运动和光源方向稳定。'];
    case 'pika':
      return ['保留场景、主体、动作、摄影机和风格字段，避免过长。'];
    case 'sora':
      return ['强调连续性、真实物理光源、单镜头内部因果。'];
    case 'midjourney_video':
      return ['用逗号短语和 --no 避免项组织，适合图像/视频风格扩展。'];
    case 'custom':
      return ['结构化 JSON，便于后续自定义模型适配器读取。'];
  }
}
