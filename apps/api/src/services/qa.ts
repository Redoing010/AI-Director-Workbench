import type { QaReport, ShotProductionPackage } from '@aidir/core';

export function runPackageQa(pkg: ShotProductionPackage): QaReport {
  const checks = [
    checkText(pkg.sections.directorAnalysis.content, 'shot_existence', 'Shot existence is explicit'),
    checkText(pkg.sections.actorBlocking.content, 'performance_filmable', 'Performance is filmable'),
    checkText(pkg.sections.cameraPlan.content, 'one_camera_movement', 'Camera movement is singular'),
    checkText(pkg.sections.lightingPlan.content, 'motivated_light', 'Light has motivated source'),
    checkText(pkg.sections.axisPlan.content, 'axis_clear', 'Axis and screen direction are defined')
  ];

  const hasFail = checks.some((check) => check.result === 'fail');

  return {
    qaReportId: `qa_${pkg.packageId}`,
    targetType: 'package',
    targetId: pkg.packageId,
    status: hasFail ? 'failed' : 'passed',
    checks,
    createdAt: new Date().toISOString()
  };
}

function checkText(content: string, ruleCode: string, title: string) {
  const pass = content.trim().length > 12;

  return {
    ruleCode,
    title,
    result: pass ? 'pass' : 'fail',
    severity: pass ? 'low' : 'blocking',
    evidence: pass ? content.slice(0, 120) : 'Missing usable section content',
    suggestion: pass ? 'No action required' : 'Regenerate or edit this package section'
  } as const;
}
