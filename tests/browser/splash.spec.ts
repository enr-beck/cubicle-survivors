/* The logo of Soft Cap Games before the start screen. In all other tests it stays away, because the browser is controlled. */
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures.ts';

/* How a page is loaded, for the first time or again */
type Load = (options?: Parameters<Page['reload']>[0]) => Promise<unknown>;

/* The first moment of the logo cannot be skipped */
const LOCKED = 400;
/* Long before the logo would end by itself */
const SKIPPED = { timeout: 1500 };

const splash = (page: Page) => page.locator('#softcap-splash');
const soundOn = (page: Page) => page.locator('#soundSwitch [data-value=on]');
const ended = (page: Page) => page.evaluate(() => window.softCapSplash!.done);

async function appears(page: Page, load: Load) {
  await load({ waitUntil: 'commit' });
  await expect(splash(page)).toBeVisible();
}
const again = (page: Page) => async (options?: Parameters<Page['reload']>[0]) => {
  await page.evaluate(() => sessionStorage.clear());
  await page.reload(options);
};

test.beforeEach(({ page }) =>
  page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false })),
);

test('The logo covers the page, ends by itself and does not come back after a reload', async ({
  page,
  server,
}) => {
  await appears(page, (options) => page.goto(server.url, options));
  /* nothing of the game lies on top of it, in no corner and not in the middle */
  const covered = await page.evaluate(() =>
    [0.02, 0.5, 0.98].every((x) =>
      [0.02, 0.5, 0.98].every(
        (y) => document.elementFromPoint(innerWidth * x, innerHeight * y)?.id === 'softcap-splash',
      ),
    ),
  );
  expect(covered).toBe(true);
  await expect(splash(page)).toHaveCount(0, { timeout: 10_000 });
  await expect(page.locator('#title')).toBeVisible();

  await page.reload();
  expect(await page.evaluate(() => window.softCapSplash!.active)).toBe(false);
  await expect(splash(page)).toHaveCount(0);
});

test('A key skips the logo without reaching the game', async ({ page, server }) => {
  await appears(page, (options) => page.goto(server.url, options));
  await page.waitForLoadState();
  await page.waitForTimeout(LOCKED);
  await expect(soundOn(page)).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('m');
  await expect(splash(page)).toHaveCount(0, SKIPPED);
  await ended(page);
  await expect(soundOn(page)).toHaveAttribute('aria-pressed', 'true');
  /* afterwards the same key belongs to the game */
  await page.keyboard.press('m');
  await expect(soundOn(page)).toHaveAttribute('aria-pressed', 'false');
});

test('A click or tap skips the logo without reaching the button below', async ({
  page,
  server,
  hasTouch,
}) => {
  await appears(page, (options) => page.goto(server.url, options));
  await page.waitForLoadState();
  await page.waitForTimeout(LOCKED);
  const box = await page.locator('#start').boundingBox();
  const point: [number, number] = [box!.x + box!.width / 2, box!.y + box!.height / 2];
  const press = () => (hasTouch ? page.touchscreen.tap(...point) : page.mouse.click(...point));
  await press();
  /* the second one hits the logo while it fades */
  await press();
  await expect(splash(page)).toHaveCount(0, SKIPPED);
  await ended(page);
  await expect(page.locator('#title')).toBeVisible();
  await press();
  await expect(page.locator('#hud')).toBeVisible();
});

test('A controller button skips the logo without reaching the game', async ({ page, server }) => {
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0] } as typeof window.pad;
    pad.buttons = Array.from({ length: 17 }, () => ({ pressed: false }));
    window.pad = pad;
    navigator.getGamepads = () => [pad as unknown as Gamepad];
  });
  const hold = (pressed: boolean) =>
    page.evaluate((on) => (window.pad.buttons[0]!.pressed = on), pressed);
  await appears(page, (options) => page.goto(server.url, options));
  await page.waitForLoadState();
  await page.waitForTimeout(LOCKED);
  await hold(true);
  await expect(splash(page)).toHaveCount(0, SKIPPED);
  /* still held: the game must not take it for a new press */
  await page.waitForTimeout(200);
  await hold(false);
  await ended(page);
  await page.waitForTimeout(200);
  await expect(page.locator('#title')).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/controller/);
  /* afterwards the same button belongs to the game */
  await hold(true);
  await expect(page.locator('html')).toHaveClass(/controller/);
});

test('The logo is part of the offline copy', async ({ page, server }) => {
  await page.goto(server.url);
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  await ended(page);
  server.online = false;
  await appears(page, again(page));
  await ended(page);
  await expect(page.locator('#start')).toBeVisible();
});
