/* The logo of Soft Cap Games before the start screen. In all other tests it stays away, because the browser is controlled. */
import { test, expect } from './fixtures.js';

const splash = (page) => page.locator('#softcap-splash');
const visitAsPlayer = async ({ page, server }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'webdriver', { get: () => false }),
  );
  await page.goto(server.url);
};

test('The logo runs once per session and ends by itself', async ({ page, server }) => {
  await visitAsPlayer({ page, server });
  await expect(splash(page)).toBeVisible();
  await expect(splash(page)).toHaveCount(0);
  await page.reload();
  await page.evaluate(() => window.softCapSplash.done);
  await expect(splash(page)).toHaveCount(0);
});

test('Keys and buttons skip the logo without reaching the game', async ({ page, server }) => {
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0] };
    pad.buttons = Array.from({ length: 17 }, () => ({ pressed: false }));
    window.pad = pad;
    navigator.getGamepads = () => [pad];
  });
  await visitAsPlayer({ page, server });
  /* the first moment is locked */
  await page.waitForTimeout(500);
  await page.evaluate(() => (window.pad.buttons[0].pressed = true));
  await expect(splash(page)).toHaveCount(0, { timeout: 1500 });
  /* still held: the game must not take it for a new press */
  await page.waitForTimeout(200);
  await page.evaluate(() => (window.pad.buttons[0].pressed = false));
  await page.evaluate(() => window.softCapSplash.done);
  await expect(page.locator('#title')).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/controller/);

  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
  await expect(splash(page)).toHaveCount(0, { timeout: 1500 });
  await expect(page.locator('#title')).toBeVisible();
});
