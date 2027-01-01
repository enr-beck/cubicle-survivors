/* Daily schedule, bosses, floors, events and workdays. Their texts are in src/lang/. */
import type {
  AchievementId,
  BossRole,
  DayType,
  EventId,
  FoeId,
  Place,
  PlaceId,
  StressLevel,
  WeaponId,
} from '../types.ts';

/* Which enemies appear in which hour. The birthday colleague and the report have others standing in for them on some floors. */
export const DAY: FoeId[][] = [
  ['note'],
  ['note', 'note', 'mail'],
  ['note', 'note', 'mail', 'mail', 'binder', 'report'],
  ['note', 'note', 'thief', 'thief', 'binder', 'report', 'mail', 'mail'],
  ['thief', 'copier', 'mail', 'mail', 'binder', 'report', 'phone', 'phone', 'birthday'],
  ['mail', 'racer', 'binder', 'cal', 'xls', 'sneezer'],
  ['cal', 'binder', 'micromanager', 'mail', 'auditor', 'xls', 'chatterbox'],
  ['cal', 'report', 'council', 'racer', 'phone', 'xls', 'consultant'],
  ['cal', 'binder', 'copier', 'micromanager', 'auditor', 'xls', 'council', 'birthday'],
];
export const BOSSES: Partial<Record<number, BossRole>> = {
  3: 'printer',
  6: 'meeting',
  8: 'manager',
};
/* Floors. money: pay, achievement: achievement for winning here, requires: achievement needed to unlock it,
   bosses: who stands in here for the bosses of the open-plan office,
   alternates: who comes instead of a boss on every other workday, see game.alternate,
   dm: damage to the player, count: how many enemies come. Together they bring as much experience as with 1,
   otherwise more enemies would only make the player stronger.
   foes: who appears here instead of an enemy of the open-plan office, and for what share. Whatever is missing up to 1 stays the original.
   Furniture is in src/game/map.ts, the floor in src/graphics/render.ts. */
