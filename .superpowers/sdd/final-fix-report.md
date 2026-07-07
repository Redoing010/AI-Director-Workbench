# Final Fix Report: AI Director Workbench Core Review Findings

Branch: `codex/skill`

## Finding 1: Public `Shot` API break

### RED
- Command:
  - `cd packages/core && PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm exec tsc --pretty false --noEmit --skipLibCheck test/shot-execution-package.test.ts`
- Failure:
  - `Object literal may only specify known properties, and 'shotId' does not exist in type 'Shot'.`
  - `Property 'shotId' does not exist on type 'Shot'.`
- Meaning:
  - Root `Shot` was still exporting the execution-package shape instead of the legacy schema shape.

### GREEN
- Code changes:
  - Restored `Shot` as the schema-derived legacy type in `packages/core/src/schemas.ts`.
  - Removed `Shot` from the execution-package root export list in `packages/core/src/index.ts`.
  - Kept `ExecutionPackageShot` as the public execution-package alias.
  - Updated the test contract to cover both legacy `Shot` and `ExecutionPackageShot`.
- Command:
  - `cd packages/core && PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm exec tsc --pretty false --noEmit --skipLibCheck test/shot-execution-package.test.ts`
- Result:
  - Exit code `0`

## Finding 2: General-profile fallback warning missing

### RED
- Command:
  - `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/model-prompt-package.test.ts`
- Failure:
  - `expected [] to include 'profile_general_only does not directly support veo; using general fallback profile'`
- Meaning:
  - The compiler fell back to a general-capable profile but did not emit the explicit warning.

### GREEN
- Code changes:
  - Added fallback detection in `packages/core/src/execution-package/compiler.ts`.
  - When a requested format resolves via a `general` profile, the warning now includes:
    - `<profileId> does not directly support <format>; using general fallback profile`
- Command:
  - `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/model-prompt-package.test.ts`
- Result:
  - `4 tests` passed

## Finding 3: Adapter overwrote caller `shotContext`

### RED
- Command:
  - `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/execution-package-adapter.test.ts`
- Failure:
  - `expected '手停住、视线下压、肩膀收紧。。动作终点必须清楚可见。' to contain '调用方动作'`
- Meaning:
  - The adapter rebuilt `shotContext` from execution-package defaults and overwrote caller input.

### GREEN
- Code changes:
  - Merged derived adapter context with caller `options.shotContext` in `packages/core/src/execution-package/prompt-package-adapter.ts`.
  - Caller values now win.
- Command:
  - `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/execution-package-adapter.test.ts`
- Result:
  - `4 tests` passed

## Finding 4: Camera guard false positive on bare angle phrases

### RED
- Command:
  - `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/shot-execution-package.test.ts`
- Failure:
  - `expected [ Array(1) ] to deeply equal []`
- Meaning:
  - `仰拍慢推` was incorrectly counted as stacked movement because the guard treated bare angle tokens as movement markers.

### GREEN
- Code changes:
  - Removed bare angle tokens from the `pan/tilt` detection regex in `packages/core/src/execution-package/guards.ts`.
  - `仰拍慢推` now passes, while real stacked movement like `快速推进 + 环绕 + 手持 + 变焦 + 低角度` still warns.
- Command:
  - `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/shot-execution-package.test.ts`
- Result:
  - `14 tests` passed

## Verification Summary
- `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/shot-execution-package.test.ts packages/core/test/model-prompt-package.test.ts packages/core/test/execution-package-adapter.test.ts`
  - `3 files passed`
  - `22 tests passed`
- `PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm --filter @aidir/core build`
  - `tsc -p tsconfig.json`
  - exit code `0`

## Files Changed
- `packages/core/src/schemas.ts`
- `packages/core/src/index.ts`
- `packages/core/src/execution-package/compiler.ts`
- `packages/core/src/execution-package/prompt-package-adapter.ts`
- `packages/core/src/execution-package/guards.ts`
- `packages/core/test/shot-execution-package.test.ts`
- `packages/core/test/model-prompt-package.test.ts`
- `packages/core/test/execution-package-adapter.test.ts`

