# AI Director Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make AI Director Workbench run as a Chinese-first director analysis and shot execution package system where final prompts are downstream artifacts, not the product center.

**Architecture:** Preserve the working MVP compatibility path while shifting the normal runtime flow to `ShotExecutionPackage -> ModelPromptPackage -> GenerationRun -> GeneratedPrompt -> ReviewResult`. Core compiler rules stay in `packages/core`, API persistence and runtime selection stay in `apps/api`, and the Web workbench consumes the execution package chain while keeping the existing prompt history/export behavior intact.

**Tech Stack:** TypeScript 5.7, Next.js 15, React 19, Fastify 5, Prisma 6, Vitest 2, Playwright, pnpm 11.

## Global Constraints

- Product name is `AI Director Workbench`.
- Chinese positioning is `AI 视频导演预演与镜头执行系统`.
- Default human-facing UI language is `zh-CN`.
- Human-facing analysis, warnings, status text, QA text, and model fallback explanations must be Chinese-first.
- TypeScript field names, API property names, and database column names remain English for developer stability.
- Primary product artifact is `ShotExecutionPackage`; prompt text is a downstream output.
- Do not turn the product into a normal prompt generator.
- Do not make Skill the primary UI object.
- Do not make Obsidian the front-end surface.
- Do not enable `runtime_router_enabled`.
- Do not patch `/Users/yu/.codex/skills/*/SKILL.md`.
- Do not hard-code a local Obsidian path.
- Do not restore or expand `.local-quarantine/` generated artifacts.
- Do not remove existing `ShotProductionPackage`, `PromptPackage`, or generated prompt compatibility endpoints.
- Mock provider remains the default test path; live provider behavior must be optional and feature-flagged.
- No image generation, video generation, or Blender automation is added in this implementation pass.
- Every generation or review path must preserve `generation_run` provenance or explicitly link to an existing run.
- Each task starts with a failing test and ends with a focused commit.

---

## Current Baseline

- Branch: `codex/skill`.
- Current clean baseline after provenance/runtime review fixes: `6199a10ed fix(workbench): unify final prompt provenance chain`.
- Core `ShotExecutionPackage`, `ModelPromptPackage`, `ReviewResult`, and `SkillInvocationTrace` types already exist.
- API Phase 2 persistence routes already exist under `apps/api/src/routes/phase2-persistence.ts`.
- Web `ShotLab` consumes server-owned `executionPackage`, `modelPromptPackage`, and `generatedPrompt` from `/api/shots/:shotId/final-prompt` and skips duplicate client-side Phase 2 writes when the server chain is present.
- `apps/api/src/runtime.ts` keeps partial Prisma runtime disabled by default. `DATABASE_URL` alone is not enough; `AIDIR_ENABLE_PRISMA_RUNTIME=true` is required, and RDS acceptance remains blocked until Project, Shot, GenerationRun, GeneratedPrompt, and Phase 2 repositories are verified against the same database.
- Core model capability warnings are Chinese-first and covered by tests.

## File Structure

- Modify `packages/core/src/execution-package/compiler.ts`: add Chinese-first compile language behavior and Chinese capability warnings.
- Modify `packages/core/src/model-adapters/types.ts`: add the `PromptLanguage` type and optional language field on compile/profile inputs if needed.
- Modify `packages/core/test/model-prompt-package.test.ts`: assert Chinese warnings and stable English machine fields.
- Create `packages/core/test/chinese-runtime-contract.test.ts`: contract test that generated human-facing output is Chinese-first while object keys remain English.
- Modify `apps/api/src/server.ts`: select Prisma Phase 2 repositories only when a Prisma client is explicitly supplied, while retaining memory fallback for tests and demos.
- Modify `apps/api/src/runtime.ts`: require `AIDIR_ENABLE_PRISMA_RUNTIME=true` plus `DATABASE_URL` before passing a Prisma client to `createServer`.
- Modify `apps/api/test/phase2-persistence-routes.test.ts`: keep memory route coverage and add Chinese error/status coverage where relevant.
- Create `apps/api/test/phase2-prisma-runtime-mode.test.ts`: prove `createServer({ prisma })` wires Phase 2 repositories to Prisma-like clients.
- Create `apps/api/test/runtime.test.ts`: prove `DATABASE_URL` does not enable partial Prisma runtime by itself.
- Modify `apps/web/src/lib/i18n.ts`: add Chinese labels for execution package, model prompt package, review result, provenance, locked fields, and model fallback states.
- Modify `apps/web/src/components/shot-lab/ShotLab.tsx`: make execution package state visible as the primary shot artifact and keep generated prompt as an output section.
- Modify `apps/web/src/components/workspace/RightPanel.tsx`: show current execution package, model prompt package, `generation_run`, QA, and review state in Chinese.
- Modify `apps/web/test/workspace-shell.test.tsx`: assert the Chinese-first workbench centers `镜头执行包`.
- Modify `apps/web/e2e/mvp.spec.ts`: assert the final prompt flow displays execution package provenance.
- Modify `apps/api/src/services/model-provider.ts`: keep mock default and add live-optional provider result shape with Chinese fallback messages, timeout/error class fields, and secret-safe diagnostics.
- Modify `apps/api/test/model-provider.test.ts`: assert missing key and bad provider outcomes produce Chinese-safe, non-crashing generation metadata.
- Create or modify `docs/deployment/aliyun-acceptance-checklist.md`: record clean boot, RDS, env, health, prompt export, and log checks.

---

## Task 1: Chinese-First Core Compiler Contract

**Files:**
- Modify: `packages/core/src/execution-package/compiler.ts`
- Modify: `packages/core/src/model-adapters/types.ts`
- Modify: `packages/core/test/model-prompt-package.test.ts`
- Create: `packages/core/test/chinese-runtime-contract.test.ts`

