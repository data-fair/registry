import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

export default defineConfig({
  testDir: './tests',
  // the test accounts in simple-directory, before the spec files (which log in at import time) are loaded
  globalSetup: './tests/global-setup.ts',
  // api and e2e tests share the dev env state (one clean wipes the whole test sub-space): one worker
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  // a flake must not cost a full re-run
  retries: process.env.CI ? 1 : 0,
  // the json report keeps the per-test durations of the last run, used to size the smoke set;
  // on a failure: npx playwright show-trace test-results/<test>/trace.zip
  reporter: [['dot'], ['json', { outputFile: 'dev/logs/test-timings.json' }]],

  use: {
    baseURL: `http://${process.env.DEV_HOST}:${process.env.NGINX_PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'state-setup',
      testMatch: /state-setup\.ts/,
      teardown: 'state-teardown',
    },
    {
      name: 'state-teardown',
      testMatch: /state-teardown\.ts/,
    },
    {
      name: 'unit',
      testMatch: /.*\.unit\.spec\.ts/,
    },
    {
      name: 'api',
      testMatch: /.*\.api\.spec\.ts/,
      dependencies: ['state-setup'],
    },
    {
      name: 'e2e',
      testMatch: /.*\.e2e\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['state-setup'],
    },
  ],
})
