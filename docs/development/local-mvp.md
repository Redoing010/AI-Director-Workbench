# AI Director OS MVP Local Development

## Prerequisites

- Node.js 22.
- pnpm 11.7.0.
- Docker Desktop or Docker Engine.

## Setup

```bash
pnpm install
cp .env.example .env
docker compose up -d postgres
pnpm db:generate
```

To run the full containerized MVP locally:

```bash
docker compose up --build
```

The web container listens on `http://localhost:3000`, and the API container listens on `http://localhost:4000`.

For the text-first MVP, set `AIDIR_DATA_DIR` to persist projects and generated prompt history as JSON across API restarts. This is a local/cloud-ready adapter for the prototype; the Prisma/RDS path can replace it when database repositories are wired.

`DATABASE_URL` can be present for schema generation and migration checks without switching the API runtime to Prisma. Leave `AIDIR_ENABLE_PRISMA_RUNTIME=false` unless you are explicitly testing the currently partial Phase 2 Prisma repository path with matching Project and Shot rows in the same database.

Provider adapters run offline by default. Keep `AIDIR_LLM_LIVE_MODE=false` for deterministic mock/fallback output. To test real model calls, set the matching key and base URL, then enable live mode:

```bash
AIDIR_LLM_LIVE_MODE=true
OPENAI_API_KEY="..."
OPENAI_BASE_URL="https://api.openai.com/v1"
DEEPSEEK_API_KEY="..."
DEEPSEEK_BASE_URL="https://api.deepseek.com"
```

OpenAI uses `${OPENAI_BASE_URL}/responses`; DeepSeek uses `${DEEPSEEK_BASE_URL}/chat/completions`. Every call still records adapter mode, protocol, endpoint, response id, and warnings in `generation_run`.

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
