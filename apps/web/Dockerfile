FROM node:22-alpine

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/core/package.json packages/core/package.json
COPY apps/web/package.json apps/web/package.json

RUN pnpm install --frozen-lockfile

COPY packages/core packages/core
COPY apps/web apps/web

ARG NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
ARG API_INTERNAL_BASE_URL=http://api:4000
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
ENV API_INTERNAL_BASE_URL=$API_INTERNAL_BASE_URL

RUN pnpm --filter @aidir/web build

EXPOSE 3000

CMD ["pnpm", "--filter", "@aidir/web", "exec", "next", "start", "-p", "3000"]
