import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:3209',
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: [
    {
      command:
        'API_PORT=3211 AIDIR_DATA_DIR=/private/tmp/aidir-e2e-api-data pnpm --filter @aidir/api dev',
      url: 'http://127.0.0.1:3211/health',
      reuseExistingServer: false,
      timeout: 120000
    },
    {
      command:
        'NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3211 API_INTERNAL_BASE_URL=http://127.0.0.1:3211 pnpm exec next dev -H 127.0.0.1 -p 3209',
      url: 'http://127.0.0.1:3209',
      reuseExistingServer: false,
      timeout: 120000
    }
  ]
});
