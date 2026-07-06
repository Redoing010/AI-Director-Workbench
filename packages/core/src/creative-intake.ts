export type CreativeInputKind =
  | 'script'
  | 'storyboard'
  | 'scene_description'
  | 'character_setting'
  | 'shooting_requirement'
  | 'ai_video_request'
  | 'video_prompt'
  | 'mixed_creative_text';

export type CreativeIntakeInput = {
  text: string;
  targetModel?: string;
  skillContexts?: CreativeSkillContext[];
};

export type CreativeInputClassification = {
  inputKind: CreativeInputKind;
  confidence: number;
  reason: string;
  requiresClarification: boolean;
  clarificationQuestions: string[];
};

export type CreativeStructure = {
  storyPremise: string;
  theme: string;
  characters: string[];
  characterRelationships: string[];
  characterGoals: string[];
  conflict: string;
  scene: string;
  emotion: string;
  actions: string[];
  dialogue: string[];
  camera: string;
  time: string;
  space: string;
  rhythm: string;
  visualStyle: string;
  videoConstraints: string[];
};

export type CreativeDiagnosis = {
  strengths: string[];
  problems: string[];
  risks: string[];
  missingInfo: string[];
  priorityFixes: string[];
  suggestions: string[];
};

export type CreativeProfessionalAdvice = {
  screenwriting: string[];
  directing: string[];
  cinematography: string[];
  performance: string[];
  storyboard: string[];
  aiVideo: string[];
};

export type CreativePerformancePlan = {
  actingObjective: string;
  emotionalArc: string;
  breath: string;
  eyeLine: string;
  pauseAndGesture: string;
  bodyBehavior: string;
  distanceShift: string;
  movementPath: string;
  cameraRelationship: string;
};

export type CreativeShotStoryboardPlan = {
  shotType: string;
  framing: string;
  cameraPosition: string;
  cameraMovement: string;
  shotRhythm: string;
  editPoint: string;
  continuityRisk: string;
  generationNote: string;
};

export type SkillMatch = {
  skillId: string;
  name: string;
  category: string;
  reason: string;
  confidence: number;
};

export type CreativeSkillContext = {
  skillId: string;
  name: string;
  category: string;
  version: number;
  description: string;
  prompt: string;
  applicableScenes?: string[];
  inputRequirements?: string[];
  analysisMethods?: string[];
  outputFormats?: string[];
  promptTemplate?: string;
  qualityStandards?: string[];
  negativeExamples?: string[];
};

