/* Leaderboard of the daily shift, with the real service from server/ and a clock of its own. */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createApp } from '../../server/app.js';
import { readConfig } from '../../server/config.js';
import { openStore } from '../../server/store.js';
import { LANGUAGES } from '../../src/i18n.ts';
import type { Page } from '@playwright/test';
import type { AddressInfo } from 'node:net';
import { test as base, expect } from './fixtures.ts';
import { findTextProblems } from './readability.ts';

/* The service and how much its clock is ahead, in milliseconds */
interface Service {
  store: ReturnType<typeof openStore>;
  ahead: number;
  url: string;
  stop(): Promise<unknown>;
}

const test = base.extend<{ service: Service; open(): Promise<void> }>({
  service: async ({ server }, use) => {
    const dir = mkdtempSync(path.join(tmpdir(), 'ranking-')),
      imprint = path.join(dir, 'imprint.json');
    writeFileSync(
      imprint,
      JSON.stringify({
        name: 'Erika Mustermann',
        address: ['Heidestraße 17', '51147 Köln', 'Deutschland'],
        email: 'kontakt@example.org',
      }),
    );
    const store = openStore(':memory:'),
      state = { store, ahead: 0 } as Service,
      app = createApp({
        store,
        config: readConfig({
          ALLOWED_ORIGINS: new URL(server.url).origin,
          IMPRINT_FILE: imprint,
        }),
        now: () => Date.now() + state.ahead,
      });
    await new Promise<void>((ok) => app.listen(0, '127.0.0.1', ok));
    state.url = `http://127.0.0.1:${(app.address() as AddressInfo).port}`;
    state.stop = () => {
      app.closeAllConnections();
      return new Promise((ok) => app.close(ok));
    };
    await use(state);
    await state.stop();
    store.close();
    rmSync(dir, { recursive: true });
  },
  /* Opens the game with the address of the service */
  open: async ({ page, server, service }, use) => {
    await use(async () => {
      /* from the game itself, the same address would only be a jump within the page */
      if (page.url().startsWith(server.url)) await page.reload();
      else await page.goto(server.url + '#test');
      await page.evaluate((url) => (window.test.leaderboard = url), service.url);
    });
  },
});

/* Ends the current run after this time and with these enemies. The clock of the service moves along. */
const finishRun = async (page: Page, service: Service, time: number, kills: number) => {
  service.ahead += time * 1000;
  await page.evaluate(
    ([time, kills]) => {
      window.test.at(time);
      window.test.setCountedKills(kills);
      window.test.finish(false);
    },
    [time, kills] as const,
  );
};
/* Other players on the board of today */
const addPlayers = (page: Page, service: Service, players: [name: string, points: number][]) =>
  page
    .evaluate(() => window.test.dailyShift())
    .then(({ d, character, place, day }) =>
      players.forEach(([name, points], i) => {
        const id = service.store.addPlayer(`other${i}`, name, Date.now()),
          run = { date: d, conditions: [character, place, day].join('/') },
          result = { points, time: 100, kills: 1, won: i === 0 };
        service.store.finishRun('x', id, run, result, Date.now());
      }),
    );

test('Leaderboard: join, play, see the own place, rename and delete everything', async ({
  page,
  server,
  open,
  service,
  press,
}) => {
  await open();
  await addPlayers(page, service, [
    ['Änne', 9000],
    ['Ben', 500],
  ]);
  await press(page.locator('#title .todaily'));
  await press(page.locator('#daily .toranking'));
  await expect(page.locator('#rankingStatus')).toHaveText('Bisher sind 2 dabei.');
  await expect(page.locator('#rankingList li')).toHaveCount(2);
  await expect(page.locator('#playerName')).toHaveValue(/^Kollege \d{3}$/);

  /* P and M are shortcuts of the game, in a name they are letters */
  await page.locator('#playerName').fill('');
  await page.locator('#playerName').pressSequentially('<Pam>');
  /* The browser reports the refusal in the console, there it is no error for once, see fixtures.ts */
  server.online = false;
  await press(page.locator('#join'));
  await expect(page.locator('#joinError')).toContainText('2 bis 16 Zeichen');
  server.online = true;
  await page.locator('#playerName').fill('');
  await page.locator('#playerName').pressSequentially('Pamm');
  await press(page.locator('#join'));
  await expect(page.locator('#memberName')).toHaveText('Du spielst mit als Pamm.');
  await expect(page.locator('#ranking')).toBeVisible();

  /* Escape leads back to where it was opened */
  await page.keyboard.press('Escape');
  await expect(page.locator('#daily')).toBeVisible();
  const registered = page.waitForResponse(/\/v1\/runs$/);
  await press(page.locator('#dstart'));
  await registered;
  await finishRun(page, service, 100, 200);
  await expect(page.locator('#es')).toContainText('Platz 2 von 3');
  await press(page.locator('#end .toranking'));
  const own = page.locator('#rankingList .own');
  await expect(own).toHaveText(/2\.\s*Pamm\s*1\.200 Punkte/);
  await press(page.locator('#rankingBack'));
  await expect(page.locator('#end')).toBeVisible();

  /* the name stays after reloading */
  await open();
  await press(page.locator('#title .todaily'));
  await press(page.locator('#daily .toranking'));
  await press(page.locator('#rename'));
  await page.locator('#playerName').fill('Pam Beesly');
  await page.keyboard.press('Enter');
  await expect(own).toContainText('Pam Beesly');
  await press(page.locator('#leave'));
  await expect(page.locator('#leave')).toHaveText('Wirklich alles löschen?');
  await press(page.locator('#leave'));
  await expect(page.locator('#joinForm')).toBeVisible();
  await expect(page.locator('#rankingList li')).toHaveCount(2);
  expect(service.store.find('Pam')).toEqual([]);
});

