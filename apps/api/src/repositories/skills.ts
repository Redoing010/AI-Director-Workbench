import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Skill, SkillKnowledgeFields, SkillVersion } from '@aidir/core';

export type SkillRecord = Skill;
export type SkillVersionRecord = SkillVersion;

export type SkillBindingRecord = {
  bindingId: string;
  workspaceId: string;
  projectId: string;
  skillId: string;
  targetType: 'project' | 'scene' | 'shot';
  targetId: string;
  createdBy: string;
  createdAt: string;
};

type SkillKnowledgeInput = {
  [Key in keyof SkillKnowledgeFields]?: SkillKnowledgeFields[Key] | undefined;
};

type SkillCreateInput = Omit<
  SkillRecord,
  'skillId' | 'status' | 'version' | 'updatedAt' | keyof SkillKnowledgeFields
> &
  SkillKnowledgeInput;

type SkillUpdateInput = {
  name?: string | undefined;
  category?: string | undefined;
  description?: string | undefined;
  prompt?: string | undefined;
  applicableScenes?: string[] | undefined;
  inputRequirements?: string[] | undefined;
  analysisMethods?: string[] | undefined;
  outputFormats?: string[] | undefined;
  promptTemplate?: string | undefined;
  qualityStandards?: string[] | undefined;
  negativeExamples?: string[] | undefined;
  status?: SkillRecord['status'] | undefined;
};

type SkillChangeReason = SkillVersionRecord['changeReason'];

type SkillListFilters = {
  workspaceId?: string | undefined;
  q?: string | undefined;
  category?: string | undefined;
  status?: SkillRecord['status'] | undefined;
};

type SkillBindingListFilters = {
  projectId: string;
  workspaceId?: string | undefined;
  skillId?: string | undefined;
  targetType?: SkillBindingRecord['targetType'] | undefined;
  targetId?: string | undefined;
};

type SkillRepositorySnapshot = {
  skills: SkillRecord[];
  versions: SkillVersionRecord[];
  bindings: SkillBindingRecord[];
};

export type SkillRepository = {
  create(input: SkillCreateInput): SkillRecord;
  update(skillId: string, input: SkillUpdateInput, changeReason?: SkillChangeReason): SkillRecord | null;
  list(filters?: SkillListFilters): SkillRecord[];
  get(skillId: string): SkillRecord | null;
  listVersions(skillId: string): SkillVersionRecord[];
  latestVersion(skillId: string): SkillVersionRecord | null;
  bind(input: Omit<SkillBindingRecord, 'bindingId' | 'createdAt'>): SkillBindingRecord;
  listBindings(filters: SkillBindingListFilters): SkillBindingRecord[];
  deleteBinding(bindingId: string): boolean;
};

const defaultSkillKnowledge: SkillKnowledgeFields = {
  applicableScenes: ['影视创作分析', '分镜分析', '拍摄需求拆解', 'AI 视频提示词优化', '已有视频提示词修复'],
  inputRequirements: ['剧本文本', '分镜文本', '人物设定', '场景设定', '拍摄需求', '已有提示词'],
  analysisMethods: [
    '先判断镜头为什么存在',
    '再诊断人物目标、阻碍、情绪转折、空间关系、轴线、光源动机和动作可执行性',
    '最后把结论压缩为可拍摄、可生成的提示词字段'
  ],
  outputFormats: ['问题诊断', '优化建议', '表演调度', '镜头语言', '光影轴线', '稳定视频提示词', '负面约束'],
  promptTemplate:
    'Subject / Character / Action / Performance / Blocking / Camera / Shot Type / Lens / Lighting / Environment / Mood / Visual Style / Pace / Continuity / Negative Prompt / Model-specific Notes',
  qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证', '轴线连续'],
  negativeExamples: ['不要只写更电影感', '不要添加无来源轮廓光', '不要混入第二个主要剧情动作']
};

const emptySkillKnowledge: SkillKnowledgeFields = {
  applicableScenes: [],
  inputRequirements: [],
  analysisMethods: [],
  outputFormats: [],
  promptTemplate: '',
  qualityStandards: [],
  negativeExamples: []
};

