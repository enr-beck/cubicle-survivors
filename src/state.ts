/* State of the current run and values calculated from it. */
import { random, ceil, min } from './util.ts';
import { DAY_TYPES, MARATHON, PLACES, STRESS, STRESS_PAY, STRESS_RISE, WEEK } from './data/days.ts';
import { CHARACTERS, SLOTS, UPGRADES, LOW_HEALTH, EXTRA_CARD, UNUSED_PAY } from './data/career.ts';
import { REQUESTS } from './data/requests.ts';
import { EXTRAS, PASS, GEAR_TOP } from './data/weapons.ts';
import { upgradeLevel } from './save.ts';
import type {
  AbilityId,
  Character,
  DayType,
  ExtraId,
  Game,
  GearField,
  GearId,
  PlaceId,
  RequestValues,
  StressLevel,
  UpgradeId,
  WeaponId,
} from './types.ts';

/* Everything that changes during the running game. The modules share this one object. */
export const game: Game = {
  state: 'title',
  /* where the settings were opened from, going back leads there */
  settingsFrom: 'title',
  rankingFrom: 'daily',
  legalFrom: 'title',
  /* There is a newer version than the one that is open, see src/pwa.ts */
  outdated: false,
  /* closing credits: seconds t, character and what comes afterwards, see src/ui/credits.ts */
  credits: null,
  T: 0,
  /* There is no player before the first run. Everything that reads it only runs from then on, the few places that
     also run before that check for it. */
  // @ts-expect-error see above, otherwise every single access would need a check that can never fail
  p: null,
  foes: [],
  shots: [],
  bad: [],
  pools: [],
  gems: [],
  bits: [],
  /* short light effects, see src/game/debris.ts */
  flares: [],
  muzzles: [],
  texts: [],
  waves: [],
  chairs: [],
  cases: [],
  /* Gusts of the fan, see src/game/fan.ts */
  gusts: [],
  /* Rubber ducks, see src/game/duck.ts */
  ducks: [],
  /* who walks along for show, see src/game/companion.ts */
  companion: null,
  /* Trail of the graphics pen and filled loops, see src/game/paint.ts */
  ink: [],
  fills: [],
  /* Swings of the mop and wet floor behind the floor polisher, see src/game/mop.ts */
  swings: [],
  wet: [],
  /* Desk bells, see src/game/bell.ts */
  bells: [],
  /* Typewriters, paper strip and returning carriages, see src/game/typewriter.ts */
  typewriters: [],
  paper: [],
  plings: [],
  lounge: null,
  past: [],
  priority: null,
  eraser: null,
  strip: null,
  slick: null,
  decoy: null,
  samples: null,
  sampleRandom: random,
  /* Vaccine of the jet injector, see src/game/syringe.ts */
  splashes: [],
  /* Cones of the flashlight, see src/game/flashlight.ts */
  beams: [],
  /* Sticky notes in flight and on enemies, see src/game/sticky.ts */
  notes: [],
  boss: null,
  /* Surge of the server cabinet and swapped controls of the hacker */
  surge: null,
  swap: null,
  /* Sneeze of the colleague with a cold */
  clouds: [],
  /* Pieces of cake of the birthday colleague and barrier tape of the system administrator */
  treats: [],
  tapes: [],
  /* Soup, ladle strikes and soup waves of the head cook */
  soup: [],
  ladles: [],
  surf: [],
  /* Portions of the coffee machine, announced or as hot puddles */
  brews: [],
  /* Question of the appraisal with its two fields, see src/game/office-bosses.ts */
  question: null,
  /* Arms of the cable tangle, cans of the vending machine and crates of the forklift */
  arms: [],
  cans: [],
  crates: [],
  /* Rising bars of the management consultants and cars dropped by the tow truck */
  charts: [],
  towed: [],
  /* Share price and red pencil of the board */
  strikes: [],
  /* Belts, fragile parcels and scanner beam of the parcel sorting machine */
  lanes: [],
  fragile: [],
  scan: null,
  /* Walls of the rolling shelf, black bars and circle of the data protection officer */
  walls: [],
  bars: [],
  deadline: null,
  /* Falling shelves and false lanterns of the archivist, lamps that are on in the archive */
  topples: [],
  lanterns: [],
  lamps: [],
  /* Obstacles that come and go in the car park: waiting cars and the wreck of the company car */
  blocks: [],
  wreck: null,
  /* Barrier arms and coins of the pay station */
  gate: null,
  coins: [],
  /* Wheel clamps, tow trucks and no stopping of the parking attendant */
  clamps: [],
  tows: [],
  noStopping: null,
  /* Skid marks and motorcade of the company car */
  skids: [],
  convoy: null,
  /* Defeated guard dogs on their way out, only for show */
  strays: [],
  kills: 0,
  /* Enemies that count twice for the pay and seconds gained in the current caffeine rush, both from seminars */
  audited: 0,
  extended: 0,
  /* seconds until an ability hurts enemies again */
  pulse: 0,
  /* Enemies dealt with until 17:00, only these bring points in the daily shift */
  countedKills: 0,
  dealt: {},
  hour: -1,
  spawnT: 0,
  rushT: 0,
  shake: 0,
  /* slow motion left in real seconds */
  slowT: 0,
  won: false,
  /* time of the first win on a workday, null before that and in the marathon */
  wonAt: null,
  winT: 0,
  bands: [],
  plants: [],
  litter: [],
  killTimes: [],
  newAchievements: [],
  newCharacters: [],
  seen: {},
  lastSpawn: {},
  msgQ: [],
  ev: null,
  cake: null,
  /* Line of the character, the last one per occasion, from when on the next one may come and whether the last one about low health still counts,
     see src/game/quips.ts */
  quip: null,
  quipLast: {},
  quipNext: 0,
  quipLow: false,
  /* Find spot, how many there have been today, bosses just defeated, those that have already left something and
     what was collected in this run, see src/game/materials.ts */
  find: null,
  findCount: 0,
  fallen: [],
  bossFinds: [],
  collected: {},
  evT: 70,
  bag: [],
  /* When the boss still calls today and what about, the request that is ringing or running, and the base value of what
     it has brought in pay, see src/game/requests.ts */
  calls: [],
  request: null,
  tips: 0,
  accepted: 0,
  bonus: 0,
  paid: 0,
  /* pay for unused reshuffles and dismissals, fixed at the win */
  saved: 0,
  /* already in the statistics, see src/game/statistics.ts */
  recorded: false,
  character: CHARACTERS.hero,
  characterId: 'hero',
  day: DAY_TYPES[0]!,
  place: 'office',
  /* Variant of the starting weapon, empty for the original, see src/game/variants.ts */
  variant: '',
  /* Tier of the starting weapon, see src/game/tiers.ts */
  tier: 0,
  /* Level of the seminars, see src/game/seminars.ts */
  seminar: 0,
  /* counters for the effect of the highest tier, see src/game/specials.ts */
  special: {},
  /* Which of the second ones of two bosses that alternate are due in this run? See alternates in PLACES. */
  alternate: {},
  /* Stress level, 0 is no stress, see STRESS */
  stress: 0,
  dailyRun: null,
  /* Boss marathon, see src/game/marathon.ts: bosses beaten and seconds until the next one, otherwise null */
  marathon: null,
  /* Work week, see src/game/week.ts: which day it is and what has happened so far, otherwise null */
  week: null,
  /* active performance target, see src/game/goals.ts */
  goal: null,
  offerCount: 0,
  rerollCount: 0,
  eventRandom: random,
  rolls: 3,
  /* Dismissing: how often it is still possible and what is no longer offered today, including weapons left at home */
  vetoes: 0,
  banned: [],
  lockT: 0,
  stick: null,
  /* when the dodge roll was last pressed, see src/game/roll.ts */
  rollPress: -Infinity,
  bot: null,
  hudT: 0,
};
/* Removes everything that lies, flies or walks around, for a new run or another floor */
export function clearRoom() {
  for (const k of [
    'foes',
    'shots',
    'bad',
    'pools',
    'gems',
    'bits',
    'flares',
    'muzzles',
    'texts',
    'waves',
    'clouds',
    'treats',
    'tapes',
    'soup',
    'ladles',
    'surf',
    'brews',
    'arms',
    'cans',
    'crates',
    'charts',
    'towed',
    'strikes',
    'lanes',
    'fragile',
    'walls',
    'bars',
    'topples',
    'lanterns',
    'lamps',
    'blocks',
    'skids',
    'coins',
    'clamps',
    'tows',
    'strays',
    'chairs',
    'cases',
    'notes',
    'gusts',
    'ducks',
    'ink',
    'fills',
    'swings',
    'wet',
    'bells',
    'typewriters',
    'paper',
    'plings',
    'past',
    'splashes',
    'beams',
    'bands',
    'plants',
    'litter',
  ] as const)
    game[k] = [];
  for (const k of [
    'boss',
    'surge',
    'swap',
    'scan',
    'deadline',
    'question',
    'wreck',
    'convoy',
    'gate',
    'noStopping',
    'ev',
    'cake',
    'find',
    'request',
    'companion',
    'lounge',
    'priority',
    'eraser',
    'strip',
    'slick',
    'decoy',
    'samples',
    'quip',
  ] as const)
    game[k] = null;
}
/* Takes the player to another floor in the middle of a run */
export function changeFloor(place: PlaceId) {
  clearRoom();
  game.place = place;
  Object.assign(game.p, {
    x: 0,
    y: 0,
    roll: null,
    rollStart: false,
    ability: { ...game.p.ability, left: 0, start: false },
    hops: 0,
    sample: null,
    reserve: 0,
    door: null,
    slow: 0,
    clamped: 0,
    tied: 0,
    hooked: null,
    watched: 0,
  });
}
/* Seconds since the current day began */
export const dayTime = () => game.T - (game.week?.from ?? 0);
/* What the clock shows, as seconds of a normal workday. The days of the work week are shorter. */
export const clockTime = () => (game.week ? (dayTime() / WEEK.length) * 480 : game.T);
/* How far into a normal workday the enemies are. The later, the more and the tougher they are. */
export const workTime = () => (game.week ? WEEK.days[game.week.day]!.from : 0) + dayTime();
/* Start screen and everything that opens from there. The title picture lies behind it. */
export function outsideRun() {
  let { state } = game;
  /* These open from different screens, the leaderboard also from the result of a run */
  if (state === 'legal') state = game.legalFrom;
  if (state === 'ranking') state = game.rankingFrom;
  if (state === 'settings') state = game.settingsFrom;
  return [
    'title',
    'changelog',
    'controls',
    'transfer',
    'shop',
    'packing',
    'daily',
    'marathon',
    'week',
  ].includes(state);
}
export const pl = (k: GearId) => game.p.p[k] || 0;
/* Sum of a small bonus, see EXTRAS */
export const extra = (k: ExtraId) => (game.p.extras[k] || 0) * EXTRAS[k].n;
export const shop = (k: UpgradeId) => (game.dailyRun ? 0 : upgradeLevel(k));
/* Sum of an upgrade from the shop, see n in UPGRADES */
export const fromShop = (k: UpgradeId) => shop(k) * UPGRADES[k].n!;
/* Sum of an effect from the gear, see PASS. Half shots are rounded up: the stapler and rubber band
   only get one at levels 1, 3 and 5, otherwise the day gets too easy. */
