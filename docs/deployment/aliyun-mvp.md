# AI Director OS MVP Aliyun Deployment

## Required Resources

- Aliyun account with real-name verification.
- ECS instance for Docker containers.
- RDS PostgreSQL instance.
- OSS bucket for package exports.
- Domain name.
- HTTPS certificate.
- ICP filing when serving a public mainland China domain.

## Runtime Environment Variables

```bash
DATABASE_URL="postgresql://USER:PASSWORD@RDS_HOST:5432/aidir?schema=public"
API_PORT="4000"
WEB_PORT="3000"
AIDIR_DATA_DIR="/var/lib/aidir"
AIDIR_ENABLE_PRISMA_RUNTIME="false"
AIDIR_DISABLE_PRISMA_RUNTIME="false"
NEXT_PUBLIC_API_BASE_URL="https://api.example.com"
API_INTERNAL_BASE_URL="http://api:4000"
MODEL_PROVIDER_DEFAULT="mock"
AIDIR_LLM_LIVE_MODE="false"
OPENAI_API_KEY=""
OPENAI_BASE_URL="https://api.openai.com/v1"
DEEPSEEK_API_KEY=""
DEEPSEEK_BASE_URL="https://api.deepseek.com"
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

`NEXT_PUBLIC_API_BASE_URL` is the browser-visible API URL. `API_INTERNAL_BASE_URL` is the private container-to-container API URL used by the Next.js server runtime.

`AIDIR_DATA_DIR` gives the MVP API a persistent volume for JSON-backed Project and GeneratedPrompt records. Mount this path to an ECS data disk or NAS volume until the Prisma/RDS repositories become the primary persistence layer.

`DATABASE_URL` is required for Prisma migration and RDS verification, but the API does not enable partial Prisma runtime automatically. Keep `AIDIR_ENABLE_PRISMA_RUNTIME=false` until Project, Shot, GenerationRun, GeneratedPrompt, and Phase 2 package repositories are verified against the same database. This prevents a mixed file-store/Prisma runtime from creating foreign-key gaps in RDS.

`AIDIR_LLM_LIVE_MODE` is deliberately off by default. When set to `true`, OpenAI requests use the Responses endpoint at `${OPENAI_BASE_URL}/responses`, while DeepSeek requests use the OpenAI-compatible chat-completions endpoint at `${DEEPSEEK_BASE_URL}/chat/completions`. Keep it `false` for demos without external API billing; provider provenance still records the intended adapter, endpoint, and fallback mode in `generation_run`.

## Release Verification

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/web build
pnpm --filter @aidir/api build
```

The MVP keeps direct image and video generation out of scope. External model keys are reserved for future provider adapters, and every future provider call should create a generation run before persistence.
