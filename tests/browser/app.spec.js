/* Installierte App: Start ohne Netz und Wechsel auf eine neue Version. */
import { cp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from './fixtures.js';
import { findTextProblems } from './readability.js';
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
  await replace('index.html', /name="version" content="\w+"/, 'name="version" content="new"');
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

  /* Der Hinweis zum Neuladen wartet das Ende der Runde ab, auch in der Pause */
  const notice = page.locator('#update');
  await press(page.locator('#pau'));
  await expect(page.locator('#pause')).toBeVisible();
  await expect(notice).toBeHidden();
  await press(page.locator('#quit'));
  await expect(notice).toBeVisible();
  /* Der Knopf nimmt erst nach einem Moment etwas an */
  await page.locator('#reload').click({ trial: true });
  expect(await page.evaluate(findTextProblems, '#update')).toEqual([]);

  /* Er bleibt auf den anderen Bildschirmen und verdeckt sie nicht */
  await press(page.locator('#end .toshop'));
  await press(page.locator('#back'));
  const [bar, title] = [await notice.boundingBox(), await page.locator('#title').boundingBox()];
  expect(title.y).toBeGreaterThanOrEqual(bar.y + bar.height);
  await comeBack(page);
  await expect(page).not.toHaveTitle('Neue Version');
  await press(page.locator('#reload'));
  await expect(page).toHaveTitle('Neue Version');
  await expect(page.locator('#start')).toBeVisible();
  await expect(notice).toBeHidden();

  /* und gilt danach auch ohne Netz */
  server.online = false;
  await page.reload();
  await expect(page).toHaveTitle('Neue Version');
  await expect(page.locator('#start')).toBeVisible();
});

test('Hinweis auf eine neue Version erscheint von selbst und ist mit dem Controller erreichbar', async ({
  page,
  server,
}, testInfo) => {
  await page.clock.install();
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0] };
    pad.buttons = Array.from({ length: 17 }, () => ({ pressed: false }));
    navigator.getGamepads = () => [pad];
    window.pad = pad;
  });
  await page.goto(server.url);
  await waitForWorker(page);
  const notice = page.locator('#update');
  await expect(notice).toBeHidden();

  /* Das Spiel bleibt offen und sieht regelmäßig nach */
  const newVersion = testInfo.outputPath('new-version');
  await buildNewVersion(newVersion);
  server.root = newVersion;
  await page.clock.fastForward('05:01');
  await expect(notice).toBeVisible();

  /* Mit dem Controller geht es nach oben zum Hinweis */
  const tap = async (button) => {
    for (const pressed of [true, false]) {
      await page.evaluate(([i, on]) => (window.pad.buttons[i].pressed = on), [button, pressed]);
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
  await tap(A).catch(() => {}); /* die Seite lädt dabei neu */
  await expect(page).toHaveTitle('Neue Version');
  await expect(notice).toBeHidden();
});

test('Wer schon die neue Version lädt, bekommt keinen Hinweis', async ({
  page,
  server,
}, testInfo) => {
  await page.goto(server.url);
  await waitForWorker(page);
  const newVersion = testInfo.outputPath('new-version');
  await buildNewVersion(newVersion);
  server.root = newVersion;
  /* Die Seite kommt neu aus dem Netz, der Service Worker zieht erst danach nach */
  await page.reload();
  await expect(page).toHaveTitle('Neue Version');
  await expect
    .poll(() => page.evaluate(() => caches.keys()))
    .toEqual(['cubicle-survivors-files-new']);
  await waitForWorker(page);
  await expect(page.locator('#update')).toBeHidden();
});
