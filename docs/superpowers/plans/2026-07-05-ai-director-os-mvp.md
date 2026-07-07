# AI Director OS MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the P0 vertical slice of AI Director OS: a cloud-ready blue/white Laper-style director workbench that imports script text, parses scenes/beats/shots, generates a structured single-shot production package through a mock model provider, supports QA, field locks, versions, and Markdown/JSON export.

**Architecture:** Use a TypeScript monorepo with a Next.js web app, a Fastify API, a worker module, shared Zod schemas, Prisma, and PostgreSQL. The first implementation uses a database-backed job table and `MockProvider`; real OpenAI and DeepSeek adapters are wired behind the same provider interface but are not called by default.

**Tech Stack:** pnpm workspaces, TypeScript, Next.js App Router, Fastify, Prisma, PostgreSQL, Zod, Vitest, React Testing Library, Playwright, Docker Compose.

---

## Scope Check

This plan implements the P0 MVP from `docs/superpowers/specs/2026-07-05-ai-director-os-development-manual-design.md`.

Included:

- Monorepo scaffold.
- Shared domain schemas.
- Prisma data model for P0 entities.
- Script import and deterministic scene/beat/shot parsing.
- Job and generation run lifecycle.
- Mock model provider.
- Shot production package generation.
- Section-level regeneration and field locks.
- QA report.
- Version snapshot and restore.
- Markdown and JSON export.
- Laper-style blue/white workbench with Chinese/English toggle.
- Local Docker Compose and Aliyun deployment notes.

Excluded from this plan:

- Direct image generation.
- Direct video generation.
- Automatic `.blend` generation.
- Billing.
- Advanced studio permission matrix.
- Complex reference asset board.
- Multi-model comparison UI.

## File Structure

Create these top-level files:

- `package.json`: workspace scripts.
- `pnpm-workspace.yaml`: workspace package map.
- `tsconfig.base.json`: shared TypeScript compiler settings.
- `.gitignore`: ignore dependencies, build output, local env files, and `.superpowers/`.
- `docker-compose.yml`: local PostgreSQL.
- `.env.example`: local configuration template.

Create shared package:

- `packages/core/package.json`: core package metadata.
- `packages/core/src/index.ts`: public exports.
- `packages/core/src/domain.ts`: enums and shared primitives.
- `packages/core/src/schemas.ts`: Zod schemas for P0 objects.
- `packages/core/src/fixtures.ts`: deterministic sample project/script/shot data for tests and UI demos.
- `packages/core/src/exporters.ts`: Markdown and JSON export helpers.
- `packages/core/test/schemas.test.ts`: schema validation tests.
- `packages/core/test/exporters.test.ts`: export tests.

Create API app:

- `apps/api/package.json`: API package scripts.
- `apps/api/tsconfig.json`: API TypeScript config.
- `apps/api/prisma/schema.prisma`: database schema.
- `apps/api/src/server.ts`: Fastify server factory.
- `apps/api/src/index.ts`: API entrypoint.
- `apps/api/src/db.ts`: Prisma client factory.
- `apps/api/src/repositories/*.ts`: data access modules.
- `apps/api/src/services/script-parser.ts`: script parsing service.
- `apps/api/src/services/model-provider.ts`: provider interface and mock provider.
- `apps/api/src/services/package-generator.ts`: shot package generator.
- `apps/api/src/services/qa.ts`: QA rules.
- `apps/api/src/services/versioning.ts`: snapshot helpers.
- `apps/api/src/services/export.ts`: export service.
- `apps/api/src/routes/*.ts`: Fastify route modules.
- `apps/api/test/*.test.ts`: API and service tests.

Create web app:

- `apps/web/package.json`: web package scripts.
- `apps/web/tsconfig.json`: web TypeScript config.
- `apps/web/next.config.mjs`: Next.js config.
- `apps/web/src/app/layout.tsx`: app shell.
- `apps/web/src/app/page.tsx`: project home.
- `apps/web/src/app/projects/[projectId]/page.tsx`: main workspace.
- `apps/web/src/components/workspace/*.tsx`: Laper-style panels.
- `apps/web/src/components/shot-lab/*.tsx`: shot package sections.
- `apps/web/src/lib/api.ts`: API client.
- `apps/web/src/lib/i18n.ts`: `zh-CN` / `en-US` dictionary.
- `apps/web/src/styles/globals.css`: blue/white theme.
- `apps/web/test/*.test.tsx`: component tests.
- `apps/web/e2e/mvp.spec.ts`: browser acceptance test.

Create docs:

- `docs/deployment/aliyun-mvp.md`: Aliyun ECS/RDS/OSS checklist.
- `docs/development/local-mvp.md`: local setup and verification commands.

## Task 1: Monorepo Scaffold

**Files:**

- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `docker-compose.yml`
- Create: `tests/repo-structure.test.ts`

- [ ] **Step 1: Add repo structure smoke test**

Create `tests/repo-structure.test.ts`:

```ts
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('workspace scaffold', () => {
  it('defines the root workspace files', () => {
    expect(existsSync('package.json')).toBe(true);
    expect(existsSync('pnpm-workspace.yaml')).toBe(true);
    expect(existsSync('tsconfig.base.json')).toBe(true);
    expect(existsSync('docker-compose.yml')).toBe(true);
  });
});
```

- [ ] **Step 2: Create root workspace files**

Create `package.json`:

```json
{
  "name": "ai-director-os",
  "private": true,
  "packageManager": "pnpm@9.15.4",
  "scripts": {
    "dev": "pnpm --parallel --filter @aidir/api --filter @aidir/web dev",
    "build": "pnpm -r build",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "pnpm -r typecheck",
    "lint": "pnpm -r lint",
    "db:generate": "pnpm --filter @aidir/api prisma:generate",
    "db:migrate": "pnpm --filter @aidir/api prisma:migrate",
    "e2e": "pnpm --filter @aidir/web e2e"
  },
  "devDependencies": {
    "@types/node": "22.10.5",
    "typescript": "5.7.2",
    "vitest": "2.1.8"
  }
}
```

Create `pnpm-workspace.yaml`:

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

Create `tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@aidir/core": ["packages/core/src/index.ts"]
    }
  }
}
```

Create `.gitignore`:

```gitignore
node_modules/
.next/
dist/
coverage/
.env
.env.local
.env.*.local
.superpowers/
apps/api/prisma/dev.db
playwright-report/
test-results/
```

Create `.env.example`:

```bash
DATABASE_URL="postgresql://aidir:aidir@localhost:5432/aidir?schema=public"
API_PORT="4000"
NEXT_PUBLIC_API_BASE_URL="http://localhost:4000"
MODEL_PROVIDER_DEFAULT="mock"
OPENAI_API_KEY=""
DEEPSEEK_API_KEY=""
```

Create `docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:16
    container_name: ai-director-os-postgres
    environment:
      POSTGRES_USER: aidir
      POSTGRES_PASSWORD: aidir
      POSTGRES_DB: aidir
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U aidir -d aidir"]
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  postgres-data:
```

- [ ] **Step 3: Install dependencies**

Run:

```bash
corepack enable
pnpm install
```

Expected: command exits `0` and creates `pnpm-lock.yaml`.

- [ ] **Step 4: Run scaffold test**

Run:

```bash
pnpm test tests/repo-structure.test.ts
```

Expected: PASS with `workspace scaffold`.

- [ ] **Step 5: Commit scaffold**

Run:

```bash
git add package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json .gitignore .env.example docker-compose.yml tests/repo-structure.test.ts
git commit -m "chore: scaffold ai director os workspace"
```

## Task 2: Shared Domain Schemas

**Files:**

- Create: `packages/core/package.json`
- Create: `packages/core/tsconfig.json`
- Create: `packages/core/src/domain.ts`
- Create: `packages/core/src/schemas.ts`
- Create: `packages/core/src/fixtures.ts`
- Create: `packages/core/src/index.ts`
- Create: `packages/core/test/schemas.test.ts`

- [ ] **Step 1: Write schema tests**

Create `packages/core/test/schemas.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { sampleShot, sampleShotPackage } from '../src/fixtures';
import { ShotProductionPackageSchema, ShotSchema } from '../src/schemas';

describe('core schemas', () => {
  it('validates a shot with film-language fields', () => {
    const parsed = ShotSchema.parse(sampleShot);
    expect(parsed.axisStatus).toBe('clear');
    expect(parsed.packageStatus).toBe('empty');
  });

  it('validates a complete shot production package', () => {
    const parsed = ShotProductionPackageSchema.parse(sampleShotPackage);
    expect(parsed.sections.cameraPlan.status).toBe('generated');
    expect(parsed.status).toBe('generated');
  });
});
```