**Interfaces:**
- Consumes: `compileModelPromptPackages(input: CompileModelPromptPackagesInput): ModelPromptPackage[]`.
- Produces: `PromptLanguage = 'zh-CN' | 'en-US'`.
- Produces: optional `language?: PromptLanguage` on `CompileModelPromptPackagesInput`.
- Produces: Chinese-first `promptText`, `negativePrompt`, and `unsupportedFeatureWarnings` when language is omitted or `zh-CN`.
- Keeps: `structuredFields` keys such as `dramatic_intent`, `shot_function`, `performance`, `camera`, `lighting`, `continuity`, and `ai_feasibility`.

- [ ] **Step 1: Write failing Chinese warning assertions**

Modify `packages/core/test/model-prompt-package.test.ts` by changing the capability warning expectations to Chinese:

```ts
expect(compiled?.unsupportedFeatureWarnings).toContain('profile_no_reference 不支持镜头执行包要求的参考图。');
expect(compiled?.unsupportedFeatureWarnings).toContain('profile_no_reference 不支持摄影策略要求的运动控制。');
```

Change the general fallback assertion to:

```ts
expect(compiled?.unsupportedFeatureWarnings).toContain(
  'profile_general_only 不直接支持 veo，已使用 general 通用 profile 作为回退。'
);
```

- [ ] **Step 2: Add a failing language contract test**

Create `packages/core/test/chinese-runtime-contract.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { compileModelPromptPackages, sampleDirectorModelProfiles, sampleShotExecutionPackage } from '../src';

describe('Chinese runtime contract', () => {
  it('keeps human-facing model prompt output Chinese-first by default', () => {
    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: sampleDirectorModelProfiles,
      requestedFormats: ['seedance']
    });

    expect(compiled?.promptText).toContain('模型格式：seedance');
    expect(compiled?.promptText).toContain('戏剧意图：');
    expect(compiled?.promptText).toContain('表演：');
    expect(compiled?.negativePrompt).toContain('禁止新增剧情事件');
  });

  it('keeps machine-readable structured field keys in English', () => {
    const [compiled] = compileModelPromptPackages({
      executionPackage: sampleShotExecutionPackage,
      modelProfiles: sampleDirectorModelProfiles,
      requestedFormats: ['seedance']
    });

    expect(Object.keys(compiled?.structuredFields ?? {})).toEqual([
      'dramatic_intent',
      'shot_function',
      'performance',
      'camera',
      'lighting',
      'continuity',
      'ai_feasibility'
    ]);
  });
});
```

- [ ] **Step 3: Run the focused failing tests**

Run:

```bash
pnpm test packages/core/test/model-prompt-package.test.ts packages/core/test/chinese-runtime-contract.test.ts
```

Expected before implementation: `model-prompt-package.test.ts` fails on the old English warning text.

- [ ] **Step 4: Add language types and Chinese warning helpers**

Modify `packages/core/src/model-adapters/types.ts` to export:

```ts
export type PromptLanguage = 'zh-CN' | 'en-US';
```

Modify `packages/core/src/execution-package/compiler.ts`:

```ts
import { modelPromptFormats, type DirectorModelProfile, type ModelPromptFormat, type ModelPromptPackage, type PromptLanguage } from '../model-adapters/types';

export type CompileModelPromptPackagesInput = {
  executionPackage: ShotExecutionPackage;
  modelProfiles: DirectorModelProfile[];
  requestedFormats?: ModelPromptFormat[];
  createdFromRunId?: string | null;
  language?: PromptLanguage;
};
```

Update warning construction:

```ts
const language = input.language ?? 'zh-CN';
const warnings = profile
  ? [
      ...capabilityWarnings(input.executionPackage, profile, language),
      ...(resolvedProfile.usedGeneralFallback && format !== 'general'
        ? [fallbackWarning(profile.modelProfileId, format, language)]
        : [])
    ]
  : [missingProfileWarning(format, language)];
```

Add helpers in the same file:

```ts
function missingProfileWarning(format: ModelPromptFormat, language: PromptLanguage): string {
  return language === 'zh-CN' ? `没有 model profile 支持 ${format}。` : `no model profile supports ${format}`;
}

function fallbackWarning(profileId: string, format: ModelPromptFormat, language: PromptLanguage): string {
  return language === 'zh-CN'
    ? `${profileId} 不直接支持 ${format}，已使用 general 通用 profile 作为回退。`
    : `${profileId} does not directly support ${format}; using general fallback profile`;
}
```

Update `capabilityWarnings` signature:

```ts
function capabilityWarnings(pkg: ShotExecutionPackage, profile: DirectorModelProfile, language: PromptLanguage): string[] {
  const warnings: string[] = [];

  if (pkg.directorIntelligence.aiVideoFeasibility.referenceImageNeed.required && !profile.referenceSupport.supported) {
    warnings.push(
      language === 'zh-CN'
        ? `${profile.modelProfileId} 不支持镜头执行包要求的参考图。`
        : `${profile.modelProfileId} does not support reference images required by the execution package`
    );
  }

  if (pkg.directorIntelligence.aiVideoFeasibility.firstLastFrameNeed.required && !profile.firstLastFrameSupport.supported) {
    warnings.push(
      language === 'zh-CN'
        ? `${profile.modelProfileId} 不支持镜头执行包要求的首尾帧控制。`
        : `${profile.modelProfileId} does not support first/last frame control required by the execution package`
    );
  }

  if (pkg.directorIntelligence.cameraStrategy.movementDecision !== 'static' && !profile.motionControlSupport.supported) {
    warnings.push(
      language === 'zh-CN'
        ? `${profile.modelProfileId} 不支持摄影策略要求的运动控制。`
        : `${profile.modelProfileId} does not support motion control requested by camera strategy`
    );
  }

  return warnings;
}
```

