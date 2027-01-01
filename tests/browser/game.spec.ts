/* Starts the built game in a real browser and operates it like a human.
   tests/check.ts checks game rules, this is about startup, controls, storage and display. */
import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures.ts';
import { CHARACTERS } from '../../src/data/career.ts';
import { VARIANTS, WEAP } from '../../src/data/weapons.ts';
import de from '../../src/lang/de.ts';
import en from '../../src/lang/en.ts';
import es from '../../src/lang/es.ts';
import fr from '../../src/lang/fr.ts';
import type {
  AchievementId,
  Career,
  CharacterId,
  FoeId,
  GearId,
  RequestId,
  Round,
  UpgradeId,
  WeaponId,
} from '../../src/types.ts';
import { findTextProblems } from './readability.ts';

/* What single tests put into the page themselves */
declare global {
  var notes: number;
  var sounds: AudioContext;
  var bringToFront: (value: boolean) => void;
  var padButtons: { pressed: boolean }[];
}

/* Characters whose starting weapon has variants in the workshop */
const VARIED = Object.fromEntries(
  Object.entries(CHARACTERS)
    .filter(([, { w }]) => VARIANTS[w as keyof typeof VARIANTS])
    .map(([k, { w }]) => [k, w]),
);

/* The boss calls about this right away. The bot stands still, so nothing else gets in between. */
const callAbout = (page: Page, k: RequestId) =>
  page.evaluate((k) => {
    const { bot, s, update } = window.test,
      idle = (): [number, number] => [0, 0];
    idle.manual = true;
    bot(idle);
    s.calls.splice(0, Infinity, { k, t: 0, last: Infinity });
    for (let i = 0; i < 200 && window.test.s.state === 'play'; i++) {
      s.p.inv = 9;
      update(1 / 60);
    }
  }, k);

test('Game starts, the run is going and the player moves', async ({
  page,
  server,
  press,
  hasTouch,
  browserName,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  await expect(page.locator('#title')).toBeHidden();
  /* one second of play is one minute on the clock */
  await expect(page.locator('#clock')).toHaveText('09:01');

  const x = () => page.evaluate(() => window.test.s.p.x);
  const before = await x();
  if (hasTouch && browserName !== 'chromium') {
    /* Playwright can only move a real finger in Chromium, elsewhere the page gets its events */
    const finger = (type: string, clientX: number) =>
      page
        .locator('#cv')
        .dispatchEvent(type, { pointerId: 7, pointerType: 'touch', clientX, clientY: 500 });
    await finger('pointerdown', 150);
    await finger('pointermove', 210);
    await expect.poll(x).toBeGreaterThan(before + 40);
    await finger('pointerup', 210);
  } else if (hasTouch) {
    /* a real touch instead of the mouse, so that touch-action is checked too */
    const touch = await page.context().newCDPSession(page);
    const finger = (
      type: 'touchStart' | 'touchMove' | 'touchEnd',
      ...touchPoints: { x: number; y: number }[]
    ) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });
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

test('On-screen D-pad: chosen in the settings, steers and covers no display', async ({
  page,
  server,
  press,
  hasTouch,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#titleSettings'));
  /* Only devices with touch offer it */
  await expect(page.locator('#dpadSwitch')).toBeVisible({ visible: hasTouch });
  if (!hasTouch) return;
  await press(page.locator('#dpadSwitch [data-value=on]'));
  await page.reload();
  await press(page.locator('#start'));
  const dpad = page.locator('#dpad');
  await expect(dpad).toBeVisible();

  const player = () => page.evaluate(() => ({ x: window.test.s.p.x, y: window.test.s.p.y }));
  const start = await player(),
    { x, y, width, height } = (await dpad.boundingBox())!,
    finger = (id: string, type: string, pointerId: number, clientX: number, clientY: number) =>
      page
        .locator(id)
        .dispatchEvent(type, { pointerId, pointerType: 'touch', clientX, clientY, bubbles: true });
  await finger('#dpad', 'pointerdown', 7, x + width - 15, y + height / 2);
  await expect.poll(async () => (await player()).x).toBeGreaterThan(start.x + 30);
  await expect(dpad).toHaveClass('right');
  /* A second finger next to it changes nothing */
  await finger('#cv', 'pointerdown', 8, 300, 300);
  await finger('#cv', 'pointermove', 8, 200, 300);
  await finger('#cv', 'pointerup', 8, 200, 300);
  await expect(dpad).toHaveClass('right');
  /* Sliding on, also past its edge, changes the direction */
  const { y: before } = await player();
  await finger('#dpad', 'pointermove', 7, x + width / 2, y - 30);
  await expect.poll(async () => (await player()).y).toBeLessThan(before - 30);
  await expect(dpad).toHaveClass('up');
  await finger('#dpad', 'pointerup', 7, x + width / 2, y - 30);
  await expect(dpad).toHaveClass('');
  /* Next to it, dragging still works */
  const { x: here } = await player();
  await finger('#cv', 'pointerdown', 9, 200, 300);
  await finger('#cv', 'pointermove', 9, 260, 300);
  await expect.poll(async () => (await player()).x).toBeGreaterThan(here + 30);
  await finger('#cv', 'pointerup', 9, 260, 300);

  /* As many weapons, gear and small bonuses as possible, and a boss with its portrait */
  await page.evaluate(() => {
    const { s, slots, event } = window.test;
    s.p.w = { stapler: 1, mugs: 1, punch: 1, spill: 1 };
    s.p.p = { sneakers: 1, magnet: 1, fruit: 1, battery: 1 };
    s.p.extras = { praise: 99, shortcut: 99, cookie: 99, powerbar: 99, clover: 99 };
    slots();
    event('cake');
  });
  await expect(page.locator('#boss')).toBeVisible();
  for (const size of [
    { width: 360, height: 740 },
    { width: 430, height: 932 },
    { width: 320, height: 568 },
    { width: 932, height: 430 },
    { width: 844, height: 390 },
    { width: 667, height: 375 },
    { width: 568, height: 320 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
  ]) {
    await page.setViewportSize(size);
    const covered = await page.evaluate(() => {
      const entrance = document.getElementById('entrance')!;
      entrance.style.transition = 'none';
      entrance.style.transform = 'none';
      const box = (id: string) => document.getElementById(id)!.getBoundingClientRect(),
        all = [
          'dpad',
          'badge',
          'clock',
          'progress',
          'boss',
          'entrance',
          'slots',
          'roll',
          'ability',
        ],
        hits: string[] = [];
      for (const a of ['dpad', 'entrance'])
        for (const b of all) {
          const m = box(a),
            n = box(b);
          if (a === b || !n.width) continue;
          if (m.right > n.left && n.right > m.left && m.bottom > n.top && n.bottom > m.top)
            hits.push(a + ' and ' + b);
        }
      const pad = box('dpad');
      if (pad.left < 0 || pad.top < 0) hits.push('outside');
      /* the player in the middle stays in view */
      if (pad.right > innerWidth / 2 - 20 && pad.top < innerHeight / 2 + 30) hits.push('player');
      return hits;
    });
    expect(covered, `${size.width} × ${size.height}`).toEqual([]);
  }
});

test('Right click opens no browser menu, except in text fields', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await page.evaluate(() => {
    addEventListener('contextmenu', (e) => {
      document.body.dataset.menu = e.defaultPrevented ? 'blocked' : 'open';
    });
  });
  const menu = async (selector: string) => {
    await page.evaluate(() => delete document.body.dataset.menu);
    await page.locator(selector).click({ button: 'right' });
    return page.evaluate(() => document.body.dataset.menu);
  };
  expect(await menu('#start')).toBe('blocked');
  /* The code for another device has to be pasted there */
  await press(page.locator('#titleSettings'));
  await press(page.locator('#toTransfer'));
  expect(await menu('#transfer textarea:not([readonly])')).toBe('open');
  await press(page.locator('#transferBack'));
  await press(page.locator('#settingsBack'));
  await press(page.locator('#start'));
  await expect(page.locator('#title')).toBeHidden();
  expect(await menu('#cv')).toBe('blocked');
});

test('Card when levelling up can be picked with keyboard and pointer', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  const cards = page.locator('#cards button');

  /* triggers a level up, picks a card and checks that exactly this one takes effect */
  const levelUp = async (index: number, select: () => Promise<void>) => {
    await page.evaluate(() => {
      const { p } = window.test.s;
      p.xp = p.need;
    });
    /* the cards of the time before are still there until the selection opens */
    await expect(page.locator('#level')).toBeVisible();
    await expect(cards).toHaveCount(3);
    await expect(cards.first()).toBeFocused();
    const level = () =>
      page.evaluate((k) => {
        const { p } = window.test.s;
        return p.w[k as WeaponId] || p.p[k as GearId] || 0;
      }, key);
    const key = await page.evaluate((i) => window.test.deal[i]!.k, index);
    const before = await level();
    /* The game deliberately accepts no choice for this long, see lockT in src/ui/offers.ts */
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

test('Save and language are kept after reloading', async ({
  page,
  server,
  press,
  chooseLanguage,
}) => {
  await page.goto(server.url + '#test');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await chooseLanguage('en');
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
  await expect(page.locator('#title .toshop')).toHaveText(`${en.ui.office} €${money}`);
  await expect(page.locator('#best')).toContainText('11:');
});

test('Outfits, companions, chairs and gold from achievements are locked at first and then kept', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#title .toshop'));
  await press(page.locator('#tab-look'));
  await expect(page.locator('#outfit-hardhat')).toBeDisabled();
  await expect(page.locator('#outfit-hardhat')).toContainText(de.achievements.forklift.name);
  await expect(page.locator('#companion-cat')).toBeDisabled();
  await page.evaluate(() => {
    window.test.S.achievements = ['forklift', 'allstaff', 'ambitious', 'masterpiece'];
    window.test.office();
  });
  const earned = [
    ['look', '#outfit-hardhat'],
    ['look', '#companion-cat'],
    ['look', '#chair-shoppingcart'],
    ['team', '#gilding-goldweapon'],
  ] as const;
  await expect(page.locator('#gilding-goldshots')).toBeDisabled();
  for (const [tab, id] of earned) {
    await press(page.locator('#tab-' + tab));
    /* On phones the details have to be opened first */
    if (tab === 'team') await press(page.locator('#character-hero'));
    await press(page.locator(id));
    await expect(page.locator(id)).toHaveAttribute('aria-pressed', 'true');
  }
  await page.reload();
  await press(page.locator('#title .toshop'));
  for (const [, id] of earned)
    await expect(page.locator(id)).toHaveAttribute('aria-pressed', 'true');
});

test('The preview in the tab for looks shows every choice at once and stays in view', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await page.evaluate(() => {
    const { S } = window.test;
    S.money = 100;
    S.achievements = ['allstaff', 'ambitious', 'fit'];
  });
  await press(page.locator('#title .toshop'));
  await press(page.locator('#tab-look'));
  const preview = page.locator('#mirrorPicture'),
    drawn = () => preview.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await expect(preview).toHaveAccessibleName(new RegExp(de.characters.hero.name));
  let before = await drawn();
  for (const [id, name] of [
    ['#outfit-headband', de.looks.outfit.headband],
    ['#companion-cat', de.looks.companion.cat],
    ['#chair-shoppingcart', de.looks.chair.shoppingcart],
  ] as const) {
    await press(page.locator(id));
    await expect(preview).toHaveAccessibleName(new RegExp(name));
    const now = await drawn();
    expect(now).not.toBe(before);
    before = now;
  }
  await press(page.locator('#title-healthy'));
  await expect(page.locator('#mirrorBadge')).toContainText(de.looks.title.healthy);
  /* the titles are at the very end of the list */
  await expect(page.locator('#title-healthy')).toBeInViewport();
  await expect(page.locator('#mirror')).toBeInViewport({ ratio: 1 });
  /* The preview shows whoever is selected under Team */
  await press(page.locator('#tab-team'));
  await page.evaluate(() => {
    window.test.S.owned.push('intern');
    window.test.office();
  });
  await press(page.locator('#character-intern'));
  if (await page.locator('#choose').isVisible()) await press(page.locator('#choose'));
  await press(page.locator('#tab-look'));
  await expect(page.locator('#mirrorBadge')).toContainText(de.characters.intern.name);
});

test('Mementos fill the shelf on the start screen, a title stands below the name', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  const shelf = page.locator('#mementos');
  await expect(shelf).toBeHidden();
  await press(page.locator('#title .toshop'));
  await press(page.locator('#tab-look'));
  await expect(page.locator('#title-healthy')).toBeDisabled();
  await page.evaluate(() => {
    window.test.S.achievements = ['paperjam', 'wrecker', 'fit'];
    window.test.office();
  });
  await press(page.locator('#title-healthy'));
  await expect(page.locator('#title-healthy')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  /* every memento has its own place, the others stay empty */
  await expect(shelf.locator('span')).toHaveCount(12);
  await expect(shelf.locator('img')).toHaveCount(2);
  await expect(shelf).toHaveAccessibleName(new RegExp(de.looks.memento.towhook));
  await expect(page.locator('#today [data-list=people]')).toContainText(de.looks.title.healthy);
  expect(await page.evaluate(findTextProblems, '#title')).toEqual([]);
  /* The names have the same look as the other explanations in the game */
  const tip = page.locator('#tip');
  await expect(shelf.locator('[title]')).toHaveCount(0);
  await shelf.locator('img').last().hover();
  await expect(tip).toContainText(de.looks.memento.towhook);
  await expect(tip).toContainText(de.achievements.wrecker.name);
  await expect(tip).toBeInViewport({ ratio: 1 });
  await page.mouse.move(0, 0);
  await expect(tip).toBeHidden();
  await press(shelf);
  await expect(page.locator('#panel-achievements')).toBeVisible();
  await press(page.locator('#back'));
  await press(page.locator('#start'));
  await expect(page.locator('#rank')).toHaveText(de.looks.title.healthy);
  expect(await page.evaluate(findTextProblems, '#hud')).toEqual([]);
});

test.describe('Browser in a language without a translation', () => {
  test.use({ locale: 'it-IT' });

  test('Game starts in English and keeps a different choice', async ({
    page,
    server,
    chooseLanguage,
  }) => {
    await page.goto(server.url);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#start')).toHaveText(en.ui.clockIn);
    await chooseLanguage('de');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.locator('#start')).toHaveText(de.ui.clockIn);
  });
});

test('The list of languages opens above the title and closes again', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url);
  const list = page.locator('#language'),
    buttons = list.locator('button');
  await press(list.locator('summary'));
  await expect(buttons).toHaveText(['Deutsch', 'English', 'Español', 'Français']);
  expect(await page.evaluate(findTextProblems, '#language')).toEqual([]);
  await press(page.locator('#title h1'));
  await expect(buttons.first()).toBeHidden();
  await list.locator('summary').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await expect(buttons.first()).toBeHidden();
  await page.keyboard.press('Enter');
  await buttons.last().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(list.locator('summary')).toHaveText('FR');
  await expect(list.locator('summary')).toBeFocused();
});

