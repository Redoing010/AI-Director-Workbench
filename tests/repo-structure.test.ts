import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('workspace scaffold', () => {
  it('defines the root workspace files', () => {
    expect(existsSync('package.json')).toBe(true);
    expect(existsSync('pnpm-workspace.yaml')).toBe(true);
    expect(existsSync('tsconfig.base.json')).toBe(true);
    expect(existsSync('docker-compose.yml')).toBe(true);
  });
});