- [ ] **Step 5: Verify core compiler**

Run:

```bash
pnpm test packages/core/test/model-prompt-package.test.ts packages/core/test/chinese-runtime-contract.test.ts
pnpm --filter @aidir/core build
```

Expected after implementation: both commands pass.

- [ ] **Step 6: Commit Task 1**

Run:

```bash
git add packages/core/src/model-adapters/types.ts packages/core/src/execution-package/compiler.ts packages/core/test/model-prompt-package.test.ts packages/core/test/chinese-runtime-contract.test.ts
git commit -m "feat(core): enforce Chinese execution package compiler output"
```

---

## Task 2: Phase 2 Prisma Runtime Wiring With Explicit Startup Guard

**Files:**
- Modify: `apps/api/src/server.ts`
- Create: `apps/api/src/runtime.ts`
- Create: `apps/api/test/phase2-prisma-runtime-mode.test.ts`
- Create: `apps/api/test/runtime.test.ts`
- Modify: `apps/api/test/phase2-persistence-routes.test.ts`
- Modify: `.env.example`
- Modify: `docs/deployment/aliyun-mvp.md`
- Modify: `docs/development/local-mvp.md`

**Interfaces:**
- Produces: `ServerOptions.prisma?: Phase2PrismaRuntimeClient`.
- Produces: `shouldUsePrismaRuntime(env: RuntimeEnv): boolean`.
- Produces: `createRuntimeServerOptions(env, createPrismaClient): { options: ServerOptions; prisma: RuntimePrismaClient | null }`.
- Consumes: existing `PrismaShotExecutionPackageRepository`, `PrismaModelPromptPackageRepository`, `PrismaReviewResultRepository`, and `PrismaSkillInvocationTraceRepository`.
- Keeps: `createServer({ useMemoryStore: true })` behavior unchanged.
- Keeps: file store behavior for older MVP objects unchanged.
- Keeps: `DATABASE_URL` safe to configure for migration/schema verification without automatically enabling partial Prisma runtime.
- Requires: `AIDIR_ENABLE_PRISMA_RUNTIME=true` before API startup passes a Prisma client into `createServer`.

- [ ] **Step 1: Write failing Prisma runtime wiring test**

Create `apps/api/test/phase2-prisma-runtime-mode.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

function createPrismaLikePhase2Client() {
  const stores = {
    shotExecutionPackage: [] as Record<string, unknown>[],
    modelPromptPackage: [] as Record<string, unknown>[],
    reviewResult: [] as Record<string, unknown>[],
    skillInvocationTrace: [] as Record<string, unknown>[]
  };

  const table = (name: keyof typeof stores) => ({
    async create(input: { data: Record<string, unknown> }) {
      stores[name].push(input.data);
      return input.data;
    },
    async findUnique(input: { where: { id: string } }) {
      return stores[name].find((record) => record.id === input.where.id) ?? null;
    },
    async findMany(input?: { where?: Record<string, unknown>; select?: { id?: boolean }; orderBy?: { createdAt?: 'asc' | 'desc' }; take?: number }) {
      let records = [...stores[name]];
      if (input?.where) {
        records = records.filter((record) =>
          Object.entries(input.where ?? {}).every((entry) => {
            const [key, value] = entry;
            return typeof value === 'undefined' || record[key] === value;
          })
        );
      }
      if (input?.orderBy?.createdAt === 'desc') {
        records.sort((left, right) => Number(right.createdAt) - Number(left.createdAt));
      }
      if (input?.select?.id) {
        records = records.map((record) => ({ id: record.id }));
      }
      return typeof input?.take === 'number' ? records.slice(0, input.take) : records;
    }
  });

  return {
    stores,
    client: {
      shotExecutionPackage: table('shotExecutionPackage'),
      modelPromptPackage: table('modelPromptPackage'),
      reviewResult: table('reviewResult'),
      skillInvocationTrace: table('skillInvocationTrace')
    }
  };
}

describe('Phase 2 Prisma runtime mode', () => {
  it('uses Prisma repositories for execution package persistence when a Prisma client is supplied', async () => {
    const { client, stores } = createPrismaLikePhase2Client();
    const app = createServer({ prisma: client });

    const response = await app.inject({
      method: 'POST',
      url: '/api/projects/project_001/shots/shot_001/execution-packages',
      payload: {
        workspaceId: 'workspace_001',
        sourceShot: { shotId: 'shot_001' },
        directorIntelligence: { dramaticIntent: { shotFunction: 'pressure' } },
        executionNotes: ['镜头执行包进入 Prisma runtime。'],
        continuityNotes: ['保持左到右轴线。'],
        qaStatus: 'pending'
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      executionPackageId: 'execution_package_1',
      projectId: 'project_001',
      shotId: 'shot_001'
    });
    expect(stores.shotExecutionPackage).toHaveLength(1);
    expect(stores.shotExecutionPackage[0]).toMatchObject({
      id: 'execution_package_1',
      projectId: 'project_001',
      shotId: 'shot_001'
    });
  });
});
```

- [ ] **Step 2: Run the failing test**

Run:

```bash
pnpm test apps/api/test/phase2-prisma-runtime-mode.test.ts
```

Expected before implementation: TypeScript or runtime failure because `ServerOptions` does not accept `prisma`.

- [ ] **Step 3: Add explicit startup guard tests**

Create `apps/api/test/runtime.test.ts`:

```ts
import { describe, expect, it, vi } from 'vitest';
import { createRuntimeServerOptions, shouldUsePrismaRuntime } from '../src/runtime';

describe('API runtime server options', () => {
  it('keeps partial Prisma runtime disabled when only DATABASE_URL is configured', () => {
    const createPrisma = vi.fn();

    const runtime = createRuntimeServerOptions(
      {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/aidir',
        AIDIR_DATA_DIR: '/var/lib/aidir'
      },
      createPrisma
    );

    expect(createPrisma).not.toHaveBeenCalled();
    expect(runtime.prisma).toBeNull();
    expect(runtime.options).toEqual({ dataDir: '/var/lib/aidir' });
  });

  it('passes a Prisma client to createServer only when Phase 2 Prisma runtime is explicitly enabled', () => {
    const prisma = { $disconnect: vi.fn() };
    const createPrisma = vi.fn(() => prisma);

    const runtime = createRuntimeServerOptions(
      {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/aidir',
        AIDIR_DATA_DIR: '/var/lib/aidir',
        AIDIR_ENABLE_PRISMA_RUNTIME: 'true'
      },
      createPrisma
    );

    expect(createPrisma).toHaveBeenCalledTimes(1);
    expect(runtime.prisma).toBe(prisma);
    expect(runtime.options).toMatchObject({
      dataDir: '/var/lib/aidir',
      prisma
    });
  });

  it('keeps Phase 2 Prisma runtime disabled without DATABASE_URL even if explicitly requested', () => {
    const createPrisma = vi.fn();

    const runtime = createRuntimeServerOptions(
      { AIDIR_DATA_DIR: '/var/lib/aidir', AIDIR_ENABLE_PRISMA_RUNTIME: 'true' },
      createPrisma
    );

    expect(createPrisma).not.toHaveBeenCalled();
    expect(runtime.prisma).toBeNull();
    expect(runtime.options).toEqual({ dataDir: '/var/lib/aidir' });
  });

  it('allows deployment smoke tests to disable Prisma runtime explicitly', () => {
    const createPrisma = vi.fn();

    const runtime = createRuntimeServerOptions(
      {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/aidir',
        AIDIR_ENABLE_PRISMA_RUNTIME: 'true',
        AIDIR_DISABLE_PRISMA_RUNTIME: 'true'
      },
      createPrisma
    );

    expect(
      shouldUsePrismaRuntime({
        DATABASE_URL: 'postgresql://db',
        AIDIR_ENABLE_PRISMA_RUNTIME: 'true',
        AIDIR_DISABLE_PRISMA_RUNTIME: 'true'
      })
    ).toBe(false);
    expect(createPrisma).not.toHaveBeenCalled();
    expect(runtime.prisma).toBeNull();
    expect(runtime.options).toEqual({});
  });
});
```

- [ ] **Step 4: Add Prisma repository option and startup runtime guard**

Modify `apps/api/src/server.ts` imports:

```ts
import {
  MemoryModelPromptPackageRepository,
  PrismaModelPromptPackageRepository
} from './repositories/model-prompt-packages';
import {
  MemoryReviewResultRepository,
  PrismaReviewResultRepository
} from './repositories/review-results';
import {
  MemoryShotExecutionPackageRepository,
  PrismaShotExecutionPackageRepository
} from './repositories/shot-execution-packages';
import {
  MemorySkillInvocationTraceRepository,
  PrismaSkillInvocationTraceRepository
} from './repositories/skill-invocation-traces';
```

Add a local type in `server.ts`:

```ts
export type Phase2PrismaRuntimeClient = ConstructorParameters<typeof PrismaShotExecutionPackageRepository>[0] &
  ConstructorParameters<typeof PrismaModelPromptPackageRepository>[0] &
  ConstructorParameters<typeof PrismaReviewResultRepository>[0] &
  ConstructorParameters<typeof PrismaSkillInvocationTraceRepository>[0];
```

Update `ServerOptions`:

```ts
export type ServerOptions = {
  useMemoryStore?: boolean;
  dataDir?: string;
  prisma?: Phase2PrismaRuntimeClient;
};
```

Replace Phase 2 repository construction:

```ts
const modelPromptPackageRepo = options.prisma
  ? new PrismaModelPromptPackageRepository(options.prisma)
  : new MemoryModelPromptPackageRepository();
const reviewResultRepo = options.prisma
  ? new PrismaReviewResultRepository(options.prisma)
  : new MemoryReviewResultRepository();
const shotExecutionPackageRepo = options.prisma
  ? new PrismaShotExecutionPackageRepository(options.prisma)
  : new MemoryShotExecutionPackageRepository();
const skillInvocationTraceRepo = options.prisma
  ? new PrismaSkillInvocationTraceRepository(options.prisma)
  : new MemorySkillInvocationTraceRepository();
```

Create `apps/api/src/runtime.ts`:

```ts
import { createDb } from './db';
import type { ServerOptions } from './server';

export type RuntimeEnv = Record<string, string | undefined>;

type RuntimePrismaClient = NonNullable<ServerOptions['prisma']> & {
  $disconnect?: () => Promise<void> | void;
};

export type RuntimeServerOptions = {
  options: ServerOptions;
  prisma: RuntimePrismaClient | null;
};

export function shouldUsePrismaRuntime(env: RuntimeEnv): boolean {
  return (
    Boolean(env.DATABASE_URL?.trim()) &&
    env.AIDIR_ENABLE_PRISMA_RUNTIME?.toLowerCase() === 'true' &&
    env.AIDIR_DISABLE_PRISMA_RUNTIME?.toLowerCase() !== 'true'
  );
}

export function createRuntimeServerOptions(
  env: RuntimeEnv = process.env,
  createPrismaClient: () => unknown = createDb
): RuntimeServerOptions {
  const options: ServerOptions = {};

  if (env.AIDIR_DATA_DIR) {
    options.dataDir = env.AIDIR_DATA_DIR;
  }

  if (!shouldUsePrismaRuntime(env)) {
    return { options, prisma: null };
  }

  const prisma = createPrismaClient() as RuntimePrismaClient;
  options.prisma = prisma;

  return { options, prisma };
}
```