for (const [language, texts] of Object.entries({ de, en, es, fr }))
  test(`All screens are readable in the language ${language}`, async ({
    page,
    server,
    press,
    chooseLanguage,
  }) => {
    /* It goes through everything, which takes almost 30 seconds on a slow computer */
    test.slow();
    /* The same randomness and date in every run, otherwise the displayed texts change */
    await page.addInitScript(() => {
      let seed = 1;
      Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
      const RealDate = Date;
      globalThis.Date = class extends RealDate {
        constructor(...values: unknown[]) {
          super(...((values.length ? values : ['2026-12-31T12:00']) as [string]));
        }
      } as DateConstructor;
    });
    const readable = async (selector: string, heading?: string) => {
      await expect(page.locator(selector)).toBeVisible();
      if (heading) await expect(page.locator(selector)).toContainText(heading);
      await expect
        .configure({ soft: true })
        .poll(() => page.evaluate(findTextProblems, selector), { message: selector, timeout: 3000 })
        .toEqual([]);
    };

    /* Only the texts count here. Drawing the game without a graphics card takes most of the time, so as little as possible. */
    await page.addInitScript(() =>
      localStorage.setItem(
        'cubicle-survivors-settings',
        JSON.stringify({ effects: 'off', resolution: 50 }),
      ),
    );
    await page.goto(server.url + '#test');
    await chooseLanguage(language);
    await readable('#title', texts.ui.intro);
    await press(page.locator('#toControls'));
    await readable('#controls', texts.ui.dodgeHow);
    await press(page.locator('#controlsBack'));
    await press(page.locator('#news'));
    await readable('#changelog', texts.ui.changelog);
    await press(page.locator('#newsBack'));
    await press(page.locator('#titleSettings'));
    await readable('#settings', texts.ui.shake);
    await press(page.locator('#toTransfer'));
    await readable('#transfer', texts.ui.transferTake);
    /* what appears once there is a save */
    await page.evaluate(() => (document.getElementById('giveCode')!.hidden = false));
    await readable('#transfer', texts.ui.transferGive);
    await press(page.locator('#transferBack'));
    await press(page.locator('#settingsBack'));
    /* From here on, the picture of the game is tiny. The settings above still show its usual size. */
    await page.evaluate(() => {
      Object.defineProperty(window, 'devicePixelRatio', { value: 0.1 });
      dispatchEvent(new Event('resize'));
    });
    await press(page.locator('#toMarathon'));
    await readable('#marathon', texts.achievements.manager.name);
    await expect(page.locator('#mstart')).toBeDisabled();
    await press(page.locator('#mback'));
    await press(page.locator('#toWeek'));
    await readable('#week', texts.achievements.update.name);
    await expect(page.locator('#wstart')).toBeDisabled();
    await press(page.locator('#wback'));

    /* every tab of the HR office, then the first one again. On large screens it has more columns. */
    const size = page.viewportSize(),
      sizes = size!.width < 1240 ? [size] : [{ width: 1600, height: 900 }, size];
    const officeReadable = async (heading: string) => {
      for (const s of sizes) {
        await page.setViewportSize(s!);
        await readable('#shop', heading);
        for (const k of ['look', 'day', 'shop', 'achievements', 'team']) {
          await press(page.locator('#tab-' + k));
          await readable('#panel-' + k);
        }
      }
    };
    /* HR office at the beginning and with everything you can achieve */
    await press(page.locator('#title .toshop'));
    await officeReadable(texts.ui.whoWorks);
    await press(page.locator('#back'));
    await page.evaluate(
      ([achievements, characters, upgrades]) => {
        const { S } = window.test;
        S.money = 123456;
        S.maxDay = 2;
        S.maxStress = { office: 10 };
        S.achievements = achievements as AchievementId[];
        S.owned = characters as CharacterId[];
        for (const k of upgrades as UpgradeId[]) S.upgrades[k] = 1;
        /* a card with everything achieved */
        S.wins = { hero: { stress: 10, days: [0, 1, 2, 3, 4] } };
        S.tiers = { stapler: 3 };
        /* every character, floor, workday and group of upgrades in the statistics */
        S.rounds = Array.from({ length: 500 }, (_, i) => ({
          character: characters![i % characters!.length] as CharacterId,
          place: (
            ['office', 'server', 'canteen', 'mailroom', 'archive', 'executive', 'carpark'] as const
          )[i % 7]!,
          day: i % 5,
          stress: i % 11,
          upgrades: i % 99,
          won: true,
          daily: i % 5 === 0,
        }));
      },
      [texts.achievements, texts.characters, texts.upgrades].map((o): string[] => Object.keys(o)),
    );
    await press(page.locator('#title .toshop'));
    await officeReadable(texts.office.choose);
    /* Workshop: closed without a win, then every variant for sale. Buying one selects it. */
    await press(page.locator('#character-hero'));
    await readable('#profile', texts.office.onDuty);
    await readable('#workshop', texts.workshop.closed);
    await page.evaluate(() => (window.test.S.winners = [...window.test.S.owned]));
    for (const [character, weapon] of Object.entries(VARIED)) {
      await press(page.locator('#character-' + character));
      await readable('#workshop', texts.weapons[weapon].name);
      await expect(page.locator('#variants button')).toHaveCount(3);
    }
    await press(page.locator('#character-hero'));
    await press(page.locator('#variant-plier'));
    await expect(page.locator('#variant-plier')).toHaveAttribute('aria-pressed', 'true');
    await readable('#workshop', texts.workshop.active);
    await press(page.locator('#variant-none'));
    await expect(page.locator('#variant-none')).toHaveAttribute('aria-pressed', 'true');
    /* on phones the details lie above it */
    const closeSheet = async () => {
      const close = page.locator('#personClose');
      if (await close.isVisible()) await press(close);
    };
    await closeSheet();
    await readable('#materials', texts.materials.goldstamp);
    /* Trader: one piece more for money, then the next one costs more. Never found is not for sale. */
    await page.evaluate(() => {
      Object.assign(window.test.S, { money: 500, materials: { clips: 0 }, trader: {} });
      window.test.office();
    });
    await expect(page.locator('#materials button')).toHaveCount(1);
    await press(page.locator('#material-clips'));
    await expect(page.locator('#materials b').first()).toHaveText('1');
    await expect(page.locator('#material-clips')).toBeDisabled();
    await readable('#materials', texts.money('400'));
    await page.evaluate(() => {
      window.test.S.tiers = {};
      window.test.office();
    });
    /* Seminars: the last one only after a win, then every level of every character */
    await page.evaluate(() => {
      const { S, office } = window.test;
      Object.assign(S, { money: S.money + 5000, winners: [], seminars: {} });
      office();
    });
    await press(page.locator('#character-hero'));
    await press(page.locator('#seminar-1'));
    await press(page.locator('#seminar-2'));
    await readable('#seminars', texts.seminars.booked);
    await readable('#seminars', texts.seminars.locked);
    await expect(page.locator('#seminar-3')).toBeDisabled();
    await page.evaluate(() => {
      window.test.S.winners = [...window.test.S.owned];
      window.test.office();
    });
    await press(page.locator('#seminar-3'));
    await expect(page.locator('#seminars .booked')).toHaveCount(3);
    for (const [character, { name }] of Object.entries(texts.abilities)) {
      await press(page.locator('#character-' + character));
      await expect(page.locator('#seminarAbility strong')).toHaveText(name);
      await readable('#seminars', texts.seminars.level(3));
      await readable('#seminarAbility', name);
      await readable('#profile', texts.characters[character as CharacterId].name);
    }
    await press(page.locator('#character-hero'));
    /* Tier: too little material, then all tiers one after the other */
    await readable('#tier', texts.tiers.none);
    await expect(page.locator('#buyTier')).toBeDisabled();
    await page.evaluate(() => {
      const { S } = window.test;
      S.materials = { clips: 1000, cable: 1000, goldstamp: 3 };
      S.money = 123456;
      /* the first tier brings it again */
      S.achievements = S.achievements.filter((k) => k !== 'upgraded');
      window.test.office();
    });
    await press(page.locator('#buyTier'));
    await readable('#tier', texts.tiers.now(1));
    await readable('#tier', texts.achievements.upgraded.name);
    await press(page.locator('#buyTier'));
    await readable('#tier', texts.tiers.now(2));
    await readable('#tier', texts.tiers.effects.stapler);
    await press(page.locator('#buyTier'));
    await readable('#tier', texts.tiers.now(3));
    await expect(page.locator('#buyTier')).toHaveCount(0);
    await press(page.locator('#tab-achievements'));
    await press(page.locator('#statisticsDetails summary'));
    await readable('#statistics', texts.statistics.attempts);
    /* overview of enemies: first all unknown, then all defeated, one floor after the other */
    await press(page.locator('#foesDetails summary'));
    await readable('#foesDetails', texts.foeOverview.unknownText);
    await page.evaluate(
      (foes) => {
        const { S, office } = window.test;
        for (const place of Object.keys(S.defeated))
          for (const k of foes) S.defeated[place][k as FoeId] = 12345;
        office();
      },
      Object.keys({ ...texts.foes, ...texts.bosses }),
    );
    for (const place of Object.keys(texts.places)) {
      await press(page.locator('#foes-' + place));
      await readable('#foesDetails', texts.foeOverview.health);
      await expect(page.locator('#foes .unknown')).toHaveCount(0);
    }
    await readable('#panel-achievements');
    await press(page.locator('#back'));

    await press(page.locator('#title .todaily'));
    await readable('#daily', texts.ui.dailyIntro);
    await press(page.locator('#dback'));

    /* Packing list, at first with nothing left at home, then as much as possible */
    await press(page.locator('#title .toshop'));
    await press(page.locator('#tab-day'));
    await readable('#panel-day', texts.packing.none);
    await press(page.locator('#toPacking'));
    await readable('#packing', texts.packing.own);
    for (const k of ['mugs', 'briefcase', 'pen']) await press(page.locator('#pack-' + k));
    await readable('#packing', texts.packing.count(3, 3));
    await expect(page.locator('#packingList button:enabled')).toHaveCount(3);
    await press(page.locator('#packingBack'));
    await readable('#panel-day', texts.weapons.briefcase.name);
    await press(page.locator('#toPacking'));
    for (const k of ['mugs', 'briefcase', 'pen']) await press(page.locator('#pack-' + k));
    await press(page.locator('#packingBack'));
    await press(page.locator('#back'));

    /* with a performance target, it is also shown when picking, pausing and in the result */
    await press(page.locator('#title .toshop'));
    await press(page.locator('#tab-day'));
    await press(page.locator('#stress-5'));
    await press(page.locator('#goal-gear'));
    await press(page.locator('#stake-500'));
    await readable('#panel-day', texts.goals.gear.name);
    await press(page.locator('#start2'));
    /* Flexitime: the day starts with a selection. Dismissing also happens twice here. */
    await readable('#level', texts.offers.flextime);
    /* right after appearing and after dismissing, tapping a card does not count yet */
    await page.waitForTimeout(400);
    for (let i = 0; i < 2; i++) {
      await press(page.locator('#veto'));
      await readable('#level', texts.offers.strike);
      await press(page.locator('#cards button').first());
      await readable('#level', texts.offers.flextime);
      await page.waitForTimeout(400);
    }
    await expect(page.locator('#veto')).toBeDisabled();
    await press(page.locator('#cards button').first());
    await readable('#hud', texts.hud.level(1));
    /* Late in the day the numbers are longer. 290 is the highest health: janitor with 150,
       plus 40 from the shop and 100 from Thick Skin */
    await page.evaluate(() => {
      const { s, setKills } = window.test;
      s.p.hp = s.p.mh = 290;
      s.p.lv = 24;
      setKills(1234);
    });
    await readable('#hud', texts.hud.level(24));
    await page.evaluate(() => (window.test.s.p.lv = 1));
    await press(page.locator('#pau'));
    await readable('#pause', texts.goals.gear.name);
    /* Explanation of every value */
    const values = page.locator('#pause :is(.item, .stat)');
    expect(await values.count()).toBeGreaterThan(20);
    for (const value of await values.all()) {
      await value.focus();
      await readable('#tip');
      await expect(page.locator('#tip')).toBeInViewport({ ratio: 1 });
    }
    await expect(page.locator('#pauseGoal')).toContainText(texts.stress.level(5));
    /* Cards of all weapons and gear, highest level and promoted, always as many as fit into a run */
    const carried = await page.evaluate(() => {
      const { w, p } = window.test.s.p;
      return { w: { ...w }, p: { ...p } };
    });
    for (const level of [5, 6])
      for (let i = 0; i < 3; i++) {
        await page.evaluate(
          ([w, p]) => Object.assign(window.test.s.p, { w, p }),
          (
            [
              [texts.weapons, 5, level],
              [texts.gear, 4, Math.min(level, 5)],
            ] as const
          ).map(([names, slots, n]) => {
            const some = Object.keys(names).slice(i * slots!, (i + 1) * slots!);
            return Object.fromEntries(some.map((k) => [k, n]));
          }),
        );
        await page.keyboard.press('Escape');
        await page.keyboard.press('Escape');
        await readable('#pause', texts.stats.names.hp);
      }
    await page.evaluate((o) => Object.assign(window.test.s.p, o), carried);
    await press(page.locator('#resume'));

    /* reshuffle several times to see many different cards */
    await page.evaluate(() => {
      const { p } = window.test.s;
      p.xp = p.need;
    });
    await readable('#level', texts.offers.levelUp(2));
    await expect(page.locator('#levelGoal')).toContainText(texts.goals.gear.name);
    while (await page.locator('#reroll').isEnabled()) {
      await press(page.locator('#reroll'));
      await readable('#level');
    }

    /* The finished training course gives four cards at every fifth level */
    await page.evaluate(() => {
      const { S, decline, s } = window.test,
        { p } = s;
      decline();
      S.upgrades.course = 10;
      p.lv = 4;
      p.xp = p.need;
    });
    await readable('#level', texts.offers.levelUp(5));
    await expect(page.locator('#cards button')).toHaveCount(4);

    /* Values of every weapon at level 5 with the hint about the promotion, and at the promotion itself. Three at a time,
       everything else is full, so exactly these are on the cards */
    const weapons = Object.keys(texts.weapons);
    for (const level of [4, 5])
      for (let i = 0; i < weapons.length; i += 3) {
        const shown = weapons.slice(Math.min(i, weapons.length - 3)).slice(0, 3);
        const mates = shown.map((k) => WEAP[k].mate),
          spare = Object.keys(texts.gear)
            .filter((k) => !mates.includes(k))
            .slice(0, 4);
        await page.evaluate(
          ([level, shown, full, gear, spare]) => {
            const { banned, decline, s } = window.test,
              { p } = s;
            decline();
            banned.length = 0;
            p.w = { [full]: 6, ...Object.fromEntries(shown!.map((k) => [k, level])) };
            p.p =
              level! > 4
                ? Object.fromEntries(gear!.map((k) => [k, 5]))
                : Object.fromEntries(spare!.map((k) => [k, 5]));
            p.xp = p.need;
          },
          [
            level,
            shown,
            weapons.find((k) => !shown.includes(k))!,
            Object.keys(texts.gear),
            spare,
          ] as const,
        );
        const names = shown.map((k) => texts.weapons[k][level > 4 ? 'evolved' : 'name']);
        for (const name of names)
          await expect(
            page.locator('#cards strong').getByText(name, { exact: true }),
          ).toBeVisible();
        await expect(page.locator('#cards .traits')).toHaveCount(3);
        await expect(page.locator('#cards .promotion')).toHaveCount(level > 4 ? 0 : 3);
        /* one box per level so far and one in red for the next, a promotion has a rosette instead */
        await expect(page.locator('#cards .weapon .ticked')).toHaveCount(level > 4 ? 0 : 3 * level);
        await expect(page.locator('#cards .weapon .next')).toHaveCount(level > 4 ? 0 : 3);
        await expect(page.locator('#cards .rosette')).toHaveCount(level > 4 ? 3 : 0);
        await readable('#level');
      }

    /* small bonuses when everything else is full, with high totals */
    await page.evaluate(() => {
      const { decline, s } = window.test,
        { p } = s;
      decline();
      p.w = { stapler: 6, mugs: 6, punch: 6, spill: 6 };
      p.p = { caffeine: 5, thickskin: 5, tiepin: 5, fruit: 5 };
      p.extras = {
        praise: 60,
        shortcut: 60,
        cookie: 60,
        powerbar: 60,
        clover: 60,
        breeze: 60,
        priority: 60,
      };
      p.xp = p.need;
    });
    await expect(page.locator('#cards em').first()).toHaveText(texts.offers.extra);
    /* reshuffle until every one of them was on a card */
    const extras = Object.values(texts.extras).map((o) => o.name);
    const seen = new Set<string>();
    for (let i = 0; i < 60 && seen.size < extras.length; i++) {
      const names = await page.locator('#cards strong').allTextContents();
      if (names.some((n) => extras.includes(n) && !seen.has(n))) await readable('#level');
      for (const n of names) if (extras.includes(n)) seen.add(n);
      await page.evaluate(() => {
        const { decline, s } = window.test;
        decline();
        s.p.xp = s.p.need;
      });
      await expect(page.locator('#level')).toBeVisible();
    }
    expect([...seen].sort()).toEqual([...extras].sort());
    /* no levels to tick off, but a colour for each of them */
    await expect(page.locator('#cards .steps')).toHaveCount(0);
    const colors = await page
      .locator('#cards button')
      .evaluateAll((cards) => cards.map((c) => getComputedStyle(c).getPropertyValue('--note')));
    expect(new Set(colors).size).toBe(colors.length);
    await readable('#level');
    /* Explanation of every icon in the sidebar: weapons, gear and small bonuses */
    const icons = page.locator('#level .equipment .slot');
    await expect(icons).toHaveCount(8 + extras.length);
    for (const icon of await icons.all()) {
      await icon.focus();
      await readable('#tip');
    }

    /* The small bonuses have cards in the pause too */
    await page.evaluate(() => window.test.decline());
    await press(page.locator('#pau'));
    await expect(page.locator('#pause .extras .item')).toHaveCount(extras.length);
    await readable('#pause');
    await page.keyboard.press('Escape');

    /* Everything the boss calls about */
    await page.evaluate(() => window.test.decline());
    for (const k of Object.keys(texts.requests.list)) {
      await callAbout(page, k);
      await readable('#call', texts.requests.list[k].name);
      await page.evaluate(() => window.test.reply(false));
    }

    /* End with all weapons compared, first on the normal day, then in the daily shift */
    const win = () =>
      page.evaluate((weapons) => {
        const { s, finish, at } = window.test;
        weapons.forEach((k, i) => (s.dealt[k] = [12_345_678, 3_275_000, 999_000, 9999][i % 4]!));
        at(500);
        finish(true);
      }, Object.keys(texts.weapons));
    await win();
    await readable('#end', texts.goals.gear.name);
    /* The damage stays on one line and within its column */
    const wide = await page
      .locator('#bars b')
      .evaluateAll((all) =>
        all
          .filter((b) => b.scrollWidth > b.clientWidth || b.getBoundingClientRect().height > 30)
          .map((b) => b.textContent),
      );
    expect(wide).toEqual([]);
    await expect(page.locator('#end')).toContainText(texts.result.won);
    await expect(page.locator('#quote')).toHaveText(/\S/);
    await expect(page.locator('#more')).toBeVisible();
    await press(page.locator('#end .todaily'));
    await press(page.locator('#dstart'));
    await expect(page.locator('#hud')).toBeVisible();
    await win();
    await readable('#end', texts.result.points);
    await expect(page.locator('#end textarea')).toBeVisible();
    await press(page.locator('#end .todaily'));
    await readable('#daily', texts.daily.retry);
    await press(page.locator('#dback'));

    /* Marathon: with all bosses on the bar, the result and the best one afterwards */
    await press(page.locator('#toMarathon'));
    await readable('#marathon', texts.marathon.noBest);
    await press(page.locator('#mstart'));
    await expect(page.locator('#level')).toBeVisible();
    await page.evaluate(() => {
      const { S, decline, s } = window.test;
      S.upgrades.flextime = 0;
      decline();
      s.p.xp = 0;
      if (window.test.s.state === 'level') decline();
    });
    await expect(page.locator('#marks img')).toHaveCount(29);
    await readable('#hud');
    await page.evaluate(() => {
      const { s, finish } = window.test;
      s.marathon!.beaten = 29;
      finish(true);
    });
    await readable('#end', texts.marathon.won);
    await expect(page.locator('#more')).toBeHidden();
    await press(page.locator('#end .toshop'));
    await press(page.locator('#back'));
    await press(page.locator('#toMarathon'));
    await readable('#marathon', texts.marathon.all('0:0').slice(0, 5));
    await expect(page.locator('#lineup .done')).toHaveCount(29);
    /* that unlocked the first stress level, which has no best marathon yet. The highest one has the longest text. */
    await press(page.locator('#marathonMore'));
    await readable('#marathon', texts.stress.level(1));
    await expect(page.locator('#lineup .done')).toHaveCount(0);
    await expect(page.locator('#marathonLess')).toBeFocused();
    await page.evaluate(() => {
      window.test.S.marathon.unlocked = 10;
      window.test.S.marathon.stress = 9;
    });
    await press(page.locator('#mback'));
    await press(page.locator('#toMarathon'));
    await press(page.locator('#marathonMore'));
    await readable('#marathon', texts.stress.level(10));
    await press(page.locator('#mback'));

    /* Work week: the bar with its days, the choice of a floor in the evening, the result and the best one afterwards */
    await press(page.locator('#toWeek'));
    await readable('#week', texts.week.noBest);
    await press(page.locator('#wstart'));
    await expect(page.locator('#hud')).toBeVisible();
    await expect(page.locator('#marks div')).toHaveCount(5);
    await readable('#hud');
    await page.evaluate(() => {
      const { s, update } = window.test;
      /* as if the boss had just been defeated */
      Object.assign(s.week!, { arrived: true, wait: 0 });
      s.gems.length = 0;
      update(0.01);
    });
    await readable('#evening', texts.week.done(texts.week.days[0]!));
    await expect(page.locator('#nextFloors button')).toHaveCount(6);
    /* for a moment nothing can be chosen by accident */
    await page.waitForTimeout(400);
    await press(page.locator('#nextFloors [data-k=archive]'));
    await expect(page.locator('#evening')).toBeHidden();
    expect(await page.evaluate(() => [window.test.s.place, window.test.s.week!.day])).toEqual([
      'archive',
      1,
    ]);
    await page.evaluate(() => {
      window.test.s.week!.day = 4;
      window.test.finish(true);
    });
    await readable('#end', texts.week.won);
    await expect(page.locator('#more')).toBeHidden();
    await press(page.locator('#end .toshop'));
    await press(page.locator('#back'));
    await press(page.locator('#toWeek'));
    await readable('#week', texts.week.progress(5, 5));
    await expect(page.locator('#weekdays .done')).toHaveCount(5);
  });