test('Leaderboard: without a name nothing is sent, without the service the game goes on', async ({
  page,
  server,
  service,
  open,
  press,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => r.url().startsWith(service.url) && requests.push(r.url()));
  await open();
  await press(page.locator('#title .todaily'));
  await press(page.locator('#dstart'));
  await finishRun(page, service, 60, 10);
  await expect(page.locator('#es')).not.toContainText('Rangliste');
  expect(requests).toEqual([]);

  await press(page.locator('#end .toranking'));
  await press(page.locator('#join'));
  await expect(page.locator('#member')).toBeVisible();
  await press(page.locator('#rankingBack'));
  /* loading errors are expected from here on, see fixtures.ts */
  server.online = false;
  await service.stop();
  await press(page.locator('#again'));
  await finishRun(page, service, 60, 10);
  await expect(page.locator('#es')).toContainText('nicht gewertet, keine Verbindung');
  await press(page.locator('#end .toranking'));
  await expect(page.locator('#rankingStatus')).toHaveText(
    'Die Rangliste ist gerade nicht erreichbar.',
  );
});

test('Leaderboard: a build without an address shows nothing of it', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await page.evaluate(() => (window.test.leaderboard = ''));
  await expect(page.locator('#title .tolegal')).toBeHidden();
  await press(page.locator('#title .todaily'));
  await expect(page.locator('#daily .toranking')).toBeHidden();
});

for (const [language, texts] of Object.entries(LANGUAGES))
  test(`Leaderboard and privacy notice are readable in the language ${language}`, async ({
    page,
    open,
    service,
    press,
    chooseLanguage,
  }) => {
    const readable = async (selector: string, text: string) => {
      await expect(page.locator(selector)).toContainText(text);
      expect.soft(await page.evaluate(findTextProblems, selector), selector).toEqual([]);
    };
    await open();
    await chooseLanguage(language);
    await readable('#title', texts.ui.legal);
    await press(page.locator('#title .tolegal'));
    await expect(page.locator('#imprint')).toContainText('kontakt@example.org');
    await readable('#legal', texts.legal.privacy[3]!.title);
    await press(page.locator('#legalBack'));

    /* The own place is below the 50 of the list */
    await addPlayers(
      page,
      service,
      Array.from({ length: 1200 }, (_, i) => ['WWWWWWWWWWWWWWWW', 25000 - i]),
    );
    await press(page.locator('#title .todaily'));
    await readable('#daily', texts.ui.ranking);
    await press(page.locator('#daily .toranking'));
    await expect(page.locator('#rankingList li')).toHaveCount(50);
    await readable('#ranking', texts.ui.rankingHint);
    await page.locator('#playerName').fill('MMMMMMMMMMMMMMMM');
    await press(page.locator('#join'));
    await expect(page.locator('#member')).toBeVisible();
    await press(page.locator('#rankingBack'));
    const registered = page.waitForResponse(/\/v1\/runs$/);
    await press(page.locator('#dstart'));
    await registered;
    await finishRun(page, service, 60, 10);
    await expect(page.locator('#es')).toContainText(/1[.,\s]?201/);
    await readable('#end', texts.ui.ranking);
    await press(page.locator('#end .toranking'));
    await expect(page.locator('#rankingList li')).toHaveCount(51);
    await press(page.locator('#leave'));
    await readable('#ranking', texts.ranking.leaveSure);
  });
