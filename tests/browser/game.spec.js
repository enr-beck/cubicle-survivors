/* Startet das gebaute Spiel in einem echten Browser und bedient es wie ein Mensch.
   Spielregeln prüft tests/check.js, hier geht es um Start, Bedienung, Speicher und Darstellung. */
import { test, expect } from './fixtures.js';
import de from '../../src/lang/de.js';
import en from '../../src/lang/en.js';

test('Spiel startet, die Runde läuft und die Figur bewegt sich', async ({
  page,
  server,
  press,
  hasTouch,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  await expect(page.locator('#title')).toBeHidden();
  /* eine Sekunde im Spiel ist eine Minute auf der Uhr */
  await expect(page.locator('#clock')).toHaveText('09:01');

  const x = () => page.evaluate(() => window.test.s.p.x);
  const before = await x();
  if (hasTouch) {
    /* echte Berührung statt Maus, damit auch touch-action mitgeprüft wird */
    const touch = await page.context().newCDPSession(page);
    const finger = (type, ...touchPoints) =>
      touch.send('Input.dispatchTouchEvent', { type, touchPoints });
    await finger('touchStart', { x: 150, y: 500 });
    for (let i = 1; i <= 6; i++) await finger('touchMove', { x: 150 + i * 10, y: 500 });
    await expect.poll(x).toBeGreaterThan(before + 40);
    await finger('touchEnd');
  } else {
    await page.keyboard.down('KeyD');
    await expect.poll(x).toBeGreaterThan(before + 40);
    await page.keyboard.up('KeyD');
  }
});

test('Karte beim Levelaufstieg lässt sich mit Tastatur und Zeiger wählen', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  const cards = page.locator('#cards button');

  /* löst einen Levelaufstieg aus, wählt eine Karte und prüft, dass genau sie wirkt */
  const levelUp = async (index, select) => {
    await page.evaluate(() => {
      const { p } = window.test.s;
      p.xp = p.need;
    });
    await expect(cards).toHaveCount(3);
    await expect(cards.first()).toBeFocused();
    const level = () =>
      page.evaluate((k) => {
        const { p } = window.test.s;
        return p.w[k] || p.p[k] || 0;
      }, key);
    const key = await page.evaluate((i) => window.test.deal[i].k, index);
    const before = await level();
    /* So lange nimmt das Spiel absichtlich keine Wahl an, siehe lockT in src/ui/offers.js */
    await page.waitForTimeout(400);
    await select();
    await expect(page.locator('#level')).toBeHidden();
    expect(await level()).toBe(before + 1);
  };

  await levelUp(2, () => page.keyboard.press('3'));
  await levelUp(1, async () => {
    await page.keyboard.press('ArrowRight');
    await expect(cards.nth(1)).toBeFocused();
    await page.keyboard.press('Enter');
  });
  await levelUp(1, () => press(cards.nth(1)));
});

test('Spielstand und Sprache bleiben nach dem Neuladen erhalten', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await press(page.locator('[data-language=en]'));
  await press(page.locator('#start'));
  await page.evaluate(() => window.test.at(120));
  await expect(page.locator('#clock')).toHaveText(/^11:/);
  await press(page.locator('#pau'));
  await press(page.locator('#quit'));
  await expect(page.locator('#end')).toBeVisible();
  const money = await page.evaluate(() => window.test.S.money);
  expect(money).toBeGreaterThan(0);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#start')).toHaveText(en.ui.clockIn);
  await expect(page.locator('#title .toshop')).toHaveText(en.title.office('€' + money));
  await expect(page.locator('#best')).toContainText('11:');
});

/* Läuft im Browser: sucht sichtbare Texte, die seitlich aus dem Bild oder aus einem Element
   ragen, in dem sie stehen, oder oben und unten aus ihrem Knopf. */