test('The changelog screen shows the versions in the selected language', async ({
  page,
  server,
  press,
  chooseLanguage,
}) => {
  await page.goto(server.url);
  const entries = page.locator('#versions details'),
    first = entries.last(),
    older = page.locator('#newsOlder');
  /* to the last page, where the oldest version is */
  const toTheEnd = async () => {
    while (await older.isEnabled()) await press(older);
  };
  await press(page.locator('#news'));
  await expect(entries).toHaveCount(10);
  await expect(page.locator('#newsNewer')).toBeDisabled();
  /* only the newest version is open */
  await expect(page.locator('#versions details[open]')).toHaveCount(1);
  await expect(entries.first()).toHaveAttribute('open');
  await expect(page.locator('#changelog')).not.toContainText('for development');
  await toTheEnd();
  await expect(page.locator('#versions details[open]')).toHaveCount(0);
  await expect(first.locator('h3')).toHaveText('Erste Version');
  await expect(first.locator('img')).toHaveCount(2);
  await expect(first.locator('li').first()).toBeHidden();
  await press(first.locator('summary'));
  await expect(first.locator('li').first()).toContainText('Erste Version:');
  /* going back also works from the end of a page */
  await expect(page.locator('#newsBack')).toBeInViewport({ ratio: 1 });
  await press(page.locator('#newsBack'));

  await chooseLanguage('en');
  await press(page.locator('#news'));
  await expect(page.locator('#newsNewer')).toBeDisabled();
  /* The button has proved itself above, so the second time without waiting for every page */
  await older.evaluate((button: HTMLButtonElement) => {
    while (!button.disabled) button.click();
  });
  await expect(first.locator('h3')).toHaveText('First version');
  await page.keyboard.press('Escape');
  await expect(page.locator('#title')).toBeVisible();
});

