import { defineConfig, devices } from '@playwright/test';

const liveBaseURL = process.env.AI103_LIVE_BASE_URL;

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.ts',
  timeout: 60_000,
  use: { ...devices['Desktop Chrome'], baseURL: liveBaseURL || 'http://127.0.0.1:4189/azure-ai103-academy-demo/', trace: 'retain-on-failure' },
  webServer: liveBaseURL ? undefined : {
    command: 'npm run preview -- --port 4189 --strictPort',
    url: 'http://127.0.0.1:4189/azure-ai103-academy-demo/',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
