# Task 3 Report: Model Prompt Package Compiler

## What I implemented
- Added `packages/core/src/execution-package/compiler.ts` with:
  - `CompileModelPromptPackagesInput` type.
  - `compileModelPromptPackages` implementation that emits `ModelPromptPackage[]` for requested formats.
  - Profile lookup with format match fallback to a `general`-capable profile.
  - Capability-based warning emission (`reference`, `first/last frame`, `motion control`).
  - Prompt rendering from execution package decisions/constraints only.
  - Structured fields, continuity/camera/performance constraints, and model-specific notes propagation.
- Exported compiler from `packages/core/src/index.ts`.
- Added `packages/core/test/model-prompt-package.test.ts` with the three required compiler tests.

## RED command and failure (before implementation)
Command:
```bash
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/model-prompt-package.test.ts
```

Output:
```text
FAIL  packages/core/test/model-prompt-package.test.ts [ packages/core/test/model-prompt-package.test.ts ]
Error: Failed to load url ./execution-package/compiler (resolved id: ./execution-package/compiler) in /Users/yu/Documents/导演的建立/packages/core/src/index.ts. Does the file exist?
```

Why failed:
Expected at this stage because the required compiler module was not yet present and the new public export in `index.ts` referenced a missing file.

## GREEN command(s) and output
1)
```bash
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/model-prompt-package.test.ts
```

Output summary:
```text
✓ packages/core/test/model-prompt-package.test.ts (3 tests)
Test Files  1 passed (1)
```

2)
```bash
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/model-prompt-package.test.ts packages/core/test/shot-execution-package.test.ts &&
PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm --filter @aidir/core build
```

Output summary:
```text
✓ packages/core/test/model-prompt-package.test.ts (3 tests)
✓ packages/core/test/shot-execution-package.test.ts (13 tests)
Test Files  2 passed (2)
tsc -p tsconfig.json
```

## Files changed
- `packages/core/src/execution-package/compiler.ts`
- `packages/core/src/index.ts`
- `packages/core/test/model-prompt-package.test.ts`
- `/Users/yu/Documents/导演的建立/.superpowers/sdd/task-3-report.md`

## Self-review findings
- Coverage is focused on required compiler behavior and does not yet add broader integration checks around parameter serialization, text-length governance, or per-format rendering branches.
- Warnings are produced only from explicit execution constraints and profile support flags, which prevents silent over-assumption of capabilities.
- Prompt text is constructed by composing only fields from `ShotExecutionPackage` and does not synthesize new story events.

## Concerns
- Hidden risk: when multiple matching profiles are available for a format, the first match is chosen by array order; no explicit priority policy is enforced.
- Hidden risk: formats without a matching profile use `missing_profile_<format>` and fallback warnings, which may be accepted by current tests but may need stricter policy in later phases.