test('Unread versions are counted on the start screen and highlighted once', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url);
  /* nothing is unread on the first visit */
  await expect(page.locator('#unread')).toBeHidden();
  await page.evaluate(() =>
    localStorage.setItem('cubicle-survivors-settings', JSON.stringify({ seenVersion: '0.1.128' })),
  );
  await page.reload();
  const count = +(await page.locator('#unread').textContent())!;
  expect(count).toBeGreaterThanOrEqual(3);
  expect(await page.evaluate(findTextProblems, '#title')).toEqual([]);
  await press(page.locator('#news'));
  await expect(page.locator('#versions .unread')).toHaveCount(Math.min(count, 10));
  await press(page.locator('#newsBack'));
  await expect(page.locator('#unread')).toBeHidden();
  await page.reload();
  await expect(page.locator('#unread')).toBeHidden();
  await press(page.locator('#news'));
  await expect(page.locator('#versions .unread')).toHaveCount(0);
});

test('Versions are grouped by the day where the player is', async ({ page, server, press }) => {
  await page.goto(server.url);
  await press(page.locator('#news'));
  const newest = new Date((await page.locator('#versions time').first().getAttribute('datetime'))!);
  for (const [days, name] of [
    [0, 'Heute'],
    [1, 'Gestern'],
    [2, newest.toLocaleDateString('de-DE', de.date)],
  ] as const) {
    const day = new Date(newest);
    day.setDate(day.getDate() + days);
    await page.clock.setFixedTime(day);
    await press(page.locator('#newsBack'));
    await press(page.locator('#news'));
    await expect(page.locator('#versions h2').first()).toHaveText(name);
  }
});

test('HR office only ever shows one tab, the selection stays visible', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await page.evaluate(() => (window.test.S.maxDay = 2));
  await press(page.locator('#title .toshop'));
  const panels = page.locator('#shop [role=tabpanel]:visible');
  await expect(panels).toHaveAttribute('id', 'panel-team');

  await press(page.locator('#tab-day'));
  await expect(panels).toHaveAttribute('id', 'panel-day');
  await press(page.locator('#day-1'));
  await expect(page.locator('#choice')).toContainText(de.days[1]!.name);
  /* every card has a visible picture, beside or above the text */
  const cards = page.locator(':is(#places, #days, #stress, #goals) button');
  for (const picture of await cards.locator('.picture > *').all()) {
    const size = (await picture.boundingBox())!;
    expect(size.width).toBeGreaterThan(90);
    expect(size.height).toBeGreaterThan(90);
  }
  await expect(cards.locator('.picture')).toHaveCount(await cards.count());

  /* on with the keyboard, after the last tab comes the first one again */
  await page.locator('#tab-day').press('ArrowRight');
  await expect(page.locator('#tab-shop')).toBeFocused();
  await page.keyboard.press('End');
  await expect(panels).toHaveAttribute('id', 'panel-achievements');

  /* Tabs and "Clock in" stay within reach even at the end of a long list */
  await page.locator('#achievements > div').last().scrollIntoViewIfNeeded();
  await expect(page.locator('#tabs')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#balance')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#start2')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#choice')).toContainText(de.days[1]!.name);
  await page.keyboard.press('ArrowRight');
  await expect(panels).toHaveAttribute('id', 'panel-team');
});

