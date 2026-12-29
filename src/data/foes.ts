/* Enemies. Names and lines are in src/lang/.
   cap: at most this many of them at the same time, pause: seconds until the next one.
   Whatever exceeds that appears as a sticky note.
   shot: what it shoots with, parts: what it falls apart into,
   spill: radius of the puddle it leaves behind */
import type { FoeId, FoeKind, FoeValues, MinMax, WeaponId } from '../types.ts';

/* Enemies of the open-plan office. On other floors counterparts stand in for them, see below. */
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
  /* gets smaller and faster with every hit, see REPORT */
  report: { hp: 58, v: 42, dm: 11, r: 21, xp: 4 },
  racer: { hp: 46, v: 62, dm: 13, r: 17, xp: 6, cap: 2, pause: 6 },
  auditor: { hp: 60, v: 48, dm: 12, r: 16, xp: 8, cap: 1, pause: 16 },
  council: { hp: 52, v: 58, dm: 6, r: 15, xp: 6, cap: 1, pause: 12 },
  /* open-plan office only */
  birthday: { hp: 48, v: 60, dm: 6, r: 15, xp: 6, cap: 1, pause: 14 },
} satisfies Record<string, FoeValues>;
export type OfficeFoe = keyof typeof OFFICE;
/* Counterparts take over the values and behaviour of the original (like), only looks and hints are their own.
   Which one appears where is defined in PLACES in days.ts. */
const like = (k: OfficeFoe, own?: Partial<FoeValues>): FoeKind => ({
  ...OFFICE[k],
  like: k,
  ...own,
});

