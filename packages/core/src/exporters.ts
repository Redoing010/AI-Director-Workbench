import { SectionKeys } from './domain';
import type { ShotProductionPackage } from './schemas';

export function exportShotPackageMarkdown(pkg: ShotProductionPackage): string {
  const sections = SectionKeys.map((key) => `## ${key}\n\n${pkg.sections[key].content}`).join('\n\n');

  return `# Shot Package ${pkg.shotId}\n\nStatus: ${pkg.status}\nCompleteness: ${pkg.completenessScore}\n\n${sections}\n`;
}

export function exportShotPackageJson(pkg: ShotProductionPackage): string {
  return JSON.stringify(pkg, null, 2);
}
