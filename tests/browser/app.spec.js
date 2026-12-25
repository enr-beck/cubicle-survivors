/* Installierte App: Start ohne Netz und Wechsel auf eine neue Version. */
import { cp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from './fixtures.js';
import { DIST } from './server.js';

const waitForWorker = (page) =>
  page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
/* So meldet der Browser, dass die App aus dem Hintergrund zurückkommt */
const comeBack = (page) =>
  page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

/* Kopie des Builds, die sich in Titel und Version unterscheidet */
async function buildNewVersion(folder) {
  await cp(DIST, folder, { recursive: true });
  const replace = async (name, search, replacement) => {
    const file = path.join(folder, name);
    const source = await readFile(file, 'utf8');
    expect(source).toMatch(search);
    await writeFile(file, source.replace(search, replacement));
  };
  await replace('index.html', /<title>.*<\/title>/, '<title>Neue Version</title>');
  await replace('service-worker.js', /^const VERSION = .*;/, 'const VERSION = "new";');
}

test('App startet ohne Netz und übernimmt eine neue Version', async ({
  page,
  server,
  press,
}, testInfo) => {
  await page.goto(server.url);
  await waitForWorker(page);

  server.online = false;
  await page.reload();
  await press(page.locator('#start'));
  await expect(page.locator('#clock')).toHaveText('09:01');

  /* Neue Version erscheint während der Runde: Sie wird geladen, die Runde läuft aber weiter */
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
  await expect(page).not.toHaveTitle('Neue Version');

  /* Auf dem Startbildschirm kommt sie bei der nächsten Rückkehr */
  await press(page.locator('#pau'));
  await press(page.locator('#quit'));
  await press(page.locator('#end .toshop'));
  await press(page.locator('#back'));
  await comeBack(page);
  await expect(page).toHaveTitle('Neue Version');

  /* und gilt danach auch ohne Netz */
  server.online = false;
  await page.reload();
  await expect(page).toHaveTitle('Neue Version');
  await expect(page.locator('#start')).toBeVisible();
});