const foes = {
  ...OFFICE,
  /* Server room */
  error: like('note', { v: 70 }),
  packet: like('mail'),
  drive: like('binder'),
  router: like('phone'),
  ad: like('cal', { parts: 'miniad' }),
  miniad: like('mini'),
  log: like('xls', { shot: 'logline' }),
  octopus: like('thief'),
  backup: like('copier'),
  /* stays where it is and explodes, see VIRUS */
  virus: { hp: 44, v: 0, dm: 16, r: 16, xp: 3, cap: 5, pause: 4 },
  sysadmin: { hp: 48, v: 60, dm: 6, r: 15, xp: 6, cap: 1, pause: 14 },
  /* Canteen */
  pea: like('note'),
  fly: like('mail'),
  tureen: like('binder', { spill: 48 }),
  microwave: like('phone'),
  gateau: like('cal', { parts: 'slice' }),
  slice: like('mini'),
  menu: like('xls', { shot: 'price' }),
  cutlery: like('thief'),
  waffle: like('copier'),
  queuejumper: { hp: 50, v: 70, dm: 10, r: 16, xp: 6, cap: 2, pause: 6 },
  /* executive floor */
  card: like('note'),
  share: like('mail'),
  safe: like('binder'),
  spider: like('phone'),
  orgchart: like('cal', { parts: 'orgbox' }),
  orgbox: like('mini'),
  slides: like('xls', { shot: 'bulletpoint' }),
  piggybank: like('thief'),
  autopen: like('copier'),
  /* mail room */
  stamp: like('note'),
  airmail: like('mail'),
  crate: like('binder'),
  doorbell: like('phone'),
  mailbag: like('cal', { parts: 'letter' }),
  letter: like('mini'),
  customs: like('xls', { shot: 'barcode' }),
  pigeon: like('thief'),
  franker: like('copier'),
  /* archive */
  indexcard: like('note'),
  bat: like('mail'),
  archivebox: like('binder'),
  microfilm: like('phone'),
  bundle: like('cal', { parts: 'leaf' }),
  leaf: like('mini'),
  inventory: like('xls', { shot: 'shelfmark' }),
  mouse: like('thief'),
  fax: like('copier'),
  /* car park */
  ticket: like('note'),
  exhaust: like('mail'),
  jerrycan: like('binder'),
  caralarm: like('phone'),
  tyrestack: like('cal', { parts: 'tyre' }),
  tyre: like('mini'),
  satnav: like('xls', { shot: 'turnarrow' }),
  marten: like('thief'),
  charger: like('copier'),
  printer: { hp: 1000, v: 46, dm: 15, r: 46, xp: 40, boss: true },
  /* open-plan office only, in turn with the printer, see COFFEE */
  coffeemaker: { hp: 1000, v: 46, dm: 15, r: 46, xp: 40, boss: true },
  meeting: { hp: 4000, v: 50, dm: 22, r: 54, xp: 80, boss: true },
  /* open-plan office only, in turn with the meeting, see APPRAISAL */
  appraisal: { hp: 4000, v: 50, dm: 20, r: 46, xp: 80, boss: true },
  /* server room only: server cabinet instead of the printer, in turn with the cable tangle, see TANGLE,
     hacker instead of the meeting */
  cabinet: { hp: 1000, v: 44, dm: 15, r: 46, xp: 40, boss: true },
  tangle: { hp: 1000, v: 46, dm: 15, r: 44, xp: 40, boss: true },
  hacker: { hp: 4000, v: 56, dm: 20, r: 40, xp: 80, boss: true },
  update: { hp: 18000, v: 54, dm: 24, r: 50, xp: 120, boss: true },
  /* canteen only: dishwasher instead of the printer, in turn with the vending machine, see VENDING, queue instead of the meeting, head cook instead of the boss.
     guest is a guest in the queue, damage to them goes to its head (part: part of a boss). */
  dishwasher: { hp: 1000, v: 44, dm: 15, r: 46, xp: 40, boss: true },
  vending: { hp: 1000, v: 46, dm: 15, r: 46, xp: 40, boss: true },
  queue: { hp: 4000, v: 140, dm: 18, r: 30, xp: 80, boss: true },
  guest: { hp: 1, v: 0, dm: 13, r: 17, xp: 0, boss: true, part: true },
  cook: { hp: 20000, v: 56, dm: 24, r: 46, xp: 120, boss: true },
  /* executive floor only: the paper shredder instead of the printer, in turn with the management consultants,
     the supervisory board in its golf cart instead of the meeting and the board instead of the boss, see SHRED,
     CONSULTANCY, GOLF and BOARD */
  shredder: { hp: 1000, v: 46, dm: 15, r: 46, xp: 40, boss: true },
  consultancy: { hp: 1000, v: 50, dm: 15, r: 42, xp: 40, boss: true },
  golfcart: { hp: 4000, v: 235, dm: 22, r: 48, xp: 80, boss: true },
  ceo: { hp: 6000, v: 54, dm: 22, r: 36, xp: 40, boss: true },
  cfo: { hp: 6000, v: 54, dm: 22, r: 36, xp: 40, boss: true },
  chro: { hp: 6000, v: 54, dm: 22, r: 36, xp: 40, boss: true },
  /* mail room only: the pneumatic tube instead of the printer, in turn with the forklift, the guard dog instead of the meeting and the
     parcel sorting machine instead of the boss, see TUBE, FORKLIFT, DOG and SORTER */
  tube: { hp: 1000, v: 46, dm: 15, r: 42, xp: 40, boss: true },
  forklift: { hp: 1000, v: 70, dm: 15, r: 46, xp: 40, boss: true },
  dog: { hp: 4000, v: 92, dm: 23, r: 42, xp: 80, boss: true },
  sorter: { hp: 19000, v: 46, dm: 24, r: 50, xp: 120, boss: true },
  /* archive only: the rolling shelf instead of the printer, in turn with the giant moth, the data protection officer
     instead of the meeting and the forgotten archivist instead of the boss, see ROLLSHELF, MOTH, PRIVACY and ARCHIVIST */
  rollshelf: { hp: 1000, v: 44, dm: 15, r: 46, xp: 40, boss: true },
  moth: { hp: 1000, v: 60, dm: 15, r: 42, xp: 40, boss: true, fly: true },
  privacy: { hp: 4000, v: 66, dm: 21, r: 40, xp: 80, boss: true },
  archivist: { hp: 19000, v: 52, dm: 24, r: 44, xp: 120, boss: true },
  /* car park only: the pay station instead of the printer, in turn with the tow truck, the parking attendant
     instead of the meeting and the boss's company car instead of the boss, who gets out in the end, see
     PAYSTATION, WRECKER, ATTENDANT and COMPANY_CAR */
  paystation: { hp: 1000, v: 46, dm: 15, r: 44, xp: 40, boss: true },
  wrecker: { hp: 1000, v: 62, dm: 15, r: 50, xp: 40, boss: true },
  attendant: { hp: 4000, v: 66, dm: 21, r: 40, xp: 80, boss: true },
  companycar: { hp: 20000, v: 125, dm: 24, r: 50, xp: 120, boss: true },
  manager: { hp: 20000, v: 62, dm: 26, r: 42, xp: 120, boss: true },
} satisfies Record<string, FoeKind>;
export const FOE: Record<keyof typeof foes, FoeKind> = foes;
/* Paper clip thief: carries at most max clips, flees when closer than shy and is
   never faster than the share speed of the player while doing so. Once defeated, back times as much is returned. */
