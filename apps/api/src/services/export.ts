import { exportShotPackageJson, exportShotPackageMarkdown, type ShotProductionPackage } from '@aidir/core';

export function exportPackageMarkdown(pkg: ShotProductionPackage): string {
  return exportShotPackageMarkdown(pkg);
}

export function exportPackageJson(pkg: ShotProductionPackage): string {
  return exportShotPackageJson(pkg);
}
