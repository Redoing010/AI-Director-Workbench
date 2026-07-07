# Director Shot Alias Fix Report

## RED
Command:
```bash
cd /Users/yu/Documents/导演的建立/packages/core && PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm exec tsc --pretty false --noEmit --skipLibCheck test/shot-execution-package.test.ts
```

Output (relevant):
```
test/shot-execution-package.test.ts(10,8): error TS2305: Module '"../src"' has no exported member 'DirectorShot'.
test/shot-execution-package.test.ts(337,5): error TS2578: Unused '@ts-expect-error' directive.
```

## GREEN
Command:
```bash
cd /Users/yu/Documents/导演的建立/packages/core && PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm exec tsc --pretty false --noEmit --skipLibCheck test/shot-execution-package.test.ts
```

Output:
```text
<exit code 0>
```

Command:
```bash
cd /Users/yu/Documents/导演的建立 && PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm test packages/core/test/shot-execution-package.test.ts
```

Output:
```text
Test Files  1 passed (1)
Tests  15 passed (15)
```

Command:
```bash
cd /Users/yu/Documents/导演的建立 && PATH=/Users/yu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH pnpm --filter @aidir/core build
```

Output:
```text
$ tsc -p tsconfig.json
```

## Changes
- `packages/core/src/index.ts`: added `Shot as DirectorShot` alongside `Shot as ExecutionPackageShot` export.
- `packages/core/test/shot-execution-package.test.ts`: added type-contract test for `DirectorShot` execution-package shape and legacy `Shot` rejection assertion.
- `.superpowers/sdd/director-shot-alias-fix-report.md`: added RED/GREEN evidence report.

## Concerns
- No runtime concerns.
