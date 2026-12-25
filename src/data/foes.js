/* Gegner. Namen und Sprüche stehen in src/lang/.
   cap: so viele davon gibt es höchstens gleichzeitig, pause: Sekunden bis zum nächsten.
   Was darüber hinausgeht, erscheint als Haftnotiz. */

export const FOE = {
  note: { hp: 9, v: 66, dm: 6, r: 13, xp: 1 },
  mail: { hp: 13, v: 98, dm: 7, r: 14, xp: 1, fly: 1 },
  binder: { hp: 44, v: 46, dm: 12, r: 19, xp: 3 },
  phone: { hp: 32, v: 54, dm: 8, r: 17, xp: 3 },
  cal: { hp: 58, v: 52, dm: 12, r: 20, xp: 4 },
  mini: { hp: 14, v: 88, dm: 6, r: 10, xp: 1 },
  xls: {
    hp: 50,
    v: 46,
    dm: 11,
    r: 18,
    xp: 4,
  },
  consultant: {
    hp: 42,
    v: 58,
    dm: 6,
    r: 15,
    xp: 6,
    cap: 2,
  },
  chatterbox: {
    hp: 56,
    v: 70,
    dm: 5,
    r: 16,
    xp: 6,
    cap: 2,
  },
  thief: { hp: 40, v: 100, dm: 6, r: 15, xp: 3, cap: 1, pause: 16 },
  copier: { hp: 90, v: 40, dm: 10, r: 21, xp: 5, cap: 1, pause: 18 },
  printer: { hp: 950, v: 46, dm: 15, r: 46, xp: 40, boss: true },
  meeting: { hp: 3600, v: 50, dm: 22, r: 54, xp: 80, boss: true },
  /* nur im Serverraum: Serverschrank statt Drucker, Hacker statt Meeting */
  cabinet: { hp: 950, v: 44, dm: 15, r: 46, xp: 40, boss: true },
  hacker: { hp: 3600, v: 56, dm: 20, r: 40, xp: 80, boss: true },
  error: { hp: 9, v: 70, dm: 6, r: 13, xp: 1 },
  update: { hp: 18000, v: 54, dm: 24, r: 50, xp: 120, boss: true },
  /* nur in der Kantine: Spülmaschine statt Drucker, Warteschlange statt Meeting, Kantinenchefin statt Chef.
     guest ist ein Gast der Warteschlange, sein Schaden geht an ihren Kopf (part: Teil eines Bosses). */
  dishwasher: { hp: 950, v: 44, dm: 15, r: 46, xp: 40, boss: true },
  queue: { hp: 3600, v: 140, dm: 18, r: 30, xp: 80, boss: true },
  guest: { hp: 1, v: 0, dm: 13, r: 17, xp: 0, boss: true, part: true },
  cook: { hp: 17500, v: 56, dm: 24, r: 46, xp: 120, boss: true },
  manager: { hp: 20000, v: 62, dm: 26, r: 42, xp: 120, boss: true },
};
/* Büroklammer-Dieb: trägt höchstens max Klammern, flieht unterhalb des Abstands shy und
   dabei nie schneller als der Anteil speed des Spielers. Besiegt gibt er back-mal so viel zurück. */
export const THEFT = { max: 6, shy: 240, speed: 0.85, back: 2 };
/* Kopierer: Reichweite, höchstens max Kopien gleichzeitig, Pause und Vorwarnung in Sekunden,
   hp ist der Anteil an der Ausdauer des Originals */
export const COPY = { range: 200, max: 6, every: 2.2, warn: 0.7, hp: 0.8 };
/* Warteschlange: so viele Gäste im Abstand gap, ihre Spur wird alle step Pixel gemerkt. turn ist die
   Lenkung im Bogenmaß pro Sekunde, orbit der Abstand, in dem sie kreist, share der Anteil des Schadens,
   der von einem Gast beim Kopf ankommt. Flächenschaden trifft viele Gäste auf einmal. */
export const QUEUE = {
  guests: 11,
  gap: 42,
  step: 6,
  turn: 2.4,
  orbit: 150,
  share: 0.35,
  looks: ['guest', 'guest2', 'guest3'],
};
