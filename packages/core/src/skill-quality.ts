export type SkillKnowledgeFields = {
  applicableScenes: string[];
  inputRequirements: string[];
  analysisMethods: string[];
  outputFormats: string[];
  promptTemplate: string;
  qualityStandards: string[];
  negativeExamples: string[];
};

export type SkillQualityInput = {
  skill: {
    name: string;
    category: string;
    description: string;
    prompt: string;
  } & Partial<SkillKnowledgeFields>;
  sampleInput?: string;
};

export type SkillQualityLevel = 'production_ready' | 'usable' | 'needs_upgrade';

export type OptimizedSkillVersion = {
  name: string;
  category: string;
  description: string;
  prompt: string;
} & SkillKnowledgeFields;

export type SkillQualityEvaluation = {
  qualityScore: number;
  level: SkillQualityLevel;
  gaps: string[];
  upgradeSuggestions: string[];
  optimizedSkillVersion: OptimizedSkillVersion;
};

const criteria = [
  {
    gap: '缺少输入要求',
    field: 'inputRequirements',
    pattern: /输入要求|输入字段|需要读取|读取.*字段/,
    suggestion: '补充输入要求：说明 Skill 需要读取剧本、分镜、人物、场景或已有提示词中的哪些字段。'
  },
  {
    gap: '缺少分析方法',
    field: 'analysisMethods',
    pattern: /分析方法|判断步骤|推理步骤|先.*再.*最后/,
    suggestion: '补充分析方法：把判断顺序写成可重复执行的步骤。'
  },
  {
    gap: '缺少输出格式',
    field: 'outputFormats',
    pattern: /输出格式|输出字段|返回结构|JSON|Markdown/,
    suggestion: '补充输出格式：固定输出结构，避免每次生成的字段漂移。'
  },
  {
    gap: '缺少提示词模板',
    field: 'promptTemplate',
    pattern: /提示词模板|Prompt Template|模板/,
    suggestion: '补充提示词模板：让 Skill 能直接参与最终视频提示词生成。'
  },
  {
    gap: '缺少质量标准',
    field: 'qualityStandards',
    pattern: /质量标准|验收标准|检查标准|合格条件/,
    suggestion: '补充质量标准：明确何时通过、何时需要返修。'
  },
  {
    gap: '缺少反例',
    field: 'negativeExamples',
    pattern: /反例|错误示例|不要|避免/,
    suggestion: '补充反例：列出空泛、冲突、不可执行的输出写法。'
  }
] as const;

export function evaluateSkillQuality(input: SkillQualityInput): SkillQualityEvaluation {
  const body = [
    input.skill.description,
    input.skill.prompt,
    input.skill.applicableScenes?.join('\n'),
    input.skill.inputRequirements?.join('\n'),
    input.skill.analysisMethods?.join('\n'),
    input.skill.outputFormats?.join('\n'),
    input.skill.promptTemplate,
    input.skill.qualityStandards?.join('\n'),
    input.skill.negativeExamples?.join('\n')
  ]
    .filter(Boolean)
    .join('\n');
  const gaps = criteria.filter((criterion) => !hasStructuredField(input.skill, criterion.field) && !criterion.pattern.test(body)).map((criterion) => criterion.gap);
  const upgradeSuggestions = criteria
    .filter((criterion) => gaps.includes(criterion.gap))
    .map((criterion) => criterion.suggestion);
  const qualityScore = Math.max(0, 100 - gaps.length * 6 - (gaps.length > 0 ? 2 : 0));
  const level = qualityScore >= 90 ? 'production_ready' : qualityScore >= 75 ? 'usable' : 'needs_upgrade';

  return {
    qualityScore,
    level,
    gaps,
    upgradeSuggestions,
    optimizedSkillVersion: buildOptimizedSkillVersion(input)
  };
}

function buildOptimizedSkillVersion(input: SkillQualityInput): OptimizedSkillVersion {
  const sampleLine = input.sampleInput ? `\n\n参考输入：${input.sampleInput}` : '';
  const knowledgeFields = normalizeSkillKnowledgeFields(input.skill);

  return {
    name: input.skill.name,
    category: input.skill.category,
    description: `${input.skill.description} 此版本补齐输入要求、分析方法、输出格式、提示词模板、质量标准和反例。`,
    ...knowledgeFields,
    prompt: [
      `Skill名称：${input.skill.name}`,
      `Skill类型：${input.skill.category}`,
      '',
      `适用场景：${knowledgeFields.applicableScenes.join('、')}。`,
      '',
      `输入要求：${knowledgeFields.inputRequirements.join('、')}；至少识别主体、角色、动作、环境、镜头、灯光、情绪和模型目标。`,
      '',
      `分析方法：${knowledgeFields.analysisMethods.join('；')}。`,
      '',
      `输出格式：按「${knowledgeFields.outputFormats.join('、')}」输出。`,
      '',
      `提示词模板：${knowledgeFields.promptTemplate}。`,
      '',
      `质量标准：${knowledgeFields.qualityStandards.join('；')}。`,
      '',
      `反例：${knowledgeFields.negativeExamples.join('；')}。`,
      sampleLine
    ].join('\n')
  };
}

function hasStructuredField(
  skill: SkillQualityInput['skill'],
  field: (typeof criteria)[number]['field']
): boolean {
  const value = skill[field];

  if (Array.isArray(value)) {
    return value.some((item) => item.trim().length > 0);
  }

  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeSkillKnowledgeFields(skill: SkillQualityInput['skill']): SkillKnowledgeFields {
  return {
    applicableScenes: normalizeArrayField(skill.applicableScenes, [
      '影视创作分析',
      '分镜分析',
      '拍摄需求拆解',
      'AI 视频提示词优化',
      '已有视频提示词修复'
    ]),
    inputRequirements: normalizeArrayField(skill.inputRequirements, [
      '剧本文本',
      '分镜文本',
      '人物设定',
      '场景设定',
      '拍摄需求',
      '已有提示词'
    ]),
    analysisMethods: normalizeArrayField(skill.analysisMethods, [
      '先判断镜头为什么存在',
      '再诊断人物目标、阻碍、情绪转折、空间关系、轴线、光源动机和动作可执行性',
      '最后把结论压缩为可拍摄、可生成的提示词字段'
    ]),
    outputFormats: normalizeArrayField(skill.outputFormats, [
      '问题诊断',
      '优化建议',
      '表演调度',
      '镜头语言',
      '光影轴线',
      '稳定视频提示词',
      '负面约束'
    ]),
    promptTemplate:
      typeof skill.promptTemplate === 'string' && skill.promptTemplate.trim().length > 0
        ? skill.promptTemplate.trim()
        : 'Subject / Character / Action / Performance / Blocking / Camera / Shot Type / Lens / Lighting / Environment / Mood / Visual Style / Pace / Continuity / Negative Prompt / Model-specific Notes',
    qualityStandards: normalizeArrayField(skill.qualityStandards, [
      '具体可执行',
      '一个镜头只保留一个主要动作和一个主要摄影运动',
      '光源动机可验证',
      '轴线连续',
      '动作终点明确'
    ]),
    negativeExamples: normalizeArrayField(skill.negativeExamples, [
      '不要只写更电影感',
      '不要添加无来源轮廓光',
      '不要混入第二个主要剧情动作',
      '不要让镜头语言和人物调度互相冲突'
    ])
  };
}

function normalizeArrayField(value: string[] | undefined, fallback: string[]): string[] {
  const normalized = value?.map((item) => item.trim()).filter(Boolean) ?? [];
  return normalized.length > 0 ? normalized : fallback;
}