export const fromGear = (field: GearField, gear = game.p.p) =>
  Object.entries(gear).reduce((sum, [k, level]) => {
    const { gives, top } = PASS[k as GearId];
    return (
      sum +
      roundUp(field, (gives?.[field] || 0) * level + ((level >= GEAR_TOP && top?.[field]) || 0))
    );
  }, 0);
const roundUp = (field: GearField, n: number) => (field === 'shots' ? ceil(n) : n);
const gearFactor = (field: GearField) => 1 + fromGear(field) / 100;

/* Factor for the damage (dm) or health (hp) of enemies at a stress level, by default that of the run */
export const stressFactor = (field: keyof typeof STRESS_RISE, level = game.stress) =>
  1 + level * STRESS_RISE[field];
/* What a special stress level brings, undefined if the stress is too low for it or the marathon does not know it */
export const stressValue = <K extends keyof StressLevel>(field: K) =>
  game.marathon && !MARATHON.special.includes(field)
    ? undefined
    : STRESS.slice(0, game.stress).find((o) => o[field] !== undefined)?.[field];

/* Is the special ability of this character at work? See src/game/ability.ts */
export const working = (k: AbilityId) => game.p.k === k && game.p.ability.left > 0;

/* Weapons with their levels, including the one from the sample case. Only for attacking and drawing: everything that
   counts or improves weapons uses game.p.w. */
