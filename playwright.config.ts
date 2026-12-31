/* Browser tests: npm run test:browser builds the game and checks exactly this build. */
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  /* On GitHub, the results are also on the page of the run. */
  reporter: process.env.CI ? [['list'], ['github'], ['./tests/browser/summary.ts']] : 'list',
  /* the game starts in the language of the browser, the tests expect German */
  use: { locale: 'de-DE', trace: 'on-first-retry', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    /* narrower than the real device, because that is where texts stop fitting first */
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
  ],
});
