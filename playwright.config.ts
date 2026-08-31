import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

// Runs against the real Vite dev server + the real .NET API + SQL Server —
// no mocks. See e2e/README.md for the seed data this suite depends on.
export default defineConfig({
  testDir: './e2e',
  globalSetup: fileURLToPath(new URL('./e2e/global-setup.ts', import.meta.url)),
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: false, // tests share seeded state and run role journeys in a specific order
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