Modify `apps/api/src/index.ts`:

```ts
import { createServer } from './server';
import { createRuntimeServerOptions } from './runtime';

const port = Number(process.env.API_PORT ?? 4000);
const runtime = createRuntimeServerOptions(process.env);
const app = createServer(runtime.options);

if (runtime.prisma?.$disconnect) {
  app.addHook('onClose', async () => {
    await runtime.prisma?.$disconnect?.();
  });
}

await app.listen({ port, host: '0.0.0.0' });
```

- [ ] **Step 5: Preserve memory route behavior**

Append this assertion to `apps/api/test/phase2-persistence-routes.test.ts` in the first execution package test:

```ts
expect(created.json().createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
```

This proves the old memory path still returns runtime timestamps.

- [ ] **Step 6: Verify API Phase 2 runtime**

Run:

```bash
pnpm test apps/api/test/runtime.test.ts apps/api/test/phase2-prisma-runtime-mode.test.ts apps/api/test/phase2-persistence-routes.test.ts apps/api/test/prisma-schema.test.ts
pnpm --filter @aidir/api typecheck
pnpm --filter @aidir/api build
```

Expected after implementation: all commands pass.

- [ ] **Step 7: Document the explicit Prisma runtime switch**

Add these variables to `.env.example`:

```bash
AIDIR_ENABLE_PRISMA_RUNTIME="false"
AIDIR_DISABLE_PRISMA_RUNTIME="false"
```

Add this note to `docs/deployment/aliyun-mvp.md` and `docs/development/local-mvp.md`:

```md
`DATABASE_URL` is required for Prisma migration and RDS verification, but the API does not enable partial Prisma runtime automatically. Keep `AIDIR_ENABLE_PRISMA_RUNTIME=false` until Project, Shot, GenerationRun, GeneratedPrompt, and Phase 2 package repositories are verified against the same database. This prevents a mixed file-store/Prisma runtime from creating foreign-key gaps in RDS.
```

- [ ] **Step 8: Commit Task 2**

Run:

```bash
git add .env.example apps/api/src/index.ts apps/api/src/runtime.ts apps/api/src/server.ts apps/api/test/runtime.test.ts apps/api/test/phase2-prisma-runtime-mode.test.ts apps/api/test/phase2-persistence-routes.test.ts docs/deployment/aliyun-mvp.md docs/development/local-mvp.md
git commit -m "feat(api): wire phase 2 repositories to Prisma runtime mode"
```

---

## Task 3: Web Workbench Centers Shot Execution Package

**Files:**
- Modify: `apps/web/src/lib/i18n.ts`
- Modify: `apps/web/src/components/shot-lab/ShotLab.tsx`
- Modify: `apps/web/src/components/workspace/RightPanel.tsx`
- Modify: `apps/web/test/workspace-shell.test.tsx`
- Modify: `apps/web/e2e/mvp.spec.ts`

**Interfaces:**
- Consumes: existing Phase 2 API responses `{ executionPackageId }`, `{ modelPromptPackageId }`, and `{ generationRunId }`.
- Produces: visible Chinese labels `镜头执行包`, `模型提示词包`, `复盘结果`, `执行包溯源`, `当前镜头主产物`.
- Keeps: copy/export/final prompt output behavior.

- [ ] **Step 1: Write failing UI assertions**

Modify `apps/web/test/workspace-shell.test.tsx` in `renders the Chinese four-column director workspace`:

```ts
expect(screen.getByText('镜头执行包')).toBeTruthy();
expect(screen.getByText('当前镜头主产物')).toBeTruthy();
expect(screen.getByText('模型提示词包')).toBeTruthy();
expect(screen.getByText('执行包溯源')).toBeTruthy();
```

Modify the same test to ensure prompt is secondary:

```ts
const executionPackageHeading = screen.getByText('镜头执行包');
const finalPromptHeading = screen.getByText('最终提示词出口');
expect(Boolean(executionPackageHeading.compareDocumentPosition(finalPromptHeading) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
```

- [ ] **Step 2: Run the failing Web unit test**

Run:

```bash
pnpm --filter @aidir/web test -- workspace-shell.test.tsx
```

Expected before implementation: missing text assertions fail.

- [ ] **Step 3: Add Chinese labels**

Modify `apps/web/src/lib/i18n.ts` under `zh-CN`:

```ts
executionPackage: '镜头执行包',
currentShotPrimaryArtifact: '当前镜头主产物',
modelPromptPackage: '模型提示词包',
reviewResult: '复盘结果',
packageProvenance: '执行包溯源',
```

Add matching English labels under `en-US`:

```ts
executionPackage: 'Shot Execution Package',
currentShotPrimaryArtifact: 'Current Shot Primary Artifact',
modelPromptPackage: 'Model Prompt Package',
reviewResult: 'Review Result',
packageProvenance: 'Package Provenance',
```

- [ ] **Step 4: Surface execution package state in ShotLab**

In `apps/web/src/components/shot-lab/ShotLab.tsx`, add state:

```ts
const [latestExecutionPackageId, setLatestExecutionPackageId] = useState<string | null>(null);
const [latestModelPromptPackageId, setLatestModelPromptPackageId] = useState<string | null>(null);
```

Inside `persistPhase2FinalPrompt`, after execution package creation:

```ts
setLatestExecutionPackageId(executionPackage.executionPackageId);
```