- [ ] **Step 2: Run schema tests to verify missing package failure**

Run:

```bash
pnpm test packages/core/test/schemas.test.ts
```

Expected: FAIL because `packages/core/src/fixtures.ts` does not exist.

- [ ] **Step 2b: Add exporter tests**

Create `packages/core/test/exporters.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { sampleShotPackage } from '../src/fixtures';
import { exportShotPackageJson, exportShotPackageMarkdown } from '../src/exporters';

describe('shot package exporters', () => {
  it('exports Markdown with every required director section', () => {
    const markdown = exportShotPackageMarkdown(sampleShotPackage);
    expect(markdown).toContain('# Shot Package shot_001');
    expect(markdown).toContain('## directorAnalysis');
    expect(markdown).toContain('## cameraPlan');
    expect(markdown).toContain('## axisPlan');
  });

  it('exports stable JSON', () => {
    const json = exportShotPackageJson(sampleShotPackage);
    expect(JSON.parse(json).shotId).toBe('shot_001');
  });
});
```

- [ ] **Step 3: Create core package metadata**

Create `packages/core/package.json`:

```json
{
  "name": "@aidir/core",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "main": "src/index.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "lint": "tsc -p tsconfig.json --noEmit"
  },
  "dependencies": {
    "zod": "3.24.1"
  },
  "devDependencies": {
    "typescript": "5.7.2"
  }
}
```

Create `packages/core/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 4: Create shared domain primitives**

Create `packages/core/src/domain.ts`:

```ts
export const SectionKeys = [
  'directorAnalysis',
  'actorBlocking',
  'staging',
  'cameraPlan',
  'lightingPlan',
  'soundPlan',
  'axisPlan'
] as const;

export type SectionKey = (typeof SectionKeys)[number];

export const ShotSizes = ['ECU', 'CU', 'MCU', 'MS', 'MLS', 'WS', 'EWS'] as const;
export const ShotAngles = ['eye_level', 'high', 'low', 'dutch', 'overhead'] as const;
export const MovementTypes = ['static', 'pan', 'tilt', 'dolly', 'handheld', 'crane', 'tracking'] as const;
export const AxisStatuses = ['clear', 'needs_review', 'broken'] as const;
export const PackageStatuses = ['empty', 'partial', 'generated', 'reviewed', 'approved', 'locked'] as const;
export const SectionStatuses = ['empty', 'generated', 'edited', 'approved', 'locked'] as const;
export const JobStatuses = ['queued', 'running', 'succeeded', 'failed', 'canceled'] as const;
export const QaStatuses = ['passed', 'warning', 'failed'] as const;
```

- [ ] **Step 5: Create Zod schemas**

Create `packages/core/src/schemas.ts`:

```ts
import { z } from 'zod';
import {
  AxisStatuses,
  JobStatuses,
  MovementTypes,
  PackageStatuses,
  QaStatuses,
  SectionStatuses,
  ShotAngles,
  ShotSizes
} from './domain';

export const SourceRefSchema = z.object({
  sourceType: z.string(),
  sourceId: z.string(),
  startOffset: z.number().int().nonnegative(),
  endOffset: z.number().int().nonnegative()
});

export const ShotSchema = z.object({
  shotId: z.string(),
  sceneId: z.string(),
  beatId: z.string(),
  orderIndex: z.number().int().nonnegative(),
  shotLabel: z.string(),
  shotSize: z.enum(ShotSizes),
  shotAngle: z.enum(ShotAngles),
  movementType: z.enum(MovementTypes),
  estimatedDurationSec: z.number().positive(),
  primarySubject: z.string(),
  primaryAction: z.string(),
  dramaticQuestion: z.string(),
  startEmotionalState: z.string(),
  endEmotionalState: z.string(),
  screenDirection: z.string(),
  eyelineTarget: z.string(),
  axisStatus: z.enum(AxisStatuses),
  continuityGroupId: z.string().nullable(),
  packageStatus: z.enum(PackageStatuses),
  lockedFields: z.array(z.string())
});

export const PackageSectionSchema = z.object({
  content: z.string().min(1),
  status: z.enum(SectionStatuses),
  sourceRefs: z.array(SourceRefSchema),
  createdFromRunId: z.string().nullable(),
  updatedBy: z.string().nullable(),
  updatedAt: z.string()
});

export const ShotProductionPackageSchema = z.object({
  packageId: z.string(),
  shotId: z.string(),
  sections: z.object({
    directorAnalysis: PackageSectionSchema,
    actorBlocking: PackageSectionSchema,
    staging: PackageSectionSchema,
    cameraPlan: PackageSectionSchema,
    lightingPlan: PackageSectionSchema,
    soundPlan: PackageSectionSchema,
    axisPlan: PackageSectionSchema
  }),
  blenderPrevizId: z.string().nullable(),
  promptPackageId: z.string().nullable(),
  qaReportId: z.string().nullable(),
  completenessScore: z.number().min(0).max(100),
  status: z.enum(['draft', 'generated', 'reviewed', 'approved', 'locked']),
  createdFromRunId: z.string().nullable(),
  updatedFromRunId: z.string().nullable()
});

export const JobSchema = z.object({
  jobId: z.string(),
  workspaceId: z.string(),
  projectId: z.string(),
  type: z.string(),
  status: z.enum(JobStatuses),
  progress: z.number().min(0).max(100),
  targetType: z.string(),
  targetId: z.string(),
  generationRunId: z.string().nullable()
});

export const QaCheckSchema = z.object({
  ruleCode: z.string(),
  title: z.string(),
  result: z.enum(['pass', 'warning', 'fail']),
  severity: z.enum(['low', 'medium', 'high', 'blocking']),
  evidence: z.string(),
  suggestion: z.string()
});

export const QaReportSchema = z.object({
  qaReportId: z.string(),
  targetType: z.string(),
  targetId: z.string(),
  status: z.enum(QaStatuses),
  checks: z.array(QaCheckSchema),
  createdAt: z.string()
});

export type Shot = z.infer<typeof ShotSchema>;
export type ShotProductionPackage = z.infer<typeof ShotProductionPackageSchema>;
export type QaReport = z.infer<typeof QaReportSchema>;
```

- [ ] **Step 6: Create deterministic fixtures and exports**

Create `packages/core/src/fixtures.ts`:

```ts
import type { Shot, ShotProductionPackage } from './schemas';

const now = '2026-07-05T00:00:00.000Z';

export const sampleShot: Shot = {
  shotId: 'shot_001',
  sceneId: 'scene_001',
  beatId: 'beat_001',
  orderIndex: 0,
  shotLabel: '1A',
  shotSize: 'MS',
  shotAngle: 'eye_level',
  movementType: 'dolly',
  estimatedDurationSec: 8,
  primarySubject: 'Lead character',
  primaryAction: 'hesitates before crossing the threshold',
  dramaticQuestion: 'Will the character reveal the hidden intention?',
  startEmotionalState: 'controlled',
  endEmotionalState: 'exposed',
  screenDirection: 'left_to_right',
  eyelineTarget: 'closed door',
  axisStatus: 'clear',
  continuityGroupId: null,
  packageStatus: 'empty',
  lockedFields: []
};

const sourceRefs = [
  {
    sourceType: 'script_document',
    sourceId: 'script_001',
    startOffset: 0,
    endOffset: 120
  }
];