export const armed = () => {
  const { w, sample } = game.p;
  return sample && !w[sample.k] ? { ...w, [sample.k]: sample.level } : w;
};
export const armedLevel = (k: WeaponId) => armed()[k] || 0;

/* What the running request of the boss changes, undefined if there is none or it changes something else */
export const demand = <K extends keyof RequestValues>(field: K) =>
  game.request?.status === 'running' ? REQUESTS[game.request.k][field] : undefined;

/* Current values from character, shop, gear and small bonuses. All of them are also in the sidebar, see src/ui/equipment.ts */
/* Values without any bonus: speed, healing per second, pickup range, seconds without damage after a hit
   chance of a critical hit and its damage in percent, health for reaching a level */
export const BASE = {
  speed: 158,
  healing: 0.15,
  pickup: 62,
  hitPause: 0.45,
  crit: 8,
  critDmg: 200,
  levelHeal: 4,
};
export const mulD = () =>
  gearFactor('dmg') *
  (1 + fromShop('glasses') / 100) *
  (1 + extra('praise') / 100) *
  (game.character.dmg || 1);
/* Chance of a critical hit in percent */
export const critChance = () =>
  BASE.crit + fromGear('crit') + fromShop('penny') + extra('clover') + (game.character.crit || 0);
/* Damage of a critical hit in percent of a normal one */
export const critDamage = () =>
  BASE.critDmg + fromGear('critDmg') + fromShop('emphasis') + (game.character.critDmg || 0);