async function findTextProblems(selector) {
  await document.fonts.ready;
  const screen = document.querySelector(selector);
  const problems = [];
  const texts = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const text = texts.currentNode.textContent.trim();
    const parent = texts.currentNode.parentElement;
    if (!text || !parent.checkVisibility()) continue;
    if (/undefined|NaN|\[object/.test(text)) problems.push('Platzhalter: ' + text);
    const range = document.createRange();
    range.selectNodeContents(texts.currentNode);
    const r = range.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1) problems.push('aus dem Bild: ' + text);
    /* Die Uhrzeiten der Bosse stehen mittig unter ihrer Marke und dürfen über den Balken ragen */
    if (parent.closest('#marks')) continue;
    for (let e = parent; e !== screen; e = e.parentElement) {
      const box = e.getBoundingClientRect();
      const outside =
        r.left < box.left - 1 ||
        r.right > box.right + 1 ||
        (e.matches('button') && (r.top < box.top - 1 || r.bottom > box.bottom + 1));
      if (outside) {
        problems.push(`aus <${e.localName} id="${e.id}" class="${e.className}">: ${text}`);
        break;
      }
    }
  }
  for (const area of screen.querySelectorAll('textarea'))
    if (
      area.checkVisibility() &&
      (area.scrollHeight > area.clientHeight || area.scrollWidth > area.clientWidth)
    )
      problems.push('aus dem Textfeld: ' + area.value);
  return problems;
}

for (const [language, texts] of Object.entries({ de, en }))
  test(`Alle Bildschirme passen in der Sprache ${language}`, async ({ page, server, press }) => {
    /* Gleicher Zufall und gleiches Datum bei jedem Lauf, sonst wechseln die angezeigten Texte */
    await page.addInitScript(() => {
      let seed = 1;
      Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
      const RealDate = Date;
      globalThis.Date = class extends RealDate {
        constructor(...values) {
          super(...(values.length ? values : ['2026-12-31T12:00']));
        }
      };
    });
    const fits = async (selector, heading) => {
      await expect(page.locator(selector)).toBeVisible();
      if (heading) await expect(page.locator(selector)).toContainText(heading);
      expect.soft(await page.evaluate(findTextProblems, selector), selector).toEqual([]);
    };

    await page.goto(server.url + '#test');
    await press(page.locator(`[data-language=${language}]`));
    await fits('#title', texts.ui.intro);

    /* Personalbüro am Anfang und mit allem, was man erreichen kann */
    await press(page.locator('#title .toshop'));
    await fits('#shop', texts.ui.whoWorks);
    await press(page.locator('#back'));
    await page.evaluate(([achievements, characters, upgrades]) => {
      const { S } = window.test;
      S.money = 123456;
      S.maxDay = 2;
      S.achievements = achievements;
      S.owned = characters;
      for (const k of upgrades) S.upgrades[k] = 1;
    }, [texts.achievements, texts.characters, texts.upgrades].map(Object.keys));
    await press(page.locator('#title .toshop'));
    await fits('#shop', texts.office.choose);
    await press(page.locator('#back'));

    await press(page.locator('#title .todaily'));
    await fits('#daily', texts.ui.dailyIntro);
    await press(page.locator('#dback'));

    await press(page.locator('#start'));
    await fits('#hud', texts.hud.level(1, 0));
    await press(page.locator('#pau'));
    await fits('#pause', texts.ui.pauseTitle);
    await press(page.locator('#resume'));

    /* mehrmals mischen, um viele verschiedene Karten zu sehen */
    await page.evaluate(() => {
      const { p } = window.test.s;
      p.xp = p.need;
    });
    await fits('#level', texts.offers.levelUp(2));
    while (await page.locator('#reroll').isEnabled()) {
      await press(page.locator('#reroll'));
      await fits('#level');
    }

    /* Ende mit allen Waffen im Vergleich, erst am normalen Tag, dann in der täglichen Schicht */
    const win = () =>
      page.evaluate((weapons) => {
        const { s, finish, at } = window.test;
        for (const k of weapons) s.dealt[k] = 123456;
        at(500);
        finish(true);
      }, Object.keys(texts.weapons));
    await win();
    await fits('#end', texts.result.won);
    await expect(page.locator('#more')).toBeVisible();
    await press(page.locator('#end .todaily'));
    await press(page.locator('#dstart'));
    await expect(page.locator('#hud')).toBeVisible();
    await win();
    await fits('#end', texts.result.points);
    await expect(page.locator('#end textarea')).toBeVisible();
    await press(page.locator('#end .todaily'));
    await fits('#daily', texts.daily.retry);
  });
