import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('workspace scaffold', () => {
  it('defines the root workspace files', () => {
    expect(existsSync('package.json')).toBe(true);
    expect(existsSync('pnpm-workspace.yaml')).toBe(true);
    expect(existsSync('tsconfig.base.json')).toBe(true);
    expect(existsSync('docker-compose.yml')).toBe(true);
  });

  it('packages the web and api app services for local and Aliyun Docker Compose runtime', () => {
    const compose = readFileSync('docker-compose.yml', 'utf8');

    expect(compose).toContain('api:');
    expect(compose).toContain('web:');
    expect(compose).toContain('postgres:');
    expect(compose).toContain('apps/api/Dockerfile');
    expect(compose).toContain('apps/web/Dockerfile');
    expect(compose).toContain('NEXT_PUBLIC_API_BASE_URL');
    expect(compose).toContain('DATABASE_URL');
    expect(existsSync('apps/api/Dockerfile')).toBe(true);
    expect(existsSync('apps/web/Dockerfile')).toBe(true);
    expect(existsSync('.dockerignore')).toBe(true);
  });
});