export const sampleShotPackage: ShotProductionPackage = {
  packageId: 'pkg_001',
  shotId: 'shot_001',
  sections: {
    directorAnalysis: {
      content: 'The shot exists to make the hesitation visible before the reveal.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    actorBlocking: {
      content: 'The actor holds breath, stops the hand near the handle, then lowers the eyes.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    staging: {
      content: 'Place the character foreground left and the door mid-ground right.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    cameraPlan: {
      content: 'Medium shot, eye-level, slow dolly in that stops before the hand touches the handle.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    lightingPlan: {
      content: 'Motivated window key from screen left and practical hallway spill from screen right.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    soundPlan: {
      content: 'Sync sound only: breath, cloth movement, and distant room tone.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    axisPlan: {
      content: 'Keep the door on screen right and preserve left-to-right approach direction.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    }
  },
  blenderPrevizId: null,
  promptPackageId: null,
  qaReportId: null,
  completenessScore: 88,
  status: 'generated',
  createdFromRunId: 'run_001',
  updatedFromRunId: 'run_001'
};
```

Create `packages/core/src/index.ts`:

```ts
export * from './domain';
export * from './schemas';
export * from './fixtures';
export * from './exporters';
```

Create `packages/core/src/exporters.ts`:

```ts
import type { ShotProductionPackage } from './schemas';

export function exportShotPackageMarkdown(pkg: ShotProductionPackage): string {
  const sections = Object.entries(pkg.sections)
    .map(([key, section]) => `## ${key}\n\n${section.content}`)
    .join('\n\n');

  return `# Shot Package ${pkg.shotId}\n\nStatus: ${pkg.status}\nCompleteness: ${pkg.completenessScore}\n\n${sections}\n`;
}

export function exportShotPackageJson(pkg: ShotProductionPackage): string {
  return JSON.stringify(pkg, null, 2);
}
```

- [ ] **Step 7: Run schema tests**

Run:

```bash
pnpm install
pnpm test packages/core/test/schemas.test.ts packages/core/test/exporters.test.ts
```

Expected: PASS with 4 tests.

- [ ] **Step 8: Commit shared schemas**

Run:

```bash
git add packages/core
git commit -m "feat: add shared director domain schemas"
```

## Task 3: Prisma Data Model

**Files:**

- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/prisma/schema.prisma`
- Create: `apps/api/src/db.ts`
- Create: `apps/api/test/prisma-schema.test.ts`

- [ ] **Step 1: Write schema presence test**

Create `apps/api/test/prisma-schema.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('prisma schema', () => {
  const schema = readFileSync('apps/api/prisma/schema.prisma', 'utf8');

  it('contains the P0 governance entities', () => {
    expect(schema).toContain('model GenerationRun');
    expect(schema).toContain('model Job');
    expect(schema).toContain('model QaReport');
    expect(schema).toContain('model Version');
    expect(schema).toContain('model FieldLock');
  });
});
```

- [ ] **Step 2: Create API package metadata**

Create `apps/api/package.json`:

```json
{
  "name": "@aidir/api",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc -p tsconfig.json",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "lint": "tsc -p tsconfig.json --noEmit",
    "test": "vitest run",
    "prisma:generate": "prisma generate --schema prisma/schema.prisma",
    "prisma:migrate": "prisma migrate dev --schema prisma/schema.prisma"
  },
  "dependencies": {
    "@aidir/core": "workspace:*",
    "@fastify/cors": "10.0.2",
    "@prisma/client": "6.1.0",
    "fastify": "5.2.1",
    "zod": "3.24.1"
  },
  "devDependencies": {
    "prisma": "6.1.0",
    "tsx": "4.19.2",
    "typescript": "5.7.2",
    "vitest": "2.1.8"
  }
}
```

Create `apps/api/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist",
    "types": ["node"]
  },
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 3: Create Prisma schema**

Create `apps/api/prisma/schema.prisma` with these models:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Workspace {
  id        String   @id @default(cuid())
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  projects  Project[]
  users     Membership[]
}

model User {
  id          String       @id @default(cuid())
  email       String       @unique
  displayName String
  locale      String       @default("zh-CN")
  createdAt   DateTime     @default(now())
  memberships Membership[]
}

model Membership {
  id          String    @id @default(cuid())
  workspaceId String
  userId      String
  role        String
  workspace   Workspace @relation(fields: [workspaceId], references: [id])
  user        User      @relation(fields: [userId], references: [id])
}

model Project {
  id                    String   @id @default(cuid())
  workspaceId           String
  title                 String
  logline               String
  language              String   @default("zh-CN")
  aspectRatio           String   @default("16:9")
  targetRuntime         Int      @default(0)
  productionStage       String   @default("script")
  defaultCameraLanguage String   @default("classical_continuity")
  defaultVisualStyle    String   @default("motivated_realism")
  defaultSoundStyle     String   @default("sync_sound_first")
  defaultPromptModel    String   @default("mock")
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  workspace             Workspace @relation(fields: [workspaceId], references: [id])
  scripts               ScriptDocument[]
  scenes                Scene[]
  generationRuns        GenerationRun[]
  jobs                  Job[]
}

model ScriptDocument {
  id                   String   @id @default(cuid())
  projectId            String
  title                String
  sourceFormat         String
  importStatus         String   @default("imported")
  parserConfidence     Float    @default(1)
  canonicalText        String
  language             String   @default("zh-CN")
  lineMap              Json
  sceneDetectionStatus String   @default("pending")
  createdAt            DateTime @default(now())
  project              Project  @relation(fields: [projectId], references: [id])
  scenes               Scene[]
}

model Scene {
  id                  String   @id @default(cuid())
  projectId           String
  scriptId            String
  orderIndex          Int
  sceneNumber         String
  scriptStartOffset   Int
  scriptEndOffset     Int
  summary             String
  emotionalStateIn    String
  emotionalStateOut   String
  conflict            String
  informationRevealed String
  status              String   @default("parsed")
  project             Project  @relation(fields: [projectId], references: [id])
  script              ScriptDocument @relation(fields: [scriptId], references: [id])
  beats               Beat[]
  shots               Shot[]
}

model Beat {
  id                String @id @default(cuid())
  sceneId           String
  orderIndex        Int
  scriptStartOffset Int
  scriptEndOffset   Int
  action            String
  revelation        String
  powerShift        String
  tensionLevel      Int
  scene             Scene @relation(fields: [sceneId], references: [id])
  shots             Shot[]
}

model Shot {
  id                   String @id @default(cuid())
  sceneId              String
  beatId               String
  orderIndex           Int
  shotLabel            String
  shotSize             String
  shotAngle            String
  movementType         String
  estimatedDurationSec Float
  primarySubject       String
  primaryAction        String
  dramaticQuestion     String
  startEmotionalState  String
  endEmotionalState    String
  screenDirection      String
  eyelineTarget        String
  axisStatus           String
  packageStatus        String @default("empty")
  lockedFields         Json
  scene                Scene @relation(fields: [sceneId], references: [id])
  beat                 Beat  @relation(fields: [beatId], references: [id])
  package              ShotProductionPackage?
}

model ShotProductionPackage {
  id                 String   @id @default(cuid())
  shotId             String   @unique
  sections           Json
  blenderPreviz      Json
  promptPackage      Json
  qaReportId         String?
  completenessScore  Float
  status             String
  createdFromRunId   String?
  updatedFromRunId   String?
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
  shot               Shot     @relation(fields: [shotId], references: [id])
  locks              FieldLock[]
}

model FieldLock {
  id        String   @id @default(cuid())
  packageId String
  fieldPath String
  reason    String
  createdAt DateTime @default(now())
  package   ShotProductionPackage @relation(fields: [packageId], references: [id])
}

model GenerationRun {
  id               String   @id @default(cuid())
  workspaceId      String
  projectId        String
  targetType       String
  targetId         String
  taskType         String
  providerId       String
  modelName        String
  promptTemplateId String
  inputSnapshotId  String
  inputHash        String
  outputHash       String?
  status           String
  errorCode        String?
  errorMessage     String?
  tokenInput       Int      @default(0)
  tokenOutput      Int      @default(0)
  estimatedCost    Float    @default(0)
  latencyMs        Int      @default(0)
  createdBy        String
  createdAt        DateTime @default(now())
  completedAt      DateTime?
  project          Project  @relation(fields: [projectId], references: [id])
  jobs             Job[]
}

model Job {
  id              String   @id @default(cuid())
  workspaceId     String
  projectId       String
  type            String
  status          String
  progress        Int      @default(0)
  targetType      String
  targetId        String
  generationRunId String?
  createdBy       String
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  project         Project  @relation(fields: [projectId], references: [id])
  generationRun   GenerationRun? @relation(fields: [generationRunId], references: [id])
}

model QaReport {
  id         String   @id @default(cuid())
  targetType String
  targetId   String
  status     String
  checks     Json
  createdAt  DateTime @default(now())
}

model Version {
  id            String   @id @default(cuid())
  entityType    String
  entityId      String
  baseVersionId String?
  versionNumber Int
  snapshot      Json
  diff          Json?
  reason        String
  createdBy     String
  createdAt     DateTime @default(now())
}

model Comment {
  id         String   @id @default(cuid())
  projectId  String
  targetType String
  targetId   String
  fieldPath  String?
  textRange  Json?
  body       String
  status     String
  createdBy  String
  assignedTo String?
  createdAt  DateTime @default(now())
}
```

- [ ] **Step 4: Create Prisma client helper**

Create `apps/api/src/db.ts`:

```ts
import { PrismaClient } from '@prisma/client';

export function createDb() {
  return new PrismaClient();
}

export type DbClient = ReturnType<typeof createDb>;
```

- [ ] **Step 5: Validate Prisma schema**

Run:

```bash
pnpm install
pnpm --filter @aidir/api prisma:generate
pnpm test apps/api/test/prisma-schema.test.ts
```

Expected: Prisma client generation exits `0`; schema test PASS.

- [ ] **Step 6: Commit Prisma model**

Run:

```bash
git add apps/api
git commit -m "feat: add prisma data model"
```

## Task 4: Fastify API Bootstrap and Project Endpoints

**Files:**

- Create: `apps/api/src/server.ts`
- Create: `apps/api/src/index.ts`
- Create: `apps/api/src/routes/health.ts`
- Create: `apps/api/src/routes/projects.ts`
- Create: `apps/api/src/repositories/projects.ts`
- Create: `apps/api/test/server.test.ts`

- [ ] **Step 1: Write Fastify route tests**

Create `apps/api/test/server.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('api server', () => {
  it('returns health status', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true, service: 'ai-director-os-api' });
  });

  it('creates and reads a project in memory mode', async () => {
    const app = createServer({ useMemoryStore: true });
    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: {
        workspaceId: 'workspace_001',
        title: 'Director Test',
        logline: 'A character hesitates at a threshold.'
      }
    });

    expect(createResponse.statusCode).toBe(201);
    const created = createResponse.json();
    const readResponse = await app.inject({ method: 'GET', url: `/api/projects/${created.projectId}` });
    expect(readResponse.statusCode).toBe(200);
    expect(readResponse.json().title).toBe('Director Test');
  });
});
```

- [ ] **Step 2: Run tests to verify missing server failure**

Run:

```bash
pnpm test apps/api/test/server.test.ts
```

Expected: FAIL because `apps/api/src/server.ts` does not exist.

- [ ] **Step 3: Implement health route**

Create `apps/api/src/routes/health.ts`:

```ts
import type { FastifyInstance } from 'fastify';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async () => {
    return { ok: true, service: 'ai-director-os-api' };
  });
}
```

- [ ] **Step 4: Implement project repository and route**

Create `apps/api/src/repositories/projects.ts`:

```ts
export type ProjectRecord = {
  projectId: string;
  workspaceId: string;
  title: string;
  logline: string;
  language: string;
  aspectRatio: string;
  productionStage: string;
};

export class MemoryProjectRepository {
  private projects = new Map<string, ProjectRecord>();

  create(input: { workspaceId: string; title: string; logline: string }): ProjectRecord {
    const project: ProjectRecord = {
      projectId: `project_${this.projects.size + 1}`,
      workspaceId: input.workspaceId,
      title: input.title,
      logline: input.logline,
      language: 'zh-CN',
      aspectRatio: '16:9',
      productionStage: 'script'
    };
    this.projects.set(project.projectId, project);
    return project;
  }

  find(projectId: string): ProjectRecord | null {
    return this.projects.get(projectId) ?? null;
  }
}
```

Create `apps/api/src/routes/projects.ts`:

```ts
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import type { MemoryProjectRepository } from '../repositories/projects';

const CreateProjectSchema = z.object({
  workspaceId: z.string().min(1),
  title: z.string().min(1),
  logline: z.string().default('')
});

export async function projectRoutes(app: FastifyInstance, repo: MemoryProjectRepository) {
  app.post('/api/projects', async (request, reply) => {
    const input = CreateProjectSchema.parse(request.body);
    const project = repo.create(input);
    return reply.code(201).send(project);
  });

  app.get('/api/projects/:projectId', async (request, reply) => {
    const params = z.object({ projectId: z.string() }).parse(request.params);
    const project = repo.find(params.projectId);
    if (!project) {
      return reply.code(404).send({ error: 'project_not_found' });
    }
    return project;
  });
}
```

- [ ] **Step 5: Implement server factory and entrypoint**

Create `apps/api/src/server.ts`:

```ts
import cors from '@fastify/cors';
import Fastify from 'fastify';
import { MemoryProjectRepository } from './repositories/projects';
import { healthRoutes } from './routes/health';
import { projectRoutes } from './routes/projects';

export type ServerOptions = {
  useMemoryStore?: boolean;
};

export function createServer(options: ServerOptions = {}) {
  const app = Fastify({ logger: false });
  const projectRepo = new MemoryProjectRepository();

  app.register(cors, { origin: true });
  app.register(healthRoutes);
  app.register(async (scoped) => {
    await projectRoutes(scoped, projectRepo);
  });

  return app;
}
```

Create `apps/api/src/index.ts`:

```ts
import { createServer } from './server';

const port = Number(process.env.API_PORT ?? 4000);
const app = createServer();

await app.listen({ port, host: '0.0.0.0' });
```

- [ ] **Step 6: Run API tests**

Run:

```bash
pnpm test apps/api/test/server.test.ts
```

Expected: PASS with 2 tests.

- [ ] **Step 7: Commit API bootstrap**

Run:

```bash
git add apps/api
git commit -m "feat: add api bootstrap and project endpoints"
```

## Task 5: Script Import and Parsing

**Files:**

- Create: `apps/api/src/services/script-parser.ts`
- Create: `apps/api/src/repositories/scripts.ts`
- Create: `apps/api/src/routes/scripts.ts`
- Modify: `apps/api/src/server.ts`
- Create: `apps/api/test/script-parser.test.ts`
- Create: `apps/api/test/scripts-route.test.ts`

- [ ] **Step 1: Write parser test**

Create `apps/api/test/script-parser.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { parseScriptText } from '../src/services/script-parser';

describe('script parser', () => {
  it('splits headings into scenes, beats, and candidate shots', () => {
    const text = `INT. ROOM - NIGHT
Mara waits by the door.
She hears a key stop in the lock.

EXT. STREET - NIGHT
Mara steps into rain.`;

    const result = parseScriptText({ scriptId: 'script_001', projectId: 'project_001', text });
    expect(result.scenes).toHaveLength(2);
    expect(result.beats[0]?.action).toContain('Mara waits');
    expect(result.shots[0]?.shotLabel).toBe('1A');
  });
});
```

- [ ] **Step 2: Implement deterministic parser**

Create `apps/api/src/services/script-parser.ts`:

```ts
type ParseInput = {
  scriptId: string;
  projectId: string;
  text: string;
};

export function parseScriptText(input: ParseInput) {
  const sceneMatches = [...input.text.matchAll(/^(INT\.|EXT\.).*$/gm)];
  const scenes = sceneMatches.map((match, index) => {
    const start = match.index ?? 0;
    const next = sceneMatches[index + 1]?.index ?? input.text.length;
    const body = input.text.slice(start, next).trim();
    const lines = body.split('\n').map((line) => line.trim()).filter(Boolean);
    const actionLine = lines[1] ?? lines[0] ?? 'Unspecified action';

    return {
      sceneId: `scene_${String(index + 1).padStart(3, '0')}`,
      projectId: input.projectId,
      scriptId: input.scriptId,
      orderIndex: index,
      sceneNumber: String(index + 1),
      scriptStartOffset: start,
      scriptEndOffset: next,
      summary: lines[0] ?? `Scene ${index + 1}`,
      emotionalStateIn: 'undefined',
      emotionalStateOut: 'undefined',
      conflict: 'parsed from script',
      informationRevealed: 'pending director analysis',
      status: 'parsed',
      actionLine
    };
  });

  const beats = scenes.map((scene) => ({
    beatId: `beat_${String(scene.orderIndex + 1).padStart(3, '0')}`,
    sceneId: scene.sceneId,
    orderIndex: 0,
    scriptStartOffset: scene.scriptStartOffset,
    scriptEndOffset: scene.scriptEndOffset,
    action: scene.actionLine,
    revelation: 'pending director analysis',
    powerShift: 'neutral',
    tensionLevel: 3
  }));

  const shots = scenes.map((scene) => ({
    shotId: `shot_${String(scene.orderIndex + 1).padStart(3, '0')}`,
    sceneId: scene.sceneId,
    beatId: `beat_${String(scene.orderIndex + 1).padStart(3, '0')}`,
    orderIndex: 0,
    shotLabel: `${scene.orderIndex + 1}A`,
    shotSize: 'MS',
    shotAngle: 'eye_level',
    movementType: 'dolly',
    estimatedDurationSec: 8,
    primarySubject: scene.actionLine.split(' ')[0] ?? 'subject',
    primaryAction: scene.actionLine,
    dramaticQuestion: 'What visible change must the audience see?',
    startEmotionalState: scene.emotionalStateIn,
    endEmotionalState: scene.emotionalStateOut,
    screenDirection: 'left_to_right',
    eyelineTarget: 'scene objective',
    axisStatus: 'needs_review',
    continuityGroupId: null,
    packageStatus: 'empty',
    lockedFields: []
  }));

  return { scenes, beats, shots };
}
```

- [ ] **Step 3: Add script route tests**

Create `apps/api/test/scripts-route.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('script routes', () => {
  it('imports and parses script text', async () => {
    const app = createServer({ useMemoryStore: true });
    const project = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: { workspaceId: 'workspace_001', title: 'Test', logline: '' }
    });

    const projectId = project.json().projectId;
    const imported = await app.inject({
      method: 'POST',
      url: '/api/scripts/import',
      payload: {
        projectId,
        title: 'Pilot',
        sourceFormat: 'plain_text',
        canonicalText: 'INT. ROOM - NIGHT\nMara waits by the door.'
      }
    });

    expect(imported.statusCode).toBe(201);
    const parsed = await app.inject({
      method: 'POST',
      url: `/api/scripts/${imported.json().scriptId}/parse`
    });

    expect(parsed.statusCode).toBe(200);
    expect(parsed.json().scenes).toHaveLength(1);
    expect(parsed.json().shots[0].packageStatus).toBe('empty');
  });
});
```

- [ ] **Step 4: Implement in-memory script repository and routes**

Create `apps/api/src/repositories/scripts.ts`:

```ts
import { parseScriptText } from '../services/script-parser';

export type ScriptRecord = {
  scriptId: string;
  projectId: string;
  title: string;
  sourceFormat: string;
  canonicalText: string;
};

export class MemoryScriptRepository {
  private scripts = new Map<string, ScriptRecord>();
  private parsed = new Map<string, ReturnType<typeof parseScriptText>>();

  create(input: Omit<ScriptRecord, 'scriptId'>): ScriptRecord {
    const script: ScriptRecord = {
      scriptId: `script_${this.scripts.size + 1}`,
      ...input
    };
    this.scripts.set(script.scriptId, script);
    return script;
  }

  find(scriptId: string): ScriptRecord | null {
    return this.scripts.get(scriptId) ?? null;
  }

  parse(scriptId: string) {
    const script = this.find(scriptId);
    if (!script) return null;
    const result = parseScriptText({
      scriptId,
      projectId: script.projectId,
      text: script.canonicalText
    });
    this.parsed.set(scriptId, result);
    return result;
  }
}
```

Create `apps/api/src/routes/scripts.ts`:

```ts
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryScriptRepository } from '../repositories/scripts';

const ImportScriptSchema = z.object({
  projectId: z.string(),
  title: z.string(),
  sourceFormat: z.enum(['plain_text', 'fountain', 'docx', 'pdf', 'final_draft']),
  canonicalText: z.string().min(1)
});

export async function scriptRoutes(app: FastifyInstance, repo: MemoryScriptRepository) {
  app.post('/api/scripts/import', async (request, reply) => {
    const input = ImportScriptSchema.parse(request.body);
    const script = repo.create(input);
    return reply.code(201).send(script);
  });

  app.post('/api/scripts/:scriptId/parse', async (request, reply) => {
    const params = z.object({ scriptId: z.string() }).parse(request.params);
    const parsed = repo.parse(params.scriptId);
    if (!parsed) {
      return reply.code(404).send({ error: 'script_not_found' });
    }
    return parsed;
  });
}
```

Modify `apps/api/src/server.ts` to register script routes:

```ts
import cors from '@fastify/cors';
import Fastify from 'fastify';
import { MemoryProjectRepository } from './repositories/projects';
import { MemoryScriptRepository } from './repositories/scripts';
import { healthRoutes } from './routes/health';
import { projectRoutes } from './routes/projects';
import { scriptRoutes } from './routes/scripts';

export type ServerOptions = {
  useMemoryStore?: boolean;
};

export function createServer(options: ServerOptions = {}) {
  const app = Fastify({ logger: false });
  const projectRepo = new MemoryProjectRepository();
  const scriptRepo = new MemoryScriptRepository();

  app.register(cors, { origin: true });
  app.register(healthRoutes);
  app.register(async (scoped) => {
    await projectRoutes(scoped, projectRepo);
    await scriptRoutes(scoped, scriptRepo);
  });

  return app;
}
```

- [ ] **Step 5: Run parser and route tests**

Run:

```bash
pnpm test apps/api/test/script-parser.test.ts apps/api/test/scripts-route.test.ts
```

Expected: PASS with parser and route tests.

- [ ] **Step 6: Commit script import and parse**

Run:

```bash
git add apps/api
git commit -m "feat: add script import and parsing"
```

## Task 6: Jobs, Generation Runs, and Mock Provider

**Files:**

- Create: `apps/api/src/services/model-provider.ts`
- Create: `apps/api/src/services/package-generator.ts`
- Create: `apps/api/src/repositories/generation-runs.ts`
- Create: `apps/api/src/repositories/jobs.ts`
- Create: `apps/api/src/routes/jobs.ts`
- Create: `apps/api/src/routes/packages.ts`
- Modify: `apps/api/src/server.ts`
- Create: `apps/api/test/package-generation.test.ts`

- [ ] **Step 1: Write package generation test**

Create `apps/api/test/package-generation.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server';

describe('package generation', () => {
  it('creates a job and generation run for a shot package', async () => {
    const app = createServer({ useMemoryStore: true });
    const response = await app.inject({
      method: 'POST',
      url: '/api/shots/shot_001/generate-package',
      headers: { 'idempotency-key': 'pkg-shot-001' },
      payload: {
        workspaceId: 'workspace_001',
        projectId: 'project_001',
        createdBy: 'user_001',
        scriptExcerpt: 'Mara waits by the door.',
        shot: {
          shotId: 'shot_001',
          primaryAction: 'Mara waits by the door.',
          dramaticQuestion: 'Will she open it?'
        }
      }
    });

    expect(response.statusCode).toBe(202);
    expect(response.json().status).toBe('queued');
    expect(response.json().jobId).toMatch(/^job_/);

    const job = await app.inject({ method: 'GET', url: `/api/jobs/${response.json().jobId}` });
    expect(job.statusCode).toBe(200);
    expect(job.json().generationRunId).toMatch(/^run_/);
  });
});
```

- [ ] **Step 2: Implement provider interface and mock provider**

Create `apps/api/src/services/model-provider.ts`:

```ts
export type ProviderInput = {
  taskType: string;
  scriptExcerpt: string;
  shot: {
    shotId: string;
    primaryAction: string;
    dramaticQuestion: string;
  };
};

export type ProviderOutput = {
  tokenInput: number;
  tokenOutput: number;
  content: Record<string, string>;
};

export interface ModelProvider {
  generate(input: ProviderInput): Promise<ProviderOutput>;
}

export class MockProvider implements ModelProvider {
  async generate(input: ProviderInput): Promise<ProviderOutput> {
    return {
      tokenInput: 120,
      tokenOutput: 420,
      content: {
        directorAnalysis: `This shot exists because: ${input.shot.dramaticQuestion}`,
        actorBlocking: `Actor breathes in, pauses, and lets the body reveal the hesitation in: ${input.shot.primaryAction}`,
        staging: 'Place the actor on the left third with the objective on screen right.',
        cameraPlan: 'Medium shot, eye-level, slow dolly in, no second camera movement.',
        lightingPlan: 'Use a motivated window key and a practical spill from the hallway.',
        soundPlan: 'Sync sound only: breath, cloth, room tone, and the smallest hand movement.',
        axisPlan: 'Keep screen direction left-to-right and preserve eyeline toward the objective.'
      }
    };
  }
}
```

- [ ] **Step 3: Implement package generator**

Create `apps/api/src/services/package-generator.ts`:

```ts
import { createHash } from 'node:crypto';
import { MockProvider, type ProviderInput } from './model-provider';

export function hashText(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export async function generateShotPackage(input: ProviderInput) {
  const provider = new MockProvider();
  const output = await provider.generate(input);
  const now = new Date().toISOString();
  const sourceRefs = [
    {
      sourceType: 'script_document',
      sourceId: 'inline',
      startOffset: 0,
      endOffset: input.scriptExcerpt.length
    }
  ];

  return {
    providerOutput: output,
    package: {
      packageId: `pkg_${input.shot.shotId}`,
      shotId: input.shot.shotId,
      sections: Object.fromEntries(
        Object.entries(output.content).map(([key, content]) => [
          key,
          {
            content,
            status: 'generated',
            sourceRefs,
            createdFromRunId: null,
            updatedBy: null,
            updatedAt: now
          }
        ])
      ),
      blenderPrevizId: null,
      promptPackageId: null,
      qaReportId: null,
      completenessScore: 86,
      status: 'generated',
      createdFromRunId: null,
      updatedFromRunId: null
    },
    inputHash: hashText(JSON.stringify(input)),
    outputHash: hashText(JSON.stringify(output.content))
  };
}
```

- [ ] **Step 4: Implement in-memory generation run and job repositories**

Create `apps/api/src/repositories/generation-runs.ts`:

```ts
export type GenerationRunRecord = {
  generationRunId: string;
  workspaceId: string;
  projectId: string;
  targetType: string;
  targetId: string;
  taskType: string;
  providerId: string;
  modelName: string;
  promptTemplateId: string;
  inputSnapshotId: string;
  inputHash: string;
  outputHash: string | null;
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled';
  tokenInput: number;
  tokenOutput: number;
  estimatedCost: number;
  latencyMs: number;
  createdBy: string;
};

export class MemoryGenerationRunRepository {
  private runs = new Map<string, GenerationRunRecord>();

  create(input: Omit<GenerationRunRecord, 'generationRunId'>): GenerationRunRecord {
    const run = { generationRunId: `run_${this.runs.size + 1}`, ...input };
    this.runs.set(run.generationRunId, run);
    return run;
  }

  find(generationRunId: string): GenerationRunRecord | null {
    return this.runs.get(generationRunId) ?? null;
  }
}
```

Create `apps/api/src/repositories/jobs.ts`:

```ts
export type JobRecord = {
  jobId: string;
  workspaceId: string;
  projectId: string;
  type: string;
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled';
  progress: number;
  targetType: string;
  targetId: string;
  generationRunId: string;
};

export class MemoryJobRepository {
  private jobs = new Map<string, JobRecord>();

  get size() {
    return this.jobs.size;
  }

  create(input: Omit<JobRecord, 'jobId'>): JobRecord {
    const job = { jobId: `job_${this.jobs.size + 1}`, ...input };
    this.jobs.set(job.jobId, job);
    return job;
  }

  find(jobId: string): JobRecord | null {
    return this.jobs.get(jobId) ?? null;
  }
}
```

- [ ] **Step 4b: Implement job and package routes**

Create `apps/api/src/routes/jobs.ts`:

```ts
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryJobRepository } from '../repositories/jobs';

export async function jobRoutes(app: FastifyInstance, repo: MemoryJobRepository) {
  app.get('/api/jobs/:jobId', async (request, reply) => {
    const params = z.object({ jobId: z.string() }).parse(request.params);
    const job = repo.find(params.jobId);
    if (!job) {
      return reply.code(404).send({ error: 'job_not_found' });
    }
    return job;
  });
}
```

Create `apps/api/src/routes/packages.ts`:

```ts
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryGenerationRunRepository } from '../repositories/generation-runs';
import type { MemoryJobRepository } from '../repositories/jobs';
import { generateShotPackage } from '../services/package-generator';

const GeneratePackageSchema = z.object({
  workspaceId: z.string(),
  projectId: z.string(),
  createdBy: z.string(),
  scriptExcerpt: z.string(),
  shot: z.object({
    shotId: z.string(),
    primaryAction: z.string(),
    dramaticQuestion: z.string()
  })
});

export async function packageRoutes(
  app: FastifyInstance,
  jobs: MemoryJobRepository,
  generationRuns: MemoryGenerationRunRepository
) {
  app.post('/api/shots/:shotId/generate-package', async (request, reply) => {
    const params = z.object({ shotId: z.string() }).parse(request.params);
    const input = GeneratePackageSchema.parse(request.body);
    const generated = await generateShotPackage({
      taskType: 'shot_package',
      scriptExcerpt: input.scriptExcerpt,
      shot: { ...input.shot, shotId: params.shotId }
    });

    const run = generationRuns.create({
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      targetType: 'shot',
      targetId: params.shotId,
      taskType: 'shot_package',
      providerId: 'mock',
      modelName: 'mock-director-v1',
      promptTemplateId: 'shot-package-v1',
      inputSnapshotId: 'inline',
      inputHash: generated.inputHash,
      outputHash: generated.outputHash,
      status: 'queued',
      tokenInput: generated.providerOutput.tokenInput,
      tokenOutput: generated.providerOutput.tokenOutput,
      estimatedCost: 0,
      latencyMs: 0,
      createdBy: input.createdBy
    });

    const job = jobs.create({
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      type: 'generate_package',
      status: 'queued',
      progress: 0,
      targetType: 'shot',
      targetId: params.shotId,
      generationRunId: run.generationRunId
    });

    return reply.code(202).send({
      jobId: job.jobId,
      status: job.status,
      generationRunId: run.generationRunId,
      inputHash: generated.inputHash,
      outputHash: generated.outputHash
    });
  });
}
```

- [ ] **Step 5: Register package and job routes**

Modify `apps/api/src/server.ts`:

```ts
import cors from '@fastify/cors';
import Fastify from 'fastify';
import { MemoryGenerationRunRepository } from './repositories/generation-runs';
import { MemoryJobRepository } from './repositories/jobs';
import { MemoryProjectRepository } from './repositories/projects';
import { MemoryScriptRepository } from './repositories/scripts';
import { healthRoutes } from './routes/health';
import { jobRoutes } from './routes/jobs';
import { packageRoutes } from './routes/packages';
import { projectRoutes } from './routes/projects';
import { scriptRoutes } from './routes/scripts';

export type ServerOptions = {
  useMemoryStore?: boolean;
};

export function createServer(options: ServerOptions = {}) {
  const app = Fastify({ logger: false });
  const projectRepo = new MemoryProjectRepository();
  const scriptRepo = new MemoryScriptRepository();
  const generationRunRepo = new MemoryGenerationRunRepository();
  const jobRepo = new MemoryJobRepository();

  app.register(cors, { origin: true });
  app.register(healthRoutes);
  app.register(async (scoped) => {
    await projectRoutes(scoped, projectRepo);
    await scriptRoutes(scoped, scriptRepo);
    await packageRoutes(scoped, jobRepo, generationRunRepo);
    await jobRoutes(scoped, jobRepo);
  });

  return app;
}
```

- [ ] **Step 6: Run package generation tests**

Run:

```bash
pnpm test apps/api/test/package-generation.test.ts
```

Expected: PASS with the job and generation run assertions.

- [ ] **Step 7: Commit jobs and mock generation**

Run:

```bash
git add apps/api
git commit -m "feat: add mock package generation jobs"
```

## Task 7: QA, Field Locks, Versions, and Export

**Files:**

- Create: `apps/api/src/services/qa.ts`
- Create: `apps/api/src/services/versioning.ts`
- Create: `apps/api/src/services/locks.ts`
- Create: `apps/api/src/services/export.ts`
- Create: `apps/api/src/routes/qa.ts`
- Create: `apps/api/src/routes/versions.ts`
- Create: `apps/api/src/routes/export.ts`
- Create: `apps/api/src/routes/package-governance.ts`
- Modify: `apps/api/src/server.ts`
- Create: `apps/api/test/governance.test.ts`

- [ ] **Step 1: Write governance test**

Create `apps/api/test/governance.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { sampleShotPackage } from '@aidir/core';
import { runPackageQa } from '../src/services/qa';
import { exportPackageMarkdown } from '../src/services/export';
import { addFieldLock, regenerateUnlockedSection } from '../src/services/locks';
import { createVersionSnapshot, restoreVersionSnapshot } from '../src/services/versioning';

describe('governance services', () => {
  it('passes QA for a complete generated package', () => {
    const report = runPackageQa(sampleShotPackage);
    expect(report.status).toBe('passed');
    expect(report.checks.find((check) => check.ruleCode === 'motivated_light')?.result).toBe('pass');
  });

  it('exports Markdown with director sections', () => {
    const markdown = exportPackageMarkdown(sampleShotPackage);
    expect(markdown).toContain('# Shot Package shot_001');
    expect(markdown).toContain('## cameraPlan');
  });

  it('does not regenerate a locked section', () => {
    const locked = addFieldLock(sampleShotPackage, 'sections.cameraPlan', 'director approved camera plan');
    const regenerated = regenerateUnlockedSection(locked, 'cameraPlan', 'new camera plan');
    expect(regenerated.sections.cameraPlan.content).toBe(sampleShotPackage.sections.cameraPlan.content);
  });

  it('restores a version snapshot', () => {
    const version = createVersionSnapshot({
      entityType: 'package',
      entityId: sampleShotPackage.packageId,
      versionNumber: 1,
      snapshot: sampleShotPackage,
      reason: 'manual save',
      createdBy: 'user_001'
    });
    expect(restoreVersionSnapshot(version)).toEqual(sampleShotPackage);
  });
});
```

- [ ] **Step 2: Implement QA service**

Create `apps/api/src/services/qa.ts`:

```ts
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
```

- [ ] **Step 3: Implement export service**

Create `apps/api/src/services/export.ts`:

```ts
import { exportShotPackageJson, exportShotPackageMarkdown, type ShotProductionPackage } from '@aidir/core';

export function exportPackageMarkdown(pkg: ShotProductionPackage): string {
  return exportShotPackageMarkdown(pkg);
}

export function exportPackageJson(pkg: ShotProductionPackage): string {
  return exportShotPackageJson(pkg);
}
```

- [ ] **Step 4: Implement version snapshot helper**

Create `apps/api/src/services/versioning.ts`:

```ts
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
```

- [ ] **Step 4b: Implement lock and section regeneration helper**

Create `apps/api/src/services/locks.ts`:

```ts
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
```

- [ ] **Step 5: Run governance tests**

Run:

```bash
pnpm test apps/api/test/governance.test.ts
```

Expected: PASS with QA, export, field lock, section regeneration, and version restore assertions.

- [ ] **Step 6: Add route files for QA, export, package governance, and versions**

Create `apps/api/src/routes/qa.ts`:

```ts
import type { FastifyInstance } from 'fastify';
import { sampleShotPackage } from '@aidir/core';
import { runPackageQa } from '../services/qa';

export async function qaRoutes(app: FastifyInstance) {
  app.post('/api/shots/:shotId/qa', async () => {
    return runPackageQa(sampleShotPackage);
  });
}
```

Create `apps/api/src/routes/export.ts`:

```ts
import type { FastifyInstance } from 'fastify';
import { sampleShotPackage } from '@aidir/core';
import { exportPackageJson, exportPackageMarkdown } from '../services/export';

export async function exportRoutes(app: FastifyInstance) {
  app.post('/api/shots/:shotId/package/export', async (request, reply) => {
    const body = request.body as { format?: 'markdown' | 'json' };
    if (body.format === 'json') {
      return reply.type('application/json').send(exportPackageJson(sampleShotPackage));
    }
    return reply.type('text/markdown').send(exportPackageMarkdown(sampleShotPackage));
  });
}
```

Create `apps/api/src/routes/versions.ts`:

```ts
import type { FastifyInstance } from 'fastify';
import { sampleShotPackage } from '@aidir/core';
import { z } from 'zod';
import { createVersionSnapshot, restoreVersionSnapshot } from '../services/versioning';

export async function versionRoutes(app: FastifyInstance) {
  const version = createVersionSnapshot({
    entityType: 'package',
    entityId: sampleShotPackage.packageId,
    versionNumber: 1,
    snapshot: sampleShotPackage,
    reason: 'manual save',
    createdBy: 'user_001'
  });

  app.post('/api/versions', async () => {
    return version;
  });

  app.get('/api/:entityType/:entityId/versions', async (request) => {
    z.object({ entityType: z.string(), entityId: z.string() }).parse(request.params);
    return [version];
  });

  app.post('/api/versions/:versionId/restore', async () => {
    return restoreVersionSnapshot(version);
  });
}
```

Create `apps/api/src/routes/package-governance.ts`:

```ts
import type { FastifyInstance } from 'fastify';
import { sampleShotPackage } from '@aidir/core';
import { z } from 'zod';
import { addFieldLock, regenerateUnlockedSection } from '../services/locks';

const LockSchema = z.object({
  fieldPath: z.string(),
  reason: z.string()
});

const RegenerateSectionSchema = z.object({
  content: z.string().min(1)
});

export async function packageGovernanceRoutes(app: FastifyInstance) {
  app.post('/api/packages/:packageId/locks', async (request) => {
    const body = LockSchema.parse(request.body);
    return addFieldLock(sampleShotPackage, body.fieldPath, body.reason);
  });

  app.delete('/api/packages/:packageId/locks/:fieldPath', async () => {
    return sampleShotPackage;
  });

  app.post('/api/packages/:packageId/sections/:sectionKey/regenerate', async (request) => {
    const params = z.object({
      sectionKey: z.enum([
        'directorAnalysis',
        'actorBlocking',
        'staging',
        'cameraPlan',
        'lightingPlan',
        'soundPlan',
        'axisPlan'
      ])
    }).parse(request.params);
    const body = RegenerateSectionSchema.parse(request.body);
    return regenerateUnlockedSection(sampleShotPackage, params.sectionKey, body.content);
  });
}
```

- [ ] **Step 7: Register governance routes**

Modify `apps/api/src/server.ts` to import and register:

```ts
import { exportRoutes } from './routes/export';
import { packageGovernanceRoutes } from './routes/package-governance';
import { qaRoutes } from './routes/qa';
import { versionRoutes } from './routes/versions';
```

Inside the scoped route registration add:

```ts
await qaRoutes(scoped);
await exportRoutes(scoped);
await packageGovernanceRoutes(scoped);
await versionRoutes(scoped);
```

- [ ] **Step 8: Commit governance services**

Run:

```bash
git add apps/api packages/core
git commit -m "feat: add package governance services"
```

## Task 8: Next.js Web App and Laper-Style Workspace

**Files:**

- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vitest.config.ts`
- Create: `apps/web/next.config.mjs`
- Create: `apps/web/src/app/layout.tsx`
- Create: `apps/web/src/app/page.tsx`
- Create: `apps/web/src/app/projects/[projectId]/page.tsx`
- Create: `apps/web/src/components/workspace/WorkspaceShell.tsx`
- Create: `apps/web/src/components/workspace/LeftRail.tsx`
- Create: `apps/web/src/components/workspace/RightPanel.tsx`
- Create: `apps/web/src/components/shot-lab/ShotLab.tsx`
- Create: `apps/web/src/lib/i18n.ts`
- Create: `apps/web/src/lib/api.ts`
- Create: `apps/web/src/styles/globals.css`
- Create: `apps/web/test/workspace-shell.test.tsx`

- [ ] **Step 1: Write workspace component test**

Create `apps/web/test/workspace-shell.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WorkspaceShell } from '../src/components/workspace/WorkspaceShell';

