# Aliyun MVP Acceptance Checklist

## Scope

This checklist verifies AI Director Workbench as a Chinese-first director execution package system.

The MVP acceptance target is not a generic prompt generator. It must prove this chain:

```text
project -> shot -> ShotExecutionPackage -> ModelPromptPackage -> generation_run -> GeneratedPrompt -> review/export
```

## Required Services

- ECS or another container host for Web/API.
- RDS PostgreSQL-compatible database.
- OSS bucket for future export/object storage.
- Environment-variable or secret-management surface for provider API keys.
- Optional domain, HTTPS certificate, and ICP filing when serving a public mainland China domain.

## Environment Variables

Required:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@RDS_HOST:5432/aidir?schema=public"
NODE_ENV="production"
API_PORT="4000"
WEB_PORT="3000"
AIDIR_DATA_DIR="/var/lib/aidir"
AIDIR_ENABLE_PRISMA_RUNTIME="false"
AIDIR_DISABLE_PRISMA_RUNTIME="false"
NEXT_PUBLIC_API_BASE_URL="https://api.example.com"
API_INTERNAL_BASE_URL="http://api:4000"
MODEL_PROVIDER_DEFAULT="mock"
AIDIR_LLM_LIVE_MODE="false"
```

Optional provider keys:

```bash
OPENAI_API_KEY=""
OPENAI_BASE_URL="https://api.openai.com/v1"
DEEPSEEK_API_KEY=""
DEEPSEEK_BASE_URL="https://api.deepseek.com"
```

`AIDIR_LLM_LIVE_MODE=false` is the default demo-safe mode. When it is `true`, missing API keys must still fall back to MockProvider and record `generation_run` evidence instead of crashing.

## Clean Boot

Run:

```bash
docker compose up --build
```

Pass criteria:

- Web container starts.
- API container starts.
- PostgreSQL container starts and passes healthcheck.
- API `/health` returns HTTP 200.
- Web can load `/projects/demo`.

## Health Check

Run:

```bash
curl -fsS http://localhost:4000/health
```

Pass criteria:

- Command exits 0.
- Response identifies the API as healthy.

## Prisma Verification

Run against the target PostgreSQL-compatible database:

```bash
pnpm --filter @aidir/api prisma:migrate
```

Pass criteria:

- Migration completes.
- Prisma schema includes persisted tables/models for `ShotExecutionPackage`, `ModelPromptPackage`, `GenerationRun`, `GeneratedPrompt`, `ReviewResult`, and `SkillInvocationTrace`.
- Default MVP runtime keeps `AIDIR_ENABLE_PRISMA_RUNTIME=false` and uses `AIDIR_DATA_DIR` for JSON-backed prototype persistence.
- RDS runtime acceptance is blocked until Project, Shot, GenerationRun, GeneratedPrompt, and Phase 2 package repositories are verified against the same database; only then set `AIDIR_ENABLE_PRISMA_RUNTIME=true`.
- No generated prompt, review result, or generation run is stored only in volatile process memory during a claimed RDS runtime acceptance path.

## Demo Flow

1. Open `/projects/demo`.
2. Select `导演制片`.
3. Run the current-shot director workflow.
4. Confirm `镜头执行包` shows an `execution_package_` ID.
5. Confirm `模型提示词包` shows a `model_prompt_package_` ID.
6. Confirm `generation_run` is visible in the right governance panel.
7. Confirm the final prompt can be copied.
8. Export the final prompt as Markdown or JSON.
9. Record a `复盘结果` item and verify the recommendation is scoped to the failed field instead of rewriting the whole shot.

## Missing Key Behavior

Set:

```bash
AIDIR_LLM_LIVE_MODE="true"
OPENAI_API_KEY=""
DEEPSEEK_API_KEY=""
```

Run a shot package or final-prompt generation request through GPT/OpenAI or DeepSeek.

Pass criteria:

- Request does not crash.
- UI shows a Chinese fallback message such as `OpenAI API Key 未配置，已切换到 MockProvider 以保留 generation_run 记录。`
- `generation_run.parameters` records provider, model, endpoint, `providerStatus=fallback`, `providerErrorClass=missing_api_key`, `providerSafeMessage`, usage, cost, and retryability fields.
- Secrets are not rendered in API responses, UI, logs, or exported prompt packages.

## Live Optional Behavior

Set:

```bash
AIDIR_LLM_LIVE_MODE="true"
OPENAI_API_KEY="<configured outside git>"
```

Pass criteria:

- Provider call uses the configured adapter endpoint.
- `generation_run` records provider adapter, endpoint, response id when returned, token usage, and safe status.
- A provider failure falls back without losing the original shot execution package.
- Error class is one of `invalid_api_key`, `timeout`, `rate_limited`, or `provider_error`.

## Rollback

Rollback unit:

- Docker image tag.
- Database migration state.
- Runtime environment variable set.

Do not roll back by manually deleting generated records. `generation_run`, generated prompts, review results, and package versions are audit evidence.

## Forbidden Checks

Before accepting a release, verify:

- No deployment doc instructs enabling the runtime router.
- No deployment doc instructs patching installed Codex skills.
- Quarantined local generated artifacts are not restored into the release baseline.

## Release Evidence

Attach these outputs to the release handoff:

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/core build
pnpm --filter @aidir/api build
pnpm --filter @aidir/web build
pnpm --filter @aidir/web e2e
```

Acceptance is incomplete until the demo flow and missing-key behavior are manually verified in the target deployment environment.
