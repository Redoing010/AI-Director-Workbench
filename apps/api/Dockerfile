FROM node:22-alpine

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/core/package.json packages/core/package.json
COPY apps/api/package.json apps/api/package.json

RUN pnpm install --frozen-lockfile

COPY packages/core packages/core
COPY apps/api apps/api

ENV API_PORT=4000
EXPOSE 4000

CMD ["pnpm", "--filter", "@aidir/api", "exec", "tsx", "src/index.ts"]
