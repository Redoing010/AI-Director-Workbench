import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('prisma schema', () => {
  const schema = readFileSync('apps/api/prisma/schema.prisma', 'utf8');

  it('contains the P0 governance entities', () => {
    expect(schema).toContain('model GenerationRun');
    expect(schema).toContain('model Job');
    expect(schema).toContain('model QaReport');
    expect(schema).toContain('model Version');
    expect(schema).toContain('model FieldLock');
  });
});