/* Energy bars: this many percent faster, not shorter. Without a limit, the pauses would be gone at 100. */
export const snackFactor = () => 1 / (1 + extra('powerbar') / 100);
export const mulC = () =>
  gearFactor('cd') * (1 - fromShop('binder') / 100) * snackFactor() * (game.character.cd || 1);
export const speedFactor = () => gearFactor('v') * (1 + extra('shortcut') / 100);
export const armorFactor = () => gearFactor('armor');
export const payFactor = () => (game.character.pay || 1) * (1 + fromShop('raise') / 100);
/* Factor for everything a run pays */
export const payRate = () =>
  game.day.money *
  /* in the marathon you visit every floor, so it has a factor of its own */
  (game.marathon ? MARATHON.money : PLACES[game.place].money) *
  (game.week ? WEEK.money : 1) *
  (1 + STRESS_PAY * game.stress) *
  payFactor();
export const extraRolls = () => fromShop('council') + (game.character.rolls || 0);
export const durationFactor = () => gearFactor('duration') * (1 + fromShop('extension') / 100);
/* additional shots per burst, 0 for other weapons */
export const extraShots = (k: WeaponId) =>
  k === 'blaster'
    ? fromGear('blasterShots')
    : ['stapler', 'rubberband'].includes(k)
      ? fromGear('shots')
      : 0;
/* Healing per second and radius from which experience is attracted */
export const healing = () =>
  BASE.healing +
  fromGear('regen') +
  fromShop('thermos') +
  extra('breeze') +
  (game.character.regen || 0);
/* The thermos flask helps more when things get tight. The sidebar shows the value without that. */
export const currentHealing = () =>
  healing() + (game.p.hp < game.p.mh * LOW_HEALTH ? fromShop('thermos') : 0);
export const pickupRange = () =>
  BASE.pickup * gearFactor('mag') * (1 + fromShop('nametag') / 100) * (game.character.mag || 1);
/* Meal vouchers: sandwich and cake heal more */
export const mealFactor = () => 1 + fromShop('vouchers') / 100;
export const experienceFactor = () =>
  gearFactor('xp') * (1 + fromShop('course') / 100) * (game.character.xp || 1);
/* You are invulnerable for this many seconds after a hit */
export const hitPause = () => BASE.hitPause + fromShop('protection') + fromGear('hitPause');
/* Soft insoles and energy drink: the dodge roll recharges sooner */
export const rollFactor = () =>
  (1 - (shop('insoles') * UPGRADES.insoles.roll!) / 100) * gearFactor('roll');
/* Wet floor sign: speed of enemies near the player */
export const foeSpeedFactor = () => gearFactor('foeSlow');
/* Security camera: more damage to enemies nobody has hurt yet */
export const freshFactor = () => gearFactor('fresh');
/* Correction fluid: more damage to enemies below half their health */
export const woundedFactor = () => gearFactor('wounded');
/* First aid kit: every new level heals more */
export const levelHeal = () => BASE.levelHeal + fromGear('levelHeal');
/* Dismissals on top of the one everyone has */
export const extraVetoes = () => shop('veto') + (game.character.vetoes || 0);
/* Cards to pick from when reaching this level */
export const cardsAt = (level: number) =>
  shop('course') === UPGRADES.course.p.length && level % EXTRA_CARD === 0 ? 4 : 3;
/* Pay for bought reshuffles and dismissals that are left. The ones everyone has don't count. */
export const unusedPay = () =>
  UNUSED_PAY * (min(game.rolls, shop('council')) + min(game.vetoes, shop('veto')));
/* File cart: bigger projectiles */
export const sizeFactor = () => gearFactor('size');
/* Extension cord: all weapons shove enemies further away */
export const pushFactor = () =>
  gearFactor('push') * (1 + fromShop('elbows') / 100) * (game.character.push || 1);
/* Print approval and top priority: more damage to bosses */
export const bossFactor = () =>
  gearFactor('bossDmg') * (1 + fromShop('rhetoric') / 100) * (1 + extra('priority') / 100);
/* Requisition slip: additional pieces of material from the 12:00 boss */
export const extraMaterial = () => fromShop('requisition');
export const weaponSlots = (character: Character = game.character) => character.weapons || SLOTS;
/* Slots for weapons in this run, some workdays have fewer. The values when pausing show those of the character. */
export const weaponLimit = (character: Character = game.character, day: DayType = game.day) =>
  min(weaponSlots(character), day.weapons ?? Infinity);
export const gearSlots = (character: Character = game.character) => character.gear || SLOTS;
export const rangeFactor = () =>
  gearFactor('range') * (1 + fromShop('floorplan') / 100) * (game.character.range || 1);