After model prompt package creation:

```ts
setLatestModelPromptPackageId(modelPromptPackage.modelPromptPackageId);
```

Render a section before the final prompt outlet:

```tsx
<section className="shot-lab-card" aria-label="镜头执行包">
  <div className="section-kicker">当前镜头主产物</div>
  <h3>镜头执行包</h3>
  <p>导演分析、表演调度、摄影策略、连续性与 AI 可行性先收束为执行包，最终提示词从这里编译。</p>
  <dl className="compact-definition-list">
    <div>
      <dt>执行包溯源</dt>
      <dd>{latestExecutionPackageId ?? '待生成'}</dd>
    </div>
    <div>
      <dt>模型提示词包</dt>
      <dd>{latestModelPromptPackageId ?? '待编译'}</dd>
    </div>
    <div>
      <dt>generation_run</dt>
      <dd>{latestRunId ?? '待记录'}</dd>
    </div>
  </dl>
</section>
```

Use existing local class names where possible; if `compact-definition-list` does not exist, add styles near the existing ShotLab CSS block in `apps/web/src/styles/globals.css`:

```css
.compact-definition-list {
  display: grid;
  gap: 8px;
  margin: 12px 0 0;
}

.compact-definition-list div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 6px;
}
```

- [ ] **Step 5: Add governance panel labels**

In `apps/web/src/components/workspace/RightPanel.tsx`, add a compact block near the existing `generation_run` block:

```tsx
<section aria-label="执行包治理">
  <h3>执行包溯源</h3>
  <p>镜头执行包是当前镜头主产物；模型提示词包和最终提示词只作为下游交付。</p>
</section>
```

- [ ] **Step 6: Add E2E provenance assertion**

Modify `apps/web/e2e/mvp.spec.ts` in the final prompt generation test:

```ts
await expect(page.getByLabel('镜头执行包').getByText('当前镜头主产物')).toBeVisible();
await expect(page.getByLabel('镜头执行包').getByText(/execution_package_/)).toBeVisible();
await expect(page.getByLabel('镜头执行包').getByText(/model_prompt_package_/)).toBeVisible();
```

- [ ] **Step 7: Verify Web**

Run:

```bash
pnpm --filter @aidir/web test -- workspace-shell.test.tsx
pnpm --filter @aidir/web build
pnpm --filter @aidir/web e2e
```

Expected after implementation: all commands pass.

- [ ] **Step 8: Commit Task 3**

Run:

```bash
git add apps/web/src/lib/i18n.ts apps/web/src/components/shot-lab/ShotLab.tsx apps/web/src/components/workspace/RightPanel.tsx apps/web/src/styles/globals.css apps/web/test/workspace-shell.test.tsx apps/web/e2e/mvp.spec.ts
git commit -m "feat(web): center shot execution package in Chinese workbench"
```

---

## Task 4: Review Result Iteration Loop

**Files:**
- Modify: `apps/api/src/routes/phase2-persistence.ts`
- Modify: `apps/api/test/phase2-persistence-routes.test.ts`
- Modify: `apps/web/src/components/shot-lab/ShotLab.tsx`
- Modify: `apps/web/test/workspace-shell.test.tsx`

**Interfaces:**
- Consumes: existing `POST /api/projects/:projectId/shots/:shotId/review-results`.
- Produces: Chinese failure taxonomy labels in UI.
- Keeps: review result records linked to `executionPackageId` and `modelPromptPackageId`.

- [ ] **Step 1: Add failing API taxonomy assertion**

Append to `apps/api/test/phase2-persistence-routes.test.ts`:

```ts
it('records Chinese review findings for prompt iteration without changing the shot package', async () => {
  const app = createServer({ useMemoryStore: true });

  const created = await app.inject({
    method: 'POST',
    url: '/api/projects/project_001/shots/shot_001/review-results',
    payload: {
      workspaceId: 'workspace_001',
      executionPackageId: 'execution_package_1',
      modelPromptPackageId: 'model_prompt_package_1',
      resultType: 'retake_review',
      severity: 'high',
      passed: false,
      findings: [{ code: 'wrong_performance', label: '表演不对', message: '缺少压抑后的呼吸停顿。' }],
      recommendations: ['只重写表演字段，不改变镜头运动和轴线。']
    }
  });

  expect(created.statusCode).toBe(201);
  expect(created.json()).toMatchObject({
    resultType: 'retake_review',
    passed: false,
    findings: [{ code: 'wrong_performance', label: '表演不对', message: '缺少压抑后的呼吸停顿。' }],
    recommendations: ['只重写表演字段，不改变镜头运动和轴线。']
  });
});
```

- [ ] **Step 2: Verify API route already supports it**

Run:

```bash
pnpm test apps/api/test/phase2-persistence-routes.test.ts
```

Expected: this may already pass. If it fails, update Zod schemas so `findings` accepts structured objects with `code`, `label`, and `message`.

- [ ] **Step 3: Add failing UI assertions for review loop**

Modify `apps/web/test/workspace-shell.test.tsx`:

```ts
expect(screen.getByText('复盘结果')).toBeTruthy();
expect(screen.getByText('表演不对')).toBeTruthy();
expect(screen.getByText('只重写表演字段，不改变镜头运动和轴线。')).toBeTruthy();
```

- [ ] **Step 4: Render default review loop guidance**

In `apps/web/src/components/shot-lab/ShotLab.tsx`, add a review section near the execution package section:

