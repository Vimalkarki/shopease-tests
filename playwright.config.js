const { defineConfig, devices } = require('@playwright/test');
const { defineBddConfig } = require('playwright-bdd');
const env = require('./config/env');

const ALL = process.env.ALL_BROWSERS === '1';
const CI = !!process.env.CI;

// Gherkin feature files + step definitions + fixtures -> generated Playwright specs in .features-gen
const bddDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['steps/**/*.js', 'fixtures/index.js']
});

// Chromium on every run. Firefox, WebKit and mobile emulation only when ALL_BROWSERS=1 (nightly / pre-release).
const browsers = [{ name: 'chromium', use: devices['Desktop Chrome'], core: false }];
if (ALL) {
  browsers.push(
    { name: 'firefox', use: devices['Desktop Firefox'], core: false },
    { name: 'webkit', use: devices['Desktop Safari'], core: false },
    { name: 'pixel', use: devices['Pixel 7'], core: true },
    { name: 'iphone', use: devices['iPhone 14'], core: true }
  );
}
// Mobile projects run only smoke / core flows (Test Plan 3.2)
const coreOnly = /@smoke|@core/;

const projects = browsers.flatMap(b => [
  { name: b.name, testDir: './tests', use: b.use, ...(b.core ? { grep: coreOnly } : {}) },
  { name: `bdd-${b.name}`, testDir: bddDir, use: b.use, ...(b.core ? { grep: coreOnly } : {}) }
]);

module.exports = defineConfig({
  projects,
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0, // 1 retry in CI; a test passing only on retry is reported as flaky
  workers: CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: CI
    ? [['github'], ['html', { open: 'never' }], ['allure-playwright', { resultsDir: 'allure-results' }]]
    : [['list'], ['html', { open: 'never' }], ['allure-playwright', { resultsDir: 'allure-results' }]],
  use: {
    baseURL: env.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: { slowMo: process.env.SLOWMO ? Number(process.env.SLOWMO) : 0 },
    headed: process.env.HEADED === '1',
    video: 'off'
  },
  // Locally, start the app automatically. In CI the workflow starts it, and qa/staging are already running.
  webServer: env.name === 'local' ? {
    command: 'node server.js',
    cwd: '..',
    url: `${env.baseURL}/api/version`,
    reuseExistingServer: !CI,
    timeout: 30_000,
    env: { APP_ENV: 'local', PORT: '3000' }
  } : undefined
});
