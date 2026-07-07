import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createVersionSnapshot, type VersionSnapshot } from '../services/versioning';

export type VersionRepository = {
  create(input: {
    entityType: string;
    entityId: string;
    snapshot: unknown;
    reason: string;
    createdBy: string;
  }): VersionSnapshot;
  list(input: { entityType: string; entityId: string }): VersionSnapshot[];
  find(versionId: string): VersionSnapshot | null;
};

type CreateVersionInput = Parameters<VersionRepository['create']>[0];

function entityKey(entityType: string, entityId: string): string {
  return `${entityType}:${entityId}`;
}

function indexVersionsByEntity(versions: Iterable<VersionSnapshot>): Map<string, VersionSnapshot[]> {
  const indexed = new Map<string, VersionSnapshot[]>();

  for (const version of versions) {
    const key = entityKey(version.entityType, version.entityId);
    indexed.set(key, [...(indexed.get(key) ?? []), version]);
  }

  return indexed;
}

function createVersionRecord(
  versionsByEntity: Map<string, VersionSnapshot[]>,
  input: CreateVersionInput
): VersionSnapshot {
  const key = entityKey(input.entityType, input.entityId);
  const existing = versionsByEntity.get(key) ?? [];
  return createVersionSnapshot({
    entityType: input.entityType,
    entityId: input.entityId,
    versionNumber: existing.length + 1,
    snapshot: input.snapshot,
    reason: input.reason,
    createdBy: input.createdBy
  });
}

function listVersionRecords(
  versionsByEntity: Map<string, VersionSnapshot[]>,
  input: { entityType: string; entityId: string }
): VersionSnapshot[] {
  return [...(versionsByEntity.get(entityKey(input.entityType, input.entityId)) ?? [])].sort(
    (left, right) => right.versionNumber - left.versionNumber
  );
}

export class MemoryVersionRepository implements VersionRepository {
  private versions = new Map<string, VersionSnapshot>();
  private versionsByEntity = new Map<string, VersionSnapshot[]>();

  create(input: CreateVersionInput): VersionSnapshot {
    const key = entityKey(input.entityType, input.entityId);
    const version = createVersionRecord(this.versionsByEntity, input);

    this.versions.set(version.versionId, version);
    this.versionsByEntity.set(key, [...(this.versionsByEntity.get(key) ?? []), version]);

    return version;
  }

  list(input: { entityType: string; entityId: string }): VersionSnapshot[] {
    return listVersionRecords(this.versionsByEntity, input);
  }

  find(versionId: string): VersionSnapshot | null {
    return this.versions.get(versionId) ?? null;
  }
}

export class FileVersionRepository implements VersionRepository {
  private readonly filePath: string;
  private versions: Map<string, VersionSnapshot>;
  private versionsByEntity: Map<string, VersionSnapshot[]>;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'versions.json');
    this.versions = this.loadVersions();
    this.versionsByEntity = indexVersionsByEntity(this.versions.values());
  }

  create(input: CreateVersionInput): VersionSnapshot {
    const key = entityKey(input.entityType, input.entityId);
    const version = createVersionRecord(this.versionsByEntity, input);

    this.versions.set(version.versionId, version);
    this.versionsByEntity.set(key, [...(this.versionsByEntity.get(key) ?? []), version]);
    this.persist();

    return version;
  }

  list(input: { entityType: string; entityId: string }): VersionSnapshot[] {
    return listVersionRecords(this.versionsByEntity, input);
  }

  find(versionId: string): VersionSnapshot | null {
    return this.versions.get(versionId) ?? null;
  }

  private loadVersions(): Map<string, VersionSnapshot> {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as VersionSnapshot[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((version) => [version.versionId, version]));
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(Array.from(this.versions.values()), null, 2));
  }
}
