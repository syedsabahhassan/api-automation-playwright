import { defineConfig } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config({ path: `.env.${process.env.NODE_ENV || 'local'}` });

// Defaults point at the bundled mock server, so `npx playwright test` works out of the box.
// Override them in .env.local (see .env.local.example) or in the shell to target a real API.
process.env.BASE_URL ||= 'http://localhost:3000';
process.env.CLIENT_ID ||= 'test-client-id';
process.env.CLIENT_SECRET ||= 'test-client-secret';

const useMockServer = /localhost|127\.0\.0\.1/.test(process.env.BASE_URL);

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : undefined,
  fullyParallel: true,

  reporter: process.env.CI
    ? [
        ['junit', { outputFile: 'test-results/results.xml' }],
        ['html', { outputFolder: 'playwright-report', open: 'never' }],
        ['list'],
      ]
    : [['html', { open: 'on-failure' }], ['list']],

  use: {
    baseURL: process.env.BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'x-api-version': '1.0',
    },
    ignoreHTTPSErrors: true,
    trace: 'on-first-retry',
  },

  // Start the mock API automatically when testing locally; reuse it if it is already running.
  webServer: useMockServer
    ? {
        command: 'node mock-server/server.js',
        url: `${process.env.BASE_URL}/health`,
        reuseExistingServer: true,
        timeout: 15_000,
      }
    : undefined,

  projects: [
    {
      name: 'smoke',
      grep: /@smoke/,
    },
    {
      name: 'regression',
      grep: /@regression/,
    },
    {
      name: 'contract',
      grep: /@contract/,
    },
  ],
});
