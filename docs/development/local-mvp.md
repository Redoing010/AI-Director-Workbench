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