test('Everything about a character is next to the tiles or in a sheet from below', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await page.evaluate(() => (window.test.S.owned = ['hero', 'intern']));
  await press(page.locator('#title .toshop'));
  const phone = page.viewportSize()!.width <= 700,
    person = page.locator('#person'),
    name = page.locator('#personName'),
    choice = page.locator('#choice'),
    selected = page.locator('#people [aria-pressed=true]');
  await expect(page.locator('#people button')).toHaveCount(Object.keys(CHARACTERS).length);
  if (phone) await expect(person).toBeHidden();
  else await expect(name).toHaveText(de.characters.hero.name);

  /* Locked: only to look at, with what is missing */
  await press(page.locator('#character-barista'));
  await expect(name).toHaveText(de.characters.barista.name);
  await expect(name).toBeInViewport();
  await expect(page.locator('#profile .status')).toContainText(
    de.office.tasks.promote(de.weapons[CHARACTERS.barista.w].name),
  );
  await expect(page.locator('#choose')).toHaveCount(0);
  await expect(page.locator('#balance')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#training')).toBeHidden();
  await expect(selected).toHaveAttribute('id', 'character-hero');

  /* The next one can be reached right away. On phones it is only selected with the button. */
  await press(page.locator('#character-intern'));
  await expect(name).toHaveText(de.characters.intern.name);
  await expect(page.locator('#character-intern')).toBeInViewport();
  if (phone) {
    await expect(selected).toHaveAttribute('id', 'character-hero');
    /* Escape closes the sheet first and stays in the HR office */
    await page.keyboard.press('Escape');
    await expect(person).toBeHidden();
    await expect(page.locator('#shop')).toBeVisible();
    await press(page.locator('#character-intern'));
    await press(page.locator('#choose'));
    await expect(person).toBeHidden();
  }
  await expect(selected).toHaveAttribute('id', 'character-intern');
  await expect(choice).toContainText(de.characters.intern.name);

  /* The mouse wheel scrolls the page above the details too, in low windows once they are at their end */
  if (!phone) {
    for (const height of [900, 650]) {
      await page.setViewportSize({ width: 1366, height });
      await page.locator('#shop').evaluate((box) => (box.scrollTop = 0));
      await name.hover();
      /* Start at their end: after scrolling them with the wheel, Firefox only moves on to the page after 1.5 seconds */
      await person.evaluate((box) => (box.scrollTop = box.scrollHeight));
      await expect(async () => {
        await page.mouse.wheel(0, 2000);
        expect(await page.locator('#shop').evaluate((box) => box.scrollTop)).toBeGreaterThan(200);
      }).toPass({ timeout: 5000 });
    }
    return;
  }

  /* Phone in landscape: side by side, both within reach */
  await page.setViewportSize({ width: 844, height: 390 });
  await press(page.locator('#character-hero'));
  await expect(selected).toHaveAttribute('id', 'character-hero');
  await expect(name).toHaveText(de.characters.hero.name);
  await expect(name).toBeInViewport();
  await expect(page.locator('#character-hero')).toBeInViewport();
  expect(await page.evaluate(findTextProblems, '#panel-team')).toEqual([]);
});

test('Start screen shows what clocking in starts with and leads to each selection', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  const field = (list: string) => page.locator(`#today [data-list=${list}]`);
  await expect(field('people')).toContainText(de.characters.hero.name);
  await expect(field('places')).toContainText(de.places.office.name);
  await expect(field('days')).toContainText(de.days[0]!.name);
  await expect(field('goals')).toContainText(de.goal.none);

  await page.evaluate(() => Object.assign(window.test.S, { maxDay: 2, money: 500 }));
  /* every field opens its tab at the right place */
  const change = async (list: string, panel: string, option?: string) => {
    await press(field(list));
    await expect(page.locator('#panel-' + panel)).toBeVisible();
    await expect(page.locator(`#${list} [aria-pressed=true]`)).toBeInViewport();
    await expect(page.locator(`#${list} [aria-pressed=true]`)).toBeFocused();
    if (option) await press(page.locator(option));
    await press(page.locator('#back'));
  };
  await change('people', 'team');
  await change('places', 'day');
  await change('days', 'day', '#day-2');
  await change('goals', 'day', '#goal-early');
  await expect(field('days')).toContainText(de.days[2]!.name);
  await expect(field('goals')).toContainText(de.goals.early.name);
  await expect(field('goals')).toContainText(de.money('100'));
  expect(await page.evaluate(findTextProblems, '#title')).toEqual([]);

  await press(page.locator('#start'));
  const goal = await page.evaluate(() => window.test.s.goal);
  expect(goal).toMatchObject({ k: 'early', stake: 100 });
});

test('Stress is changed on the start screen with minus and plus', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  const bar = page.locator('#stressBar'),
    less = page.locator('#stressLess'),
    more = page.locator('#stressMore'),
    title = async (change: Partial<Career>) => {
      await page.evaluate((o) => Object.assign(window.test.S, o), change);
      await press(page.locator('#title .toshop'));
      await press(page.locator('#back'));
    };
  /* nothing to choose before the first win */
  await expect(bar).toBeHidden();
  await title({ maxStress: { office: 2 } });
  await expect(bar).toContainText(de.stress.none);
  await expect(less).toBeDisabled();
  await press(more);
  await expect(bar).toContainText(de.stress.level(1));
  await press(more);
  await expect(bar).toContainText(de.stress.levels.pressure.name);
  await expect(more).toBeDisabled();
  /* the keyboard goes on with the other button */
  await expect(less).toBeFocused();
  await expect(page.locator('#stressPips .on')).toHaveCount(2);
  await press(less);
  await expect(bar).toContainText(de.stress.level(1));
  /* the middle leads to the explanations, and the choice survives reloading */
  await press(page.locator('#stressInfo'));
  await expect(page.locator('#stress-1')).toBeFocused();
  await page.reload();
  await expect(bar).toContainText(de.stress.level(1));
  await press(page.locator('#start'));
  await press(page.locator('#pau'));
  await expect(page.locator('#pauseGoal')).toContainText(de.stress.level(1));
  await page.reload();
  /* another floor without a win: says what is missing */
  await title({ place: 'server' });
  await expect(bar).toContainText(de.stress.locked(1));
  await expect(more).toBeDisabled();

  /* every level on the narrowest screen, and the highest in the other shapes with "Clock in" still in view */
  await title({ place: 'office', maxStress: { office: 10 }, stress: 0 });
  await page.setViewportSize({ width: 320, height: 568 });
  for (let n = 0; n <= 10; n++) {
    await expect(page.locator('#stressLevel')).toHaveText(de.stress.level(n));
    expect(await page.evaluate(findTextProblems, '#stressBar')).toEqual([]);
    if (n < 10) await press(more);
  }
  for (const size of [
    { width: 1000, height: 560 },
    { width: 844, height: 390 },
    { width: 568, height: 320 },
  ]) {
    await page.setViewportSize(size);
    await expect.poll(() => page.evaluate(findTextProblems, '#stressBar')).toEqual([]);
    await expect(page.locator('#start')).toBeInViewport({ ratio: 1 });
  }
});

test('Performance target: the stake is deducted, stays gone after reloading and is paid out', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  const money = () => page.evaluate(() => window.test.S.money);
  await press(page.locator('#title .toshop'));
  await press(page.locator('#tab-day'));
  await expect(page.locator('#goal-early')).toBeDisabled();
  await press(page.locator('#back'));

  await page.evaluate(() => (window.test.S.money = 400));
  const agree = async (stake: number) => {
    await press(page.locator('#title .toshop'));
    await press(page.locator('#tab-day'));
    await press(page.locator('#goal-early'));
    await expect(page.locator('#stake-500')).toBeDisabled();
    await press(page.locator('#stake-' + stake));
    await expect(page.locator('#choice')).toContainText(de.goals.early.name);
    await press(page.locator('#start2'));
    await expect(page.locator('#hud')).toBeVisible();
  };
  await agree(250);
  await page.reload();
  expect(await money()).toBe(150);
  await expect(page.locator('#today')).not.toContainText(de.goals.early.name);

  await agree(100);
  await page.evaluate(() => window.test.finish(true));
  await expect(page.locator('#es')).toContainText(de.goal.result(true, '+' + de.money('200')));
  expect(await money()).toBeGreaterThanOrEqual(250);
});