export class MemorySkillRepository implements SkillRepository {
  protected skills = new Map<string, SkillRecord>();
  protected versions = new Map<string, SkillVersionRecord[]>();
  protected bindings = new Map<string, SkillBindingRecord>();

  constructor(snapshot?: SkillRepositorySnapshot) {
    if (snapshot) {
      this.skills = new Map(snapshot.skills.map((skill) => [skill.skillId, skill]));
      this.versions = snapshot.versions.reduce((versionsBySkill, version) => {
        versionsBySkill.set(version.skillId, [...(versionsBySkill.get(version.skillId) ?? []), version]);
        return versionsBySkill;
      }, new Map<string, SkillVersionRecord[]>());
      this.bindings = new Map(snapshot.bindings.map((binding) => [binding.bindingId, binding]));
      return;
    }

    const timestamp = new Date('2026-07-05T00:00:00.000Z').toISOString();
    const builtInSkills: SkillRecord[] = [
      {
        skillId: 'skill_film_language',
        workspaceId: 'workspace_demo',
        name: '视听语言判断',
        category: 'film-language',
        description: '根据戏剧目的选择构图、景别、轴线、运镜和光影。',
        prompt: '先判断镜头为什么存在，再决定摄影、光影与表演调度。',
        ...defaultSkillKnowledge,
        status: 'active',
        version: 1,
        createdBy: 'system',
        updatedAt: timestamp
      },
      {
        skillId: 'skill_actor_blocking',
        workspaceId: 'workspace_demo',
        name: '演员气息与动作',
        category: 'performance',
        description: '把人物情绪翻译成呼吸、视线、停顿、肢体和走位。',
        prompt: '输出演员气息、眼神、手部动作、走位路径和动作终点。',
        ...normalizeSkillKnowledge({
          ...defaultSkillKnowledge,
          applicableScenes: ['表演指导', '演员调度', '情绪表演', '分镜分析'],
          inputRequirements: ['人物目标', '情绪变化', '场景空间', '镜头目的'],
          analysisMethods: ['先拆人物目标和阻碍', '再设计呼吸、视线、停顿、肢体和走位', '最后锁定动作终点'],
          outputFormats: ['情绪层次', '呼吸节奏', '动作细节', '走位路径', '镜头关系'],
          promptTemplate: 'Performance / Blocking / Pace / Continuity / Negative Prompt',
          qualityStandards: ['呼吸可表演', '走位终点明确', '镜头关系可执行'],
          negativeExamples: ['不要只写情绪饱满', '不要让演员无目的走动']
        }),
        status: 'active',
        version: 1,
        createdBy: 'system',
        updatedAt: timestamp
      },
      {
        skillId: 'skill_prompt_package',
        workspaceId: 'workspace_demo',
        name: '镜头完整提示词包',
        category: 'prompt_package',
        description: '把镜头生产包编译成字段化、可复制、可导出的最终视频提示词。',
        prompt: '输出 Subject、Performance、Blocking、Camera、Lighting、Continuity、Negative Prompt。',
        ...normalizeSkillKnowledge({
          ...defaultSkillKnowledge,
          applicableScenes: ['AI 视频提示词生成', '镜头生产包交付', '已有提示词修复'],
          outputFormats: ['完整提示词正文', '模型适配格式', '负面约束', 'QA 清单'],
          promptTemplate:
            'Subject / Character / Action / Performance / Blocking / Camera / Shot Type / Lens / Lighting / Environment / Mood / Visual Style / Pace / Continuity / Negative Prompt / Model-specific Notes'
        }),
        status: 'active',
        version: 1,
        createdBy: 'system',
        updatedAt: timestamp
      }
    ];

    for (const skill of builtInSkills) {
      this.skills.set(skill.skillId, skill);
      this.recordVersion(skill, 'created', skill.createdBy, timestamp);
    }
  }

