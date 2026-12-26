/* Gegner. Namen und Sprüche stehen in src/lang/.
   cap: so viele davon gibt es höchstens gleichzeitig, pause: Sekunden bis zum nächsten.
   Was darüber hinausgeht, erscheint als Haftnotiz.
   shot: womit er schießt, parts: worin er zerfällt,
   spill: Radius der Pfütze, die er hinterlässt */

/* Gegner aus dem Großraumbüro. In anderen Stockwerken stehen Vertreter für sie, siehe unten. */
const OFFICE = {
  note: { hp: 9, v: 66, dm: 6, r: 13, xp: 1 },
  mail: { hp: 13, v: 98, dm: 7, r: 14, xp: 1, fly: 1 },
  binder: { hp: 44, v: 46, dm: 12, r: 19, xp: 3 },
  phone: { hp: 32, v: 54, dm: 8, r: 17, xp: 3, shot: 'ring' },
  cal: { hp: 58, v: 52, dm: 12, r: 20, xp: 4, parts: 'mini' },
  mini: { hp: 14, v: 88, dm: 6, r: 10, xp: 1 },
  xls: {
    hp: 50,
    v: 46,
    dm: 11,
    r: 18,
    xp: 4,
    shot: 'cell',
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
  sneezer: { hp: 48, v: 60, dm: 6, r: 15, xp: 6, cap: 2 },
  micromanager: { hp: 46, v: 62, dm: 6, r: 15, xp: 6, cap: 2 },
};
/* Vertreter übernehmen Werte und Verhalten des Originals (like), nur Aussehen und Hinweise sind eigene.
   Welcher wo erscheint, steht in PLACES in days.js. */
const like = (k, own) => ({ ...OFFICE[k], like: k, ...own });

export const FOE = {
  ...OFFICE,
  /* Serverraum */
  error: like('note', { v: 70 }),
  packet: like('mail'),
  drive: like('binder'),
  router: like('phone'),
  ad: like('cal', { parts: 'miniad' }),
  miniad: like('mini'),
  log: like('xls', { shot: 'logline' }),
  octopus: like('thief'),
  backup: like('copier'),
  /* bleibt liegen und explodiert, siehe VIRUS */
  virus: { hp: 44, v: 0, dm: 16, r: 16, xp: 3, cap: 5, pause: 4 },
  /* Kantine */
  pea: like('note'),
  fly: like('mail'),
  tureen: like('binder', { spill: 48 }),
  microwave: like('phone'),
  gateau: like('cal', { parts: 'slice' }),
  slice: like('mini'),
  menu: like('xls', { shot: 'price' }),
  cutlery: like('thief'),
  waffle: like('copier'),
  printer: { hp: 1000, v: 46, dm: 15, r: 46, xp: 40, boss: true },
  meeting: { hp: 4000, v: 50, dm: 22, r: 54, xp: 80, boss: true },
  /* nur im Serverraum: Serverschrank statt Drucker, Hacker statt Meeting */
  cabinet: { hp: 1000, v: 44, dm: 15, r: 46, xp: 40, boss: true },
  hacker: { hp: 4000, v: 56, dm: 20, r: 40, xp: 80, boss: true },
  update: { hp: 18000, v: 54, dm: 24, r: 50, xp: 120, boss: true },
  /* nur in der Kantine: Spülmaschine statt Drucker, Warteschlange statt Meeting, Kantinenchefin statt Chef.
     guest ist ein Gast der Warteschlange, sein Schaden geht an ihren Kopf (part: Teil eines Bosses). */
  dishwasher: { hp: 1000, v: 44, dm: 15, r: 46, xp: 40, boss: true },
  queue: { hp: 4000, v: 140, dm: 18, r: 30, xp: 80, boss: true },
  guest: { hp: 1, v: 0, dm: 13, r: 17, xp: 0, boss: true, part: true },
  cook: { hp: 20000, v: 56, dm: 24, r: 46, xp: 120, boss: true },
  /* executive floor only: the paper shredder instead of the printer, the supervisory board in its golf cart
     instead of the meeting and the board instead of the boss, see SHRED, GOLF and BOARD */
  shredder: { hp: 1000, v: 46, dm: 15, r: 46, xp: 40, boss: true },
  golfcart: { hp: 4000, v: 235, dm: 22, r: 48, xp: 80, boss: true },
  ceo: { hp: 6000, v: 54, dm: 22, r: 36, xp: 40, boss: true },
  cfo: { hp: 6000, v: 54, dm: 22, r: 36, xp: 40, boss: true },
  chro: { hp: 6000, v: 54, dm: 22, r: 36, xp: 40, boss: true },
  manager: { hp: 20000, v: 62, dm: 26, r: 42, xp: 120, boss: true },
};
/* Büroklammer-Dieb: trägt höchstens max Klammern, flieht unterhalb des Abstands shy und
   dabei nie schneller als der Anteil speed des Spielers. Besiegt gibt er back-mal so viel zurück. */
export const THEFT = { max: 6, shy: 240, speed: 0.85, back: 2 };
/* Kopierer: Reichweite, höchstens max Kopien gleichzeitig, Pause und Vorwarnung in Sekunden,
   hp ist der Anteil an der Ausdauer des Originals */
export const COPY = { range: 200, max: 6, every: 2.2, warn: 0.7, hp: 0.8 };
/* Niesen der erkälteten Kollegin: range ist der Abstand, ab dem sie niest, ahead der zur Mitte der Wolke
   und r deren Radius. Vorwarnung, Dauer und Pause in Sekunden. Gegner trifft die Wolke alle tick Sekunden. */
export const SNEEZE = {
  range: 190,
  ahead: 105,
  r: 64,
  warn: 0.9,
  last: 2.6,
  every: 4.5,
  dm: 7,
  foeDm: 14,
  tick: 0.4,
};
/* Blick der Mikromanagerin: Reichweite, halbe Breite und Drehung pro Sekunde (im Bogenmaß).
   Solange sie zuschaut, laden Waffen nur mit dem Anteil reload. Zwei von ihnen bremsen nicht stärker. */
export const GAZE = { range: 300, half: 0.42, turn: 0.45, reload: 0.6 };
/* Virus-Mail: Kommt die Spielfigur näher als near, explodiert sie nach warn Sekunden im Umkreis r.
   foeDm ist der Schaden an anderen Gegnern, den an der Spielfigur bestimmt dm. */
export const VIRUS = { near: 90, r: 95, warn: 1, foeDm: 60 };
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
/* Paper shredder: radius of the suction, its announcement and duration in seconds and how fast it pulls the
   player, enemies and XP right next to it. The player must be able to walk away from it. */
export const SHRED = { r: 430, warn: 1, last: 2.6, player: 125, foes: 260, gems: 520 };
/* Golf cart: steering in radians per second, pass is the distance below which it drives on instead of turning.
   warn and every are the announcement and the break between two strokes in seconds, balls fly in a fan with
   the angle spread in between. foeDm is the damage to enemies it runs over. */
export const GOLF = {
  turn: 1.5,
  pass: 240,
  warn: 1,
  every: 2.8,
  balls: 7,
  spread: 0.27,
  speed: 250,
  dm: 15,
  foeDm: 40,
};
/* The board: only the member who has the floor takes full damage, the others take the share guard.
   turn: how long a member keeps the floor while one, two or three are left. warn: announcement,
   live: how long a strike can hit, both in seconds. width is half the width of price line and pen stroke. */
export const BOARD = {
  members: ['ceo', 'cfo', 'chro'],
  guard: 0.25,
  turn: [Infinity, 4.5, 7],
  warn: { strike: 1, swap: 1.4 },
  live: 0.3,
  width: 17,
  dm: { course: 17, pen: 17 },
};
