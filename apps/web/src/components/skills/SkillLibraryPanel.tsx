'use client';

import { useEffect, useMemo, useState } from 'react';
import { evaluateSkillQuality, type SkillKnowledgeFields, type SkillVersion } from '@aidir/core';
import { apiGet, apiPatch, apiPost } from '../../lib/api';

type SkillStatus = 'active' | 'archived';

type SkillRecord = {
  skillId: string;
  workspaceId: string;
  name: string;
  category: string;
  description: string;
  prompt: string;
  status: SkillStatus;
  version: number;
  createdBy: string;
  updatedAt: string;
} & SkillKnowledgeFields;

type SkillEvaluation = {
  skillId?: string;
  qualityScore: number;
  level: 'production_ready' | 'usable' | 'needs_upgrade';
  gaps: string[];
  upgradeSuggestions: string[];
  optimizedSkillVersion: {
    name: string;
    category: string;
    version: number;
    description: string;
    prompt: string;
  } & SkillKnowledgeFields;
};

type PartialSkillEvaluation = Partial<Omit<SkillEvaluation, 'optimizedSkillVersion'>> & {
  optimizedSkillVersion?: Partial<SkillEvaluation['optimizedSkillVersion']>;
};

type OptimizeSkillResponse = {
  skill: SkillRecord;
  skillVersion?: SkillVersion | null | undefined;
  evaluation: PartialSkillEvaluation;
};

const workspaceId = 'workspace_demo';
const createdBy = 'user_demo';
const sampleInput = '女主在雨夜办公室发现辞职信，需要输出视频提示词。';

const defaultSkillKnowledge: SkillKnowledgeFields = {
  applicableScenes: ['影视创作分析', '分镜分析', '拍摄需求拆解', 'AI 视频提示词优化'],
  inputRequirements: ['剧本文本', '分镜文本', '人物设定', '场景设定', '拍摄需求', '已有提示词'],
  analysisMethods: [
    '先判断镜头为什么存在',
    '再校验表演、调度、镜头、光源、轴线和提示词字段',
    '最后输出可执行的镜头提示词'
  ],
  outputFormats: ['问题诊断', '优化建议', '表演调度', '镜头语言', '稳定视频提示词', '负面约束'],
  promptTemplate:
    'Subject / Character / Action / Performance / Blocking / Camera / Shot Type / Lens / Lighting / Environment / Mood / Visual Style / Pace / Continuity / Negative Prompt / Model-specific Notes',
  qualityStandards: ['具体可执行', '动作终点明确', '光源动机可验证', '轴线连续'],
  negativeExamples: ['不要只写更电影感', '不要添加无来源轮廓光', '不要混入第二个主要剧情动作']
};

const emptyNewSkillForm = {
  name: '',
  category: 'shot-directing',
  description: '',
  prompt: '',
  applicableScenes: '',
  inputRequirements: '',
  analysisMethods: '',
  outputFormats: '',
  promptTemplate: '',
  qualityStandards: '',
  negativeExamples: ''
};

type SkillFormState = typeof emptyNewSkillForm;