const places = {
  office: {
    money: 1,
    material: 'clips',
    dm: 1.3,
    count: 1.32,
    achievement: 'manager',
    alternates: { printer: 'coffeemaker', meeting: 'appraisal' },
  },
  server: {
    money: 1.25,
    material: 'cable',
    dm: 1.3,
    count: 1.32,
    achievement: 'update',
    requires: 'manager',
    bosses: { printer: 'cabinet', meeting: 'hacker', manager: 'update' },
    alternates: { printer: 'tangle' },
    foes: {
      note: { error: 1 },
      mail: { packet: 1 },
      binder: { drive: 0.75, virus: 0.25 },
      report: { drive: 0.75, virus: 0.25 },
      birthday: { sysadmin: 1 },
      phone: { router: 1 },
      cal: { ad: 1 },
      mini: { miniad: 1 },
      xls: { log: 1 },
      thief: { octopus: 1 },
      copier: { backup: 1 },
    },
  },
  canteen: {
    money: 1.5,
    material: 'steel',
    dm: 1.6,
    count: 1.38,
    achievement: 'canteen',
    requires: 'update',
    bosses: { printer: 'dishwasher', meeting: 'queue', manager: 'cook' },
    alternates: { printer: 'vending' },
    foes: {
      note: { pea: 1 },
      mail: { fly: 1 },
      binder: { tureen: 1 },
      report: { tureen: 1 },
      birthday: { queuejumper: 1 },
      phone: { microwave: 1 },
      cal: { gateau: 1 },
      mini: { slice: 1 },
      xls: { menu: 1 },
      thief: { cutlery: 1 },
      copier: { waffle: 1 },
    },
  },
  mailroom: {
    money: 1.75,
    material: 'tape',
    dm: 1.86,
    count: 1.47,
    achievement: 'mailroom',
    requires: 'canteen',
    bosses: { printer: 'tube', meeting: 'dog', manager: 'sorter' },
    alternates: { printer: 'forklift' },
    foes: {
      note: { stamp: 1 },
      mail: { airmail: 1 },
      binder: { crate: 1 },
      birthday: { chatterbox: 1 },
      phone: { doorbell: 1 },
      cal: { mailbag: 1 },
      mini: { letter: 1 },
      xls: { customs: 1 },
      thief: { pigeon: 1 },
      copier: { franker: 1 },
    },
  },
  archive: {
    money: 2,
    material: 'wax',
    dm: 1.86,
    count: 1.47,
    achievement: 'archive',
    requires: 'mailroom',
    bosses: { printer: 'rollshelf', meeting: 'privacy', manager: 'archivist' },
    alternates: { printer: 'moth' },
    foes: {
      note: { indexcard: 1 },
      mail: { bat: 1 },
      binder: { archivebox: 1 },
      birthday: { chatterbox: 1 },
      phone: { microfilm: 1 },
      cal: { bundle: 1 },
      mini: { leaf: 1 },
      xls: { inventory: 1 },
      thief: { mouse: 1 },
      copier: { fax: 1 },
    },
  },
  executive: {
    money: 2.25,
    material: 'goldleaf',
    dm: 1.91,
    count: 1.48,
    achievement: 'executive',
    requires: 'archive',
    /* the chairwoman brings the two others along, see BOARD in foes.ts */
    bosses: { printer: 'shredder', meeting: 'golfcart', manager: 'ceo' },
    alternates: { printer: 'consultancy' },
    foes: {
      note: { card: 1 },
      mail: { share: 1 },
      binder: { safe: 1 },
      birthday: { chatterbox: 1 },
      phone: { spider: 1 },
      cal: { orgchart: 1 },
      mini: { orgbox: 1 },
      xls: { slides: 1 },
      thief: { piggybank: 1 },
      copier: { autopen: 1 },
    },
  },
  carpark: {
    money: 2.5,
    material: 'oil',
    dm: 2.02,
    count: 1.51,
    achievement: 'carpark',
    requires: 'executive',
    bosses: { printer: 'paystation', meeting: 'attendant', manager: 'companycar' },
    alternates: { printer: 'wrecker' },
    foes: {
      note: { ticket: 1 },
      mail: { exhaust: 1 },
      binder: { jerrycan: 1 },
      report: { jerrycan: 1 },
      birthday: { chatterbox: 1 },
      phone: { caralarm: 1 },
      cal: { tyrestack: 1 },
      mini: { tyre: 1 },
      xls: { satnav: 1 },
      thief: { marten: 1 },
      copier: { charger: 1 },
    },
  },
} satisfies Record<string, Place>;
export const PLACES: Record<keyof typeof places, Place> = places;
export const EVENT: Record<EventId, { t: number }> = {
  fire: { t: 12 },
  dark: { t: 14 },
  cake: {
    t: 26,
  },
};
/* Workdays. hp, dm, count, v: factors for the enemies, count is how many are around at the same time, money: pay.
   A win on one unlocks the next. Those with requires come last and need an achievement instead, the daily shift
   never draws them. weapons: slots for weapons, at most those of the character,
   crowd: how many enemies come, in reinforcements and waves. Like count in PLACES it does not change the experience
   they bring together, only xp does. */
export const DAY_TYPES: DayType[] = [
  { hp: 1, dm: 1, count: 1, v: 1, money: 1 },
  {
    hp: 1.18,
    dm: 1.15,
    count: 1.05,
    v: 1,
    money: 1.4,
  },
  {
    hp: 1.5,
    dm: 1.25,
    count: 1.15,
    v: 1.05,
    money: 2,
  },
  { hp: 1, dm: 1, count: 1, v: 1, money: 1.25, weapons: 2, requires: 'worktorule' },
  { hp: 1, dm: 1, count: 1, v: 1, money: 1.4, crowd: 2, xp: 1.2, requires: 'triple' },
];
/* The ones that are unlocked one after the other by winning */
export const REGULAR_DAYS = DAY_TYPES.filter((o) => !o.requires).length;
/* Stress levels: every level raises the same values by the same amount, see STRESS_RISE, and pays more.
   A few of them also bring something special that stays from then on. The same on every floor, checked against
   the targets at levels 5 and 8 (tests/targets.ts).
   A win unlocks the next level on the same floor. The boss marathon counts its own levels. The daily shift has no stress.
   extra: who joins the boss at which hour, elite: seconds between two elite enemies, see ELITE,
   ring: share of their health below which bosses send out rings of letters, see LETTERS,
   rush: factor for the pause between two waves. */
