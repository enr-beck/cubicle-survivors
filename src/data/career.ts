/* Characters, office shop and achievements. Names and descriptions are in src/lang/. */
import type { Achievement, AchievementValues, Character, CharacterId, Upgrade } from '../types.ts';

/* w: unlocks this weapon, g: reward, about half as much if the achievement also brings something from src/data/looks.ts or a workday, see requires in DAY_TYPES (needs a picture in src/graphics/badges.ts), after: only counts once this achievement is done,
   stress: earned by winning at this stress level or a higher one,
   stat and value: earned when this value of the pause screen gets this high, or this low if less is better,
   boss: earned by defeating this boss. The final bosses count through achievement in PLACES instead. */
const achievements = {
  noon: { w: 'laser' },
  crowd: { w: 'chair' },
  promoted: { w: 'rubberband' },
  meeting: { w: 'mail', boss: 'meeting' },
  manager: { w: 'plant' },
  rush: { w: 'blaster', after: 'manager' },
  fit: { g: 100 },
  geared: { w: 'sticky', after: 'manager' },
  paperjam: { g: 100, boss: 'printer' },
  coffeemaker: { g: 100, boss: 'coffeemaker' },
  appraisal: { g: 125, boss: 'appraisal' },
  greenthumb: { g: 100 },
  smokebreak: { g: 120 },
  cake: {
    g: 150,
  },
  paperless: { g: 200 },
  cabinet: { g: 75, boss: 'cabinet' },
  tangle: { g: 75, boss: 'tangle' },
  hacker: { w: 'duck', boss: 'hacker' },
  update: { w: 'fan' },
  dishwasher: { w: 'mop', boss: 'dishwasher' },
  vending: { g: 75, boss: 'vending' },
  queue: { w: 'syringe', boss: 'queue' },
  canteen: { g: 150 },
  tube: { g: 100, boss: 'tube' },
  forklift: { g: 100, boss: 'forklift' },
  dog: { w: 'flashlight', boss: 'dog' },
  mailroom: { w: 'bell' },
  rollshelf: { g: 100, boss: 'rollshelf' },
  moth: { g: 100, boss: 'moth' },
  privacy: { g: 125, boss: 'privacy' },
  archive: { w: 'briefcase' },
  shredder: { g: 125, boss: 'shredder' },
  consultancy: { g: 125, boss: 'consultancy' },
  golfcart: { g: 125, boss: 'golfcart' },
  executive: { w: 'pen' },
  paystation: { g: 125, boss: 'paystation' },
  wrecker: { g: 125, boss: 'wrecker' },
  attendant: { g: 150, boss: 'attendant' },
  carpark: { g: 250 },
  triple: { g: 125 },
  worktorule: {
    g: 250,
  },
  quarter: { g: 250 },
  team: { g: 300 },
  allstaff: { g: 500 },
  /* materials and tiers, see src/game/materials.ts and src/game/tiers.ts */
  finder: { g: 100 },
  inventory: { g: 400 },
  sealed: { w: 'typewriter' },
  upgraded: { g: 100 },
  masterpiece: { g: 250 },
  armoury: { g: 500 },
  marathon: { g: 250 },
  week: { g: 250 },
  /* skill, long-term goals and things on the side, see src/game/milestones.ts */
  noroll: { g: 75 },
  closecall: { g: 100 },
  ownsteam: { g: 125 },
  minimalist: { g: 250 },
  resilient: { g: 200, stress: 5 },
  burnout: { g: 500, stress: 8 },
  resume: { g: 500 },
  everyone: { g: 500 },
  tinkerer: { g: 150 },
  dailyregular: { g: 100 },
  ambitious: { g: 125 },
  overtime: { g: 100 },
  yesboss: { g: 150 },
  /* high values in one run, see checkValues in src/game/milestones.ts */
  speedy: { g: 150, stat: 'v', value: 175 },
  doubled: { g: 100, stat: 'dmg', value: 200 },
  softspot: { g: 150, stat: 'crit', value: 45 },
  indestructible: { g: 100, stat: 'hp', value: 250 },
  selfhealing: { g: 100, stat: 'regen', value: 3 },
  hoarder: { g: 100, stat: 'mag', value: 350 },
  piecework: { g: 150, stat: 'cd', value: 55 },
  allrounder: { g: 300 },
} as const satisfies Record<string, AchievementValues>;
export const ACHIEVEMENTS: Record<keyof typeof achievements, Achievement> = achievements;
/* "By the skin of your teeth": at most this much health left when the final boss falls */
export const CLOSE_CALL = 10;
/* "Regular": daily shifts on this many different days, not necessarily in a row */
export const DAILY_SHIFTS = 7;
/* "Time in lieu": hours of overtime after the win, one hour is one minute of play */
export const OVERTIME = 5;
/* "Jack of all trades": this many of the achievements with a stat at the same time */
export const HIGH_VALUES = 3;
/* hp: health, v: speed, mag: pickup range, cd: recharge time, dmg: damage,
   xp: experience, crit: chance of critical hits and critDmg: their damage, both in percentage points, range: reach, push: knockback, pay: pay, regen: healing per second, rolls: additional reshuffles, vetoes: additional dismissals,
   weapons and gear: slots for weapons and gear if they differ from SLOTS.
   unlock: task with the starting weapon, 'promote' promotes it, 'win' defeats the 17:00 boss with it promoted */
