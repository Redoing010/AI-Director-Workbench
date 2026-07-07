import type { SectionKey } from './domain';
import type { ShotProductionPackage } from './schemas';

type RequiredSectionCheck = {
  key: SectionKey;
  label: string;
};

const minimumUsableLength = 12;

const requiredSectionChecks: RequiredSectionCheck[] = [
  { key: 'directorAnalysis', label: '导演分析' },
  { key: 'actorBlocking', label: '表演调度' },
  { key: 'staging', label: '场面调度' },
  { key: 'cameraPlan', label: '镜头语言' },
  { key: 'lightingPlan', label: '光影设计' },
  { key: 'soundPlan', label: '同期声' },
  { key: 'axisPlan', label: '轴线连续性' }
];

export type ShotPackageReadiness = {
  readinessLabel: '可生成完整提示词' | '不可生成完整提示词';
  requiredCoverageScore: number;
  requiredMissingItems: string[];
  readyItems: string[];
  evidenceWarnings: string[];
  nextAction: string;
};

export function evaluateShotPackageReadiness(pkg: ShotProductionPackage): ShotPackageReadiness {
  const requiredMissingItems = requiredSectionChecks
    .filter((check) => !isUsableSection(pkg.sections[check.key].content))
    .map((check) => check.label);
  const readyItems = requiredSectionChecks
    .filter((check) => isUsableSection(pkg.sections[check.key].content))
    .map((check) => check.label);
  const requiredCoverageScore = Math.round((readyItems.length / requiredSectionChecks.length) * 100);
  const evidenceWarnings = [
    pkg.blenderPrevizId ? null : 'Blender预演',
    pkg.promptPackageId ? null : '提示词包',
    pkg.qaReportId ? null : 'QA报告'
  ].filter((item): item is string => Boolean(item));

  return {
    readinessLabel: requiredMissingItems.length === 0 ? '可生成完整提示词' : '不可生成完整提示词',
    requiredCoverageScore,
    requiredMissingItems,
    readyItems,
    evidenceWarnings,
    nextAction:
      requiredMissingItems.length === 0
        ? buildEvidenceAction(evidenceWarnings)
        : `先补齐${requiredMissingItems.join('、')}`
  };
}

function isUsableSection(content: string): boolean {
  return content.trim().length >= minimumUsableLength;
}

function buildEvidenceAction(evidenceWarnings: string[]): string {
  if (evidenceWarnings.length === 0) {
    return '可进入版本锁定与导出';
  }

  return `可先生成提示词，同时补充${evidenceWarnings.join('、')}证据`;
}
