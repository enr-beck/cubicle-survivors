/* Installed app: starting without a network and switching to a new version. */
import { cp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures.ts';
import { findTextProblems } from './readability.ts';
import { DIST } from './server.ts';

const waitForWorker = (page: Page) =>
  page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
/* This is how the browser reports that the app comes back from the background */
const comeBack = (page: Page) =>
  page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

/* Copy of the build that differs in title and version */
async function buildNewVersion(folder: string) {
  await cp(DIST, folder, { recursive: true });
  const replace = async (name: string, search: RegExp, replacement: string) => {
    const file = path.join(folder, name);
    const source = await readFile(file, 'utf8');
    expect(source).toMatch(search);
    await writeFile(file, source.replace(search, replacement));
  };
  await replace('index.html', /<title>.*<\/title>/, '<title>New version</title>');
  await replace('index.html', /name="version" content="\w+"/, 'name="version" content="new"');
  await replace('service-worker.js', /^const VERSION = .*;/, 'const VERSION = "new";');
}

test('App starts without a network and takes over a new version', async ({
  page,
  server,
  press,
  browserName,
}, testInfo) => {
  await page.goto(server.url);
  await waitForWorker(page);

  server.online = false;
  await page.reload();
  await press(page.locator('#start'));
  await expect(page.locator('#clock')).toHaveText('09:01');

  /* A page that WebKit has started without a network sometimes finds no new version until it is loaded again,
     see "Still to be checked" in planning/backlog.md */
  if (browserName === 'webkit') {
    server.online = true;
    await page.reload();
    await press(page.locator('#start'));
    await expect(page.locator('#clock')).toHaveText('09:01');
  }

  /* A new version appears during the run: it is loaded, but the run goes on */
  const newVersion = testInfo.outputPath('new-version');
  await buildNewVersion(newVersion);
  server.root = newVersion;
  server.online = true;
  await comeBack(page);
  await expect
    .poll(() => page.evaluate(() => caches.keys()))
    .toEqual(['cubicle-survivors-files-new']);
  await waitForWorker(page);
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page).not.toHaveTitle('New version');

  /* The notice about reloading waits for the end of the run, also in the pause menu */
  const notice = page.locator('#update');
  await press(page.locator('#pau'));
  await expect(page.locator('#pause')).toBeVisible();
  await expect(notice).toBeHidden();
  await press(page.locator('#quit'));
  await expect(notice).toBeVisible();
  /* The button only reacts after a moment */
  await page.locator('#reload').click({ trial: true });
  expect(await page.evaluate(findTextProblems, '#update')).toEqual([]);

  /* It stays on the other screens and does not cover them */
  await press(page.locator('#end .toshop'));
  await press(page.locator('#back'));
  const [bar, title] = [await notice.boundingBox(), await page.locator('#title').boundingBox()];
  expect(title!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height);
  await comeBack(page);
  await expect(page).not.toHaveTitle('New version');
  await press(page.locator('#reload'));
  await expect(page).toHaveTitle('New version');
  await expect(page.locator('#start')).toBeVisible();
  await expect(notice).toBeHidden();

  /* and after that it also works without a network */
  server.online = false;
  await page.reload();
  await expect(page).toHaveTitle('New version');
  await expect(page.locator('#start')).toBeVisible();
});

test('Notice about a new version appears by itself and can be reached with the controller', async ({
  page,
  server,
}, testInfo) => {
  await page.clock.install();
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0] } as typeof window.pad;
    pad.buttons = Array.from({ length: 17 }, () => ({ pressed: false }));
    navigator.getGamepads = () => [pad as unknown as Gamepad];
    window.pad = pad;
  });
  await page.goto(server.url);
  await waitForWorker(page);
  const notice = page.locator('#update');
  await expect(notice).toBeHidden();

  /* The game stays open and checks regularly */
  const newVersion = testInfo.outputPath('new-version');
  await buildNewVersion(newVersion);
  server.root = newVersion;
  await page.clock.fastForward('05:01');
  await expect(notice).toBeVisible();

  /* The controller leads up to the notice */
  const tap = async (button: number) => {
    for (const pressed of [true, false]) {
      await page.evaluate(([i, on]) => (window.pad.buttons[i]!.pressed = on), [
        button,
        pressed,
      ] as const);
      await page.clock.runFor(100);
    }
  };
  const UP = 12,
    A = 0;
  for (let i = 0; i < 12; i++) {
    if (await page.locator('#reload').evaluate((b) => b === document.activeElement)) break;
    await tap(UP);
  }
  await expect(page.locator('#reload')).toBeFocused();
  await tap(A).catch(() => {}); /* the page reloads here */
  await expect(page).toHaveTitle('New version');
  await expect(notice).toBeHidden();
});

test('Loading the new version directly shows no notice', async ({ page, server }, testInfo) => {
  await page.goto(server.url);
  await waitForWorker(page);
  const newVersion = testInfo.outputPath('new-version');
  await buildNewVersion(newVersion);
  server.root = newVersion;
  /* The page comes fresh from the network, the service worker only catches up afterwards */
  await page.reload();
  await expect(page).toHaveTitle('New version');
  await expect
    .poll(() => page.evaluate(() => caches.keys()))
    .toEqual(['cubicle-survivors-files-new']);
  await waitForWorker(page);
  await expect(page.locator('#update')).toBeHidden();
});

test('The licenses of all fonts come with the game', async ({ page, server }) => {
  await page.goto(server.url);
  const families = await page.evaluate(() => [
    ...new Set([...document.fonts].map((font) => font.family.replace(/["']/g, ''))),
  ]);
  expect(families.length).toBeGreaterThan(0);
  const response = await page.request.get(new URL('licenses/fonts.txt', server.url).href);
  expect(response.ok()).toBe(true);
  const parts = (await response.text()).split(/^={80}$/m);
  for (const family of families) {
    const name = '@fontsource/' + family.toLowerCase().replaceAll(' ', '-');
    const part = parts.find((text) => text.trim().startsWith(name + '\n'));
    expect(part, name).toMatch(/^Copyright .+/m);
    expect(part, name).toContain('SIL OPEN FONT LICENSE Version 1.1');
  }
});