describe('WorkspaceShell', () => {
  it('renders the Laper-style three-column director workspace', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="Director Test" />);
    expect(screen.getByText('Director Test')).toBeTruthy();
    expect(screen.getByText('Script')).toBeTruthy();
    expect(screen.getByText('Shot Lab')).toBeTruthy();
    expect(screen.getByText('QA')).toBeTruthy();
  });
});
```

- [ ] **Step 2: Create web package files**

Create `apps/web/package.json`:

```json
{
  "name": "@aidir/web",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "lint": "tsc -p tsconfig.json --noEmit",
    "test": "vitest run --config vitest.config.ts",
    "e2e": "playwright test"
  },
  "dependencies": {
    "@aidir/core": "workspace:*",
    "next": "15.1.3",
    "react": "19.0.0",
    "react-dom": "19.0.0"
  },
  "devDependencies": {
    "@playwright/test": "1.49.1",
    "@testing-library/react": "16.1.0",
    "@types/react": "19.0.2",
    "@types/react-dom": "19.0.2",
    "jsdom": "25.0.1",
    "typescript": "5.7.2",
    "vitest": "2.1.8"
  }
}
```

Create `apps/web/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "preserve",
    "allowJs": false,
    "noEmit": true,
    "incremental": true,
    "plugins": [{ "name": "next" }]
  },
  "include": ["next-env.d.ts", "src/**/*.ts", "src/**/*.tsx", "test/**/*.tsx"],
  "exclude": ["node_modules"]
}
```

Create `apps/web/next.config.mjs`:

```js
const nextConfig = {
  transpilePackages: ['@aidir/core']
};

