// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('web api client runtime base URL', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('uses API_INTERNAL_BASE_URL for server-side requests inside Docker Compose', async () => {
    vi.stubEnv('API_INTERNAL_BASE_URL', 'http://api:4000');
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'http://localhost:4000');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([{ providerId: 'mock' }]), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      })
    );
    const { apiGet } = await import('../src/lib/api');

    await apiGet('/api/model-profiles');

    expect(fetchMock).toHaveBeenCalledWith(
      'http://api:4000/api/model-profiles',
      expect.objectContaining({ cache: 'no-store' })
    );
  });
});