  create(input: SkillCreateInput): SkillRecord {
    const timestamp = new Date('2026-07-05T00:00:00.000Z').toISOString();
    const skill: SkillRecord = {
      skillId: `skill_${this.skills.size + 1}`,
      status: 'active',
      version: 1,
      updatedAt: timestamp,
      ...input,
      ...normalizeSkillKnowledge(input)
    };
    this.skills.set(skill.skillId, skill);
    this.recordVersion(skill, 'created', input.createdBy, timestamp);
    return skill;
  }

  update(skillId: string, input: SkillUpdateInput, changeReason?: SkillChangeReason): SkillRecord | null {
    const current = this.skills.get(skillId);
    if (!current) return null;

    const timestamp = new Date('2026-07-05T00:00:00.000Z').toISOString();
    const resolvedChangeReason =
      changeReason ?? (input.status !== undefined && Object.keys(input).length === 1 ? 'status_changed' : 'updated');
    const updated: SkillRecord = {
      ...current,
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.prompt !== undefined ? { prompt: input.prompt } : {}),
      ...(input.applicableScenes !== undefined ? { applicableScenes: input.applicableScenes } : {}),
      ...(input.inputRequirements !== undefined ? { inputRequirements: input.inputRequirements } : {}),
      ...(input.analysisMethods !== undefined ? { analysisMethods: input.analysisMethods } : {}),
      ...(input.outputFormats !== undefined ? { outputFormats: input.outputFormats } : {}),
      ...(input.promptTemplate !== undefined ? { promptTemplate: input.promptTemplate } : {}),
      ...(input.qualityStandards !== undefined ? { qualityStandards: input.qualityStandards } : {}),
      ...(input.negativeExamples !== undefined ? { negativeExamples: input.negativeExamples } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      version: current.version + 1,
      updatedAt: timestamp
    };
    this.skills.set(skillId, updated);
    this.recordVersion(updated, resolvedChangeReason, current.createdBy, timestamp);
    return updated;
  }

  list(filters: SkillListFilters = {}): SkillRecord[] {
    const query = filters.q?.trim().toLowerCase();

    return Array.from(this.skills.values()).filter((skill) => {
      if (filters.workspaceId && skill.workspaceId !== filters.workspaceId) return false;
      if (filters.category && skill.category !== filters.category) return false;
      if (filters.status && skill.status !== filters.status) return false;

      if (!query) return true;

      return [
        skill.name,
        skill.category,
        skill.description,
        skill.prompt,
        skill.applicableScenes.join('\n'),
        skill.inputRequirements.join('\n'),
        skill.analysisMethods.join('\n'),
        skill.outputFormats.join('\n'),
        skill.promptTemplate,
        skill.qualityStandards.join('\n'),
        skill.negativeExamples.join('\n')
      ].some((value) => value.toLowerCase().includes(query));
    });
  }

  get(skillId: string): SkillRecord | null {
    return this.skills.get(skillId) ?? null;
  }

  listVersions(skillId: string): SkillVersionRecord[] {
    return [...(this.versions.get(skillId) ?? [])].sort((left, right) => right.version - left.version);
  }

  latestVersion(skillId: string): SkillVersionRecord | null {
    return this.listVersions(skillId)[0] ?? null;
  }

  bind(input: Omit<SkillBindingRecord, 'bindingId' | 'createdAt'>): SkillBindingRecord {
    const binding: SkillBindingRecord = {
      bindingId: `binding_${this.bindings.size + 1}`,
      createdAt: new Date('2026-07-05T00:00:00.000Z').toISOString(),
      ...input
    };
    this.bindings.set(binding.bindingId, binding);
    return binding;
  }

  listBindings(filters: SkillBindingListFilters): SkillBindingRecord[] {
    return Array.from(this.bindings.values()).filter((binding) => {
      if (binding.projectId !== filters.projectId) return false;
      if (filters.workspaceId && binding.workspaceId !== filters.workspaceId) return false;
      if (filters.skillId && binding.skillId !== filters.skillId) return false;
      if (filters.targetType && binding.targetType !== filters.targetType) return false;
      if (filters.targetId && binding.targetId !== filters.targetId) return false;

      return true;
    });
  }