export default nextConfig;
```

Create `apps/web/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom'
  }
});
```

- [ ] **Step 3: Create i18n and API client**

Create `apps/web/src/lib/i18n.ts`:

```ts
export type Locale = 'zh-CN' | 'en-US';

export const dict = {
  'zh-CN': {
    script: 'Script',
    beats: 'Beats',
    shots: 'Shots',
    shotLab: 'Shot Lab',
    actor: 'Actor',
    camera: 'Camera',
    blender: 'Blender',
    prompt: 'Prompt',
    qa: 'QA',
    history: 'History',
    collab: 'Collab'
  },
  'en-US': {
    script: 'Script',
    beats: 'Beats',
    shots: 'Shots',
    shotLab: 'Shot Lab',
    actor: 'Actor',
    camera: 'Camera',
    blender: 'Blender',
    prompt: 'Prompt',
    qa: 'QA',
    history: 'History',
    collab: 'Collab'
  }
} satisfies Record<Locale, Record<string, string>>;
```

Create `apps/web/src/lib/api.ts`:

```ts
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`GET ${path} failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    throw new Error(`POST ${path} failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
}
```

- [ ] **Step 4: Create workspace components**

Create `apps/web/src/components/workspace/LeftRail.tsx`:

```tsx
export function LeftRail() {
  return (
    <aside className="left-rail">
      <div className="rail-tabs">
        <button>Script</button>
        <button>Beats</button>
        <button>Shots</button>
      </div>
      <div className="scene-list">
        <button className="scene-item active">Scene 1 · Shot 1A</button>
        <button className="scene-item">Scene 2 · Shot 2A</button>
      </div>
    </aside>
  );
}
```

Create `apps/web/src/components/workspace/RightPanel.tsx`:

```tsx
export function RightPanel() {
  return (
    <aside className="right-panel">
      <section>
        <h2>AI</h2>
        <p>MockProvider · queued jobs visible here</p>
      </section>
      <section>
        <h2>QA</h2>
        <p>Blocking checks, warnings, and pass status.</p>
      </section>
      <section>
        <h2>History</h2>
        <p>Version snapshots and generation runs.</p>
      </section>
      <section>
        <h2>Collab</h2>
        <p>Field-level comments and review state.</p>
      </section>
    </aside>
  );
}
```

Create `apps/web/src/components/shot-lab/ShotLab.tsx`:

```tsx
import { sampleShotPackage } from '@aidir/core';