export const THEFT = { max: 6, shy: 240, speed: 0.85, back: 2 };
/* Copier: reach, at most max copies at the same time, pause and warning in seconds,
   hp is the share of the original's stamina */
export const COPY = { range: 200, max: 6, every: 2.2, warn: 0.7, hp: 0.8 };
/* Sneeze of the colleague with a cold: range is the distance from which she sneezes, ahead the one to the centre of
   the cloud and r its radius. Warning, duration and pause in seconds. The cloud hits enemies every tick seconds. */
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
/* Gaze of the micromanager: reach, half the width and rotation per second (in radians).
   While she watches, weapons only reload at the share reload. Two of them do not slow you down more. */
export const GAZE = { range: 300, half: 0.42, turn: 0.45, reload: 0.6 };
/* Internship report: share of its size that is left at the end and how much faster it gets by then */
export const REPORT = { size: 0.5, haste: 1.3 };
/* Swivel chair racer. Takes a run-up when closer than near: rolls back for warn seconds at the speed back, then races
   in a straight line at the speed v for last seconds and bounces off furniture. Dizzy for rest seconds afterwards. */
export const RACE = { near: 330, warn: 0.9, back: 55, v: 390, last: 2.3, rest: 1.6 };
/* Tax auditor: half the angle that the shield covers and how fast it turns towards the player, in radians.
   At close range you run around it faster than that. through: weapons that get past it. */
export const AUDIT = { half: 1.2, turn: 0.9, through: ['spill', 'plant', 'pen'] as WeaponId[] };
/* Works council member: the first hit on every enemy within the radius r bounces off, once per enemy */
export const COUNCIL = { r: 135 };
/* Birthday colleague: puts down at most count pieces of cake, one every so many seconds. After last seconds a piece
   heals all enemies within the radius r by the share heal of their health. Whoever snatches it first gets the points bite. */
export const TREAT = { count: 4, every: 5, last: 4, r: 120, heal: 0.5, bite: 5 };
/* System administrator: tape across the way of the player, at the distance ahead. It reaches up to the next piece of furniture,
   at most reach to both sides, and blocks everyone who walks. Only a dodge roll gets through. */
export const TAPE = { range: 340, ahead: 125, reach: 150, half: 5, warn: 0.9, last: 5, every: 8 };
/* Queue jumper: charges when closer than near, announced for warn seconds. push is how hard others are shoved aside. */
export const JUMP = { near: 290, warn: 0.75, every: 4.2, push: 420 };
/* Virus mail: if the player comes closer than near, it explodes after warn seconds within the radius r.
   foeDm is the damage to other enemies, damage to the player is set by dm. */
