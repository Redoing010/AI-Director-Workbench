import { PrismaClient } from '@prisma/client';

export function createDb() {
  return new PrismaClient();
}

export type DbClient = ReturnType<typeof createDb>;
