import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { UserPreference } from '@aidir/core';

const defaultTimestamp = '2026-07-05T00:00:00.000Z';

type UserPreferenceUpdate = {
  workspaceId: string;
  userId: string;
  locale?: UserPreference['locale'] | undefined;
  defaultProviderId?: UserPreference['defaultProviderId'] | undefined;
  defaultModelName?: string | undefined;
  defaultPromptFormat?: UserPreference['defaultPromptFormat'] | undefined;
  settings?: Record<string, unknown> | undefined;
};

function preferenceKey(input: { workspaceId: string; userId: string }) {
  return `${input.workspaceId}:${input.userId}`;
}

function createDefaultPreference(input: { workspaceId: string; userId: string }): UserPreference {
  return {
    userPreferenceId: `pref_${input.workspaceId}_${input.userId}`,
    workspaceId: input.workspaceId,
    userId: input.userId,
    locale: 'zh-CN',
    defaultProviderId: 'mock',
    defaultModelName: 'mock-director-v1',
    defaultPromptFormat: 'general',
    settings: {},
    createdAt: defaultTimestamp,
    updatedAt: defaultTimestamp
  };
}

export class MemoryUserPreferenceRepository implements UserPreferenceRepository {
  private preferences = new Map<string, UserPreference>();

  get(input: { workspaceId: string; userId: string }): UserPreference {
    const key = preferenceKey(input);
    const existing = this.preferences.get(key);

    if (existing) {
      return existing;
    }

    const preference = createDefaultPreference(input);
    this.preferences.set(key, preference);
    return preference;
  }

  update(input: UserPreferenceUpdate): UserPreference {
    const current = this.get(input);
    const next: UserPreference = {
      ...current,
      locale: input.locale ?? current.locale,
      defaultProviderId: input.defaultProviderId ?? current.defaultProviderId,
      defaultModelName: input.defaultModelName ?? current.defaultModelName,
      defaultPromptFormat: input.defaultPromptFormat ?? current.defaultPromptFormat,
      settings: input.settings ? { ...current.settings, ...input.settings } : current.settings,
      updatedAt: new Date().toISOString()
    };

    this.preferences.set(preferenceKey(input), next);
    return next;
  }
}

export type UserPreferenceRepository = {
  get(input: { workspaceId: string; userId: string }): UserPreference;
  update(input: UserPreferenceUpdate): UserPreference;
};

export class FileUserPreferenceRepository implements UserPreferenceRepository {
  private readonly filePath: string;
  private preferences: Map<string, UserPreference>;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.filePath = join(dataDir, 'user-preferences.json');
    this.preferences = this.loadPreferences();
  }

  get(input: { workspaceId: string; userId: string }): UserPreference {
    const key = preferenceKey(input);
    const existing = this.preferences.get(key);

    if (existing) {
      return existing;
    }

    const preference = createDefaultPreference(input);
    this.preferences.set(key, preference);
    this.persist();
    return preference;
  }

  update(input: UserPreferenceUpdate): UserPreference {
    const current = this.get(input);
    const next: UserPreference = {
      ...current,
      locale: input.locale ?? current.locale,
      defaultProviderId: input.defaultProviderId ?? current.defaultProviderId,
      defaultModelName: input.defaultModelName ?? current.defaultModelName,
      defaultPromptFormat: input.defaultPromptFormat ?? current.defaultPromptFormat,
      settings: input.settings ? { ...current.settings, ...input.settings } : current.settings,
      updatedAt: new Date().toISOString()
    };

    this.preferences.set(preferenceKey(input), next);
    this.persist();
    return next;
  }

  private loadPreferences(): Map<string, UserPreference> {
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify([], null, 2));
      return new Map();
    }

    const parsed = JSON.parse(readFileSync(this.filePath, 'utf8')) as UserPreference[];
    const records = Array.isArray(parsed) ? parsed : [];
    return new Map(records.map((preference) => [preferenceKey(preference), preference]));
  }

  private persist() {
    writeFileSync(this.filePath, JSON.stringify(Array.from(this.preferences.values()), null, 2));
  }
}