export type StableVideoPrompt = {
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

export type CreativeIntakeAnalysis = {
  inputKind: CreativeInputKind;
  classification: CreativeInputClassification;
  targetModel: string;
  structure: CreativeStructure;
  diagnosis: CreativeDiagnosis;
  professionalAdvice: CreativeProfessionalAdvice;
  performancePlan: CreativePerformancePlan;
  shotStoryboardPlan: CreativeShotStoryboardPlan;
  skillMatches: SkillMatch[];
  stableVideoPrompt: StableVideoPrompt;
  copyReadyPrompt: string;
};

export function analyzeCreativeInput(input: CreativeIntakeInput): CreativeIntakeAnalysis {
  const text = input.text.trim();
  const targetModel = input.targetModel?.trim() || '通用视频模型';
  const classification = classifyCreativeInput(text);
  const inputKind = classification.inputKind;
  const structure = buildStructure(text, inputKind);
  const diagnosis = buildDiagnosis(text, inputKind, classification);
  const skillContexts = input.skillContexts ?? [];
  const professionalAdvice = buildProfessionalAdvice(structure, diagnosis, classification, skillContexts);
  const skillMatches = buildSkillMatches(inputKind, text, skillContexts);
  const stableVideoPrompt = buildStableVideoPrompt(text, structure, targetModel, skillContexts);
  const performancePlan = buildPerformancePlan(structure, stableVideoPrompt);
  const shotStoryboardPlan = buildShotStoryboardPlan(stableVideoPrompt);

  return {
    inputKind,
    classification,
    targetModel,
    structure,
    diagnosis,
    professionalAdvice,
    performancePlan,
    shotStoryboardPlan,
    skillMatches,
    stableVideoPrompt,
    copyReadyPrompt: renderCopyReadyPrompt(stableVideoPrompt, targetModel, skillContexts)
  };
}

export function classifyCreativeInput(inputText: string): CreativeInputClassification {
  const text = inputText.trim();

  if (isExistingVideoPrompt(text)) {
    return {
      inputKind: 'video_prompt',
      confidence: 0.93,
      reason: '文本包含已有视频提示词、字段化提示词或 Negative Prompt 标记。',
      requiresClarification: false,
      clarificationQuestions: []
    };
  }

  if (/人物设定|角色设定|人物小传|角色小传/.test(text)) {
    return {
      inputKind: 'character_setting',
      confidence: 0.92,
      reason: '文本包含人物设定或角色小传标记。',
      requiresClarification: false,
      clarificationQuestions: []
    };
  }

  if (/拍摄需求|拍摄要求|拍摄计划|拍摄目标|现场执行|制片需求|制作需求/.test(text)) {
    return {
      inputKind: 'shooting_requirement',
      confidence: 0.89,
      reason: '文本包含拍摄需求、现场执行或制片需求标记。',
      requiresClarification: false,
      clarificationQuestions: []
    };
  }

  if (/AI\s*视频生成需求|AI视频生成需求|视频生成需求|文生视频|图生视频|T2V|I2V|Runway|Kling|Pika|Sora/i.test(text)) {
    return {
      inputKind: 'ai_video_request',
      confidence: 0.9,
      reason: '文本包含 AI 视频生成需求、目标模型或生成格式标记。',
      requiresClarification: false,
      clarificationQuestions: []
    };
  }

  if (/镜头\s*\d*|分镜|景别|运镜|摄影机|构图/.test(text)) {
    return {
      inputKind: 'storyboard',
      confidence: 0.94,
      reason: '文本包含镜头、分镜、景别、运镜、摄影机或构图信息。',
      requiresClarification: false,
      clarificationQuestions: []
    };
  }

  if (/提示词|prompt|负面|negative/i.test(text)) {
    return {
      inputKind: 'video_prompt',
      confidence: 0.9,
      reason: '文本包含已有视频提示词或负面提示词标记。',
      requiresClarification: false,
      clarificationQuestions: []
    };
  }

  if (/第.+场|内景|外景|INT\.|EXT\.|对白|台词/.test(text)) {
    return {
      inputKind: 'script',
      confidence: 0.88,
      reason: '文本包含场次、内外景、对白或台词等剧本标记。',
      requiresClarification: false,
      clarificationQuestions: []
    };
  }

  if (/场景|地点|空间|办公室|天桥|街道/.test(text)) {
    return {
      inputKind: 'scene_description',
      confidence: 0.78,
      reason: '文本主要描述空间、地点或场景。',
      requiresClarification: false,
      clarificationQuestions: []
    };
  }

  return {
    inputKind: 'mixed_creative_text',
    confidence: 0.35,
    reason: '缺少剧本、分镜、人物设定、场景设定或提示词等明确标记。',
    requiresClarification: true,
    clarificationQuestions: [
      '请补充这段内容属于剧本、分镜、人物设定、场景设定、拍摄需求还是已有视频提示词。',
      '请补充主要角色、场景、目标模型和本次想优化的具体结果。'
    ]
  };
}

function isExistingVideoPrompt(text: string): boolean {
  const explicitExistingPrompt = /已有提示词|现有提示词|原提示词|原始提示词|稳定视频提示词|视频提示词/.test(text);
  const promptFieldCount = [
    /Subject\s*\/\s*主体/i,
    /Character\s*\/\s*角色/i,
    /Action\s*\/\s*动作/i,
    /Performance\s*\/\s*表演/i,
    /Blocking\s*\/\s*演员调度/i,
    /Camera\s*\/\s*摄影机/i,
    /Lighting\s*\/\s*灯光/i,
    /Continuity\s*\/\s*连贯性/i,
    /Negative\s+Prompt\s*\/\s*避免项/i,
    /Model-specific\s+Notes\s*\/\s*模型适配说明/i
  ].filter((pattern) => pattern.test(text)).length;
  const hasNegativePrompt = /Negative\s+Prompt|负面提示词|负面约束|避免项/i.test(text);

  return explicitExistingPrompt || (hasNegativePrompt && promptFieldCount >= 2) || promptFieldCount >= 3;
}

function buildStructure(text: string, inputKind: CreativeInputKind): CreativeStructure {
  return {
    storyPremise: inferPremise(text, inputKind),
    theme: inferTheme(text),
    characters: inferCharacters(text),
    characterRelationships: inferCharacterRelationships(text),
    characterGoals: inferCharacterGoals(text),
    conflict: inferConflict(text),
    scene: inferScene(text),
    emotion: inferEmotion(text),
    actions: inferActions(text),
    dialogue: inferDialogue(text),
    camera: inferCamera(text),
    time: inferTime(text),
    space: inferSpace(text),
    rhythm: inferRhythm(text),
    visualStyle: inferVisualStyle(text),
    videoConstraints: inferVideoConstraints(text)
  };
}

function buildDiagnosis(
  text: string,
  inputKind: CreativeInputKind,
  classification: CreativeInputClassification
): CreativeDiagnosis {
  const strengths: string[] = [];
  const problems = ['人物目标和阻碍还不够明确'];
  const risks: string[] = [];
  const missingInfo = ['缺少明确的镜头终点'];
  const priorityFixes: string[] = [];
  const suggestions = [
    '把本镜头压缩为一个主要动作、一个清晰情绪转折和一个可见动作终点。',
    '补充角色进入镜头前的心理状态，以及镜头结束时观众必须获得的信息。',
    '为光源、轴线、视线目标和人物站位写出可验证的空间依据。'
  ];

  if (inputKind === 'character_setting') {
    strengths.push('已经提供了人物身份或角色基础信息。');
    risks.push('人物设定如果不转译为可见动作，会停留在背景资料而不是表演指导。');
    priorityFixes.push('把人物设定转译为当前镜头的可见行为、气息、视线和动作终点。');
  } else if (inputKind === 'shooting_requirement') {
    strengths.push('已经提供了拍摄目标、现场约束或执行需求。');
    risks.push('拍摄需求如果不拆成调度、机位、光源和动作终点，现场执行会失去判断依据。');
    priorityFixes.push('把拍摄需求拆成镜头目的、演员调度、摄影机路径、光源依据和可验证动作终点。');
  } else if (inputKind === 'ai_video_request') {
    strengths.push('已经说明 AI 视频生成目标、模型方向或输出格式。');
    risks.push('AI 视频生成需求如果缺少主体、动作终点、镜头运动和负面约束，容易输出不稳定结果。');
    priorityFixes.push('先锁定目标模型、时长、主体、动作终点、镜头运动、真实光源和负面约束。');
  } else if (inputKind === 'scene_description') {
    strengths.push('已经提供了空间或场景基础信息。');
    risks.push('场景设定如果不转译为空间层次、真实光源和人物调度，会停留在美术描述而不是可拍摄镜头。');
    priorityFixes.push('把场景设定转译为可拍摄的空间层次、真实光源方向、人物站位和动作终点。');
  } else if (/发现|走进|停|看|拿|镜头|分镜|动作/.test(text)) {
    strengths.push('已经提供了可拍摄的主要动作或核心事件。');
  } else {
    strengths.push('已经提供了可进入初步分析的创作材料。');
  }

  if (!classification.requiresClarification) {
    strengths.push('已经给出明确类型，系统可以进入结构化分析。');
  }

  if (inputKind === 'video_prompt') {
    problems.push('已有提示词缺少导演目的和连续性约束');
    risks.push('已有提示词如果缺少导演目的，容易堆词但不形成稳定镜头。');
  }

  if (classification.requiresClarification) {
    risks.push('输入类型不清会导致 Skill 匹配不稳定。');
    missingInfo.unshift('缺少明确的输入类型');
    priorityFixes.unshift('先补充内容类型、目标输出、主要角色、场景和目标模型。');
    suggestions.unshift('先补充内容类型、目标输出、主要角色、场景和目标模型，再进入导演分析。');
  }

  risks.push('如果不补足动作终点，生成结果容易变成氛围片段而不是戏剧镜头。');

  if (!classification.requiresClarification) {
    priorityFixes.push('先锁定本镜头的动作终点，再补齐角色目标、阻碍和情绪变化。');
  }

  if (!/光|灯|路灯|窗|冷|暖/.test(text)) {
    missingInfo.push('缺少真实光源来源');
  }

  if (!/轴线|方向|左|右|前景|中景|后景/.test(text)) {
    missingInfo.push('缺少轴线和银幕方向');
  }

  if (!/光|灯|路灯|窗|冷|暖/.test(text) || !/轴线|方向|左|右|前景|中景|后景/.test(text)) {
    priorityFixes.push('补充真实光源、轴线方向和人物/目标物站位，再进入提示词生成。');
  }

  return {
    strengths,
    problems,
    risks,
    missingInfo,
    priorityFixes,
    suggestions
  };
}

function buildProfessionalAdvice(
  structure: CreativeStructure,
  diagnosis: CreativeDiagnosis,
  classification: CreativeInputClassification,
  skillContexts: CreativeSkillContext[] = []
): CreativeProfessionalAdvice {
  const clarificationPrefix = classification.requiresClarification
    ? '先补充内容类型、目标输出、主要角色、场景和目标模型，再进入导演分析。'
    : null;
  const skillAdvice = skillContexts.map((skill) => `已应用 ${skill.name}：${skill.description}`);

  return {
    screenwriting: compactAdvice([
      clarificationPrefix,
      '明确角色此刻想要什么、被什么阻碍，并把冲突落到一个可见动作终点。',
      `把主题压到本镜头可见的信息变化：${structure.theme}`,
      `优先修正：${diagnosis.missingInfo[0] ?? '补足镜头终点和人物动机'}。`
    ]),
    directing: compactAdvice([
      clarificationPrefix,
      '镜头只保留一个主要动作，让观众看见情绪从压住到暴露的变化。',
      classification.inputKind === 'shooting_requirement'
        ? '拍摄需求必须先落成现场可执行的演员走位、摄影机路径、光源位置和停机点。'
        : null,
      `导演目的必须服务这条冲突：${structure.conflict}`,
      '不要用解释性旁白替代表演、调度和物件证据。'
    ]),
    cinematography: compactAdvice([
      clarificationPrefix,
      '先确定光源方向和银幕方向，再选择推进、横移或静止观察。',
      classification.inputKind === 'scene_description'
        ? '场景设定必须明确真实光源、空间层次、前中后景关系和人物可执行站位。'
        : null,
      `摄影机策略：${structure.camera}`,
      '景别变化只围绕动作终点，不额外增加第二个视觉事件。',
      ...skillAdvice.filter((item) => /镜头|摄影|camera|axis|lighting|光影|轴线|运镜/i.test(item))
    ]),
    performance: compactAdvice([
      clarificationPrefix,
      '用呼吸、视线停顿、手部微动作表达压力，不用解释性台词。',
      '表演节奏先压住，再让一个身体细节泄露真实情绪。',
      '演员每一次转头、停步、伸手都要对应明确的心理触发。',
      ...skillAdvice.filter((item) => /表演|performance|actor|气息|呼吸|blocking/i.test(item))
    ]),
    storyboard: compactAdvice([
      clarificationPrefix,
      '补充起幅、止幅、景别、运动路径、剪辑点和动作终点。',
      `场景需要画清人物、目标物和出口方向：${structure.scene}`,
      '每格分镜只承担一个信息变化，避免把多个动作挤进同一镜头。',
      ...skillAdvice.filter((item) => /分镜|storyboard|shot|镜头|axis|轴线|连续性/i.test(item))
    ]),
    aiVideo: compactAdvice([
      clarificationPrefix,
      classification.inputKind === 'ai_video_request'
        ? '先锁定目标模型、时长、画幅、主体、动作终点和禁止项，再拆分为模型适配版本。'
        : null,
      '把主体、动作、镜头、光源、空间、节奏、负面约束拆成稳定字段。',
      '提示词必须锁定单镜头、动作终点、轴线、真实光源和连续性。',
      '负面约束要明确排除无动机光源、漂浮轮廓光、中心构图默认化和第二主动作。',
      ...skillAdvice
    ])
  };
}

function compactAdvice(items: Array<string | null>): string[] {
  return items.filter((item): item is string => Boolean(item));
}

function buildSkillMatches(
  inputKind: CreativeInputKind,
  text: string,
  skillContexts: CreativeSkillContext[] = []
): SkillMatch[] {
  const matches: SkillMatch[] = skillContexts.map((skill) => ({
    skillId: skill.skillId,
    name: skill.name,
    category: skill.category,
    reason: `用户选择的 Skill 已参与本次分析：v${skill.version}，${skill.description}`,
    confidence: 0.97
  }));

  if (inputKind === 'character_setting') {
    matches.push({
      skillId: 'skill_actor_performance',
      name: '人物表演 Skill',
      category: 'performance',
      reason: '输入包含人物设定，需要把身份信息转译为气息、视线、肢体和行为选择。',
      confidence: 0.91
    });
  }

  if (inputKind === 'shooting_requirement') {
    matches.push({
      skillId: 'skill_shooting_requirement_breakdown',
      name: '拍摄执行拆解 Skill',
      category: 'production',
      reason: '输入包含拍摄需求，需要拆成现场可执行的调度、机位、光源、道具和动作终点。',
      confidence: 0.9
    });
  }

  if (inputKind === 'ai_video_request') {
    matches.push({
      skillId: 'skill_ai_video_request',
      name: 'AI视频生成需求 Skill',
      category: 'ai-video',
      reason: '输入包含 AI 视频生成目标，需要锁定模型、时长、主体、动作、镜头和负面约束。',
      confidence: 0.92
    });
  }

  if (inputKind === 'scene_description') {
    matches.push({
      skillId: 'skill_scene_art_lighting',
      name: '场景美术灯光 Skill',
      category: 'scene-art-lighting',
      reason: '输入包含场景或空间设定，需要把美术、真实光源、空间层次、情绪和节奏转译为可拍摄镜头。',
      confidence: 0.89
    });
  }

  if (inputKind === 'storyboard' || /镜头|分镜|摄影|运镜/.test(text)) {
    matches.push({
      skillId: 'skill_storyboard_analysis',
      name: '分镜分析 Skill',
      category: 'storyboard',
      reason: '输入包含镜头或分镜语言，需要校验景别、运镜、轴线和动作密度。',
      confidence: 0.93
    });
  }

  const defaultMatches: SkillMatch[] = [
    {
      skillId: 'skill_film_language',
      name: '电影视听语言 Skill',
      category: 'director',
      reason: '需要把戏剧目的落实为构图、光影、声音和节奏。',
      confidence: 0.88
    },
    {
      skillId: 'skill_ai_video_prompt',
      name: 'AI视频提示词 Skill',
      category: 'prompt',
      reason: '最终输出需要稳定、字段化、可复制的视频模型提示词。',
      confidence: 0.86
    }
  ];

  for (const defaultMatch of defaultMatches) {
    if (!matches.some((match) => match.skillId === defaultMatch.skillId)) {
      matches.push(defaultMatch);
    }
  }

  return matches;
}

function buildStableVideoPrompt(
  text: string,
  structure: CreativeStructure,
  targetModel: string,
  skillContexts: CreativeSkillContext[] = []
): StableVideoPrompt {
  const skillQualityStandards = uniqueSkillLines(skillContexts.flatMap((skill) => skill.qualityStandards ?? []));
  const skillNegativeExamples = uniqueSkillLines(skillContexts.flatMap((skill) => skill.negativeExamples ?? []));
  const skillQualitySuffix =
    skillQualityStandards.length > 0 ? `；Skill质量约束：${skillQualityStandards.join('、')}` : '';
  const skillNegativeSuffix =
    skillNegativeExamples.length > 0 ? `；Skill反例约束：${skillNegativeExamples.join('、')}` : '';

  return {
    subject: inferSubject(text),
    character: structure.characters.join('、') || '当前镜头中的主要人物',
    action: structure.actions[0] ?? '完成一个可见的主要动作，动作终点清楚',
    performance: inferPerformance(text),
    blocking: inferBlocking(text),
    camera: structure.camera,
    shotType: inferShotType(text),
    lens: '自然透视，避免夸张广角畸变；镜头选择服务人物压力和空间关系。',
    lighting: inferLighting(text),
    environment: structure.space,
    mood: structure.emotion,
    visualStyle: structure.visualStyle,
    pace: structure.rhythm,
    continuity: `${structure.space}；保持人物视线、行动方向、道具位置和光源方向连续；不新增未交代角色或剧情信息。`,
    negativePrompt:
      `避免抽象堆词；禁止无动机光源、漂浮轮廓光、油腻皮肤反光、中心构图默认化、额外剧情、第二个主要动作、轴线反转。${skillNegativeSuffix}`,
    modelSpecificNotes: `保持${structure.videoConstraints.join('、')}；不拆成蒙太奇；优先稳定人物动作终点、空间方向和真实光源。${skillQualitySuffix}`
  };
}

function buildPerformancePlan(
  structure: CreativeStructure,
  prompt: StableVideoPrompt
): CreativePerformancePlan {
  const eyeLineTarget = /辞职信/.test(prompt.subject) ? '桌面证据和辞职信' : prompt.subject;

  return {
    actingObjective: `演员目标：把“${structure.conflict}”落到一个可见选择，而不是解释性台词。`,
    emotionalArc: `情绪层次：从${structure.emotion}进入，经过动作触发，最后让观众读到状态变化。`,
    breath: prompt.performance,
    eyeLine: `视线先锁定环境风险，再落到${eyeLineTarget}；关键停顿必须让观众看见角色在压住判断。`,
    pauseAndGesture: `停顿与手部：${prompt.action} 前保留半拍停顿，手部动作慢于视线变化。`,
    bodyBehavior: `肢体行为：${prompt.performance}`,
    distanceShift: `距离变化：${prompt.blocking}`,
    movementPath: prompt.blocking,
    cameraRelationship: `与镜头运动关系：${prompt.camera}；演员动作终点必须与摄影机停机点对齐。`
  };
}

function buildShotStoryboardPlan(prompt: StableVideoPrompt): CreativeShotStoryboardPlan {
  return {
    shotType: prompt.shotType,
    framing: `构图：保持${prompt.subject}、关键目标物和真实光源在同一可读空间关系内。`,
    cameraPosition: `机位：以${prompt.shotType}建立人物、目标物和出口方向，避免默认中心构图。`,
    cameraMovement: prompt.camera,
    shotRhythm: prompt.pace,
    editPoint: `剪辑点建议：在“${prompt.action}”的动作终点和情绪变化被读清后剪出。`,
    continuityRisk: `分镜连续性问题：若未锁定轴线、视线目标、光源方向和道具位置，下一镜容易发生轴线反转或空间跳变。`,
    generationNote: `每个镜头的生成建议：单镜头执行，锁定${prompt.subject}、${prompt.action}、${prompt.camera}和${prompt.lighting}。`
  };
}

function renderCopyReadyPrompt(
  prompt: StableVideoPrompt,
  targetModel: string,
  skillContexts: CreativeSkillContext[] = []
): string {
  const lines = [
    '【稳定视频提示词】',
    `Subject / 主体：${prompt.subject}`,
    `Character / 角色：${prompt.character}`,
    `Action / 动作：${prompt.action}`,
    `Performance / 表演方式：${prompt.performance}`,
    `Blocking / 演员调度：${prompt.blocking}`,
    `Camera / 摄影机运动：${prompt.camera}`,
    `Shot Type / 景别：${prompt.shotType}`,
    `Lens / 镜头语言：${prompt.lens}`,
    `Lighting / 灯光：${prompt.lighting}`,
    `Environment / 场景：${prompt.environment}`,
    `Mood / 情绪：${prompt.mood}`,
    `Visual Style / 视觉风格：${prompt.visualStyle}`,
    `Pace / 节奏：${prompt.pace}`,
    `Continuity / 连贯性：${prompt.continuity}`,
    `Negative Prompt / 避免项：${prompt.negativePrompt}`,
    `Model-specific Notes / 模型适配说明：${targetModel}：${prompt.modelSpecificNotes}`
  ];

  if (skillContexts.length > 0) {
    lines.push(`Skill Guidance / Skill指导：${skillContexts.map((skill) => skill.name).join('、')}`);
    lines.push(...formatSkillPromptTemplateLines(skillContexts));
    lines.push(...formatSkillConstraintLines(skillContexts));
    lines.push(...formatSkillAntiPatternLines(skillContexts));
  }

  return lines.join('\n');
}

function uniqueSkillLines(items: string[]): string[] {
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
}

function formatSkillPromptTemplateLines(skillContexts: CreativeSkillContext[]): string[] {
  return skillContexts
    .filter((skill) => typeof skill.promptTemplate === 'string' && skill.promptTemplate.trim().length > 0)
    .map((skill) => `Skill Prompt Template / Skill提示词模板：${skill.name}：${skill.promptTemplate?.trim()}`);
}

function formatSkillConstraintLines(skillContexts: CreativeSkillContext[]): string[] {
  return skillContexts
    .map((skill) => ({
      skill,
      standards: uniqueSkillLines(skill.qualityStandards ?? [])
    }))
    .filter(({ standards }) => standards.length > 0)
    .map(({ skill, standards }) => `Skill Constraints / Skill约束：${skill.name}：${standards.join('、')}`);
}

function formatSkillAntiPatternLines(skillContexts: CreativeSkillContext[]): string[] {
  return skillContexts
    .map((skill) => ({
      skill,
      antiPatterns: uniqueSkillLines(skill.negativeExamples ?? [])
    }))
    .filter(({ antiPatterns }) => antiPatterns.length > 0)
    .map(({ skill, antiPatterns }) => `Skill Anti-patterns / Skill反例：${skill.name}：${antiPatterns.join('、')}`);
}

function inferPremise(text: string, inputKind: CreativeInputKind): string {
  if (/失踪女孩/.test(text)) {
    return '普通人物在雨夜发现失踪线索，被迫进入悬疑事件。';
  }

  if (/辞职信/.test(text)) {
    return '角色在压抑空间里发现一份改变关系的书面证据。';
  }

  return `${inputKind} 输入需要被整理为可拍摄的单镜头戏剧动作。`;
}

function inferTheme(text: string): string {
  if (/失踪|悬疑|手机/.test(text)) {
    return '被隐藏的信息开始反过来凝视普通人。';
  }

  if (/辞职信|办公室/.test(text)) {
    return '被压住的决定终于成为可见证据。';
  }

  return '人物在压力下做出可见选择。';
}

function inferCharacters(text: string): string[] {
  const characters: string[] = [];

  if (/女主/.test(text)) {
    characters.push('女主');
  }

  if (/男主/.test(text)) {
    characters.push('男主');
  }

  if (/外卖员/.test(text)) {
    characters.push('外卖员');
  }

  if (/失踪女孩/.test(text)) {
    characters.push('失踪女孩');
  }

  return characters.length > 0 ? characters : ['主要人物'];
}

function inferCharacterRelationships(text: string): string[] {
  if (/外卖员|失踪女孩|手机/.test(text)) {
    return ['外卖员与失踪女孩通过遗留手机建立事件关系。'];
  }

  if (/辞职信/.test(text) || (/女主/.test(text) && /男主/.test(text))) {
    return ['女主与男主存在被辞职信触发的关系裂缝。'];
  }

  return ['人物关系待补充，需要明确谁推动冲突、谁承受后果。'];
}

function inferCharacterGoals(text: string): string[] {
  if (/辞职信/.test(text)) {
    return ['确认辞职信来源并压住关系失控的恐惧。'];
  }

  if (/手机|失踪女孩|外卖员/.test(text)) {
    return ['确认手机归属并判断自己是否卷入失踪事件。'];
  }

  return ['确认当前镜头里角色想获得什么、害怕失去什么，以及动作终点。'];
}

function inferConflict(text: string): string {
  if (/辞职信/.test(text)) {
    return '角色想保持控制，但书面证据迫使她面对无法回避的决定。';
  }

  if (/失踪女孩|手机/.test(text)) {
    return '普通生活秩序与失踪事件的危险线索发生碰撞。';
  }

  return '角色目标、阻碍和信息压力需要进一步明确。';
}

function inferScene(text: string): string {
  if (/海边公交站|公交站.*海|海.*公交站/.test(text)) {
    return '清晨海边公交站';
  }

  if (/雨夜.*空办公室|空办公室.*雨夜/.test(text)) {
    return '雨夜空办公室';
  }

  if (/天桥/.test(text)) {
    return '雨夜天桥下';
  }

  if (/办公室/.test(text)) {
    return '办公室';
  }

  return '待补充的真实拍摄空间';
}

function inferEmotion(text: string): string {
  if (/压抑|悬疑/.test(text)) {
    return '压抑、悬疑、克制';
  }

  if (/冷/.test(text)) {
    return '冷静但带有不安';
  }

  return '情绪被压住，等待动作触发变化';
}

function inferActions(text: string): string[] {
  const actions: string[] = [];

  if (/发现桌上的辞职信/.test(text)) {
    actions.push('发现桌上的辞职信');
  }

  if (/发现失踪女孩的手机/.test(text)) {
    actions.push('发现失踪女孩的手机');
  }

  if (/走进空办公室/.test(text)) {
    actions.push('走进空办公室');
  }

  return actions.length > 0 ? actions : ['完成一个可见的主要动作'];
}

function inferDialogue(text: string): string[] {
  const dialogueMatch = text.match(/(?:对白|台词)[:：]\s*([^\n]+)/);

  if (dialogueMatch?.[1]) {
    return [dialogueMatch[1].trim()];
  }

  return ['本镜头优先用动作和视线承载信息，不依赖解释性台词。'];
}

function inferCamera(text: string): string {
  if (/慢慢推进/.test(text)) {
    return '慢慢推进，从环境压迫推进到人物发现线索的动作终点。';
  }

  if (/推进/.test(text)) {
    return '缓慢推进，只执行一个主要摄影运动，在动作终点前停住。';
  }

  if (/手持/.test(text)) {
    return '轻微手持跟随人物，不晃动抢戏，保持空间方向清楚。';
  }

  return '中景眼平建立人物与目标物关系，必要时缓慢推进到动作终点。';
}

function inferTime(text: string): string {
  if (/雨夜/.test(text)) {
    return '雨夜';
  }

  if (/夜|夜晚|夜景/.test(text)) {
    return '夜晚';
  }

  if (/清晨/.test(text)) {
    return '清晨';
  }

  if (/黄昏/.test(text)) {
    return '黄昏';
  }

  if (/白天|日景|白日/.test(text)) {
    return '白天';
  }

  return '时间状态待补充';
}

function inferSpace(text: string): string {
  if (/海边公交站|公交站.*海|海.*公交站/.test(text)) {
    return '清晨海边公交站，公交站牌、广告牌、海面远景和湿地反光需要形成清楚前中后景关系。';
  }

  if (/雨夜.*办公室|办公室/.test(text)) {
    return '雨夜空办公室，门、桌面证据、窗光和走廊漏光需要保持清晰空间关系。';
  }

  if (/天桥/.test(text)) {
    return '雨夜天桥下，人物、手机、桥体遮挡和来往车光需要保持可读空间关系。';
  }

  return `${inferScene(text)}，主要表演区、目标物和出口方向待补充。`;
}

function inferRhythm(text: string): string {
  if (/慢|压抑|悬疑|停/.test(text)) {
    return '慢节奏推进，先建立空间压力，再停在动作终点。';
  }

  if (/快|追|逃/.test(text)) {
    return '快节奏推进，但仍保持一个主要动作和清楚终点。';
  }

  return '中速节奏，围绕一个主要动作推进。';
}

function inferVisualStyle(text: string): string {
  if (/悬疑|雨夜|冷|失踪|辞职信/.test(text)) {
    return '写实悬疑短剧质感，真实光源、克制表演和低噪声镜头语言。';
  }

  return '写实电影质感，避免空泛氛围词和无动机高光。';
}

function inferVideoConstraints(text: string): string[] {
  const constraints = ['单镜头执行', '动作终点清楚', '真实光源', '轴线连续'];

  if (/提示词|prompt/i.test(text)) {
    constraints.push('避免抽象堆词');
  }

  if (/Blender|预演/.test(text)) {
    constraints.push('Blender预演只验证空间、轴线、机位和光源，不生成视频。');
  }

  return constraints;
}

function inferSubject(text: string): string {
  if (/海边公交站|公交站.*海|海.*公交站/.test(text)) {
    return '清晨海边公交站里的女主、广告牌背光和远处海面';
  }

  if (/雨夜.*空办公室|空办公室.*雨夜/.test(text)) {
    return '雨夜空办公室里的女主与桌上辞职信';
  }

  if (/天桥/.test(text) && /手机/.test(text)) {
    return '雨夜天桥下的外卖员与失踪女孩手机';
  }

  return '当前镜头的主要人物、目标物和空间压力';
}

function inferPerformance(text: string): string {
  if (/辞职信/.test(text)) {
    return '先屏住呼吸，视线落到桌面，手部动作变慢，发现后不要夸张表情，只让肩颈重量下沉。';
  }

  if (/外卖员|手机/.test(text)) {
    return '雨中疲惫呼吸先稳住，看到手机后脚步停顿，视线从屏幕移向周围黑暗，身体本能后撤半步。';
  }

  return '用呼吸、视线、手部停顿和身体重量变化表达情绪，不依赖夸张表情。';
}

function inferBlocking(text: string): string {
  if (/海边公交站|公交站.*海|海.*公交站/.test(text)) {
    return '女主站在广告牌背光边缘，公交站牌保持画面左侧，海面远景和湿地反光只作为空间压力，不增加第二事件。';
  }

  if (/办公室/.test(text)) {
    return '人物从门口进入画面，桌面证据位于前方可见位置，角色与辞职信形成清楚视线线。';
  }

  if (/天桥/.test(text)) {
    return '人物停在天桥下避雨区域，手机在近前低位，车流或雨幕作为远景压力，不增加第二事件。';
  }

  return '人物、目标物、光源和出口方向保持稳定空间关系，动作终点可见。';
}

function inferShotType(text: string): string {
  if (/特写/.test(text)) {
    return '特写';
  }

  if (/近景/.test(text)) {
    return '近景';
  }

  if (/远景/.test(text)) {
    return '远景';
  }

  return '中景到中近景';
}

function inferLighting(text: string): string {
  if (/海边公交站|公交站.*海|海.*公交站|自然光/.test(text)) {
    return '清晨自然天光和海面反射作为主光，广告牌背光只制造轮廓边缘，禁止无来源蓝光和漂浮轮廓光。';
  }

  if (/冷/.test(text) && /办公室/.test(text)) {
    return '冷色办公室顶灯或窗外雨夜反射作为主光，禁止无来源蓝光和漂浮轮廓光。';
  }

  if (/雨夜|天桥/.test(text)) {
    return '路灯、店招或车辆反射提供有来源的湿地反光，人物面部不过度油亮。';
  }

  return '只使用场景中可解释的实用光、窗光或反射光，光影方向保持连续。';
}