const fallbackSkills: SkillRecord[] = [
  {
    skillId: 'skill_fallback_shot',
    workspaceId,
    name: '电影感镜头 Skill',
    category: 'shot-directing',
    status: 'active',
    version: 2,
    description: '根据戏剧目的判断景别、机位、运镜、轴线和真实光源。',
    prompt: '先判断镜头为什么存在，再决定摄影、光影、表演调度与稳定提示词字段。',
    ...defaultSkillKnowledge,
    createdBy,
    updatedAt: '2026-07-05T00:00:00.000Z'
  },
  {
    skillId: 'skill_fallback_performance',
    workspaceId,
    name: '演员表演指导 Skill',
    category: 'performance',
    status: 'active',
    version: 1,
    description: '把人物情绪翻译成呼吸、视线、停顿、手部和身体重量变化。',
    prompt: '输出演员气息、情绪层次、肢体细节和走位关系。',
    ...defaultSkillKnowledge,
    applicableScenes: ['表演指导', '演员调度', '情绪表演'],
    inputRequirements: ['人物目标', '情绪变化', '场景空间', '镜头目的'],
    analysisMethods: ['先拆人物目标和阻碍', '再设计呼吸、视线、停顿和走位', '最后锁定动作终点'],
    outputFormats: ['情绪层次', '呼吸节奏', '动作细节', '走位路径', '镜头关系'],
    promptTemplate: 'Performance / Blocking / Pace / Continuity / Negative Prompt',
    qualityStandards: ['呼吸可表演', '走位终点明确', '镜头关系可执行'],
    negativeExamples: ['不要只写情绪饱满', '不要让演员无目的走动'],
    createdBy,
    updatedAt: '2026-07-05T00:00:00.000Z'
  },
  {
    skillId: 'skill_fallback_commercial',
    workspaceId,
    name: '广告片提示词 Skill',
    category: 'commercial',
    status: 'archived',
    version: 1,
    description: '用于广告片产品卖点和节奏提示词。',
    prompt: '输出产品主体、卖点动作、镜头节奏和品牌语气。',
    ...defaultSkillKnowledge,
    applicableScenes: ['广告片提示词', '产品视频脚本', '卖点镜头设计'],
    inputRequirements: ['产品卖点', '目标受众', '品牌语气', '使用场景'],
    analysisMethods: ['先锁定卖点', '再设计镜头节奏', '最后压缩为品牌语气明确的提示词'],
    outputFormats: ['产品主体', '卖点动作', '镜头节奏', '品牌语气'],
    promptTemplate: 'Subject / Product / Action / Camera / Brand Tone / Negative Prompt',
    qualityStandards: ['卖点清楚', '动作可执行', '品牌语气稳定'],
    negativeExamples: ['不要堆砌形容词', '不要让产品功能和画面动作脱节'],
    createdBy,
    updatedAt: '2026-07-05T00:00:00.000Z'
  }
];

function buildQuery(input: { q: string; category: string; status: string }) {
  const params = new URLSearchParams({ workspaceId });

  if (input.q.trim()) {
    params.set('q', input.q.trim());
  }

  if (input.category !== 'all') {
    params.set('category', input.category);
  }

  if (input.status !== 'all') {
    params.set('status', input.status);
  }

  return `/api/skills?${params.toString()}`;
}

function fallbackEvaluation(skill: SkillRecord): SkillEvaluation {
  const evaluation = evaluateSkillQuality({
    skill,
    sampleInput
  });

  return {
    skillId: skill.skillId,
    ...evaluation,
    optimizedSkillVersion: {
      ...evaluation.optimizedSkillVersion,
      version: skill.version + 1
    }
  };
}

function normalizeEvaluation(input: PartialSkillEvaluation, skill: SkillRecord): SkillEvaluation {
  const fallback = fallbackEvaluation(skill);

  return {
    skillId: input.skillId ?? skill.skillId,
    qualityScore: input.qualityScore ?? fallback.qualityScore,
    level: input.level ?? fallback.level,
    gaps: input.gaps ?? fallback.gaps,
    upgradeSuggestions: input.upgradeSuggestions ?? fallback.upgradeSuggestions,
    optimizedSkillVersion: {
      name: input.optimizedSkillVersion?.name ?? fallback.optimizedSkillVersion.name,
      category: input.optimizedSkillVersion?.category ?? fallback.optimizedSkillVersion.category,
      version: input.optimizedSkillVersion?.version ?? fallback.optimizedSkillVersion.version,
      description: input.optimizedSkillVersion?.description ?? fallback.optimizedSkillVersion.description,
      prompt: input.optimizedSkillVersion?.prompt ?? fallback.optimizedSkillVersion.prompt,
      applicableScenes: input.optimizedSkillVersion?.applicableScenes ?? fallback.optimizedSkillVersion.applicableScenes,
      inputRequirements:
        input.optimizedSkillVersion?.inputRequirements ?? fallback.optimizedSkillVersion.inputRequirements,
      analysisMethods: input.optimizedSkillVersion?.analysisMethods ?? fallback.optimizedSkillVersion.analysisMethods,
      outputFormats: input.optimizedSkillVersion?.outputFormats ?? fallback.optimizedSkillVersion.outputFormats,
      promptTemplate: input.optimizedSkillVersion?.promptTemplate ?? fallback.optimizedSkillVersion.promptTemplate,
      qualityStandards: input.optimizedSkillVersion?.qualityStandards ?? fallback.optimizedSkillVersion.qualityStandards,
      negativeExamples: input.optimizedSkillVersion?.negativeExamples ?? fallback.optimizedSkillVersion.negativeExamples
    }
  };
}

