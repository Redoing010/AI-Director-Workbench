import type { SectionKey, ShotProductionPackage } from '@aidir/core';

type LockedPackage = ShotProductionPackage & {
  lockedFields?: string[];
};

export function addFieldLock(pkg: ShotProductionPackage, fieldPath: string, reason: string): LockedPackage {
  return {
    ...pkg,
    lockedFields: [...new Set([...(pkg as LockedPackage).lockedFields ?? [], fieldPath])]
  };
}

export function regenerateUnlockedSection(
  pkg: LockedPackage,
  sectionKey: SectionKey,
  content: string
): LockedPackage {
  const fieldPath = `sections.${sectionKey}`;

  if (pkg.lockedFields?.includes(fieldPath)) {
    return pkg;
  }

  return {
    ...pkg,
    sections: {
      ...pkg.sections,
      [sectionKey]: {
        ...pkg.sections[sectionKey],
        content,
        status: 'generated',
        updatedAt: new Date().toISOString()
      }
    }
  };
}