export const STRESS: StressLevel[] = [
  { k: 'coffee' },
  { k: 'pressure' },
  { k: 'chair' },
  { k: 'double', extra: { 3: 'printer', 6: 'meeting', 8: 'meeting' } },
  { k: 'crunch' },
  { k: 'overachiever', elite: 60 },
  { k: 'vacation' },
  { k: 'warning', ring: 0.75 },
  { k: 'burnout' },
  { k: 'hectic', rush: 0.5 },
];
/* From this level won on, a character looks stressed in the HR office, at the highest one completely done in */
export const STRESSED = 5;
/* What every level adds, as a share of the value without stress: dm: enemy damage, hp: enemy health except bosses */
export const STRESS_RISE = { dm: 0.2, hp: 0.1 };
/* Elite enemies: hp and dm: factors for health and damage, size: factor for how big they are,
   reach: enemies this close to them hurry,
   never: whose behaviour does not suit it */
export const ELITE = {
  hp: 8,
  dm: 2,
  size: 1.35,
  reach: 170,
  never: ['thief', 'copier'] as FoeId[],
};
/* Ring of dismissal letters: every so many seconds, warn: announcement before, n: letters if there were no gaps,
   gaps: how many, wide: letters missing in each, v: speed, dm: damage */
export const LETTERS = { every: 4.5, warn: 1, n: 30, gaps: 3, wide: 4, v: 170, dm: 10 };
/* Extra pay per stress level */
export const STRESS_PAY = 0.1;
/* Dodge roll: distance in pixels, duration and recharge time in seconds, recharging runs from the start of the roll.
   It makes the day easier, so to compensate enemies take foeHp times as much, depending on the floor,
   except for bosses. */
export const ROLL = {
  way: 180,
  last: 0.35,
  every: 6,
  foeHp: {
    office: 1.18,
    server: 0.99,
    canteen: 1.18,
    mailroom: 1.23,
    archive: 0.94,
    executive: 1.18,
    carpark: 1.18,
  } satisfies Record<PlaceId, number>,
};
/* Boss marathon: only bosses, one after the other, first those of 12:00, then 15:00, then 17:00.
   Each fights on its own floor. The workday doesn't apply, stress has levels of its own here.
   requires: achievement needed to unlock it, money: pay, start: picks before the first boss,
   xp: experience per level, always the same, hp: health of the bosses, whole numbers keep their full thousands,
   rise: how much more damage the player takes with every boss defeated, as a share,
   pause: seconds between two bosses, lift: the lift changes the floor this many seconds before the next one,
   special: what special stress levels bring here too, everything else there needs a workday or reinforcements. */
export const MARATHON = {
  requires: 'manager' as AchievementId,
  money: 0.4,
  start: 15,
  xp: 25,
  hp: 2,
  rise: 0.05,
  pause: 5,
  lift: 1.2,
  special: ['ring'] as (keyof StressLevel)[],
};
/* Work week: five short days in a row, on a floor of the player's choice each. Workday and stress don't apply.
   requires: achievement needed to unlock it, length: seconds until the boss of a day comes, which is 17:00,
   money: pay, on top of that of the floor,
   days: from: how far into a normal workday it starts, in seconds, enemies get tougher from there on as usual,
   dm: factor for the damage to the player,
   boss: whom the boss of the floor stands in for, hp: its health, whole numbers keep the full thousands,
   find: pieces of material at the find spot. findAt: second of the day it appears at, eventAt: that of the first event,
   call: when the phone rings, like in CALLS, pause: seconds between the boss and the choice of the next floor. */
export const WEEK = {
  requires: 'update' as AchievementId,
  length: 180,
  money: 0.6,
  days: [
    { from: 0, dm: 0.55, boss: 'printer', hp: 1, find: 1 },
    { from: 100, dm: 0.75, boss: 'meeting', hp: 1, find: 1 },
    { from: 220, dm: 0.95, boss: 'printer', hp: 8, find: 1 },
    { from: 360, dm: 1.2, boss: 'meeting', hp: 3, find: 2 },
    { from: 500, dm: 1.4, boss: 'manager', hp: 1, find: 2 },
  ] as { from: number; dm: number; boss: BossRole; hp: number; find: number }[],
  findAt: 60,
  eventAt: 45,
  call: { from: 75, to: 105, last: 115 },
  pause: 3,
};
/* Training period: enemies take less by this share, for each weapon named here that is still locked.
   Without it, the first runs without the office chair and mass email would be much harder. */
export const TRAINING = { relief: 0.2, weapons: ['chair', 'mail'] as WeaponId[] };