function statusLabel(status: SkillStatus) {
  return status === 'active' ? '已启用' : '已禁用';
}

function fallbackSkillVersions(skill: SkillRecord): SkillVersion[] {
  return [
    {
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
      changeReason: skill.version === 1 ? 'created' : 'updated',
      createdBy: skill.createdBy,
      createdAt: skill.updatedAt
    }
  ];
}

function formatList(values: string[]) {
  return values.length > 0 ? values.join('、') : '未设置';
}

function parseListInput(value: string) {
  return value
    .split(/[\n,，、]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function skillToForm(skill: SkillRecord): SkillFormState {
  return {
    name: skill.name,
    category: skill.category,
    description: skill.description,
    prompt: skill.prompt,
    applicableScenes: skill.applicableScenes.join('\n'),
    inputRequirements: skill.inputRequirements.join('\n'),
    analysisMethods: skill.analysisMethods.join('\n'),
    outputFormats: skill.outputFormats.join('\n'),
    promptTemplate: skill.promptTemplate,
    qualityStandards: skill.qualityStandards.join('\n'),
    negativeExamples: skill.negativeExamples.join('\n')
  };
}

function formToSkillPayload(form: SkillFormState) {
  return {
    name: form.name,
    category: form.category,
    description: form.description,
    prompt: form.prompt,
    applicableScenes: parseListInput(form.applicableScenes),
    inputRequirements: parseListInput(form.inputRequirements),
    analysisMethods: parseListInput(form.analysisMethods),
    outputFormats: parseListInput(form.outputFormats),
    promptTemplate: form.promptTemplate.trim() || undefined,
    qualityStandards: parseListInput(form.qualityStandards),
    negativeExamples: parseListInput(form.negativeExamples)
  };
}

export function SkillLibraryPanel() {
  const [skills, setSkills] = useState<SkillRecord[]>(fallbackSkills);
  const [skillVersions, setSkillVersions] = useState<SkillVersion[]>(fallbackSkillVersions(fallbackSkills[0]!));
  const [selectedSkillId, setSelectedSkillId] = useState(fallbackSkills[0]?.skillId ?? '');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('使用内置 Skill 预览');
  const [evaluation, setEvaluation] = useState<SkillEvaluation | null>(null);
  const [newSkill, setNewSkill] = useState(emptyNewSkillForm);
  const [editSkill, setEditSkill] = useState<SkillFormState>(emptyNewSkillForm);
  const selectedSkill = skills.find((skill) => skill.skillId === selectedSkillId) ?? skills[0] ?? null;
  const displayEvaluation = useMemo(() => {
    if (!selectedSkill) return null;
    return evaluation?.skillId === selectedSkill.skillId ? evaluation : fallbackEvaluation(selectedSkill);
  }, [evaluation, selectedSkill]);

  async function loadSkills(nextFilters = { q: searchTerm, category: categoryFilter, status: statusFilter }) {
    setStatusMessage('正在读取 Skill');

    try {
      const loaded = await apiGet<SkillRecord[]>(buildQuery(nextFilters));
      setSkills(loaded);
      setSelectedSkillId((current) => loaded.find((skill) => skill.skillId === current)?.skillId ?? loaded[0]?.skillId ?? '');
      setSkillVersions(loaded[0] ? fallbackSkillVersions(loaded[0]) : []);
      setEvaluation(null);
      setIsEditing(false);
      setStatusMessage(loaded.length > 0 ? `已读取 ${loaded.length} 个 Skill` : '没有匹配的 Skill');
    } catch {
      setSkills(fallbackSkills);
      setSelectedSkillId(fallbackSkills[0]?.skillId ?? '');
      setSkillVersions(fallbackSkills[0] ? fallbackSkillVersions(fallbackSkills[0]) : []);
      setEvaluation(null);
      setIsEditing(false);
      setStatusMessage('Skill API 暂不可用，已使用内置 Skill');
    }
  }

  async function loadSkillVersions(skill: SkillRecord) {
    try {
      const loadedVersions = await apiGet<SkillVersion[]>(`/api/skills/${skill.skillId}/versions`);
      setSkillVersions(loadedVersions.length > 0 ? loadedVersions : fallbackSkillVersions(skill));
    } catch {
      setSkillVersions(fallbackSkillVersions(skill));
    }
  }

  async function handleSearch() {
    await loadSkills({ q: searchTerm, category: categoryFilter, status: statusFilter });
  }

  async function handleCategoryFilterChange(nextCategory: string) {
    setCategoryFilter(nextCategory);
    await loadSkills({ q: searchTerm, category: nextCategory, status: statusFilter });
  }

  async function handleStatusFilterChange(nextStatus: string) {
    setStatusFilter(nextStatus);
    await loadSkills({ q: searchTerm, category: categoryFilter, status: nextStatus });
  }

  async function handleEvaluate() {
    if (!selectedSkill) return;

    setStatusMessage('正在评估 Skill');
    try {
      const nextEvaluation = await apiPost<SkillEvaluation>(`/api/skills/${selectedSkill.skillId}/evaluate`, {
        sampleInput
      });
      setEvaluation(normalizeEvaluation(nextEvaluation, selectedSkill));
      setStatusMessage('Skill 质量评估完成');
    } catch {
      setEvaluation(fallbackEvaluation(selectedSkill));
      setStatusMessage('Skill API 暂不可用，已使用本地评估');
    }
  }

  async function handleOptimize() {
    if (!selectedSkill) return;

    setStatusMessage('正在保存优化版本');
    try {
      const response = await apiPost<OptimizeSkillResponse>(`/api/skills/${selectedSkill.skillId}/optimize`, {
        sampleInput
      });
      setSkills((current) => current.map((skill) => (skill.skillId === response.skill.skillId ? response.skill : skill)));
      setSelectedSkillId(response.skill.skillId);
      setSkillVersions((currentVersions) => {
        if (!response.skillVersion) {
          return fallbackSkillVersions(response.skill);
        }

        return [
          response.skillVersion,
          ...currentVersions.filter((version) => version.skillVersionId !== response.skillVersion?.skillVersionId)
        ].sort((left, right) => right.version - left.version);
      });
      setEvaluation({
        ...normalizeEvaluation(response.evaluation, response.skill),
        skillId: response.skill.skillId,
        optimizedSkillVersion: {
          name: response.skill.name,
          category: response.skill.category,
          version: response.skill.version,
          description: response.skill.description,
          prompt: response.skill.prompt,
          applicableScenes: response.skill.applicableScenes,
          inputRequirements: response.skill.inputRequirements,
          analysisMethods: response.skill.analysisMethods,
          outputFormats: response.skill.outputFormats,
          promptTemplate: response.skill.promptTemplate,
          qualityStandards: response.skill.qualityStandards,
          negativeExamples: response.skill.negativeExamples
        }
      });
      setStatusMessage('优化版本已保存');
    } catch {
      setEvaluation(fallbackEvaluation(selectedSkill));
      setStatusMessage('优化保存失败，已保留本地建议');
    }
  }

  async function handleCreateSkill() {
    setStatusMessage('正在新建 Skill');
    try {
      const created = await apiPost<SkillRecord>('/api/skills', {
        workspaceId,
        ...formToSkillPayload(newSkill),
        createdBy
      });
      setSkills((current) => [created, ...current]);
      setSelectedSkillId(created.skillId);
      setSkillVersions(fallbackSkillVersions(created));
      setNewSkill(emptyNewSkillForm);
      setIsCreating(false);
      setEvaluation(null);
      setStatusMessage('新 Skill 已保存');
    } catch {
      setStatusMessage('新 Skill 保存失败，请检查 API 或稍后重试');
    }
  }

  async function handleToggleStatus() {
    if (!selectedSkill) return;

    const nextStatus: SkillStatus = selectedSkill.status === 'active' ? 'archived' : 'active';
    setStatusMessage(nextStatus === 'active' ? '正在启用 Skill' : '正在禁用 Skill');
    try {
      const updated = await apiPatch<SkillRecord>(`/api/skills/${selectedSkill.skillId}`, { status: nextStatus });
      setSkills((current) => current.map((skill) => (skill.skillId === updated.skillId ? updated : skill)));
      setSelectedSkillId(updated.skillId);
      await loadSkillVersions(updated);
      setStatusMessage(nextStatus === 'active' ? '已启用' : '已禁用');
    } catch {
      setStatusMessage('状态更新失败，已保留当前状态');
    }
  }

  function handleStartEdit() {
    if (!selectedSkill) return;

    setEditSkill(skillToForm(selectedSkill));
    setIsEditing(true);
    setIsCreating(false);
  }

  function updateEditSkillField(field: keyof SkillFormState, value: string) {
    setEditSkill((current) => ({ ...current, [field]: value }));
  }

  async function handleSaveSkillEdit() {
    if (!selectedSkill) return;

    setStatusMessage('正在保存 Skill 修改');
    try {
      const updated = await apiPatch<SkillRecord>(`/api/skills/${selectedSkill.skillId}`, formToSkillPayload(editSkill));
      setSkills((current) => current.map((skill) => (skill.skillId === updated.skillId ? updated : skill)));
      setSelectedSkillId(updated.skillId);
      await loadSkillVersions(updated);
      setEvaluation(null);
      setIsEditing(false);
      setStatusMessage('Skill 修改已保存');
    } catch {
      setStatusMessage('Skill 修改保存失败，已保留当前内容');
    }
  }

  useEffect(() => {
    void loadSkills({ q: '', category: 'all', status: 'all' });
  }, []);

  useEffect(() => {
    if (!selectedSkill) return;
    void loadSkillVersions(selectedSkill);
  }, [selectedSkillId]);

  return (
    <section className="skill-library" aria-label="Skill 管理区">
      <header className="skill-library-header">
        <div>
          <p className="eyebrow">Skill 管理区</p>
          <h1>Skill库</h1>
        </div>
        <button onClick={() => setIsCreating((current) => !current)}>新建 Skill</button>
      </header>

      <div className="skill-toolbar">
        <label>
          搜索 Skill
          <input
            aria-label="搜索 Skill"
            onChange={(event) => setSearchTerm(event.currentTarget.value)}
            value={searchTerm}
          />
        </label>
        <label>
          按类型筛选
          <select
            onChange={(event) => {
              void handleCategoryFilterChange(event.currentTarget.value);
            }}
            value={categoryFilter}
          >
            <option value="all">全部类型</option>
            <option value="shot-directing">镜头 / 分镜</option>
            <option value="performance">表演指导</option>
            <option value="prompt">提示词生成</option>
            <option value="commercial">广告片</option>
          </select>
        </label>
        <label>
          启用 / 禁用
          <select
            onChange={(event) => {
              void handleStatusFilterChange(event.currentTarget.value);
            }}
            value={statusFilter}
          >
            <option value="all">全部状态</option>
            <option value="active">启用</option>
            <option value="archived">禁用</option>
          </select>
        </label>
        <button onClick={handleSearch}>搜索</button>
      </div>

      {isCreating ? (
        <section className="skill-create-panel" aria-label="新建 Skill 表单">
          <label>
            Skill 名称
            <input
              aria-label="Skill 名称"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, name: value }));
              }}
              value={newSkill.name}
            />
          </label>
          <label>
            Skill 类型
            <select
              aria-label="Skill 类型"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, category: value }));
              }}
              value={newSkill.category}
            >
              <option value="shot-directing">镜头 / 分镜</option>
              <option value="performance">表演指导</option>
              <option value="prompt">提示词生成</option>
              <option value="commercial">广告片</option>
            </select>
          </label>
          <label>
            Skill 描述
            <textarea
              aria-label="Skill 描述"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, description: value }));
              }}
              value={newSkill.description}
            />
          </label>
          <label>
            Skill 提示词
            <textarea
              aria-label="Skill 提示词"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, prompt: value }));
              }}
              value={newSkill.prompt}
            />
          </label>
          <label>
            适用场景
            <textarea
              aria-label="适用场景"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, applicableScenes: value }));
              }}
              value={newSkill.applicableScenes}
            />
          </label>
          <label>
            输入要求
            <textarea
              aria-label="输入要求"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, inputRequirements: value }));
              }}
              value={newSkill.inputRequirements}
            />
          </label>
          <label>
            分析方法
            <textarea
              aria-label="分析方法"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, analysisMethods: value }));
              }}
              value={newSkill.analysisMethods}
            />
          </label>
          <label>
            输出格式
            <textarea
              aria-label="输出格式"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, outputFormats: value }));
              }}
              value={newSkill.outputFormats}
            />
          </label>
          <label>
            提示词模板
            <textarea
              aria-label="提示词模板"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, promptTemplate: value }));
              }}
              value={newSkill.promptTemplate}
            />
          </label>
          <label>
            质量标准
            <textarea
              aria-label="质量标准"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, qualityStandards: value }));
              }}
              value={newSkill.qualityStandards}
            />
          </label>
          <label>
            反例
            <textarea
              aria-label="反例"
              onChange={(event) => {
                const value = event.currentTarget.value;
                setNewSkill((current) => ({ ...current, negativeExamples: value }));
              }}
              value={newSkill.negativeExamples}
            />
          </label>
          <button onClick={handleCreateSkill}>保存新 Skill</button>
        </section>
      ) : null}

      <p className="inline-status">{statusMessage}</p>

      <div className="skill-management-grid">
        <section className="skill-list-panel" aria-label="Skill 列表">
          {skills.length > 0 ? (
            skills.map((skill) => (
              <button
                className={skill.skillId === selectedSkill?.skillId ? 'skill-row active' : 'skill-row'}
                key={skill.skillId}
                onClick={() => {
                  setSelectedSkillId(skill.skillId);
                  setEvaluation(null);
                  setIsEditing(false);
                  setSkillVersions(fallbackSkillVersions(skill));
                }}
              >
                <div>
                  <h2>{skill.name}</h2>
                  <p>{skill.description}</p>
                </div>
                <span>版本 {skill.version}</span>
              </button>
            ))
          ) : (
            <p>没有匹配的 Skill</p>
          )}
        </section>

        {selectedSkill ? (
          <section className="skill-detail-panel" aria-label="Skill 详情">
            <div className="skill-detail-heading">
              <div>
                <p className="eyebrow">查看 Skill 内容</p>
                <h2>{selectedSkill.name}</h2>
              </div>
              <span>版本 {selectedSkill.version}</span>
            </div>
            <dl>
              <div><dt>状态</dt><dd>{statusLabel(selectedSkill.status)}</dd></div>
              <div><dt>Skill 描述</dt><dd>{selectedSkill.description}</dd></div>
              <div><dt>适用场景</dt><dd>{formatList(selectedSkill.applicableScenes)}</dd></div>
              <div><dt>输入要求</dt><dd>{formatList(selectedSkill.inputRequirements)}</dd></div>
              <div><dt>分析方法</dt><dd>{formatList(selectedSkill.analysisMethods)}</dd></div>
              <div><dt>输出格式</dt><dd>{formatList(selectedSkill.outputFormats)}</dd></div>
              <div><dt>提示词模板</dt><dd>{selectedSkill.promptTemplate}</dd></div>
              <div><dt>质量标准</dt><dd>{formatList(selectedSkill.qualityStandards)}</dd></div>
              <div><dt>反例</dt><dd>{formatList(selectedSkill.negativeExamples)}</dd></div>
              <div><dt>基础提示词</dt><dd>{selectedSkill.prompt}</dd></div>
            </dl>
            {isEditing ? (
              <section className="skill-create-panel" aria-label="编辑 Skill 表单">
                <label>
                  编辑 Skill 名称
                  <input
                    aria-label="编辑 Skill 名称"
                    onChange={(event) => updateEditSkillField('name', event.currentTarget.value)}
                    value={editSkill.name}
                  />
                </label>
                <label>
                  编辑 Skill 类型
                  <select
                    aria-label="编辑 Skill 类型"
                    onChange={(event) => updateEditSkillField('category', event.currentTarget.value)}
                    value={editSkill.category}
                  >
                    <option value="shot-directing">镜头 / 分镜</option>
                    <option value="performance">表演指导</option>
                    <option value="prompt">提示词生成</option>
                    <option value="commercial">广告片</option>
                  </select>
                </label>
                <label>
                  编辑 Skill 描述
                  <textarea
                    aria-label="编辑 Skill 描述"
                    onChange={(event) => updateEditSkillField('description', event.currentTarget.value)}
                    value={editSkill.description}
                  />
                </label>
                <label>
                  编辑 Skill 提示词
                  <textarea
                    aria-label="编辑 Skill 提示词"
                    onChange={(event) => updateEditSkillField('prompt', event.currentTarget.value)}
                    value={editSkill.prompt}
                  />
                </label>
                <label>
                  编辑适用场景
                  <textarea
                    aria-label="编辑适用场景"
                    onChange={(event) => updateEditSkillField('applicableScenes', event.currentTarget.value)}
                    value={editSkill.applicableScenes}
                  />
                </label>
                <label>
                  编辑输入要求
                  <textarea
                    aria-label="编辑输入要求"
                    onChange={(event) => updateEditSkillField('inputRequirements', event.currentTarget.value)}
                    value={editSkill.inputRequirements}
                  />
                </label>
                <label>
                  编辑分析方法
                  <textarea
                    aria-label="编辑分析方法"
                    onChange={(event) => updateEditSkillField('analysisMethods', event.currentTarget.value)}
                    value={editSkill.analysisMethods}
                  />
                </label>
                <label>
                  编辑输出格式
                  <textarea
                    aria-label="编辑输出格式"
                    onChange={(event) => updateEditSkillField('outputFormats', event.currentTarget.value)}
                    value={editSkill.outputFormats}
                  />
                </label>
                <label>
                  编辑提示词模板
                  <textarea
                    aria-label="编辑提示词模板"
                    onChange={(event) => updateEditSkillField('promptTemplate', event.currentTarget.value)}
                    value={editSkill.promptTemplate}
                  />
                </label>
                <label>
                  编辑质量标准
                  <textarea
                    aria-label="编辑质量标准"
                    onChange={(event) => updateEditSkillField('qualityStandards', event.currentTarget.value)}
                    value={editSkill.qualityStandards}
                  />
                </label>
                <label>
                  编辑反例
                  <textarea
                    aria-label="编辑反例"
                    onChange={(event) => updateEditSkillField('negativeExamples', event.currentTarget.value)}
                    value={editSkill.negativeExamples}
                  />
                </label>
                <button onClick={handleSaveSkillEdit}>保存 Skill 修改</button>
                <button onClick={() => setIsEditing(false)}>取消编辑</button>
              </section>
            ) : null}
            <button onClick={handleStartEdit}>编辑当前 Skill</button>
            <button onClick={handleToggleStatus}>
              {selectedSkill.status === 'active' ? '禁用当前 Skill' : '启用当前 Skill'}
            </button>
          </section>
        ) : (
          <section className="skill-detail-panel" aria-label="Skill 详情">
            <h2>查看 Skill 内容</h2>
            <p>请选择或新建一个 Skill。</p>
          </section>
        )}

        <section className="skill-qa-panel" aria-label="Skill 质量与优化">
          <h2>评估 Skill 质量</h2>
          <p>自动优化 Skill</p>
          {displayEvaluation ? (
            <>
              <div className="quality-meter">
                <strong>质量分 {displayEvaluation.qualityScore}</strong>
                <span>{displayEvaluation.level === 'needs_upgrade' ? '需要升级' : '可用'}</span>
              </div>
              <ul className="compact-list">
                {displayEvaluation.upgradeSuggestions.slice(0, 3).map((suggestion) => (
                  <li key={suggestion}>{suggestion}</li>
                ))}
              </ul>
              <pre>{displayEvaluation.optimizedSkillVersion.prompt}</pre>
              <div className="skill-version-row">
                <span>版本管理</span>
                <strong>优化后版本 {displayEvaluation.optimizedSkillVersion.version}</strong>
              </div>
            </>
          ) : (
            <p>请选择 Skill 后评估。</p>
          )}
          <button disabled={!selectedSkill} onClick={handleEvaluate}>评估当前 Skill</button>
          <button disabled={!selectedSkill} onClick={handleOptimize}>保存优化版本</button>
        </section>

        <section className="skill-version-history" aria-label="Skill 版本历史">
          <div className="skill-detail-heading">
            <div>
              <p className="eyebrow">版本历史</p>
              <h2>Skill 版本历史</h2>
            </div>
            <span>{skillVersions.length} 个版本</span>
          </div>
          {skillVersions.length > 0 ? (
            <div className="skill-version-list">
              {skillVersions.map((version) => (
                <article key={version.skillVersionId} className="skill-version-card">
                  <div className="skill-version-row">
                    <strong>{`v${version.version} · ${version.changeReason}`}</strong>
                    <span>{version.createdAt}</span>
                  </div>
                  <p>{version.description}</p>
                  <p>{`提示词模板：${version.promptTemplate}`}</p>
                  <p>{`质量标准：${formatList(version.qualityStandards)}`}</p>
                  <pre>{version.prompt}</pre>
                </article>
              ))}
            </div>
          ) : (
            <p>暂无版本历史。</p>
          )}
        </section>
      </div>
    </section>
  );
}
