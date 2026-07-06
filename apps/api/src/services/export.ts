import {
  exportPromptPackageJson,
  exportPromptPackageMarkdown,
  exportShotPackageJson,
  exportShotPackageMarkdown,
  type PromptPackage,
  type ShotProductionPackage
} from '@aidir/core';

export function exportPackageMarkdown(pkg: ShotProductionPackage): string {
  return exportShotPackageMarkdown(pkg);
}

export function exportPackageJson(pkg: ShotProductionPackage): string {
  return exportShotPackageJson(pkg);
}

export function exportFinalPromptMarkdown(promptPackage: PromptPackage): string {
  return exportPromptPackageMarkdown(promptPackage);
}

export function exportFinalPromptJson(promptPackage: PromptPackage): string {
  return exportPromptPackageJson(promptPackage);
}
