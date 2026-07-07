# Task 4 Report: PromptPackage Compatibility Adapter

## What I implemented
- Added `packages/core/src/execution-package/prompt-package-adapter.ts` with `compilePromptPackageFromExecutionPackage(pkg, options?)`.
- Implemented adapter mapping from `ShotExecutionPackage` to `ShotProductionPackage` sections:
  - `directorAnalysis`, `actorBlocking`, `staging`, `cameraPlan`, `lightingPlan`, `soundPlan`, `axisPlan`
  - `axisPlan` includes spatialDirection, eyelineContinuity, and continuity risk flags.
- Reused existing `compilePromptPackage` and passed `shotContext` for `primaryAction`, `primarySubject`, `dramaticQuestion`, `scriptExcerpt`.
- Defaulted adapter provenance to `shot-execution-package-v1`.
- Updated exports in `packages/core/src/index.ts`:
  - `export * from './execution-package/prompt-package-adapter';`
- Added `packages/core/test/execution-package-adapter.test.ts` with required TDD coverage from brief.

## RED command and relevant failing output before implementation
Command:
```bash
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/execution-package-adapter.test.ts
```

Failure output:
```text
TypeError: compilePromptPackageFromExecutionPackage is not a function
```

Why it failed:
`compilePromptPackageFromExecutionPackage` was not implemented/exported yet, so the new test could not call it.

## GREEN command(s) and relevant passing output
1)
```bash
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/execution-package-adapter.test.ts packages/core/test/prompt-package.test.ts packages/core/test/exporters.test.ts
```

Output summary:
```text
✓ packages/core/test/prompt-package.test.ts (17 tests)
✓ packages/core/test/exporters.test.ts (3 tests)
✓ packages/core/test/execution-package-adapter.test.ts (2 tests)
Test Files  3 passed (3)
```

2)
```bash
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm --filter @aidir/core build
```

Output:
```text
tsc -p tsconfig.json
```

## Files changed
- `packages/core/src/execution-package/prompt-package-adapter.ts`
- `packages/core/src/index.ts`
- `packages/core/test/execution-package-adapter.test.ts`
- `/Users/yu/Documents/导演的建立/.superpowers/sdd/task-4-report.md`

## Self-review findings
- The adapter stays minimal and reuses the full existing PromptPackage compiler path instead of duplicating prompt assembly behavior.
- `ShotProductionPackage` construction intentionally mirrors production-style sections and keeps concrete director-intelligence content intact for compatibility.
- `compilePromptPackage` behavior and default QA constraints remain unchanged; only adapter surface and provenance default differ as required.

## Concerns
- No open functional concerns.

## Additional fix: constrain execution adapter default target formats (2026-07-07)

### RED command and failing output (adapter no-options path)
Command:
```bash
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/execution-package-adapter.test.ts
```

Relevant output:
```text
 FAIL  packages/core/test/execution-package-adapter.test.ts (3 tests | 2 failed)
 expected [ 'general', 'runway', 'kling', ... 'custom' ] to deeply equal [ 'general', 'runway', 'kling', 'custom' ]
- Received included: 'pika', 'sora', 'midjourney_video'
```

### GREEN command and passing output (after adapter helper fix)
Command:
```bash
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/execution-package-adapter.test.ts packages/core/test/prompt-package.test.ts packages/core/test/exporters.test.ts
```

Output:
```text
Test Files  3 passed (3)
Tests  23 passed (23)
```

Implemented helper in `packages/core/src/execution-package/prompt-package-adapter.ts`:
- `resolveDefaultTargetFormats(pkg)` maps `pkg.modelAdaptation.targetFormats` to `PromptModelFormat` surface.
- legacy-only formats (`seedance`, `veo`) are excluded.
- duplicates are removed and order follows first occurrence in source package.
- fallback to `['general', 'custom']` remains for empty compatible source formats.
- `options.targetFormats` still passes through untouched when explicitly provided.
