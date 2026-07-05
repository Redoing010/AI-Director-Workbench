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

The MVP keeps direct image and video generation out of scope. External model keys are reserved for future provider adapters, and every future provider call should create a generation run before persistence.