export const VIRUS = { near: 90, r: 95, warn: 1, foeDm: 60 };
/* Queue: this many guests at the distance gap, their trail is recorded every step pixels. turn is the
   steering in radians per second, orbit the distance at which it circles, share the part of the damage
   to a guest that reaches the head. Area damage hits many guests at once. */
export const QUEUE = {
  guests: 11,
  gap: 42,
  step: 6,
  turn: 2.4,
  orbit: 150,
  share: 0.35,
  looks: ['guest', 'guest2', 'guest3'],
};
/* Coffee machine. Times in seconds, warn is always the announcement, distances in pixels.
   puddle: count portions one after the other, in turn at the player's feet and ahead of them. Each hurts with splash
   where it lands, then stays hot for last seconds and hurts whoever stands in it with dm. flat is how much
   flatter than a circle it is.
   jet: turns around once within last seconds, half is half its width. It starts lead radians away from the player.
   foeDm is the damage to other enemies, push how hard the jet throws them back. */
export const COFFEE = {
  puddle: {
    count: 7,
    every: 0.42,
    warn: 1,
    r: 56,
    flat: 0.68,
    last: 6,
    ahead: 95,
    splash: 17,
    dm: 9,
    foeDm: 20,
    rest: 0.4,
  },
  jet: {
    warn: 1,
    last: 3.6,
    length: 320,
    half: 15,
    lead: 1.9,
    dm: 20,
    foeDm: 30,
    push: 260,
    rest: 0.3,
  },
};
/* Appraisal. Times in seconds, distances in pixels.
   question: two fields at the distance away from the player, w and h are half their width and height. After warn
   seconds everyone outside the right one takes damage, enemies only in the wrong one. The right answer also hurts
   enemies within r of the player and pushes them away. The result stays visible for
   last seconds. speechless: how long the right answer leaves the boss standing there. Meanwhile it takes as much
   more damage as a tired guard dog, see DOG. fan and ring: n marks at once, count times, every so many seconds. */
export const APPRAISAL = {
  question: {
    warn: 3.6,
    last: 0.7,
    away: 160,
    w: 74,
    h: 46,
    dm: 18,
    foeDm: 60,
    r: 170,
    push: 420,
    rest: 1,
  },
  speechless: 2.5,
  fan: { n: 6, spread: 0.2, count: 2, every: 0.8, v: 190, dm: 9, rest: 2 },
  ring: { n: 12, count: 2, every: 0.9, v: 140, dm: 9, rest: 2 },
};
/* Cable tangle. Times in seconds, warn is always the announcement, distances in pixels. An arm lashes out along a
   line of the given length, half is half its width, and holds on to the player for hold seconds. Only a dodge roll
   gets free sooner.
   whip: count arms one after the other, in turn at the player and ahead of them.
   star: arms in all directions, count times, the next star points into the gaps of the one before. */
export const TANGLE = {
  arm: { warn: 0.9, last: 0.35, length: 350, half: 16, dm: 16, foeDm: 30, hold: 0.9 },
  whip: { count: 4, every: 0.5, ahead: 75, rest: 0.6 },
  star: { count: 2, arms: 8, every: 0.85, rest: 0.7 },
};
/* Vending machine. can: n cans at once, spread is the angle in between. They roll across the floor, bounce
   off furniture and the edge of the screen up to bounces times and hit every enemy once with foeDm.
   fall: it topples over onto a strip in front of it, half is half its width, lies there for last seconds and
   loses more cans. */