test('Weapons, gear and small bonuses are separate and fit', async ({ page, server, press }) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  await expect(page.locator('#slots .weapons .slot')).toHaveCount(1);
  await expect(page.locator('#slots .gear')).toHaveCount(0);

  await expect(page.locator('#slots .extras')).toHaveCount(0);

  const fits = async (counts: [number, number], picked: number) => {
    await page.evaluate(
      ({ groups: [weapons, gear], extras, picked }) => {
        const { s, slots, event } = window.test;
        s.p.w = {};
        s.p.p = {};
        (weapons as WeaponId[]).forEach((k, i) => (s.p.w[k] = i ? 5 : 6));
        for (const k of gear as GearId[]) s.p.p[k] = 5;
        s.p.extras = picked ? Object.fromEntries(extras.map((k) => [k, picked])) : {};
        slots();
        event('cake');
      },
      {
        groups: [de.weapons, de.gear].map((group, i) =>
          (Object.keys(group) as string[]).slice(0, counts[i]),
        ),
        extras: Object.keys(de.extras),
        picked,
      },
    );
    await expect(page.locator('#slots .weapons .slot')).toHaveCount(counts[0]);
    await expect(page.locator('#slots .gear .slot')).toHaveCount(counts[1]);
    await expect(page.locator('#boss')).toBeVisible();
    expect(await page.evaluate(findTextProblems, '#hud')).toEqual([]);

    const [weapons, gear, bar] = await Promise.all(
      ['#slots .weapons', '#slots .gear', '#boss'].map((k) => page.locator(k).boundingBox()),
    );
    expect(gear!.y).toBe(weapons!.y);
    expect(gear!.x).toBeGreaterThanOrEqual(weapons!.x + weapons!.width);
    expect(gear!.x + gear!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    expect(bar!.y + bar!.height).toBeLessThanOrEqual(weapons!.y);
    if (!picked) return;
    /* above the weapons and below the bar, even with high numbers */
    await expect(page.locator('#slots .extras .slot')).toHaveCount(Object.keys(de.extras).length);
    const extras = await page.locator('#slots .extras').boundingBox();
    expect(extras!.y + extras!.height).toBeLessThanOrEqual(weapons!.y);
    expect(extras!.x + extras!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    expect(bar!.y + bar!.height).toBeLessThanOrEqual(extras!.y);
    if (await page.locator('#roll').isVisible())
      expect((await page.locator('#roll').boundingBox())!.y).toBeLessThan(bar!.y);
  };
  /* full bar, plus an event with its bar right above. The sales rep carries five weapons and three
     pieces of gear, everyone else four and four. */
  for (const counts of [
    [4, 4],
    [5, 3],
  ] as [number, number][])
    for (const picked of [0, 250]) await fits(counts, picked);
});

test('Start screen: the picture of the character shows the highest stress level won', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  const picture = page.locator('#today [data-list=people] .picture');
  await expect(picture.locator('.stamp')).toHaveCount(0);
  await page.evaluate(() => {
    window.test.S.wins = { hero: { stress: 10, days: [0] } };
    window.test.office();
  });
  await press(page.locator('#title .toshop'));
  await press(page.locator('#back'));
  await expect(picture.locator('.stamp')).toHaveText('10');
  await expect(picture.locator('.scene')).toHaveCSS('background-image', /^url\(.+url\(.+url\(/);
  /* inside the picture and next to the face in its middle */
  const [frame, stamp] = await Promise.all([
    picture.boundingBox(),
    picture.locator('.stamp').boundingBox(),
  ]);
  expect(stamp!.x).toBeGreaterThan(frame!.x);
  expect(stamp!.y).toBeGreaterThan(frame!.y);
  expect(stamp!.x + stamp!.width).toBeLessThan(frame!.x + frame!.width / 2 - frame!.height * 0.25);
  expect(await page.evaluate(findTextProblems, '#title')).toEqual([]);
});

test('Phone in landscape: start screen and displays are readable and do not overlap', async ({
  page,
  server,
  press,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(server.url + '#test');
  for (const size of [
    { width: 844, height: 390 },
    { width: 667, height: 375 },
  ]) {
    await page.setViewportSize(size);
    await expect.poll(() => page.evaluate(findTextProblems, '#title')).toEqual([]);
    await expect(page.locator('#start')).toBeInViewport({ ratio: 1 });
  }
  await press(page.locator('#toControls'));
  expect(await page.evaluate(findTextProblems, '#controls')).toEqual([]);
  await expect(page.locator('#controlsBack')).toBeInViewport({ ratio: 1 });
  await press(page.locator('#controlsBack'));

  /* Packing list: the count and the way back stay in view */
  await page.evaluate((all) => {
    window.test.S.achievements = all;
    window.test.office();
  }, Object.keys(en.achievements));
  await press(page.locator('#title .toshop'));
  await press(page.locator('#tab-day'));
  await press(page.locator('#toPacking'));
  for (const size of [
    { width: 932, height: 430 },
    { width: 568, height: 320 },
  ]) {
    await page.setViewportSize(size);
    expect(await page.evaluate(findTextProblems, '#packing')).toEqual([]);
    await expect(page.locator('#packingBack')).toBeInViewport({ ratio: 1 });
  }
  await press(page.locator('#packingBack'));
  await press(page.locator('#back'));

  await press(page.locator('#start'));
  await page.evaluate(() => {
    const { s, slots, event } = window.test;
    s.p.w = { stapler: 1, mugs: 1, punch: 1, spill: 1 };
    s.p.p = { sneakers: 1, magnet: 1, fruit: 1, battery: 1 };
    s.p.extras = {
      praise: 99,
      shortcut: 99,
      cookie: 99,
      powerbar: 99,
      clover: 99,
      breeze: 99,
      priority: 99,
    };
    slots();
    event('cake');
  });
  await expect(page.locator('#boss')).toBeVisible();
  const hint = Object.values(de.foeIntros).reduce((a, b) => (b.length > a.length ? b : a));
  for (const size of [
    { width: 932, height: 430 },
    { width: 844, height: 390 },
    { width: 667, height: 375 },
    { width: 568, height: 320 },
  ]) {
    await page.setViewportSize(size);
    expect(await page.evaluate(findTextProblems, '#hud')).toEqual([]);
    const boxes = await page.evaluate((text) => {
      /* the finished hint, without its movement */
      const msg = document.getElementById('msg');
      msg!.textContent = text;
      msg!.classList.add('on');
      msg!.style.transition = 'none';
      return ['badge', 'clock', 'pau', 'progress', 'msg', 'boss', 'slots', 'roll', 'ability']
        .map((id) => [id, document.getElementById(id)!.getBoundingClientRect()] as const)
        .filter(([, r]) => r.width)
        .map(([id, { left, top, right, bottom }]) => ({ id, left, top, right, bottom }));
    }, hint);
    for (const a of boxes)
      for (const b of boxes)
        if (a.id < b.id)
          expect(
            a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top,
            `${size.width}: ${a.id} on top of ${b.id}`,
          ).toBe(false);
    /* The player stands in the middle and is about 50 pixels tall. Even the longest hint stays above. */
    expect(boxes.find((o) => o.id === 'msg')!.bottom).toBeLessThan(size.height / 2 - 40);
  }

  /* Call of the boss: the answers are in view without scrolling */
  await callAbout(page, 'spotless');
  for (const size of [
    { width: 844, height: 390 },
    { width: 568, height: 320 },
  ]) {
    await page.setViewportSize(size);
    expect(await page.evaluate(findTextProblems, '#call')).toEqual([]);
    for (const id of ['#accept', '#refuse'])
      await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
  }
});

test('Arrows at the edge never get behind the displays', async ({ page, server, press }) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  for (const size of [
    page.viewportSize()!,
    { width: 1600, height: 900 },
    { width: 1024, height: 768 },
    { width: 844, height: 390 },
    { width: 667, height: 375 },
  ]) {
    await page.setViewportSize(size);
    /* The game only knows the new size after the resize event, which WebKit sends a little later */
    await page.waitForFunction(() => {
      const canvas = document.querySelector('canvas')!,
        sharpness = (Math.min(devicePixelRatio, 2) * window.test.settings.resolution) / 100;
      return (
        canvas.width === Math.floor(innerWidth * sharpness) &&
        canvas.height === Math.floor(innerHeight * sharpness)
      );
    });
    const covered = await page.evaluate(() => {
      const { test } = window,
        { s } = test,
        hits: string[] = [];
      s.p.w = { stapler: 1, mugs: 1, punch: 1, spill: 1 };
      s.p.p = { sneakers: 1, magnet: 1, fruit: 1, battery: 1 };
      test.slots();
      if (!test.cake) test.event('cake');
      for (let a = 0; a < 360; a += 15) {
        test.cake!.x = s.p.x + Math.cos((a / 180) * Math.PI) * 3000;
        test.cake!.y = s.p.y + Math.sin((a / 180) * Math.PI) * 3000;
        test.draw();
        const arrow = test.arrows().find((o) => o.k === 'cake')!,
          x = innerWidth / 2 + arrow.x,
          y = innerHeight / 2 + arrow.y,
          /* about half as big as the smallest arrow */
          r = 14;
        for (const id of [
          'badge',
          'clock',
          'btns',
          'progress',
          'boss',
          'slots',
          'roll',
          'ability',
        ]) {
          const b = document.getElementById(id)!.getBoundingClientRect();
          if (b.width && x > b.left - r && x < b.right + r && y > b.top - r && y < b.bottom + r)
            hits.push(`${a} degrees: ${id}`);
        }
      }
      return hits;
    });
    expect(covered, `${size.width}x${size.height}`).toEqual([]);
  }
});

test('Call of the boss: the answer counts, and the request shows on the door sign until the reward', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  const { requests } = de;
  await callAbout(page, 'austerity');
  await expect(page.locator('#accept')).toBeFocused();
  /* for a moment nothing counts, otherwise walking on would answer by accident */
  await page.waitForTimeout(400);
  await press(page.locator('#refuse'));
  await expect(page.locator('#call')).toBeHidden();
  expect(await page.evaluate(() => window.test.s.request)).toBeNull();

  await callAbout(page, 'austerity');
  await page.waitForTimeout(400);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#refuse')).toBeFocused();
  await page.keyboard.press('1');
  await expect(page.locator('#call')).toBeHidden();
  await expect(page.locator('#boss strong')).toHaveText(requests.list.austerity.name);
  await press(page.locator('#pau'));
  await expect(page.locator('#pauseGoal')).toContainText(requests.list.austerity.name);
  await press(page.locator('#resume'));
  await page.evaluate(() => {
    window.test.s.request!.t = 0.01;
    window.test.update(0.02);
  });
  await expect(page.locator('#boss')).toBeHidden();
});

test('Sound is next to the clock on large screens and in the pause menu on phones', async ({
  page,
  server,
  press,
  hasTouch,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  const button = page.locator('#snd'),
    pick = (value: string) => page.locator(`#pauseSound [data-value=${value}]`),
    stored = () => page.evaluate(() => localStorage.getItem('cubicle-survivors-sound'));
  if (!hasTouch) {
    await button.click();
    expect(await stored()).toBe('0');
    await press(page.locator('#pau'));
    await expect(page.locator('#pauseSound')).toBeHidden();
    return;
  }
  await expect(button).toBeHidden();
  await press(page.locator('#pau'));
  await expect(pick('on')).toHaveAttribute('aria-pressed', 'true');
  await press(pick('off'));
  await expect(pick('off')).toHaveAttribute('aria-pressed', 'true');
  expect(await stored()).toBe('0');
  /* the settings show the same */
  await press(page.locator('#pauseSettings'));
  await expect(page.locator('#soundSwitch [data-value=off]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await press(page.locator('#settingsBack'));
  await press(pick('on'));
  expect(await stored()).toBe('1');
});

test('Picking shows the current bonuses, pausing all values, with explanations', async ({
  page,
  server,
  press,
  hasTouch,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  await page.evaluate(() => {
    const { p } = window.test.s;
    p.p = { tiepin: 2, thickskin: 1 };
  });
  const tip = page.locator('#tip');
  /* Hover on the desktop, tap on the phone */
  const explained = async (screen: string) => {
    const bar = page.locator(screen + ' .equipment'),
      icon = (k: string) => bar.locator(`[data-k=${k}]`);
    if (screen === '#level') await expect(bar).toContainText('+24 % Schaden');
    else {
      const damage = bar.locator('[data-stat=dmg]');
      await expect(damage).toContainText('124\u00a0%');
      await (hasTouch ? damage.tap() : damage.hover());
      await expect(tip).toContainText(de.gear.tiepin.name);
      await expect(tip).toBeInViewport({ ratio: 1 });
    }
    await expect(page.locator('#slots')).toBeHidden();
    const point = (locator: Locator) => (hasTouch ? locator.tap() : locator.hover());
    await point(icon('tiepin'));
    await expect(tip).toContainText(de.gear.tiepin.text);
    await expect(tip).toBeInViewport({ ratio: 1 });
    await point(icon('stapler'));
    await expect(tip).toContainText(de.weapons.stapler.text);
    await point(page.locator(screen + ' h2'));
    await expect(tip).toBeHidden();
  };

  await press(page.locator('#pau'));
  await explained('#pause');
  await page.keyboard.press('Escape');
  await expect(page.locator('#slots')).toBeVisible();

  await page.evaluate(() => {
    const { p } = window.test.s;
    p.xp = p.need;
  });
  await explained('#level');
  /* An icon does not pick a card */
  await expect(page.locator('#level')).toBeVisible();
});

test('Settings: two columns without scrolling on a desktop, one on a phone', async ({
  page,
  server,
  press,
  hasTouch,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#titleSettings'));
  const top = async (id: string) => (await page.locator(id).boundingBox())!.y;
  if (hasTouch) expect(await top('#resolution')).toBeGreaterThan(await top('#shake'));
  else {
    expect(await top('#fullscreen')).toBe(await top('#soundSwitch'));
    expect(await top('#settingsBack')).toBe(await top('#toTransfer'));
    expect(
      await page.locator('#settings').evaluate((s) => s.scrollHeight - s.clientHeight),
    ).toBeLessThanOrEqual(0);
  }
});

test('Settings apply immediately and are kept after reloading', async ({ page, server, press }) => {
  await page.goto(server.url + '#test');
  const button = (id: string, value: string | number) =>
    page.locator(`#${id} [data-value="${value}"]`);
  const width = () =>
    page.evaluate(() => (document.getElementById('cv') as HTMLCanvasElement).width);
  const full = await width();
  await press(page.locator('#start'));
  await press(page.locator('#pau'));
  await press(page.locator('#pauseSettings'));

  await press(button('resolution', 50));
  expect(await width()).toBe(Math.floor(full / 2));
  await expect(page.locator('#resolutionHint')).toContainText(`${await width()} × `);
  await expect(button('camera', 'far')).toHaveAttribute('aria-pressed', 'true');
  await press(button('camera', 'medium'));
  await expect(button('camera', 'medium')).toHaveAttribute('aria-pressed', 'true');
  await press(button('camera', 'near'));
  await press(button('music', -1));
  await press(button('music', -1));
  await expect(page.locator('#music output')).toHaveText(de.percent(80));
  await expect(button('effects', 'full')).toHaveAttribute('aria-pressed', 'true');
  await press(button('effects', 'low'));
  await press(button('shake', 'off'));
  await press(button('quips', 'off'));
  await page.keyboard.press('KeyM');
  await expect(button('soundSwitch', 'off')).toHaveAttribute('aria-pressed', 'true');
  /* turning it up switches the sound back on */
  await press(button('sounds', 1));
  await expect(button('soundSwitch', 'on')).toHaveAttribute('aria-pressed', 'true');

  /* the iPhone has no full screen, so there is no switch for it */
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await press(button('fullscreen', 'on'));
    await expect(button('fullscreen', 'on')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    await press(button('fullscreen', 'off'));
    await expect(button('fullscreen', 'off')).toHaveAttribute('aria-pressed', 'true');
  } else await expect(button('fullscreen', 'on')).toBeHidden();

  /* back to the same run, also in the other language */
  await press(page.locator('#settingsLanguage [data-language=en]'));
  await page.keyboard.press('Escape');
  await expect(page.locator('#pause')).toContainText(en.ui.pauseTitle);
  await press(page.locator('#resume'));
  await expect(page.locator('#slots')).toContainText(en.hud.weapons);

  /* even without a run you can hear the music in the settings */
  await page.addInitScript(() => {
    globalThis.notes = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...values) {
      globalThis.notes++;
      return start.apply(this, values);
    };
  });
  await page.reload();
  expect(await width()).toBe(Math.floor(full / 2));
  await press(page.locator('#titleSettings'));
  await expect.poll(() => page.evaluate(() => globalThis.notes)).toBeGreaterThan(0);
  await expect(page.locator('#music output')).toHaveText(en.percent(80));
  await expect(button('shake', 'off')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('camera', 'near')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('effects', 'low')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#title')).toBeVisible();
});

test('Music plays on the start screen and stops in the background', async ({
  page,
  server,
  press,
}) => {
  await page.addInitScript(() => {
    globalThis.notes = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...values) {
      globalThis.notes++;
      globalThis.sounds = this.context as AudioContext;
      return start.apply(this, values);
    };
    let inFront = true;
    document.hasFocus = () => inFront;
    globalThis.bringToFront = (value) => {
      inFront = value;
      dispatchEvent(new Event(value ? 'focus' : 'blur'));
    };
  });
  await page.goto(server.url + '#test');
  const more = async () => {
    const before = await page.evaluate(() => globalThis.notes);
    await expect.poll(() => page.evaluate(() => globalThis.notes)).toBeGreaterThan(before + 5);
  };
  const state = () => page.evaluate(() => globalThis.sounds.state);
  /* any key will do */
  await page.keyboard.press('ArrowDown');
  await more();

  await page.evaluate(() => globalThis.bringToFront(false));
  await expect.poll(state).toBe('suspended');
  const before = await page.evaluate(() => globalThis.notes);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => globalThis.notes)).toBe(before);
  await page.evaluate(() => globalThis.bringToFront(true));
  await expect.poll(state).toBe('running');
  await more();

  await press(page.locator('#titleSettings'));
  await expect(page.locator('#background [data-value=off]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await press(page.locator('#background [data-value=on]'));
  await press(page.locator('#settingsBack'));
  await page.evaluate(() => globalThis.bringToFront(false));
  await more();
  expect(await state()).toBe('running');
});

test('Post-processing on the graphics card belongs to full effects and shows a picture', async ({
  page,
  server,
}) => {
  /* There is no graphics card here, the processor imitates it. The game normally refuses that. */
  await page.addInitScript(() => {
    window.graphicsCard?.();
    const { getExtension } = WebGLRenderingContext.prototype;
    WebGLRenderingContext.prototype.getExtension = function (
      this: WebGLRenderingContext,
      name: string,
    ) {
      return name === 'WEBGL_debug_renderer_info'
        ? null
        : getExtension.call(this, name as 'WEBGL_multi_draw');
    } as typeof getExtension;
  });
  await page.goto(server.url + '#test');
  const works = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl'));
  test.skip(!works, 'Browser without WebGL');
  await expect(page.locator('#gl')).toBeHidden();
  await page.locator('#start').click();
  await expect(page.locator('#gl')).toBeVisible();
  /* the player stands on the floor in the middle, it must not be a single colour there */
  const colors = () =>
    page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      const gl = document.getElementById('gl') as HTMLCanvasElement,
        c = document.createElement('canvas');
      c.width = c.height = 40;
      const x = c.getContext('2d');
      x!.drawImage(gl, gl.width / 2 - 60, gl.height / 2 - 60, 120, 120, 0, 0, 40, 40);
      return new Set(new Uint32Array(x!.getImageData(0, 0, 40, 40).data.buffer)).size;
    });
  await expect.poll(colors).toBeGreaterThan(50);
  await page.locator('#pau').click();
  await page.locator('#pauseSettings').click();
  await page.locator('#effects [data-value=low]').click();
  await expect(page.locator('#gl')).toBeHidden();
});

test('Stress can be changed with the controller', async ({ page, server }) => {
  await page.addInitScript(() => {
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false }));
    globalThis.padButtons = buttons;
    navigator.getGamepads = () => [
      { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons } as unknown as Gamepad,
    ];
  });
  const [A, UP, LEFT, RIGHT] = [0, 12, 14, 15];
  const push = (...order: number[]) =>
    page.evaluate(async (list) => {
      const frames = async () => {
        for (let n = 0; n < 2; n++) await new Promise(requestAnimationFrame);
      };
      for (const i of list) {
        globalThis.padButtons[i]!.pressed = true;
        await frames();
        globalThis.padButtons[i]!.pressed = false;
        await frames();
      }
    }, order);
  await page.goto(server.url + '#test');
  await page.evaluate(() => (window.test.S.maxStress = { office: 2 }));
  await page.locator('#title .toshop').click();
  await page.locator('#back').click();
  await page.locator('#start').focus();
  await push(A);
  await expect(page.locator('#start')).toBeFocused();
  /* on the desk the bar is above the performance target, on the clipboard above the button */
  await push(...(page.viewportSize()!.width >= 1000 ? [LEFT, UP] : [UP]));
  await expect(page.locator('#stressBar :focus')).toHaveCount(1);
  await push(RIGHT, RIGHT);
  await expect(page.locator('#stressMore')).toBeFocused();
  await push(A, A);
  await expect(page.locator('#stressLevel')).toHaveText(de.stress.level(2));
  await expect(page.locator('#stressLess')).toBeFocused();
  await push(A);
  await expect(page.locator('#stressLevel')).toHaveText(de.stress.level(1));
});

test('Controller operates menus, selection, walking and pause', async ({
  page,
  server,
  hasTouch,
}) => {
  /* Playwright has no controllers, hence a stand-in with the standard mapping */
  await page.addInitScript(() => {
    const pad = {
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
    };
    globalThis.pad = pad;
    navigator.getGamepads = () => [null, pad.connected ? (pad as unknown as Gamepad) : null];
  });
  const [A, B, RB, START, UP, DOWN, LEFT, RIGHT] = [0, 1, 5, 9, 12, 13, 14, 15];
  /* press for two frames and let go, so that the game loop sees both */
  const push = async (...order: number[]) => {
    for (const button of order)
      await page.evaluate(async (i) => {
        const frames = async () => {
          for (let n = 0; n < 2; n++) await new Promise(requestAnimationFrame);
        };
        globalThis.pad.buttons[i]!.pressed = true;
        await frames();
        globalThis.pad.buttons[i]!.pressed = false;
        await frames();
      }, button);
  };
  const tilt = (...axes: number[]) => page.evaluate((v) => (globalThis.pad.axes = v), axes);
  const focused = page.locator(':focus');
  const levelUp = () =>
    page.evaluate(() => {
      const { p } = window.test.s;
      p.xp = p.need;
    });

  await page.goto(server.url + '#test');
  await page.evaluate(() => {
    const { S } = window.test;
    S.money = 100;
    S.rounds = [
      { character: 'hero', place: 'office', day: 0, upgrades: 0, won: true, daily: false },
    ] as Round[];
  });

  /* The first press only shows the selection, then it leads to the HR office */
  await push(A);
  await expect(page.locator('#start')).toBeFocused();
  /* On the desk the way leads along the four pictures, on the clipboard straight down */
  const desk = page.viewportSize()!.width >= 1000;
  await push(...(desk ? [LEFT, LEFT, LEFT, LEFT, UP] : [DOWN, DOWN, RIGHT]));
  await expect(page.locator('#title .toshop')).toBeFocused();
  await push(A);
  await expect(page.locator('#tab-team')).toBeFocused();

  /* Choose a character. On phones the selection moves into the sheet, B only closes that. */
  await push(DOWN, RIGHT);
  await expect(page.locator('#character-intern')).toBeFocused();
  await push(A);
  await expect(page.locator('#personName')).toHaveText(de.characters.intern.name);
  if (page.viewportSize()!.width <= 700) {
    await expect(page.locator('#personClose')).toBeFocused();
    await push(DOWN);
    await expect(page.locator('#personClose')).toBeFocused();
    await push(B);
    await expect(page.locator('#person')).toBeHidden();
  }
  await expect(page.locator('#people :focus')).toBeInViewport();
  await expect(page.locator('#shop')).toBeVisible();
  await page.locator('#tab-team').focus();
  await push(RB, RB, RB);
  await expect(page.locator('#panel-shop')).toBeVisible();

  /* buy until the money runs out: the selection stays on a usable button */
  await push(DOWN);
  await expect(focused).toHaveAttribute('id', /^buy-/);
  await push(A);
  expect(await page.evaluate(() => window.test.S.money)).toBeLessThan(100);
  await expect(page.locator('button:enabled:focus')).toBeInViewport({ ratio: 1 });

  /* Expand the statistics. The achievements have no buttons, yet you can scroll to the end */
  await push(RB);
  await expect(page.locator('#tab-achievements')).toBeFocused();
  await push(DOWN, A);
  await expect(page.locator('#statistics')).toBeVisible();
  for (let i = 0; i < 40 && !(await page.locator('.foot :focus').count()); i++) await push(DOWN);
  await expect(page.locator('#achievements > div').last()).toBeInViewport();
  await expect(page.locator('#shop .foot button:focus')).toBeVisible();

  /* Packing list: A leaves a weapon at home and keeps the selection, B goes back to its button */
  await page.evaluate((all) => {
    window.test.S.achievements = all;
    window.test.office();
  }, Object.keys(de.achievements));
  await page.locator('#tab-day').focus();
  await push(A);
  await page.locator('#toPacking').focus();
  await push(A);
  await expect(page.locator('#pack-mugs')).toBeFocused();
  await push(DOWN, A);
  const away = page.locator('#packingList [aria-pressed=true]');
  await expect(away).toBeFocused();
  const weapon = await away.locator('strong').textContent();
  await push(B);
  await expect(page.locator('#toPacking')).toBeFocused();
  await expect(page.locator('#toPacking')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#packingToday')).toContainText(weapon!);

  /* B goes back to the same button */
  await push(B);
  await expect(page.locator('#title .toshop')).toBeFocused();
  await push(...(desk ? [DOWN, RIGHT, RIGHT, RIGHT, RIGHT] : [UP, UP]), A);
  await expect(page.locator('#hud')).toBeVisible();

  /* Walking */
  const x = () => page.evaluate(() => window.test.s.p.x);
  const before = await x();
  await tilt(1, 0, 0, 0);
  await expect.poll(x).toBeGreaterThan(before + 40);

  /* A rolls while playing. If the selection opens meanwhile, hasty pressing does not pick a card yet */
  const rolls = () => page.evaluate(() => window.test.s.p.rollWait > 0);
  await push(A);
  expect(await rolls()).toBe(true);
  await levelUp();
  await expect(page.locator('#level')).toBeVisible();
  await push(A, A);
  await expect(page.locator('#level')).toBeVisible();
  await page.waitForTimeout(1000);
  await push(A);
  await expect(page.locator('#level')).toBeHidden();

  /* The stick still being held does not move the selection, only after letting go */
  await levelUp();
  const cards = page.locator('#cards button');
  await expect(cards.first()).toBeFocused();
  await page.waitForTimeout(600);
  await expect(cards.first()).toBeFocused();
  await tilt(0, 0, 0, 0);
  const next = (await cards.nth(1).boundingBox())!.y > (await cards.first().boundingBox())!.y + 50;
  await push(next ? DOWN : RIGHT);
  await expect(cards.nth(1)).toBeFocused();

  /* Cancel dismissing with B, then take the card */
  await page.locator('#veto').focus();
  await push(A);
  await expect(page.locator('#cards')).toHaveClass('striking');
  await push(B);
  await expect(page.locator('#cards')).not.toHaveClass('striking');
  await cards.nth(1).focus();
  await push(A);
  await expect(page.locator('#level')).toBeHidden();

  await push(START);
  await expect(page.locator('#resume')).toBeFocused();
  /* Settings: turn the volume down, B leads back to the pause menu */
  /* on phones the sound comes first */
  if (hasTouch) await push(DOWN);
  await push(DOWN, A);
  await expect(page.locator('#settings')).toBeVisible();
  await push(DOWN, LEFT);
  await expect(page.locator('#music button').first()).toBeFocused();
  await push(A);
  await expect(page.locator('#music output')).toHaveText(de.percent(90));
  await push(B);
  await expect(page.locator('#pauseSettings')).toBeFocused();
  await push(B);
  await expect(page.locator('#pause')).toBeHidden();
  /* Without a connection the game pauses */
  await page.evaluate(() => (globalThis.pad.connected = false));
  await expect(page.locator('#pause')).toBeVisible();
});

test('Special ability: the E key or the button on the phone', async ({
  page,
  server,
  press,
  hasTouch,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  const button = page.locator('#ability');
  await expect(button).toBeInViewport({ ratio: 1 });
  if (hasTouch) {
    const [upper, lower] = [await button.boundingBox(), await page.locator('#roll').boundingBox()];
    expect(upper!.y + upper!.height).toBeLessThanOrEqual(lower!.y);
    await button.tap();
  } else await page.keyboard.press('e');
  await expect.poll(() => page.evaluate(() => window.test.s.p.ability.wait)).toBeGreaterThan(0);
  await expect(button).toHaveClass('active');
});

test('Dodge roll: space bar and button on the phone, without picking a card by accident', async ({
  page,
  server,
  press,
  hasTouch,
}) => {
  await page.goto(server.url + '#test');
  await press(page.locator('#start'));
  const button = page.locator('#roll');
  const wait = () => page.evaluate(() => window.test.s.p.rollWait);
  if (hasTouch) {
    /* The button is not covered, even when everything at the bottom is full */
    await page.evaluate(() => {
      const { s, slots, event } = window.test;
      s.p.w = { stapler: 1, mugs: 1, punch: 1, spill: 1 };
      s.p.p = { sneakers: 1, magnet: 1, fruit: 1, battery: 1 };
      slots();
      event('cake');
    });
    await expect(page.locator('#boss')).toBeVisible();
    const [box, bar] = [await button.boundingBox(), await page.locator('#boss').boundingBox()];
    expect(box!.y + box!.height).toBeLessThanOrEqual(bar!.y);
    await expect(button).toBeInViewport({ ratio: 1 });
    await button.tap();
  } else {
    await expect(button).toBeHidden();
    await page.keyboard.press('Space');
  }
  await expect.poll(wait).toBeGreaterThan(0);

  /* Still held or hastily pressed again when the selection opens */
  await page.keyboard.down('Space');
  await page.evaluate(() => {
    const { p } = window.test.s;
    p.xp = p.need;
  });
  await expect(page.locator('#cards button').first()).toBeFocused();
  await page.keyboard.up('Space');
  await page.keyboard.press('Space');
  await expect(page.locator('#level')).toBeVisible();
  await page.waitForTimeout(1000);
  await page.keyboard.press('Space');
  await expect(page.locator('#level')).toBeHidden();

  /* After a defeat, too, the next day does not start right away */
  await page.keyboard.press('Space');
  await page.evaluate(() => window.test.finish(false));
  await page.keyboard.press('Space');
  await expect(page.locator('#end')).toBeVisible();
});

test('Boss portrait appears in a free corner, waits during a pause and leaves by itself', async ({
  page,
  server,
  press,
}) => {
  await page.goto(server.url + '#test');
  const portrait = page.locator('#entrance');
  /* the boss arrives at noon, with every slot taken. It comes from the top right with nobody else around: the portrait
     makes way for danger behind it, and on the phone a random direction leads through its corner now and then. */
  const noon = () =>
    page.evaluate(() => {
      const { s, slots, at, update } = window.test;
      s.p.w = { stapler: 1, mugs: 1, punch: 1, spill: 1 };
      s.p.p = { sneakers: 1, magnet: 1, fruit: 1, battery: 1 };
      s.p.hp = s.p.mh = 1e6;
      slots();
      at(179.99);
      update(0.02);
      const { boss, foes, p } = window.test.s;
      foes.splice(0, foes.length, boss!);
      boss!.x = p.x + 100;
      boss!.y = p.y - 300;
    });
  await press(page.locator('#start'));
  await expect(portrait).toBeHidden();
  await noon();
  await expect(portrait).toHaveClass(/on/);
  const { boss, T } = await page.evaluate(() => {
    const { s } = window.test;
    return { boss: s.boss!.k, T: s.T };
  });
  expect(boss).toBe('printer');
  /* position in the layout, without the tilt */
  const free = await portrait.evaluate((e) => {
    const box = (o: HTMLElement) => ({
      x: o.offsetLeft,
      y: o.offsetTop,
      w: o.offsetWidth,
      h: o.offsetHeight,
    });
    const at = box(e as HTMLElement),
      hit = (o: typeof at) =>
        o.x < at.x + at.w && o.x + o.w > at.x && o.y < at.y + at.h && o.y + o.h > at.y;
    const roll = document.getElementById('roll');
    /* #boss is centred with a transform */
    const bar = box(document.getElementById('boss')!);
    bar.x -= bar.w / 2;
    return {
      inside: at.x >= 0 && at.x + at.w <= innerWidth && at.y >= 0,
      hits: [bar, box(document.getElementById('slots')!), box(roll!)].map(hit),
      player: Math.hypot(
        Math.max(at.x - innerWidth / 2, 0, innerWidth / 2 - at.x - at.w),
        Math.max(at.y - innerHeight / 2, 0, innerHeight / 2 - at.y - at.h),
      ),
      input: getComputedStyle(e).pointerEvents,
    };
  });
  expect(free).toMatchObject({ inside: true, hits: [false, false, false], input: 'none' });
  /* the iPhone leaves less height than other phones, because Safari has bars of its own */
  expect(free.player).toBeGreaterThan(60);

  await press(page.locator('#pau'));
  await expect(portrait).toBeHidden();
  await press(page.locator('#resume'));
  /* the clock keeps running and the portrait goes away */
  await expect.poll(() => page.evaluate(() => window.test.s.T)).toBeGreaterThan(T + 0.3);
  await expect(portrait).toBeHidden({ timeout: 8000 });

  await page.evaluate(() => {
    window.test.settings.effects = 'off';
    window.test.reset();
  });
  await noon();
  await expect(page.locator('#boss')).toBeVisible();
  await expect(portrait).toBeHidden();
});

test('Closing credits are readable and can be skipped and watched again', async ({
  page,
  server,
  press,
  hasTouch,
  chooseLanguage,
}) => {
  const credits = page.locator('#credits'),
    win = (t: number) =>
      page.evaluate((t) => {
        const { S, reset, finish } = window.test;
        S.place = 'carpark';
        S.achievements = ['executive'];
        reset();
        finish(true);
        window.test.credits!.t = t;
      }, t);

  await page.goto(server.url + '#test');
  for (const [language, texts] of Object.entries({ de, en, es, fr })) {
    await page.reload();
    await chooseLanguage(language);
    await win(10);
    await expect(credits).toBeVisible();
    await expect(page.locator('#creditsBox')).toHaveCSS('opacity', '1');
    await expect(credits).toContainText(texts.credits.fates.companycar);
    expect(await page.evaluate(findTextProblems, '#credits')).toEqual([]);
  }

  /* by itself, with the last line in the picture */
  await win(48.5);
  await expect(page.locator('#creditsRoll .last')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#end')).toBeVisible();

  await win(1);
  if (hasTouch) await page.touchscreen.tap(150, 300);
  else await page.keyboard.press('Space');
  await expect(page.locator('#end')).toBeVisible();
  await expect(credits).toBeHidden();

  await press(page.locator('#end .toshop'));
  await press(page.locator('#tab-achievements'));
  await press(page.locator('#toCredits'));
  await expect(credits).toBeVisible();
  await page.evaluate(() => {
    /* a controller with the A button pressed */
    const pad = {
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
    } as typeof window.pad;
    pad.buttons = Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 }));
    window.test.credits!.t = 1;
    navigator.getGamepads = () => [pad as unknown as Gamepad];
  });
  await expect(page.locator('#shop')).toBeVisible();
  await expect(page.locator('#panel-achievements')).toBeVisible();
});

test('The start screen shows the logo of the studio', async ({ page, server, hasTouch }) => {
  await page.goto(server.url + '#test');
  const logo = page.getByRole('img', { name: 'Soft Cap Games' });
  await expect(logo).toBeVisible();
  const picture = () =>
    logo.evaluate((e: HTMLImageElement) => [e.currentSrc.split('/').pop(), e.naturalWidth > 0]);
  /* light on the clipboard, a sticker on the desk */
  await expect.poll(picture).toEqual([hasTouch ? 'logo-light.svg' : 'logo-sticker.svg', true]);
  /* no room on a phone held sideways */
  await page.setViewportSize({ width: 740, height: 360 });
  await expect(logo).toBeHidden();
});
