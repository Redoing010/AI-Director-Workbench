import { describe, expect, it, vi } from 'vitest';
import { createRuntimeServerOptions, shouldUsePrismaRuntime } from '../src/runtime';

describe('API runtime server options', () => {
  it('keeps partial Prisma runtime disabled when only DATABASE_URL is configured', () => {
    const createPrisma = vi.fn();

    const runtime = createRuntimeServerOptions(
      {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/aidir',
        AIDIR_DATA_DIR: '/var/lib/aidir'
      },
      createPrisma
    );

    expect(createPrisma).not.toHaveBeenCalled();
    expect(runtime.prisma).toBeNull();
    expect(runtime.options).toEqual({ dataDir: '/var/lib/aidir' });
  });

  it('passes a Prisma client to createServer only when Phase 2 Prisma runtime is explicitly enabled', () => {
    const prisma = { $disconnect: vi.fn() };
    const createPrisma = vi.fn(() => prisma);

    const runtime = createRuntimeServerOptions(
      {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/aidir',
        AIDIR_DATA_DIR: '/var/lib/aidir',
        AIDIR_ENABLE_PRISMA_RUNTIME: 'true'
      },
      createPrisma
    );

    expect(createPrisma).toHaveBeenCalledTimes(1);
    expect(runtime.prisma).toBe(prisma);
    expect(runtime.options).toMatchObject({
      dataDir: '/var/lib/aidir',
      prisma
    });
  });

  it('keeps Phase 2 Prisma runtime disabled without DATABASE_URL even if explicitly requested', () => {
    const createPrisma = vi.fn();

    const runtime = createRuntimeServerOptions(
      { AIDIR_DATA_DIR: '/var/lib/aidir', AIDIR_ENABLE_PRISMA_RUNTIME: 'true' },
      createPrisma
    );

    expect(createPrisma).not.toHaveBeenCalled();
    expect(runtime.prisma).toBeNull();
    expect(runtime.options).toEqual({ dataDir: '/var/lib/aidir' });
  });

  it('allows deployment smoke tests to disable Prisma runtime explicitly', () => {
    const createPrisma = vi.fn();

    const runtime = createRuntimeServerOptions(
      {
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/aidir',
        AIDIR_ENABLE_PRISMA_RUNTIME: 'true',
        AIDIR_DISABLE_PRISMA_RUNTIME: 'true'
      },
      createPrisma
    );

    expect(
      shouldUsePrismaRuntime({
        DATABASE_URL: 'postgresql://db',
        AIDIR_ENABLE_PRISMA_RUNTIME: 'true',
        AIDIR_DISABLE_PRISMA_RUNTIME: 'true'
      })
    ).toBe(false);
    expect(createPrisma).not.toHaveBeenCalled();
    expect(runtime.prisma).toBeNull();
    expect(runtime.options).toEqual({});
  });
});