export const VENDING = {
  can: { n: 5, spread: 0.3, v: 200, r: 12, bounces: 3, last: 5, dm: 11, foeDm: 25, rest: 2.3 },
  fall: {
    warn: 1,
    last: 1.2,
    length: 190,
    half: 48,
    dm: 17,
    foeDm: 70,
    cans: 6,
    wide: 0.42,
    rest: 1.1,
  },
};
/* Forklift. crate: n crates land in an arc around the player, on the side away from the forklift, r pixels
   away. They stand in the way for last seconds, w and h are half their width and their depth. ram: it then
   charges count times along a line and smashes every crate on its way into splinters. */
export const FORKLIFT = {
  crate: { n: 5, r: 120, arc: 3.6, warn: 1, last: 8, w: 22, h: 30, dm: 14, foeDm: 45 },
  ram: { count: 2, warn: 0.75, length: 500, v: 640, foeDm: 60 },
  splinter: { n: 4, v: 170, dm: 11 },
  rest: 1.8,
};
/* Paper shredder: radius of the suction, its announcement and duration in seconds and how fast it pulls the
   player, enemies and XP right next to it. The player must be able to walk away from it. */
export const SHRED = { r: 430, warn: 1, last: 2.6, player: 125, foes: 260, gems: 520 };
/* Management consultants: two of them in one coat. Times in seconds, warn is always the announcement, distances in
   pixels. At the share split of their health they part, each with half of what is left and half the size.
   chart: n bars rise one after the other along a line, the first one at the distance first, the others gap apart.
   Each is grow wider than the one before. flat is how much flatter than a circle they are.
   fan: percentages. small: values of the two on their own, side is the angle by which each passes the player.
   link: every so many seconds they stand apart and heal each other for last seconds, heal is the share of the
   health per second. Whoever crosses the line between them ends it and makes both dizzy for stun seconds.
   pace: factor for the breaks while both are left, alone: the same for the last one. */
export const CONSULTANCY = {
  split: 0.5,
  chart: {
    n: 5,
    first: 85,
    gap: 80,
    r: 34,
    grow: 7,
    flat: 0.72,
    every: 0.14,
    warn: 0.9,
    last: 0.45,
    dm: 15,
    foeDm: 50,
    rest: 1.5,
  },
  fan: { n: 7, spread: 0.2, v: 205, dm: 10, rest: 1.9 },
  small: { r: 30, v: 66, side: 0.5, bars: 4, fan: 5 },
  link: { every: 5, warn: 1, last: 3, heal: 0.05, apart: 220, v: 170, stun: 1.8 },
  pace: 1.25,
  alone: 0.85,
};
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
/* Pneumatic tube: a fan of n capsules, then it dives into the floor. holes openings light up at the distance
   away from the player, after warn seconds it shoots out of one of them with a ring of capsules. Nothing can hit
   it until then. rest is the pause after each attack in seconds. */
export const TUBE = {
  dm: 11,
  fan: { n: 7, spread: 0.2, v: 200, rest: 1.7 },
  warn: 1,
  holes: 3,
  away: [110, 190] as MinMax,
  r: 46,
  ring: { n: 14, v: 150, rest: 2 },
};
/* Guard dog: count leaps in a row along a line of the given length, each announced for warn seconds. Then it is
   out of breath for last seconds and takes the factor dm as damage. bark pushes everyone in a cone away from it,
   half is half its angle, push the speed in pixels per second. */
export const DOG = {
  leap: { count: 3, warn: 0.5, length: 360, v: 720 },
  tired: { last: 2, dm: 1.5 },
  bark: { warn: 0.7, last: 0.5, range: 270, half: 0.55, push: 330 },
};
/* Parcel sorting machine. Times in seconds, warn is always the announcement.
   lane: belts in a cross that pull everyone towards it for last seconds, half is half their width. Every
   so many seconds a parcel rolls outwards at speed v on each. pull has to stay slower than the player.
   fragile: this many parcels land within the radius r, lie there for rest seconds and burst into shards.
   scan: beam that turns by the angle sweep within last seconds. */
