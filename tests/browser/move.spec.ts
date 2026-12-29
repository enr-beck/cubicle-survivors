/* The way from the old address to the new one, with the save. */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { BrowserContext, Page } from '@playwright/test';
import { LANGUAGES } from '../../src/i18n.ts';
import { expect, test } from './fixtures.ts';
import { DIST, TYPES } from './server.ts';

const ADDRESS = 'https://cubicle-survivors.softcapgames.com/';
const MOVE = `${DIST}-move`;
const { move } = LANGUAGES.de;
const KEY = 'k'.repeat(32);
/* As large as a career gets, the link has to carry it */
const round = { character: 'hero', place: 'office', day: 0, stress: 10, upgrades: 30, won: true };
const career = (money: number) =>
  JSON.stringify({
    money,
    rounds: Array.from({ length: 500 }, () => ({ ...round, daily: false })),
  });

const put = (page: Page, saved: Record<string, string>) =>
  page.evaluate((entries) => {
    for (const [k, value] of Object.entries(entries))
      localStorage.setItem('cubicle-survivors-' + k, value);
  }, saved);
const get = (page: Page, k: string) =>
  page.evaluate((k) => localStorage.getItem('cubicle-survivors-' + k), k);
const money = (page: Page) => page.evaluate(() => window.test.S.money);
/* window.test only exists with #test in the address, which the game leaves alone */
const openTest = async (page: Page) => {
  /* Firefox reports fonts that are still loading when the page is left */
  await expect(page.locator('#start')).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  await page.goto('about:blank');
  await page.goto(ADDRESS + '#test');
};
const pretendToBeInstalled = (context: BrowserContext) =>
  context.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (q) =>
      q.includes('standalone') ? ({ matches: true } as MediaQueryList) : real(q);
  });

/* The new address answers with the game that was just built */
test.beforeEach(async ({ page, server }) => {
  server.root = MOVE;
  /* A service worker would get past this and ask the real address */
  await page.addInitScript((origin) => {
    if (location.origin === origin)
      Object.defineProperty(Navigator.prototype, 'serviceWorker', { get: () => undefined });
  }, new URL(ADDRESS).origin);
  await page.route(`${ADDRESS}**`, async (route) => {
    const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    const body = await readFile(path.join(DIST, file)).catch(() => null);
    if (!body) return route.fulfill({ status: 404 });
    await route.fulfill({ body, contentType: TYPES[path.extname(file)] ?? 'text/plain' });
  });
});

test('The save comes along, and only once by itself', async ({ page, server }) => {
  await page.goto(server.url + 'icons/icon-192.png');
  await put(page, {
    career: career(1234),
    best: JSON.stringify({ t: 100, k: 5, won: false }),
    leaderboard: JSON.stringify({ key: KEY, name: 'Müller 7' }),
    settings: JSON.stringify({ music: 30 }),
    sound: '0',
    language: 'de',
  });
  await page.goto(server.url);
  await expect(page.locator('h1')).toHaveText(move.title);
  await page.locator('#go').click();
  await expect(page).toHaveURL(ADDRESS);
  await expect(page.locator('#start')).toBeVisible();
  expect(JSON.parse((await get(page, 'leaderboard'))!)).toEqual({ key: KEY, name: 'Müller 7' });
  expect(await get(page, 'sound')).toBe('0');
  expect(await get(page, 'career')).toBe(career(1234));
  await openTest(page);
  expect(await money(page)).toBe(1234);
  expect(await page.evaluate(() => window.test.S.rounds.length)).toBe(500);

  /* The old address now only shows the way */
  await page.goto(server.url);
  await expect(page.locator('#text')).toHaveText(move.moved);
  await expect(page.locator('#go')).toHaveAttribute('href', ADDRESS);
  await expect(page.locator('#again')).toHaveAttribute('href', /#save=/);
});

test('A career at the new address is only replaced on request', async ({ page, server }) => {
  await page.goto(ADDRESS);
  await put(page, { career: career(50), sound: '1' });
  await page.goto(server.url + 'icons/icon-192.png');
  await put(page, { career: career(900), sound: '0' });

  const answer = async (accept: boolean, link: string) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toBe(move.replace);
      await (accept ? dialog.accept() : dialog.dismiss());
    });
    await page.goto(server.url);
    await page.locator(link).click();
    await expect(page).toHaveURL(ADDRESS);
    await openTest(page);
    return money(page);
  };
  expect(await answer(false, '#go')).toBe(50);
  expect(await answer(true, '#again')).toBe(900);
  expect(await get(page, 'sound')).toBe('1');
});

test('Whoever has not played goes straight to the game', async ({ page, server }) => {
  await page.goto(server.url);
  await expect(page).toHaveURL(ADDRESS);
  await expect(page.locator('#start')).toBeVisible();
});

test('A damaged or forged link changes nothing', async ({ page }) => {
  const forged = Buffer.from(
    JSON.stringify({ language: 'xx', sound: '<b>', career: '{"money":"<b>"}', leaderboard: 5 }),
  ).toString('base64url');
  for (const code of ['abc', 'bnVsbA', forged]) {
    await page.goto('about:blank');
    await page.goto(`${ADDRESS}#save=${code}`);
    await expect(page).toHaveURL(ADDRESS);
    await expect(page.locator('#start')).toBeVisible();
    for (const k of ['career', 'language', 'sound', 'leaderboard'])
      expect(await get(page, k)).toBeNull();
  }
});

test('The installed app gets rid of its old copy and explains the move', async ({
  page,
  context,
  server,
}) => {
  await pretendToBeInstalled(context);
  server.root = DIST;
  await page.goto(server.url);
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  server.root = MOVE;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.locator('#update')).toBeVisible();
  await page.locator('#reload').click();
  await expect(page.locator('h1')).toHaveText(move.title);
  await expect(page.locator('#text')).toHaveText(move.fresh);
  await expect.poll(() => page.evaluate(() => caches.keys())).toEqual([]);
});

for (const [language, { move }] of Object.entries(LANGUAGES))
  test(`The page about the move fits in the language ${language}, and its legal links open outside`, async ({
    page,
    context,
    server,
  }) => {
    await context.route('https://www.softcapgames.com/**', (route) =>
      route.fulfill({ body: 'Soft Cap Games' }),
    );
    await page.goto(server.url + 'icons/icon-192.png');
    await put(page, { career: career(10), language });
    await page.goto(server.url);
    await expect(page.locator('h1')).toHaveText(move.title);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    for (const name of ['imprint', 'privacy']) {
      const popup = page.waitForEvent('popup');
      await page.locator('#' + name).click();
      const website = await popup;
      await expect(website).toHaveURL(
        `https://www.softcapgames.com/${language === 'de' ? 'de' : 'en'}/${name}/`,
      );
      await website.close();
    }
    await expect(page).toHaveURL(server.url);
  });
