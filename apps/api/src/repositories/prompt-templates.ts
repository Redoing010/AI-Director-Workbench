import type { PromptTemplate } from '@aidir/core';

const now = '2026-07-05T00:00:00.000Z';

const defaultPromptTemplates: PromptTemplate[] = [
  {
    promptTemplateId: 'template_prompt_package_v1',
    workspaceId: 'workspace_system',
    name: '镜头完整提示词模板',
    category: 'prompt_package',
    taskType: 'prompt_package',
    targetModelFamily: 'text_to_video_prompt_package',
    templateText: [
      '【完整提示词｜{{shotId}}】',
      'Subject / 主体：{{subject}}',
      'Character / 角色：{{character}}',
      'Action / 动作：{{action}}',
      'Performance / 表演方式：{{performance}}',
      'Blocking / 演员调度：{{blocking}}',
      'Camera / 摄影机运动：{{camera}}',
      'Shot Type / 景别：{{shotType}}',
      'Lens / 镜头语言：{{lens}}',
      'Lighting / 灯光：{{lighting}}',
      'Environment / 场景：{{environment}}',
      'Mood / 情绪：{{mood}}',
      'Visual Style / 视觉风格：{{visualStyle}}',
      'Pace / 节奏：{{pace}}',
      'Continuity / 连贯性：{{continuity}}',
      'Negative Prompt / 避免项：{{negativePrompt}}',
      'Model-specific Notes / 模型适配说明：{{modelSpecificNotes}}'
    ].join('\n'),
    variables: [
      'shotId',
      'subject',
      'character',
      'action',
      'performance',
      'blocking',
      'camera',
      'shotType',
      'lens',
      'lighting',
      'environment',
      'mood',
      'visualStyle',
      'pace',
      'continuity',
      'negativePrompt',
      'modelSpecificNotes'
    ],
    qualityCriteria: ['单镜头', '轴线清晰', '真实光源', '动作终点明确', 'Blender预演可执行'],
    status: 'active',
    version: 1,
    createdBy: 'system',
    createdAt: now,
    updatedAt: now
  },
  {
    promptTemplateId: 'template_creative_intake_analysis_v1',
    workspaceId: 'workspace_system',
    name: '创作输入结构化分析模板',
    category: 'analysis',
    taskType: 'creative_intake_analysis',
    targetModelFamily: 'internal_text',
    templateText: '输入类型：{{inputKind}}\n问题诊断：{{problems}}\n稳定提示词：{{copyReadyPrompt}}',
    variables: ['inputKind', 'summary', 'problems', 'missingInfo', 'suggestions', 'copyReadyPrompt'],
    qualityCriteria: ['输入类型明确', '问题可执行', '输出可复制'],
    status: 'active',
    version: 1,
    createdBy: 'system',
    createdAt: now,
    updatedAt: now
  }
];

type PromptTemplateFilters = {
  taskType?: string | undefined;
  targetModelFamily?: PromptTemplate['targetModelFamily'] | undefined;
  status?: PromptTemplate['status'] | undefined;
};

export class MemoryPromptTemplateRepository {
  constructor(private readonly templates: PromptTemplate[] = defaultPromptTemplates) {}

  list(filters: PromptTemplateFilters = {}): PromptTemplate[] {
    return this.templates.filter((template) => {
      if (filters.taskType && template.taskType !== filters.taskType) return false;
      if (filters.targetModelFamily && template.targetModelFamily !== filters.targetModelFamily) return false;
      if (filters.status && template.status !== filters.status) return false;
      return true;
    });
  }
}