export const SLOTS = 4;
/* The order here decides who is on duty in the daily shift, so add new ones at the end. The HR office uses TEAM instead. */
const characters = {
  hero: {
    c: '#ffd94a',
    w: 'stapler',
    hp: 100,
    v: 1,
  },
  intern: {
    c: '#ff9dae',
    w: 'mugs',
    hp: 85,
    v: 1.18,
    mag: 1.3,
    xp: 1.1,
    unlock: 'promote',
  },
  accountant: {
    c: '#f0b98d',
    w: 'punch',
    hp: 90,
    v: 1,
    dmg: 1.2,
    pay: 1.25,
    unlock: 'promote',
  },
  barista: {
    c: '#c3dc9a',
    w: 'spill',
    hp: 100,
    v: 0.92,
    regen: 0.8,
    unlock: 'promote',
  },
  janitor: {
    c: '#9fe0d0',
    w: 'chair',
    hp: 130,
    v: 0.88,
    unlock: 'win',
  },
  it: {
    c: '#c9b5ea',
    w: 'mail',
    hp: 85,
    v: 1,
    cd: 0.86,
    unlock: 'win',
  },
  lead: {
    c: '#a9cdf0',
    w: 'laser',
    hp: 100,
    v: 1,
    dmg: 1.25,
    xp: 0.85,
    unlock: 'win',
  },
  apprentice: {
    c: '#ffc48a',
    w: 'rubberband',
    hp: 65,
    v: 1.24,
    rolls: 1,
    unlock: 'win',
  },
  gardener: {
    c: '#f2e08a',
    w: 'plant',
    hp: 100,
    v: 1,
    range: 1.25,
    cd: 1.2,
    unlock: 'win',
  },
  student: {
    c: '#e3c7a0',
    w: 'blaster',
    hp: 100,
    v: 1,
    cd: 0.75,
    dmg: 0.85,
    unlock: 'win',
  },
  salesrep: {
    c: '#b8c6da',
    w: 'briefcase',
    hp: 100,
    v: 1,
    weapons: 5,
    gear: 3,
    unlock: 'win',
  },
  projectlead: {
    c: '#eaa6dc',
    w: 'sticky',
    hp: 85,
    v: 1,
    crit: 4,
    critDmg: 25,
    unlock: 'win',
  },
  technician: {
    c: '#d6e26a',
    w: 'fan',
    hp: 105,
    v: 1,
    push: 1.4,
    unlock: 'win',
  },
  developer: {
    c: '#8fb0ff',
    w: 'duck',
    hp: 90,
    v: 1,
    xp: 1.1,
    pay: 1.2,
    unlock: 'win',
  },
  designer: {
    c: '#ff9f80',
    w: 'pen',
    hp: 85,
    v: 1.1,
    range: 1.15,
    unlock: 'win',
  },
  cleaner: {
    c: '#8fd8c8',
    w: 'mop',
    hp: 125,
    v: 1.05,
    unlock: 'win',
  },
  receptionist: {
    c: '#f0a08a',
    w: 'bell',
    hp: 90,
    v: 1,
    mag: 1.4,
    vetoes: 1,
    unlock: 'win',
  },
  doctor: {
    c: '#bfe3ff',
    w: 'syringe',
    hp: 90,
    v: 1,
    regen: 0.3,
    xp: 1.1,
    unlock: 'win',
  },
  guard: {
    c: '#a9a6e0',
    w: 'flashlight',
    hp: 120,
    v: 0.95,
    crit: 5,
    unlock: 'win',
  },
  retiree: {
    c: '#cdc6b4',
    w: 'typewriter',
    hp: 100,
    v: 0.85,
    xp: 1.25,
    unlock: 'win',
  },
} satisfies Record<string, Character>;
export const CHARACTERS: Record<keyof typeof characters, Character> = characters;
/* Order in the HR office: roughly when their starting weapons are unlocked, floor by floor */
export const TEAM: CharacterId[] = [
  /* from the beginning */
  'hero',
  'intern',
  'accountant',
  'barista',
  /* open-plan office */
  'lead',
  'janitor',
  'it',
  'apprentice',
  'gardener',
  /* after the first win */
  'student',
  'projectlead',
  /* from stress 3 on, on any floor */
  'retiree',
  /* server room */
  'developer',
  'technician',
  /* canteen */
  'cleaner',
  'doctor',
  /* mail room */
  'guard',
  'receptionist',
  /* archive */
  'salesrep',
  /* executive floor */
  'designer',
];
/* The characters of the first version. The achievement "Team spirit" only requires these. */
export const FIRST_TEAM: CharacterId[] = ['hero', 'intern', 'janitor', 'it'];
/* The office shop. The total price of an upgrade depends on its benefit, see planning/decisions.md.
   p: price of every level, never lower than the one before and the same at most three times in a row. Below €1,000 in steps of 50, above in steps of 500.
   n: effect of one level, in percent, points or seconds, see src/state.ts. Upgrades without n have a fixed effect.
   roll: the dodge roll recharges this many percent sooner per level */
