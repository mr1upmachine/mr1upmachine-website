import { defineConfig, devices } from '@playwright/test';

const PORT = 4322;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'en-US',
    timezoneId: 'America/New_York',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // The built site, as it's deployed, reading the fixtures in e2e/fixtures from a local KV of its own.
  webServer: {
    command: 'npm run test:e2e:serve',
    url: `http://localhost:${PORT}`,
    env: { KV_STATE_DIR: '.cloudflare/e2e-state' },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
