import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ShotProductionPackage } from '@aidir/core';

export type ShotPackageKey = {
  workspaceId: string;
  projectId: string;
  shotId: string;
};

type ShotPackageRecord = {
  key: ShotPackageKey;
  package: ShotProductionPackage;
};

export type ShotPackageRepository = {
  upsert(key: ShotPackageKey, pkg: ShotProductionPackage): ShotProductionPackage;
  findLatest(key: ShotPackageKey): ShotProductionPackage | null;
  findByPackageId(packageId: string): ShotPackageRecord | null;
};

function shotPackageKey(input: ShotPackageKey): string {
  return `${input.workspaceId}:${input.projectId}:${input.shotId}`;
}

function upsertShotPackage(
  packages: Map<string, ShotPackageRecord>,
  key: ShotPackageKey,
  pkg: ShotProductionPackage
): ShotProductionPackage {
  const stored = { ...pkg, shotId: key.shotId };
  packages.set(shotPackageKey(key), {
    key: { ...key },
    package: stored
  });
  return stored;
}

function findShotPackageByPackageId(
  packages: Map<string, ShotPackageRecord>,
  packageId: string
): ShotPackageRecord | null {
  for (const record of packages.values()) {
    if (record.package.packageId === packageId) {
      return record;
    }
  }

  return null;
}

export class MemoryShotPackageRepository implements ShotPackageRepository {
  private packages = new Map<string, ShotPackageRecord>();

  upsert(key: ShotPackageKey, pkg: ShotProductionPackage): ShotProductionPackage {
    return upsertShotPackage(this.packages, key, pkg);
  }

  findLatest(key: ShotPackageKey): ShotProductionPackage | null {
    return this.packages.get(shotPackageKey(key))?.package ?? null;
  }

  findByPackageId(packageId: string): ShotPackageRecord | null {
    return findShotPackageByPackageId(this.packages, packageId);
  }
}

export class FileShotPackageRepository implements ShotPackageRepository {
  private readonly filePath: string;
  private packages: Map<string, ShotPackageRecord>;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'shot-packages.json');
    this.packages = this.loadPackages();
  }

  upsert(key: ShotPackageKey, pkg: ShotProductionPackage): ShotProductionPackage {
    const stored = upsertShotPackage(this.packages, key, pkg);
    this.persist();
    return stored;
  }

  findLatest(key: ShotPackageKey): ShotProductionPackage | null {
    return this.packages.get(shotPackageKey(key))?.package ?? null;
  }

  findByPackageId(packageId: string): ShotPackageRecord | null {
    return findShotPackageByPackageId(this.packages, packageId);
  }

  private loadPackages(): Map<string, ShotPackageRecord> {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as ShotPackageRecord[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((record) => [shotPackageKey(record.key), record]));
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(Array.from(this.packages.values()), null, 2));
  }
}
