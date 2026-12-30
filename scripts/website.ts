/* Puts everything softcapgames.com shows about the game into dist/website, after npm run build: texts, pictures and
   highlights from the changelogs. It is published with the game, and the website fetches it every night. The format is
   described in the README of softcapgames-website. The service worker does not know these files, players never load them.
   The bot from tests/bot.ts plays until there is something to see. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { chromium, type Page } from '@playwright/test';
import { highlights, parseChangelog } from '../src/changelog.ts';
import { ACHIEVEMENTS, CHARACTERS } from '../src/data/career.ts';
import { PLACES } from '../src/data/days.ts';
import { LANGUAGES } from '../src/i18n.ts';
import type { CharacterId, PlaceId } from '../src/types.ts';
import { DIST, startServer } from '../tests/browser/server.ts';
import type {} from '../tests/bot.ts';
import { texts } from './website-texts.ts';

const OUT = path.join(DIST, 'website');
const DESKTOP = { width: 1280, height: 720 };
const FLOOR = { width: 960, height: 600 };
const PHONE = { width: 390, height: 780 };
/* Who works on which floor in the pictures */
const WORKERS: Record<PlaceId, CharacterId> = {
  office: 'accountant',
  server: 'lead',
  canteen: 'gardener',
  mailroom: 'barista',
  archive: 'projectlead',
  executive: 'salesrep',
  carpark: 'apprentice',
};
type Language = keyof typeof texts;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const bot = stripTypeScriptTypes(
  readFileSync(new URL('../tests/bot.ts', import.meta.url), 'utf8'),
).replace(/^export /gm, '');

/* The browser turns the pictures into WebP, which is much smaller. */
const converter = await browser.newPage();
async function take(file: string, page: Page) {
  const png = (await page.screenshot()).toString('base64');
  await page.context().close();
  const { url, width, height } = await converter.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')!.drawImage(image, 0, 0);
    return {
      url: canvas.toDataURL('image/webp', 0.85),
      width: image.width,
      height: image.height,
    };
  }, png);
  writeFileSync(`${OUT}/${file}.webp`, Buffer.from(url.split(',')[1]!, 'base64'));
  return { file: `${file}.webp`, width, height };
}

/* The game with everything unlocked */
async function open(language: Language, viewport: typeof DESKTOP, deviceScaleFactor: number) {
  const phone = viewport === PHONE;
  const context = await browser.newContext({
    locale: language === 'de' ? 'de-DE' : 'en-GB',
    viewport,
    deviceScaleFactor,
    hasTouch: phone,
    isMobile: phone,
  });
  const page = await context.newPage();
  await page.goto(server.url + '#test');
  /* Messages would only be in the way */
  await page.addStyleTag({ content: '#msg { visibility: hidden }' });
  await page.evaluate(
    ([achievements, owned]) => {
      const { S, office } = window.test;
      Object.assign(S, { achievements, owned, winners: owned, maxDay: 2, money: 1250 });
      office();
      return document.fonts.ready.then(() => {});
    },
    [Object.keys(ACHIEVEMENTS), Object.keys(CHARACTERS)],
  );
  return page;
}

/* Plays until a boss is close or until a selection opens, then time stands still. Returns whether that worked. */
async function play(page: Page, place: PlaceId, until: 'boss' | 'offers', attempt: number) {
  await page.evaluate(bot);
  const found = await page.evaluate(
    ([place, character, until, attempt]) => {
      const { test } = window;
      Object.assign(test.S, { place, character });
      /* Not left to chance, so that the pictures hardly change without a reason */
      let n = 17 + attempt;
      Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647;
      /* Later attempts are content with a boss that is somewhere in the picture */
      const [far, high, steps] = attempt < 2 ? [260, 130, 45] : [380, 200, 10];
      const enough = new Error('enough');
      let close = 0;
      try {
        window.playDay(true, 800, undefined, () => {
          const { s } = test;
          s.p.hp = s.p.mh * 0.7;
          if (until === 'offers') {
            if (s.state === 'level' && s.T > 240) throw enough;
          } else if (s.boss && !test.ev && s.state === 'play') {
            const dx = Math.abs(s.boss.x - s.p.x),
              dy = Math.abs(s.boss.y - s.p.y);
            if (dx > 90 && dx < far && dy < high && ++close > steps) throw enough;
          }
        });
        return false;
      } catch (e) {
        if (e !== enough) throw e;
      }
      document.getElementById('title')!.hidden = true;
      return true;
    },
    [place, WORKERS[place], until, attempt] as const,
  );
  await page.waitForTimeout(300);
  return found;
}

/* A picture of the game. No run is certain to have a good moment, so there are several attempts. */
async function scene(
  file: string,
  language: Language,
  viewport: typeof DESKTOP,
  scale: number,
  place: PlaceId,
  { until = 'boss' as 'boss' | 'offers', displays = true } = {},
) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const page = await open(language, viewport, scale);
    if (!displays) await page.addStyleTag({ content: '#hud { display: none !important }' });
    if (await play(page, place, until, attempt)) return take(`${file}-${language}`, page);
    await page.context().close();
  }
  throw new Error(`Nothing to see: ${file}`);
}

async function pageOf(language: Language) {
  const { alt, screens, gallery, ...rest } = texts[language];
  const withCaption = <T extends object>(picture: T, caption: string) => ({
    ...picture,
    alt: caption,
    caption,
  });
  const office = () => scene('office', language, DESKTOP, 1.25, 'office');
  const shift = () => scene('shift', language, PHONE, 2, 'canteen');
  const offers = () => scene('offers', language, PHONE, 2, 'office', { until: 'offers' });
  const team = async () => {
    const page = await open(language, PHONE, 2);
    await page.locator('#title .toshop').tap();
    await page.locator('#tab-team').tap();
    await page.waitForTimeout(300);
    return take(`team-${language}`, page);
  };
  /* Only the floor, without the displays */
  const floor = (place: PlaceId) =>
    scene(`floor-${place}`, language, FLOOR, 1, place, { displays: false });

  const [picture, shownShift, shownOffers, shownTeam] = await Promise.all([
    office(),
    shift(),
    offers(),
    team(),
  ]);
  /* A few at a time, more would only slow each other down */
  const floors = [];
  const places = Object.keys(PLACES) as PlaceId[];
  while (places.length)
    floors.push(
      ...(await Promise.all(
        places
          .splice(0, 4)
          .map(async (place) =>
            withCaption(await floor(place), LANGUAGES[language].places[place].name),
          ),
      )),
    );
  return {
    ...rest,
    picture: { ...picture, alt },
    screens: [
      withCaption(shownShift, screens.shift),
      withCaption(shownOffers, screens.offers),
      withCaption(shownTeam, screens.team),
    ],
    gallery: { ...gallery, pictures: floors },
    highlights: highlights(english, changelogs[language]),
  };
}

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const english = read('CHANGELOG.md');
const changelogs: Record<Language, string> = { de: read('CHANGELOG.de.md'), en: english };
const de = await pageOf('de');
const en = await pageOf('en');
const page = {
  format: 1,
  updated: parseChangelog(english)[0]!.time,
  languages: Object.keys(LANGUAGES),
  de,
  en,
};
writeFileSync(`${OUT}/page.json`, JSON.stringify(page, null, 2) + '\n');
await browser.close();
await server.stop();
console.log(`dist/website: texts, pictures and ${en.highlights.length} highlights`);
