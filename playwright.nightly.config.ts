/* Browser tests that only run at night (.github/workflows/nightly.yml): the tests from playwright.config.js in Firefox
   and WebKit, the engine of Safari and the iPhone, and a look at the published game.
   npx playwright install firefox webkit
   npm run build && npx playwright test --config playwright.nightly.config.js [--project=firefox] */
import { defineConfig, devices } from '@playwright/test';
import config from './playwright.config.js';

export default defineConfig({
  ...config,
  /* WebKit draws several times slower than Chromium without a graphics card, and nobody waits for the result at night */
  timeout: 90_000,
  expect: { timeout: 15_000 },
  projects: [
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    /* sharp screens have up to nine times as many pixels, far too many to draw without a graphics card */
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        deviceScaleFactor: 1,
        /* fewer pixels to draw, but still the layout for the desktop */
        viewport: { width: 1100, height: 640 },
      },
    },
    { name: 'iphone', use: { ...devices['iPhone 15'], deviceScaleFactor: 1 } },
    /* the network can fail for a moment */
    { name: 'live', testDir: 'tests/live', retries: 2, use: { ...devices['Desktop Chrome'] } },
  ],
});