export const SORTER = {
  lane: { warn: 1, last: 5, length: 430, half: 42, pull: 80, every: 0.8, v: 230, dm: 13 },
  fragile: { count: 4, every: 0.6, warn: 1, r: 46, rest: 1.4, dm: 17, v: 190, shardDm: 12 },
  scan: { warn: 1.1, last: 2.4, sweep: Math.PI / 2, length: 560, half: 9, dm: 17 },
};
/* Rolling shelf. Times in seconds, warn is always the announcement, distances in pixels.
   wall: count shelf walls come one after the other from the distance away on alternating sides and roll just as
   far past the player. half is half their depth, gap the height of the opening. It lies shift pixels above or below
   the middle, less in an aisle so that the player can always get there.
   fan: n files at once, rest is the pause afterwards. */
export const ROLLSHELF = {
  wall: {
    count: 2,
    every: 1.5,
    warn: 1.2,
    away: 330,
    v: 250,
    half: 17,
    length: 480,
    gap: 92,
    shift: { aisle: 28, room: 58 },
    dm: 16,
    foeDm: 40,
  },
  fan: { n: 6, spread: 0.23, v: 195, rest: 1.8, dm: 11 },
};
/* Giant moth. Times in seconds, warn is always the announcement, distances in pixels.
   swoop: it eats the light and then flies count times along a line. fade is how long the light takes to go and
   to come back. dust: flaps fans of n scales each. rest is always the pause afterwards. */
export const MOTH = {
  fade: 0.6,
  swoop: { count: 3, warn: 0.8, length: 420, v: 620, rest: 1.6 },
  dust: { n: 7, spread: 0.24, flaps: 2, every: 0.75, v: 175, dm: 11, rest: 1.8 },
};
/* Data protection officer. bar: count black bars one after the other, every second one where the player is. They
   stay for last seconds and hurt whoever touches them. deadline: a circle with the radius r at the distance away
   from the player. After warn seconds everyone outside it takes damage, enemies only within range. */
export const PRIVACY = {
  bar: { count: 5, every: 0.5, warn: 1.1, last: 3, length: 230, half: 17, dm: 14, foeDm: 30 },
  deadline: {
    warn: 2,
    r: 92,
    away: [130, 185] as MinMax,
    rest: 1.5,
    dm: 20,
    foeDm: 30,
    range: 500,
  },
};
/* Forgotten archivist. Times in seconds, warn is always the announcement, distances in pixels.
   cards: rings of n index cards fly outwards for out seconds, stop for hold and return with the speed back.
   topple: count shelves fall one after the other onto a strip where the player is, half is half its width.
   Their files lie there for rest seconds and slow everyone down. tilt is how crooked they fall (in radians).
   hide: this many lanterns come closer from the distance away up to stop, only one is real. After last seconds
   the others burst into cards. */
export const ARCHIVIST = {
  cards: { n: 13, rings: 2, every: 0.7, v: 215, out: 1.5, hold: 0.45, back: 235, dm: 13 },
  topple: {
    count: 3,
    every: 0.8,
    warn: 1.2,
    length: 330,
    half: 36,
    tilt: 0.3,
    rest: 4,
    dm: 18,
    foeDm: 40,
  },
  hide: { lanterns: 3, last: 3, away: 250, stop: 120, v: 62, burst: 9, speed: 175 },
};
/* Pay station. gate: barrier arms close around the player, half and thick are half the side and half the depth of
   an arm. It follows the player until fixed seconds are left, then one side stays open. coin: big coins that drop
   onto shown spots inside. fan: tickets. warn: announcement, last: how long it stays, in seconds. */
