export type VersionSnapshot = {
  versionId: string;
  entityType: string;
  entityId: string;
  versionNumber: number;
  snapshot: unknown;
  reason: string;
  createdBy: string;
  createdAt: string;
};

export function createVersionSnapshot(input: {
  entityType: string;
  entityId: string;
  versionNumber: number;
  snapshot: unknown;
  reason: string;
  createdBy: string;
}): VersionSnapshot {
  return {
    versionId: `version_${input.entityType}_${input.entityId}_${input.versionNumber}`,
    entityType: input.entityType,
    entityId: input.entityId,
    versionNumber: input.versionNumber,
    snapshot: input.snapshot,
    reason: input.reason,
    createdBy: input.createdBy,
    createdAt: new Date().toISOString()
  };
}

export function restoreVersionSnapshot<T>(version: VersionSnapshot): T {
  return version.snapshot as T;
}
