// Playwright configuration for the end-to-end tests.
//
// The tests expect the system to be running already (frontend and backend,
// with the Firestore Emulator and the seeded admin). They do not start it.
// All addresses and the admin login can be changed with environment variables,
// so the same tests can run locally, in Docker Compose or against a deployed system.

const { defineConfig, devices } = require('@playwright/test');

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  // The tests share one database and create their own users, so run them one by one.
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    // Desktop layout (the screens have separate desktop and mobile layouts).
    viewport: { width: 1280, height: 800 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } }],
});