```tsx
<section className="shot-lab-card" aria-label="复盘结果">
  <div className="section-kicker">Review and Iteration</div>
  <h3>复盘结果</h3>
  <p>生成结果失败时先标记失败原因，再只改动对应字段，避免把镜头重新写散。</p>
  <ul>
    <li>表演不对：只重写呼吸、停顿、眼神、肢体紧张度。</li>
    <li>镜头不对：只重写景别、机位、运动和轴线。</li>
    <li>模型不遵循：降低动作复杂度，保留镜头目标。</li>
  </ul>
  <p>只重写表演字段，不改变镜头运动和轴线。</p>
</section>
```

- [ ] **Step 5: Verify review loop**

Run:

```bash
pnpm test apps/api/test/phase2-persistence-routes.test.ts
pnpm --filter @aidir/web test -- workspace-shell.test.tsx
pnpm --filter @aidir/web build
```

- [ ] **Step 6: Commit Task 4**

Run:

```bash
git add apps/api/test/phase2-persistence-routes.test.ts apps/api/src/routes/phase2-persistence.ts apps/web/src/components/shot-lab/ShotLab.tsx apps/web/test/workspace-shell.test.tsx
git commit -m "feat(workbench): add Chinese review iteration loop"
```

---

## Task 5: Live-Optional Provider Closure

**Files:**
- Modify: `apps/api/src/services/model-provider.ts`
- Modify: `apps/api/test/model-provider.test.ts`
- Modify: `apps/web/src/components/settings/ModelSettingsPanel.tsx`
- Modify: `apps/web/test/workspace-shell.test.tsx`

**Interfaces:**
- Consumes: existing model provider service and model profile settings.
- Produces: provider outcome fields `mode`, `status`, `errorClass`, `safeMessage`, `retryable`, `usage`, and `cost`.
- Keeps: mock provider default.
- Keeps: no real network calls in tests.

- [ ] **Step 1: Write failing provider tests**

Modify `apps/api/test/model-provider.test.ts`:

```ts
it('returns a Chinese missing-key fallback without crashing live optional mode', async () => {
  const result = await runModelProvider({
    providerId: 'openai',
    modelName: 'gpt-5.4',
    mode: 'live_optional',
    apiKey: null,
    prompt: '分析当前镜头。',
    parameters: { temperature: 0.25 }
  });

  expect(result.status).toBe('fallback');
  expect(result.errorClass).toBe('missing_api_key');
  expect(result.safeMessage).toBe('OpenAI API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。');
  expect(result.usage).toEqual({ inputTokens: 0, outputTokens: 0 });
  expect(result.cost).toEqual({ estimatedUsd: 0 });
});
```

If the current exported function name is different, keep the existing export and add this scenario to the closest provider service entry point.

- [ ] **Step 2: Run the failing provider test**

Run:

```bash
pnpm test apps/api/test/model-provider.test.ts
```

Expected before implementation: missing fields or unsupported mode failure.

- [ ] **Step 3: Add provider outcome contract**

In `apps/api/src/services/model-provider.ts`, add:

```ts
export type ModelProviderMode = 'mock' | 'live' | 'live_optional';
export type ModelProviderStatus = 'succeeded' | 'fallback' | 'failed';
export type ModelProviderErrorClass =
  | 'none'
  | 'missing_api_key'
  | 'invalid_api_key'
  | 'timeout'
  | 'rate_limited'
  | 'provider_error'
  | 'unsupported_provider';

export type ModelProviderUsage = {
  inputTokens: number;
  outputTokens: number;
};

export type ModelProviderCost = {
  estimatedUsd: number;
};
```

Return missing-key fallback:

```ts
if (input.mode === 'live_optional' && !input.apiKey) {
  return {
    status: 'fallback',
    mode: 'mock',
    errorClass: 'missing_api_key',
    safeMessage: `${providerDisplayName(input.providerId)} API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。`,
    text: mockProviderText(input.prompt),
    usage: { inputTokens: 0, outputTokens: 0 },
    cost: { estimatedUsd: 0 },
    retryable: false
  };
}
```

Use exact display names:

```ts
function providerDisplayName(providerId: string): string {
  return providerId === 'openai' ? 'OpenAI' : providerId === 'deepseek' ? 'DeepSeek' : providerId;
}
```

- [ ] **Step 4: Add Chinese settings explanation**

In `apps/web/src/components/settings/ModelSettingsPanel.tsx`, ensure the provider explanation contains:

```tsx
<p>未配置 API Key 时，系统会使用 MockProvider，但仍记录 provider、model、参数和 generation_run。</p>
```

- [ ] **Step 5: Verify provider closure**

Run:

```bash
pnpm test apps/api/test/model-provider.test.ts
pnpm --filter @aidir/api typecheck
pnpm --filter @aidir/web test -- workspace-shell.test.tsx
```

- [ ] **Step 6: Commit Task 5**

Run:

```bash
git add apps/api/src/services/model-provider.ts apps/api/test/model-provider.test.ts apps/web/src/components/settings/ModelSettingsPanel.tsx apps/web/test/workspace-shell.test.tsx
git commit -m "feat(api): add live optional model provider fallback contract"
```

---

## Task 6: Deployment Acceptance Checklist

**Files:**
- Create: `docs/deployment/aliyun-acceptance-checklist.md`
- Modify: existing deployment docs only if they already reference old prompt-generator language.

**Interfaces:**
- Produces: a human-executable Aliyun MVP acceptance checklist.
- Keeps: no product runtime changes.

- [ ] **Step 1: Create checklist with concrete commands**

Create `docs/deployment/aliyun-acceptance-checklist.md`:

```md
# Aliyun MVP Acceptance Checklist

## Scope

This checklist verifies AI Director Workbench as a Chinese-first director execution package system.

## Required Services

- ECS or container host for Web/API
- RDS PostgreSQL-compatible database
- OSS bucket for future export/object storage
- Environment variable store for API keys

## Environment Variables

```bash
DATABASE_URL="postgresql://USER:PASSWORD@RDS_HOST:5432/aidir?schema=public"
NODE_ENV="production"
API_PORT="4000"
AIDIR_DATA_DIR="/var/lib/aidir"
AIDIR_ENABLE_PRISMA_RUNTIME="false"
AIDIR_DISABLE_PRISMA_RUNTIME="false"
MODEL_PROVIDER_DEFAULT="mock"
AIDIR_LLM_LIVE_MODE="false"
OPENAI_API_KEY=""
DEEPSEEK_API_KEY=""
```

## Clean Boot

Run:

\`\`\`bash
docker compose up --build
\`\`\`

Pass criteria:

- Web starts.
- API starts.
- Database starts.
- API `/health` returns 200.

## Prisma Verification

Run:

\`\`\`bash
pnpm --filter @aidir/api prisma:migrate
\`\`\`

Pass criteria:

- migration completes against PostgreSQL-compatible database.
- `ShotExecutionPackage`, `ModelPromptPackage`, `GenerationRun`, `GeneratedPrompt`, `ReviewResult`, and `SkillInvocationTrace` tables exist.
- default MVP runtime keeps `AIDIR_ENABLE_PRISMA_RUNTIME=false` and uses `AIDIR_DATA_DIR` for JSON-backed prototype persistence.
- RDS runtime acceptance is blocked until Project, Shot, GenerationRun, GeneratedPrompt, and Phase 2 package repositories are verified against the same database; only then set `AIDIR_ENABLE_PRISMA_RUNTIME=true`.

## Demo Flow

1. Open `/projects/demo`.
2. Select `导演制片`.
3. Generate current shot package.
4. Confirm `镜头执行包` shows an `execution_package_` ID.
5. Confirm `模型提示词包` shows a `model_prompt_package_` ID.
6. Confirm `generation_run` is visible.
7. Export final prompt as Markdown or JSON.

## Missing Key Behavior

With `AIDIR_LLM_LIVE_MODE=true` and no API key:

- request does not crash.
- UI shows Chinese fallback message.
- `generation_run` records missing-key fallback metadata.

## Rollback

Rollback unit is the Docker image tag plus Prisma migration state.
Do not roll back by deleting generated records manually.
```

- [ ] **Step 2: Verify docs contain no forbidden runtime instructions**

Run:

```bash
rg -n "runtime_router_enabled\\s*=\\s*true|/Users/yu/.codex/skills/.*/SKILL.md|\\.local-quarantine" docs/deployment docs/superpowers/plans/2026-07-07-ai-director-workbench-implementation.md
```

Expected: no output for runtime-router enablement or installed skill patch instructions. `.local-quarantine` may appear only in a "do not restore" constraint in this plan.

- [ ] **Step 3: Commit Task 6**

Run:

```bash
git add docs/deployment/aliyun-acceptance-checklist.md
git commit -m "docs: add Aliyun MVP acceptance checklist"
```

---

## Task 7: Full Regression And Review Gate

**Files:**
- No planned source edits.
- Review current diff and test output.

**Interfaces:**
- Consumes: all previous task commits.
- Produces: verified branch ready for PR or deployment smoke test.

- [ ] **Step 1: Run full validation**

Run:

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/core build
pnpm --filter @aidir/api build
pnpm --filter @aidir/web build
pnpm --filter @aidir/web e2e
```

Expected: all pass.

- [ ] **Step 2: Check forbidden changes**

Run:

```bash
git status --short
rg -n "runtime_router_enabled\\s*=\\s*true|skill_patch_allowed\\s*=\\s*true" .
rg -n "/Users/yu/.codex/skills/.*/SKILL.md" packages apps docs
```

Expected:

- `git status --short` shows only intentional files if any.
- no runtime router enablement.
- no installed skill patch.
- no product code hard-codes installed skill file paths.

- [ ] **Step 3: Request code review**

Use `superpowers:requesting-code-review` with:

```text
DESCRIPTION: AI Director Workbench implementation pass: Chinese-first execution package compiler, Phase 2 Prisma runtime wiring, Web execution-package primary surface, review loop, live-optional provider contract, and Aliyun acceptance checklist.
PLAN_OR_REQUIREMENTS: docs/superpowers/plans/2026-07-07-ai-director-workbench-implementation.md
BASE_SHA: 49e08aa55
HEAD_SHA: $(git rev-parse HEAD)
```

- [ ] **Step 4: Resolve review feedback**

Use `superpowers:receiving-code-review`. Fix Critical and Important findings before moving forward. Push back only with code/test evidence.

- [ ] **Step 5: Finishing branch decision**

Use `superpowers:finishing-a-development-branch` only after all tests pass and review feedback is resolved. Present:

```text
1. Merge back to main locally
2. Push and create a Pull Request
3. Keep the branch as-is
4. Discard this work
```

---

## Self-Review Notes

- Spec coverage: this plan maps the replan to runtime closure, Chinese-first behavior, persistence mode, review iteration, provider fallback, and deployment acceptance.
- Scope control: this plan does not add video generation, Blender automation, vector search, multi-user permissions, payment, runtime router, or installed skill patching.
- Compatibility: existing `ShotProductionPackage`, `PromptPackage`, generated prompt, history, QA, and export flows remain live while the execution package becomes primary.
- Chinese environment: enforced in core tests, Web tests, provider fallback behavior, and deployment/demo acceptance criteria.
- Runtime safety: `DATABASE_URL` alone does not enable partial Prisma runtime; `AIDIR_ENABLE_PRISMA_RUNTIME=true` is required and should stay off until the full Project/Shot/GenerationRun/GeneratedPrompt/Phase 2 repository chain is verified against the same database.
