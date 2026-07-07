import type { CreativeInputKind, SkillMatch } from './creative-intake';
import type { Skill } from './schemas';

export type SkillSearchInput = {
  inputKind: CreativeInputKind;
  text: string;
  skills: Skill[];
  limit?: number;
};

const keywordByInputKind: Record<CreativeInputKind, string[]> = {
  script: ['剧本', '场次', '对白', '台词', '人物目标', '冲突'],
  storyboard: ['分镜', '镜头', '景别', '运镜', '摄影机', '构图', '轴线', '连续性'],
  scene_description: ['场景', '地点', '空间', '环境', '光源', '美术'],
  character_setting: ['人物', '角色', '表演', '气息', '情绪', '动作', '肢体'],
  shooting_requirement: ['拍摄', '现场', '制片', '调度', '机位', '灯光', '道具', '执行'],
  ai_video_request: ['AI视频', 'AI 视频', '生成需求', '模型', '时长', 'Kling', 'Sora', 'Runway', 'Pika'],
  video_prompt: ['提示词', 'prompt', '负面', 'negative', '模型', '生成'],
  mixed_creative_text: ['影视创作', '分析', '提示词', '镜头', '人物', '场景']
};

const categoryBoostByInputKind: Record<CreativeInputKind, string[]> = {
  script: ['script', 'screenwriting', 'story'],
  storyboard: ['storyboard', 'shot', 'film-language', 'director'],
  scene_description: ['scene', 'art', 'lighting', 'production-design'],
  character_setting: ['character', 'performance', 'actor', 'blocking'],
  shooting_requirement: ['production', 'shooting', 'blocking', 'camera', 'lighting', 'director'],
  ai_video_request: ['prompt', 'ai-video', 'video', 'model'],
  video_prompt: ['prompt', 'ai-video', 'video'],
  mixed_creative_text: ['director', 'film-language', 'prompt']
};

export function matchSkillsForCreativeInput(input: SkillSearchInput): SkillMatch[] {
  const limit = input.limit ?? 4;
  const text = normalize(input.text);
  const keywords = keywordByInputKind[input.inputKind];
  const preferredCategories = categoryBoostByInputKind[input.inputKind];

  return input.skills
    .filter((skill) => skill.status === 'active')
    .map((skill) => {
      const corpus = buildSkillCorpus(skill);
      const category = normalize(skill.category);
      const matchedTerms = keywords.filter((keyword) => text.includes(normalize(keyword)) || corpus.includes(normalize(keyword)));
      let score = 0;

      if (preferredCategories.some((preferred) => category.includes(preferred))) {
        score += 34;
      }

      score += matchedTerms.length * 8;

      if (skill.applicableScenes.some((scene) => keywords.some((keyword) => normalize(scene).includes(normalize(keyword))))) {
        score += 18;
      }

      if (skill.inputRequirements.some((requirement) => text.includes(normalize(requirement)))) {
        score += 12;
      }

      if (corpus.includes('稳定视频提示词') || corpus.includes('prompt')) {
        score += 6;
      }

      if (/情绪|压住|呼吸|表演|动作/.test(input.text) && /performance|actor|blocking|表演|气息|演员|调度/.test(corpus)) {
        score += 18;
      }

      if (/轴线|运镜|摄影机|景别|镜头/.test(input.text) && /storyboard|shot|film-language|分镜|轴线|运镜|景别/.test(corpus)) {
        score += 22;
      }

      return {
        skill,
        score,
        matchedTerms
      };
    })
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return left.skill.name.localeCompare(right.skill.name, 'zh-CN');
    })
    .slice(0, limit)
    .map(({ skill, score, matchedTerms }) => ({
      skillId: skill.skillId,
      name: skill.name,
      category: skill.category,
      reason: buildReason(skill, matchedTerms),
      confidence: Math.min(0.99, Number((0.55 + score / 120).toFixed(2)))
    }));
}

function buildReason(skill: Skill, matchedTerms: string[]) {
  const terms = matchedTerms.length > 0 ? `匹配关键词：${matchedTerms.join('、')}。` : '';
  const scene = skill.applicableScenes[0] ? `适用场景：${skill.applicableScenes[0]}。` : '';
  return `${terms}${scene}已匹配 ${skill.name}，用于${skill.outputFormats.slice(0, 3).join('、') || skill.description}`;
}

function buildSkillCorpus(skill: Skill): string {
  return normalize(
    [
      skill.name,
      skill.category,
      skill.description,
      skill.prompt,
      ...skill.applicableScenes,
      ...skill.inputRequirements,
      ...skill.analysisMethods,
      ...skill.outputFormats,
      skill.promptTemplate,
      ...skill.qualityStandards,
      ...skill.negativeExamples
    ].join('\n')
  );
}

function normalize(input: string): string {
  return input.trim().toLowerCase();
}