const upgrades = {
  cushion: { i: 'cushion', p: [100, 200, 250, 350, 400, 500, 550, 650, 700, 800], n: 4 },
  insoles: { i: 'shoe', p: [50, 100, 150, 150, 200, 250, 300, 300, 350, 400], n: 1, roll: 2 },
  glasses: { i: 'glasses', p: [150, 250, 400, 500, 600, 750, 850, 950, 1000, 1000], n: 2 },
  council: { i: 'mega', p: [500, 1000, 1000], n: 1 },
  raise: { i: 'money', p: [150, 300, 450, 600, 750, 900, 1000, 1000, 1500, 1500], n: 6 },
  sicknote: { i: 'sicknote', p: [7500] },
  veto: { i: 'veto', p: [1000, 1500], n: 1 },
  thermos: { i: 'thermos', p: [50, 100, 150, 200, 250, 300, 350, 400, 450, 500], n: 0.05 },
  nametag: { i: 'nametag', p: [100, 150, 250, 300, 350, 400, 500, 550, 600, 700], n: 5 },
  regular: { i: 'reserved', p: [6500] },
  flextime: { i: 'timeclock', p: [4000] },
  course: { i: 'certificate', p: [100, 150, 200, 250, 300, 350, 400, 450, 500, 550], n: 0.6 },
  protection: { i: 'shield', p: [50, 100, 150, 150, 200, 250, 300, 300, 350, 400], n: 0.01 },
  vouchers: { i: 'voucher', p: [50, 100, 150, 200, 250, 300, 350, 400, 450, 500], n: 5 },
  penny: { i: 'penny', p: [50, 50, 100, 150, 150, 200, 200, 250, 300, 300], n: 0.3 },
  emphasis: { i: 'emphasis', p: [50, 50, 100, 100, 150, 150, 200, 200, 250, 250], n: 2 },
  rhetoric: { i: 'rhetoric', p: [50, 50, 100, 150, 150, 200, 200, 250, 300, 300], n: 1 },
  extension: { i: 'extension', p: [50, 50, 100, 100, 150, 150, 200, 200, 250, 250], n: 2 },
  requisition: { i: 'requisition', p: [1000, 2000], n: 1 },
  elbows: { i: 'elbow', p: [50, 50, 100, 100, 150, 150, 200, 200, 250, 250], n: 3 },
  floorplan: { i: 'floorplan', p: [50, 50, 100, 150, 150, 200, 200, 250, 300, 300], n: 0.5 },
  binder: { i: 'quickfolder', p: [50, 100, 100, 150, 200, 200, 250, 300, 300, 350], n: 0.3 },
} satisfies Record<string, Upgrade>;
export const UPGRADES: Record<keyof typeof upgrades, Upgrade> = upgrades;
/* Thermos flask: below this share of health it heals twice as much */
export const LOW_HEALTH = 0.3;
/* Training course at its highest level: every so many levels there is one more card to pick from */
export const EXTRA_CARD = 5;
/* Works council and Veto: pay in euros after a win for every bought reshuffle or dismissal that is left */
export const UNUSED_PAY = 10;
