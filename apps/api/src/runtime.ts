import { createDb } from './db';
import type { ServerOptions } from './server';

export type RuntimeEnv = Record<string, string | undefined>;

type RuntimePrismaClient = NonNullable<ServerOptions['prisma']> & {
  $disconnect?: () => Promise<void> | void;
};

export type RuntimeServerOptions = {
  options: ServerOptions;
  prisma: RuntimePrismaClient | null;
};

export function shouldUsePrismaRuntime(env: RuntimeEnv): boolean {
  return (
    Boolean(env.DATABASE_URL?.trim()) &&
    env.AIDIR_ENABLE_PRISMA_RUNTIME?.toLowerCase() === 'true' &&
    env.AIDIR_DISABLE_PRISMA_RUNTIME?.toLowerCase() !== 'true'
  );
}

export function createRuntimeServerOptions(
  env: RuntimeEnv = process.env,
  createPrismaClient: () => unknown = createDb
): RuntimeServerOptions {
  const options: ServerOptions = {};

  if (env.AIDIR_DATA_DIR) {
    options.dataDir = env.AIDIR_DATA_DIR;
  }

  if (!shouldUsePrismaRuntime(env)) {
    return { options, prisma: null };
  }

  const prisma = createPrismaClient() as RuntimePrismaClient;
  options.prisma = prisma;

  return { options, prisma };
}
