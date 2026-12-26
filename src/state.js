/* Zustand der laufenden Runde und daraus berechnete Werte. */
import { random, ceil } from './util.js';
import { DAY_TYPES } from './data/days.js';
import { CHARACTERS, SLOTS } from './data/career.js';
import { EXTRAS } from './data/weapons.js';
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
  cases: [],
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
  /* Streichen: wie oft es noch geht und was heute nicht mehr angeboten wird */
  vetoes: 0,
  banned: [],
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
export const mulD = () =>
  (1 + 0.12 * pl('tiepin')) *
  (1 + 0.04 * shop('glasses')) *
  (1 + extra('praise') / 100) *
  (game.character.dmg || 1);
export const mulC = () => (1 - 0.08 * pl('caffeine')) * (game.character.cd || 1);
export const durationFactor = () => 1 + 0.12 * pl('battery');
/* Ersatzmagazin: zusätzliche Schüsse pro Salve. Der Blaster bekommt auf jeder Stufe einen,
   Tacker und Gummiband nur auf Stufe 1, 3 und 5, sonst wird der Tag zu leicht. */
export const extraShots = (k) => (k === 'blaster' ? pl('magazine') : ceil(pl('magazine') / 2));
/* Heilung pro Sekunde und Umkreis, aus dem Erfahrung angezogen wird */
export const healing = () =>
  0.15 + 0.5 * pl('fruit') + 0.1 * shop('thermos') + (game.character.regen || 0);
export const pickupRange = () =>
  62 * (1 + 0.3 * pl('magnet')) * (1 + 0.1 * shop('nametag')) * (game.character.mag || 1);
/* Essensmarken: Butterbrot und Kuchen heilen mehr */
export const mealFactor = () => 1 + 0.15 * shop('vouchers');
export const experienceFactor = () =>
  (1 + 0.06 * pl('magnet')) * (1 + 0.03 * shop('course')) * (game.character.xp || 1);
/* So viele Sekunden ist man nach einem Treffer unverwundbar */
export const hitPause = () => 0.45 + 0.05 * shop('protection');
/* Aktenwagen: größere Geschosse */
export const sizeFactor = () => 1 + 0.1 * pl('filecart');
export const weaponSlots = (character = game.character) => character.weapons || SLOTS;
export const gearSlots = (character = game.character) => character.gear || SLOTS;
export const rangeFactor = () => (1 + 0.08 * pl('wateringcan')) * (game.character.range || 1);
