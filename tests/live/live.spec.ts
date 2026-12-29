/* Looks at the game as it is published: does it load completely and start without errors? */
import { test, expect } from '@playwright/test';

const URL = process.env.LIVE_URL || 'https://cubicle-survivors.softcapgames.com/';

test('The published game loads and starts a run without errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('requestfailed', (r) => problems.push(`${r.url()}: ${r.failure()?.errorText}`));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.url()}: HTTP ${r.status()}`));

  await page.goto(URL + '#test');
  await expect(page.locator('meta[name=version]')).toHaveAttribute('content', /^\w{12}$/);
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  await page.locator('#start').click();
  await expect(page.locator('#title')).toBeHidden();
  /* one second of play is one minute on the clock */
  await expect(page.locator('#clock')).toHaveText('09:05', { timeout: 20_000 });

  /* and it gets to the result */
  await page.evaluate(() => window.test.finish(false));
  await expect(page.locator('#end')).toBeVisible();
  expect(problems).toEqual([]);
});