export const PAYSTATION = {
  gate: { half: 125, thick: 7, warn: 1.1, fixed: 0.5, last: 3 },
  coin: { r: 34, warn: 0.9, every: 0.42, last: 0.35, dm: 14, foeDm: 45 },
  fan: { n: 6, spread: 0.24, v: 215, dm: 11, rest: 2 },
};
/* Tow truck. Times in seconds, warn is always the announcement, distances in pixels.
   hook: it flies count times along a line at speed v and returns with the speed back. Furniture further away than
   clear stops it, then it is stuck for stuck seconds. pull: whoever is caught is dragged along at speed v up to
   the distance stop, unless they roll. slam: afterwards the hook crashes down within the radius r.
   cars: count towed cars drop one after the other, in turn on the player and ahead of them. They stand in the way
   for last seconds and stop the hook, w and h are half their width and their depth.
   nut: every impact sends this many nuts flying in a circle, fan: n of them at once in between. */
export const WRECKER = {
  hook: {
    count: 2,
    warn: 0.8,
    length: 480,
    v: 780,
    back: 620,
    clear: 90,
    r: 14,
    stuck: 1,
    dm: 12,
    foeDm: 40,
  },
  pull: { v: 340, stop: 112, last: 1.8 },
  slam: { warn: 0.85, r: 150, dm: 18, foeDm: 60, nuts: 10 },
  cars: {
    count: 3,
    every: 0.6,
    ahead: 95,
    warn: 1,
    last: 7,
    w: 40,
    h: 30,
    dm: 16,
    foeDm: 60,
    nuts: 5,
  },
  nut: { v: 170, dm: 11 },
  fan: { n: 6, spread: 0.24, v: 215, rest: 1.5 },
  rest: 1.1,
};
/* Parking attendant. clamp: wheel clamps that hold on to whoever steps on them for hold seconds.
   stop: no stopping, whoever does not steer for still seconds takes damage. tow: tow truck that comes from away
   pixels along a line shown beforehand, w and h are half its length and depth. */
export const ATTENDANT = {
  clamp: { n: 6, fly: 0.8, last: 7, r: 18, hold: 1.6, away: [70, 170] as MinMax, rest: 2.4 },
  stop: { warn: 1, last: 3, still: 0.7, dm: 15, rest: 0.6 },
  tow: {
    runs: 3,
    every: 1.1,
    warn: 1,
    away: 780,
    v: 700,
    w: 90,
    h: 24,
    dm: 17,
    foeDm: 70,
    rest: 0.4,
  },
};
/* The boss's company car. Times in seconds, warn is always the announcement, distances in pixels. turn and pass as in GOLF.
   keep: share of the health at which the engine gives out and the boss continues on foot, out: his break after that.
   throttle: runs in a straight line one after the other, the skid marks stay for skid seconds and are slippery.
   flash: two cones of the headlights flash count times for live seconds. half is half the angle of one, apart its
   distance from the middle. convoy: cars side by side on this many lanes, gap apart, come from the distance away.
   One lane next to the player stays free. wreck: half the width and height of what is left of the car. */
export const COMPANY_CAR = {
  turn: 1.6,
  pass: 230,
  keep: 0.3,
  out: 1.6,
  throttle: { runs: 3, warn: 0.75, length: 620, v: 780, skid: 3, foeDm: 60 },
  flash: {
    count: 2,
    warn: 1.1,
    live: 0.25,
    length: 430,
    half: 0.3,
    apart: 0.44,
    dm: 17,
    foeDm: 40,
  },
  convoy: { lanes: 5, gap: 112, warn: 1.2, away: 780, v: 620, dm: 17, foeDm: 70 },
  wreck: { w: 84, h: 24 },
};
/* The board: only the member who has the floor takes full damage, the others take the share guard.
   turn: how long a member keeps the floor while one, two or three are left. warn: announcement,
   live: how long a strike can hit, both in seconds. width is half the width of price line and pen stroke. */
export const BOARD = {
  members: ['ceo', 'cfo', 'chro'] as FoeId[],
  guard: 0.25,
  turn: [Infinity, 4.5, 7],
  warn: { strike: 1, swap: 1.4 },
  live: 0.3,
  width: 17,
  dm: { course: 17, pen: 17 },
};
