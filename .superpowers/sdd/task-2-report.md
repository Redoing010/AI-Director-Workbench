# Task 2 Execution Report: Execution Package Fixtures and QA Guards

## Implemented
- Added `sampleDirectorProject`, `sampleDirectorScene`, `sampleDirectorBeat`, `sampleDirectorShot`, `sampleDirectorModelProfiles`, and `sampleShotExecutionPackage` exports in `packages/core/src/execution-package/fixtures.ts`.
- Added guards in `packages/core/src/execution-package/guards.ts`:
  - `findMissingDirectorIntelligenceLayers`
  - `hasConcretePerformanceDirection`
  - `findCameraConflictWarnings`
- Exported new fixture and guard modules from `packages/core/src/index.ts`.
- Added TDD assertion block for fixtures and guards to `packages/core/test/shot-execution-package.test.ts`.

## RED
- Command: `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/shot-execution-package.test.ts`
- Failure summary:
  - `findMissingDirectorIntelligenceLayers is not a function`
  - `hasConcretePerformanceDirection is not a function`
  - `Cannot read properties of undefined (reading 'directorIntelligence')`
- Why this failed: the fixture and guards were intentionally referenced before implementation/export.

## GREEN
- Command: `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/shot-execution-package.test.ts`
  - Passed: `9 passed (9)`
- Command: `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm --filter @aidir/core build`
  - Passed: `tsc -p tsconfig.json`

## Files changed
- `packages/core/src/execution-package/fixtures.ts`
- `packages/core/src/execution-package/guards.ts`
- `packages/core/src/index.ts`
- `packages/core/test/shot-execution-package.test.ts`

## Self-review findings
- Fixture data is concrete and director-grade with explicit values for each director-intelligence section, aligned to existing `ShotExecutionPackage` shape.
- Missing-layer check uses all `directorIntelligenceLayerKeys` and returns only undefined layer keys.
- Concrete performance check looks for body/action/eye/breath/hand/weight/distance signals and rejects abstract-only descriptions.
- Camera conflict check flags stacked movement phrases like `快速推进 + 环绕 + 手持 + 变焦 + 低角度`.

## Concerns
- Current camera conflict detector uses simple token matching; it may be conservative and could flag some non-conflicting strings if they include multiple keyword tokens in natural phrasing.

## Camera Conflict False-Positive Fix

### RED (before fix)
- Command: `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/shot-execution-package.test.ts` with `findCameraConflictWarnings` restored to original behavior.
- Result: 3 new cases failed (`does not flag single push tokens as conflicting`, `does not flag slow push phrases as conflicting`, `does not count angle phrases as additional movement`) and all three returned `['camera movement stack contains more than one primary move']`.

### GREEN (after fix)
- Command: `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/shot-execution-package.test.ts`
- Result: `13 passed (13)` in focused suite.
- Command: `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm --filter @aidir/core build`
- Result: `tsc -p tsconfig.json`
