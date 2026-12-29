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

/* Plays until the first boss is close or until a selection opens, then time stands still */
async function play(page: Page, place: PlaceId, until: 'boss' | 'offers') {
  await page.evaluate(bot);
  await page.evaluate(
    ([place, character, until]) => {
      const { test } = window;
      Object.assign(test.S, { place, character });
      /* Always the same run, so that the pictures only change with the game */
      let n = 17;
      Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647;
      const enough = new Error('enough');
      let close = 0;
      try {
        window.playDay(true, 800, false, () => {
          const { s } = test;
          s.p.hp = s.p.mh * 0.7;
          if (until === 'offers') {
            if (s.state === 'level' && s.T > 240) throw enough;
          } else if (s.boss && !test.ev && s.state === 'play') {
            const dx = Math.abs(s.boss.x - s.p.x),
              dy = Math.abs(s.boss.y - s.p.y);
            if (dx > 90 && dx < 260 && dy < 130 && ++close > 45) throw enough;
          }
        });
        throw new Error(`Nothing to see: ${place}, ${until}`);
      } catch (e) {
        if (e !== enough) throw e;
      }
      document.getElementById('title')!.hidden = true;
    },
    [place, WORKERS[place], until] as const,
  );
  await page.waitForTimeout(300);
  return page;
}

async function pageOf(language: Language) {
  const { alt, screens, gallery, ...rest } = texts[language];
  const withCaption = <T extends object>(picture: T, caption: string) => ({
    ...picture,
    alt: caption,
    caption,
  });
  const office = async () =>
    take(`office-${language}`, await play(await open(language, DESKTOP, 1.25), 'office', 'boss'));
  const shift = async () =>
    take(`shift-${language}`, await play(await open(language, PHONE, 2), 'canteen', 'boss'));
  const offers = async () =>
    take(`offers-${language}`, await play(await open(language, PHONE, 2), 'office', 'offers'));
  const team = async () => {
    const page = await open(language, PHONE, 2);
    await page.locator('#title .toshop').tap();
    await page.locator('#tab-team').tap();
    await page.waitForTimeout(300);
    return take(`team-${language}`, page);
  };
  /* Only the floor, without the displays */
  const floor = async (place: PlaceId) => {
    const page = await open(language, { width: 960, height: 600 }, 1);
    await page.addStyleTag({ content: '#hud { display: none !important }' });
    return take(`floor-${place}-${language}`, await play(page, place, 'boss'));
  };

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
