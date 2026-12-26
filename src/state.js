/* Zustand der laufenden Runde und daraus berechnete Werte. */
import { random, ceil } from './util.js';
import { DAY_TYPES } from './data/days.js';
import { CHARACTERS } from './data/career.js';
import { EXTRAS, PASS } from './data/weapons.js';
import { upgradeLevel } from './save.js';

/* Alles, was sich im laufenden Spiel ändert. Die Module teilen sich dieses eine Objekt. */
export const game = {
  state: 'title',
  T: 0,
  p: null,
  foes: [],
  shots: [],
  bad: [],
  pools: [],
  gems: [],
  bits: [],
  texts: [],
  waves: [],
  chairs: [],
  boss: null,
  /* Stromstoß des Serverschranks und vertauschte Steuerung des Hackers */
  surge: null,
  swap: null,
  /* Niesen der erkälteten Kollegin */
  clouds: [],
  /* Suppe, Kellenschläge und Suppenwellen der Kantinenchefin */
  soup: [],
  ladles: [],
  surf: [],
  kills: 0,
  dealt: {},
  hour: -1,
  spawnT: 0,
  rushT: 0,
  shake: 0,
  won: false,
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
  evT: 70,
  bag: [],
  bonus: 0,
  paid: 0,
  character: CHARACTERS.hero,
  day: DAY_TYPES[0],
  place: 'office',
  dailyRun: null,
  /* laufende Zielvereinbarung, siehe src/game/goals.js */
  goal: null,
  offerCount: 0,
  rerollCount: 0,
  eventRandom: random,
  rolls: 3,
  lockT: 0,
  stick: null,
  bot: null,
  hudT: 0,
};
/* Startbildschirm und alles, was sich von dort öffnet. Dahinter liegt das Titelbild. */
export const outsideRun = () => ['title', 'changelog', 'shop', 'daily'].includes(game.state);
export const pl = (k) => game.p.p[k] || 0;
/* Summe eines kleinen Bonus, siehe EXTRAS */
export const extra = (k) => (game.p.extras[k] || 0) * EXTRAS[k].n;
export const shop = (k) => (game.dailyRun ? 0 : upgradeLevel(k));
/* Summe einer Wirkung aus der Ausstattung, siehe PASS. Halbe Schüsse werden aufgerundet: Tacker und Gummiband
   bekommen nur auf Stufe 1, 3 und 5 einen, sonst wird der Tag zu leicht. */
export const fromGear = (field, gear = game.p.p) =>
  Object.entries(gear).reduce(
    (sum, [k, level]) => sum + roundUp(field, (PASS[k].gives?.[field] || 0) * level),
    0,
  );
const roundUp = (field, n) => (field === 'shots' ? ceil(n) : n);
const gearFactor = (field) => 1 + fromGear(field) / 100;

/* Aktuelle Werte aus Figur, Shop, Ausstattung und kleinen Boni. Alle stehen auch in der Seitenleiste, siehe src/ui/equipment.js */
export const BASE_SPEED = 158;
export const mulD = () =>
  gearFactor('dmg') *
  (1 + 0.04 * shop('glasses')) *
  (1 + extra('praise') / 100) *
  (game.character.dmg || 1);
export const mulC = () => gearFactor('cd') * (game.character.cd || 1);
export const speedFactor = () => gearFactor('v') * (1 + extra('shortcut') / 100);
export const armorFactor = () => gearFactor('armor');
export const pickupFactor = () => gearFactor('mag') * (game.character.mag || 1);
export const xpFactor = () => gearFactor('xp') * (game.character.xp || 1);
export const payFactor = () => (game.character.pay || 1) * (1 + 0.1 * shop('raise'));
export const regeneration = () => fromGear('regen') + (game.character.regen || 0);
export const extraRolls = () => shop('council') + (game.character.rolls || 0);
export const durationFactor = () => gearFactor('duration');
export const rangeFactor = () => gearFactor('range') * (game.character.range || 1);
/* zusätzliche Schüsse pro Salve, für andere Waffen 0 */
export const extraShots = (k) =>
  k === 'blaster'
    ? fromGear('blasterShots')
    : ['stapler', 'rubberband'].includes(k)
      ? fromGear('shots')
      : 0;
