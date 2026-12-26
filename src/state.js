/* Zustand der laufenden Runde und daraus berechnete Werte. */
import { random, ceil } from './util.js';
import { DAY_TYPES, STRESS } from './data/days.js';
import { CHARACTERS, SLOTS } from './data/career.js';
import { EXTRAS, PASS } from './data/weapons.js';
import { upgradeLevel } from './save.js';

/* Alles, was sich im laufenden Spiel ändert. Die Module teilen sich dieses eine Objekt. */
export const game = {
  state: 'title',
  /* von wo die Einstellungen geöffnet wurden, dorthin geht es zurück */
  settingsFrom: 'title',
  /* Es gibt eine neuere Version als die geöffnete, siehe src/pwa.js */
  outdated: false,
  T: 0,
  p: null,
  foes: [],
  shots: [],
  bad: [],
  pools: [],
  gems: [],
  bits: [],
  /* kurze Lichteffekte, siehe src/game/debris.js */
  flares: [],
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
  /* Share price and red pencil of the board */
  strikes: [],
  kills: 0,
  dealt: {},
  hour: -1,
  spawnT: 0,
  rushT: 0,
  shake: 0,
  /* restliche Zeitlupe in echten Sekunden */
  slowT: 0,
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
  /* schon in der Statistik, siehe src/game/statistics.js */
  recorded: false,
  character: CHARACTERS.hero,
  day: DAY_TYPES[0],
  place: 'office',
  /* Stress level, 0 is no stress, see STRESS */
  stress: 0,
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
  /* wann zuletzt die Ausweichrolle gedrückt wurde, siehe src/game/roll.js */
  rollPress: -Infinity,
  bot: null,
  hudT: 0,
};
/* Startbildschirm und alles, was sich von dort öffnet. Dahinter liegt das Titelbild. */
export const outsideRun = () =>
  ['title', 'changelog', 'shop', 'daily'].includes(
    game.state === 'settings' ? game.settingsFrom : game.state,
  );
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

/* Combined factor of all drawbacks up to the current stress level */
export const stressFactor = (field) =>
  STRESS.slice(0, game.stress).reduce((n, o) => n * (o[field] ?? 1), 1);
/* What is left of n points of healing. Bonuses in the sidebar don't include it. */
export const healed = (n) => n * stressFactor('heal');

/* Aktuelle Werte aus Figur, Shop, Ausstattung und kleinen Boni. Alle stehen auch in der Seitenleiste, siehe src/ui/equipment.js */
/* Werte ohne jeden Bonus: Tempo, Heilung pro Sekunde, Sammelweite und Sekunden ohne Schaden nach einem Treffer */
export const BASE = { speed: 158, healing: 0.15, pickup: 62, hitPause: 0.45 };
export const mulD = () =>
  gearFactor('dmg') *
  (1 + 0.02 * shop('glasses')) *
  (1 + extra('praise') / 100) *
  (game.character.dmg || 1);
export const mulC = () => gearFactor('cd') * (game.character.cd || 1);
export const speedFactor = () => gearFactor('v') * (1 + extra('shortcut') / 100);
export const armorFactor = () => gearFactor('armor');
export const payFactor = () => (game.character.pay || 1) * (1 + 0.06 * shop('raise'));
export const extraRolls = () => shop('council') + (game.character.rolls || 0);
export const durationFactor = () => gearFactor('duration');
/* zusätzliche Schüsse pro Salve, für andere Waffen 0 */
export const extraShots = (k) =>
  k === 'blaster'
    ? fromGear('blasterShots')
    : ['stapler', 'rubberband'].includes(k)
      ? fromGear('shots')
      : 0;
/* Heilung pro Sekunde und Umkreis, aus dem Erfahrung angezogen wird */
export const healing = () =>
  BASE.healing + fromGear('regen') + 0.05 * shop('thermos') + (game.character.regen || 0);
export const pickupRange = () =>
  BASE.pickup * gearFactor('mag') * (1 + 0.05 * shop('nametag')) * (game.character.mag || 1);
/* Essensmarken: Butterbrot und Kuchen heilen mehr */
export const mealFactor = () => 1 + 0.05 * shop('vouchers');
export const experienceFactor = () =>
  gearFactor('xp') * (1 + 0.006 * shop('course')) * (game.character.xp || 1);
/* So viele Sekunden ist man nach einem Treffer unverwundbar */
export const hitPause = () => BASE.hitPause + 0.01 * shop('protection');
/* Aktenwagen: größere Geschosse */
export const sizeFactor = () => gearFactor('size');
export const weaponSlots = (character = game.character) => character.weapons || SLOTS;
export const gearSlots = (character = game.character) => character.gear || SLOTS;
export const rangeFactor = () => gearFactor('range') * (game.character.range || 1);