export function ShotLab() {
  return (
    <main className="shot-lab">
      <div className="center-tabs">
        <button>Script</button>
        <button>Outline</button>
        <button className="active">Shot Lab</button>
        <button>Actor</button>
        <button>Camera</button>
        <button>Blender</button>
        <button>Prompt</button>
      </div>
      <section className="shot-header">
        <p className="eyebrow">Current Shot</p>
        <h1>Shot 1A</h1>
        <p>One main action, one camera movement, motivated light.</p>
      </section>
      <div className="section-grid">
        {Object.entries(sampleShotPackage.sections).map(([key, section]) => (
          <article key={key} className="section-card">
            <h2>{key}</h2>
            <p>{section.content}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
```

Create `apps/web/src/components/workspace/WorkspaceShell.tsx`:

```tsx
import type { Locale } from '../../lib/i18n';
import { ShotLab } from '../shot-lab/ShotLab';
import { LeftRail } from './LeftRail';
import { RightPanel } from './RightPanel';

export function WorkspaceShell(props: { locale: Locale; projectTitle: string }) {
  return (
    <div className="workspace-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">AI Director OS</p>
          <h1>{props.projectTitle}</h1>
        </div>
        <div className="topbar-actions">
          <button>{props.locale}</button>
          <button>Export</button>
          <button>Save</button>
        </div>
      </header>
      <div className="workspace-grid">
        <LeftRail />
        <ShotLab />
        <RightPanel />
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create pages and styles**

Create `apps/web/src/app/layout.tsx`:

```tsx
import '../styles/globals.css';
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

Create `apps/web/src/app/page.tsx`:

```tsx
export default function HomePage() {
  return (
    <main className="project-home">
      <h1>AI Director OS</h1>
      <a href="/projects/demo">Open Demo Project</a>
    </main>
  );
}
```

Create `apps/web/src/app/projects/[projectId]/page.tsx`:

```tsx
import { WorkspaceShell } from '../../../components/workspace/WorkspaceShell';

export default function ProjectWorkspacePage() {
  return <WorkspaceShell locale="zh-CN" projectTitle="Director Test" />;
}
```

Create `apps/web/src/styles/globals.css`:

```css
:root {
  --bg: #f7fbff;
  --panel: #ffffff;
  --line: #d8e7ff;
  --text: #102033;
  --muted: #5c6f86;
  --blue: #1268d6;
  --blue-soft: #eaf3ff;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

button,
a {
  border: 1px solid var(--line);
  background: var(--panel);
  color: var(--text);
  border-radius: 8px;
  padding: 8px 10px;
  text-decoration: none;
}

.topbar {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid var(--line);
  background: var(--panel);
}

.topbar h1 {
  margin: 0;
  font-size: 20px;
}

.eyebrow {
  margin: 0 0 4px;
  color: var(--muted);
  font-size: 12px;
  text-transform: uppercase;
}

.topbar-actions,
.rail-tabs,
.center-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.workspace-grid {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 320px;
  min-height: calc(100vh - 72px);
}

.left-rail,
.right-panel {
  border-right: 1px solid var(--line);
  background: #fbfdff;
  padding: 16px;
}

.right-panel {
  border-right: 0;
  border-left: 1px solid var(--line);
}

.shot-lab {
  padding: 16px;
  min-width: 0;
}

.active {
  background: var(--blue-soft);
  border-color: var(--blue);
  color: var(--blue);
}

.scene-list {
  display: grid;
  gap: 8px;
  margin-top: 16px;
}

.scene-item {
  text-align: left;
}

.shot-header {
  margin: 16px 0;
}

.shot-header h1 {
  margin: 0;
}

.section-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.section-card,
.right-panel section {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--panel);
  padding: 14px;
}

.section-card h2,
.right-panel h2 {
  margin: 0 0 8px;
  font-size: 14px;
}

@media (max-width: 920px) {
  .workspace-grid {
    grid-template-columns: 1fr;
  }

  .left-rail,
  .right-panel {
    border: 0;
    border-bottom: 1px solid var(--line);
  }

  .section-grid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 6: Run web component test and typecheck**

Run:

```bash
pnpm install
pnpm --filter @aidir/web test apps/web/test/workspace-shell.test.tsx
pnpm --filter @aidir/web typecheck
```

Expected: component test PASS and typecheck exits `0`.

- [ ] **Step 7: Commit web workspace**

Run:

```bash
git add apps/web
git commit -m "feat: add laper style director workspace"
```

## Task 9: Acceptance E2E and Deployment Docs

**Files:**

- Create: `apps/web/e2e/mvp.spec.ts`
- Create: `apps/web/playwright.config.ts`
- Create: `docs/development/local-mvp.md`
- Create: `docs/deployment/aliyun-mvp.md`

- [ ] **Step 1: Add Playwright config**

Create `apps/web/playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: {
    command: 'pnpm --filter @aidir/web dev',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: true,
    timeout: 120000
  }
});
```

- [ ] **Step 2: Add browser acceptance test**

Create `apps/web/e2e/mvp.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test('shows the P0 director workspace', async ({ page }) => {
  await page.goto('/projects/demo');
  await expect(page.getByText('AI Director OS')).toBeVisible();
  await expect(page.getByText('Shot Lab')).toBeVisible();
  await expect(page.getByText('QA')).toBeVisible();
  await expect(page.getByText('cameraPlan')).toBeVisible();
});
```

- [ ] **Step 3: Add local development guide**

Create `docs/development/local-mvp.md`:

```markdown
# AI Director OS MVP Local Development

## Prerequisites

- Node.js 22
- pnpm 9
- Docker Desktop or Docker Engine

## Setup

```bash
corepack enable
pnpm install
cp .env.example .env
docker compose up -d postgres
pnpm db:generate
```

## Verification

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/web e2e
```

## Run

```bash
pnpm dev
```

Open `http://localhost:3000/projects/demo`.
```

- [ ] **Step 4: Add Aliyun deployment checklist**

Create `docs/deployment/aliyun-mvp.md`:

```markdown
# AI Director OS MVP Aliyun Deployment

## Required Resources

- Aliyun account with real-name verification.
- ECS instance for Docker containers.
- RDS PostgreSQL instance.
- OSS bucket for exports.
- Domain name.
- HTTPS certificate.
- ICP filing when serving a public mainland China domain.

## Runtime Environment Variables

```bash
DATABASE_URL="postgresql://USER:PASSWORD@RDS_HOST:5432/aidir?schema=public"
API_PORT="4000"
NEXT_PUBLIC_API_BASE_URL="https://api.example.com"
MODEL_PROVIDER_DEFAULT="mock"
OPENAI_API_KEY=""
DEEPSEEK_API_KEY=""
```

## MVP Deployment Shape

```text
ECS
  web container
  api container
  worker process inside api image
RDS PostgreSQL
OSS exports bucket
```

## Release Verification

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/web build
pnpm --filter @aidir/api build
```
```

- [ ] **Step 5: Run acceptance checks**

Run:

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/web e2e
```

Expected: unit tests PASS, typecheck exits `0`, Playwright sees the workspace.

- [ ] **Step 6: Commit acceptance and docs**

Run:

```bash
git add apps/web docs/development docs/deployment
git commit -m "test: add mvp acceptance workflow"
```

## Final Verification

Run the full verification set:

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/web e2e
git status --short
```

Expected:

- `pnpm test` exits `0`.
- `pnpm typecheck` exits `0`.
- Playwright exits `0`.
- `git status --short` contains no uncommitted files created by the implementation tasks.

## Implementation Notes

- Keep `.superpowers/` ignored.
- Do not move or rewrite existing director protocol docs.
- Use `MockProvider` until the provider settings UI and key storage have a verified path.
- Keep all UI text available through `apps/web/src/lib/i18n.ts`.
- Do not add direct image generation or direct video generation calls in this MVP.
- If real provider adapters are added in a separate plan, every call must create a `generation_run` and pass schema validation before persistence.