  deleteBinding(bindingId: string): boolean {
    return this.bindings.delete(bindingId);
  }

  protected snapshot(): SkillRepositorySnapshot {
    return {
      skills: Array.from(this.skills.values()),
      versions: Array.from(this.versions.values()).flat(),
      bindings: Array.from(this.bindings.values())
    };
  }

  private recordVersion(
    skill: SkillRecord,
    changeReason: SkillChangeReason,
    createdBy: string,
    createdAt: string
  ): SkillVersionRecord {
    const version: SkillVersionRecord = {
      skillVersionId: `skill_version_${skill.skillId}_v${skill.version}`,
      skillId: skill.skillId,
      workspaceId: skill.workspaceId,
      version: skill.version,
      name: skill.name,
      category: skill.category,
      description: skill.description,
      prompt: skill.prompt,
      applicableScenes: skill.applicableScenes,
      inputRequirements: skill.inputRequirements,
      analysisMethods: skill.analysisMethods,
      outputFormats: skill.outputFormats,
      promptTemplate: skill.promptTemplate,
      qualityStandards: skill.qualityStandards,
      negativeExamples: skill.negativeExamples,
      status: skill.status,
      changeReason,
      createdBy,
      createdAt
    };
    this.versions.set(skill.skillId, [...(this.versions.get(skill.skillId) ?? []), version]);
    return version;
  }
}

export class FileSkillRepository extends MemorySkillRepository {
  private readonly filePath: string;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    const filePath = join(dataDir, 'skills.json');
    super(loadSkillRepositorySnapshot(filePath));
    this.filePath = filePath;
    this.persist();
  }

  create(input: SkillCreateInput): SkillRecord {
    const skill = super.create(input);
    this.persist();
    return skill;
  }

  update(skillId: string, input: SkillUpdateInput, changeReason?: SkillChangeReason): SkillRecord | null {
    const skill = super.update(skillId, input, changeReason);

    if (skill) {
      this.persist();
    }

    return skill;
  }

  bind(input: Omit<SkillBindingRecord, 'bindingId' | 'createdAt'>): SkillBindingRecord {
    const binding = super.bind(input);
    this.persist();
    return binding;
  }

  deleteBinding(bindingId: string): boolean {
    const deleted = super.deleteBinding(bindingId);

    if (deleted) {
      this.persist();
    }

    return deleted;
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(this.snapshot(), null, 2));
  }
}

function loadSkillRepositorySnapshot(filePath: string): SkillRepositorySnapshot | undefined {
  if (!existsSync(filePath)) {
    return undefined;
  }

  const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as Partial<SkillRepositorySnapshot>;

  return {
    skills: Array.isArray(parsed.skills) ? parsed.skills : [],
    versions: Array.isArray(parsed.versions) ? parsed.versions : [],
    bindings: Array.isArray(parsed.bindings) ? parsed.bindings : []
  };
}

function normalizeSkillKnowledge(
  input: SkillKnowledgeInput,
  fallback: SkillKnowledgeFields = emptySkillKnowledge
): SkillKnowledgeFields {
  return {
    applicableScenes: normalizeArray(input.applicableScenes, fallback.applicableScenes),
    inputRequirements: normalizeArray(input.inputRequirements, fallback.inputRequirements),
    analysisMethods: normalizeArray(input.analysisMethods, fallback.analysisMethods),
    outputFormats: normalizeArray(input.outputFormats, fallback.outputFormats),
    promptTemplate:
      typeof input.promptTemplate === 'string' && input.promptTemplate.trim().length > 0
        ? input.promptTemplate.trim()
        : fallback.promptTemplate,
    qualityStandards: normalizeArray(input.qualityStandards, fallback.qualityStandards),
    negativeExamples: normalizeArray(input.negativeExamples, fallback.negativeExamples)
  };
}

function normalizeArray(value: string[] | undefined, fallback: string[]): string[] {
  const normalized = value?.map((item) => item.trim()).filter(Boolean) ?? [];
  return normalized.length > 0 ? normalized : fallback;
}
