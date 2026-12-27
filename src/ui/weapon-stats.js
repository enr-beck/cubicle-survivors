/* Current values of the weapons with all bonuses, as cards when pausing. */
import { TAU } from '../util.js';
import { WEAP } from '../data/weapons.js';
import {
  game,
  durationFactor,
  extraShots,
  fromGear,
  mulC,
  mulD,
  pushFactor,
  rangeFactor,
  sizeFactor,
} from '../state.js';
import { variantId, weaponLevel, weaponPause } from '../game/variants.js';
import { formatNumber, texts } from '../i18n.js';

/* Name of a weapon you carry: that of its variant until it is promoted */
export const weaponName = (k, evolved = false) =>
  evolved ? texts.weapons[k].evolved : (texts.variants[variantId(k)] || texts.weapons[k]).name;

/* Weapons whose projectiles hit once more with the paper clip chain, and those with a fixed reach,
   see src/game/attacks.js */
const CHAINED = ['stapler', 'chair', 'rubberband'],
  FIXED_REACH = ['mugs', 'briefcase'];

const chain = (k) => (CHAINED.includes(k) ? fromGear('pierce') : 0);
/* How a value of the weapon turns into the current one */
const CURRENT = {
  count: (n, k) => n + extraShots(k),
  dmg: (n) => n * mulD(),
  cd: (n) => n * mulC(),
  pierce: (n, k) => n + chain(k),
  bounces: (n, k) => n + chain(k),
  jumps: (n, k) => n + chain(k),
  reach: (n, k) => (FIXED_REACH.includes(k) ? n : n * rangeFactor()),
  duration: (n) => n * durationFactor(),
  size: (n) => n * sizeFactor(),
  spin: (n) => n,
  push: (n) => n * pushFactor(),
  targets: (n) => n,
  heal: (n) => n,
  width: (n) => n,
};
/* Seconds, turns per second and healing need decimals, everything else is shown as a whole number */
const DECIMALS = ['cd', 'duration', 'spin', 'heal'];
const rounded = (field, n) =>
  DECIMALS.includes(field) ? Math.round(n * 100) / 100 : Math.round(n);

/* All values of a weapon at its current level: { field, base, value }, base is without any bonuses */
export function weaponValues(k) {
  const base = rawValues(k, 0);
  return Object.entries(rawValues(k)).map(([field, n]) => ({
    field,
    base: base[field],
    value: CURRENT[field](n, k),
  }));
}
/* tier: as in weaponLevel */
function rawValues(k, tier) {
  const { fields, pause, pauseShare } = WEAP[k],
    values = weaponLevel(k, game.p.w[k], tier),
    raw = Object.fromEntries(
      fields.map((field, i) => [field, values[i]]).filter(([, n]) => n !== undefined),
    );
  /* A promoted laser never goes out and therefore has no pause */
  if (pauseShare || (pause && (k !== 'laser' || raw.duration)))
    raw.cd = weaponPause(k, raw.duration, tier);
  return raw;
}

/* Rows of a card. Green is better than without bonuses, red is worse. */
export function weaponRows(k) {
  const t = texts.weaponStats;
  return weaponValues(k)
    .map(({ field, base, value }) => {
      /* the first enemy counts as a hit too, and turns per second are easier to grasp than angles */
      const shown = (n) =>
          rounded(field, field === 'pierce' ? n + 1 : field === 'spin' ? n / TAU : n),
        [now, before] = [shown(value), shown(base)],
        better = field === 'cd' ? now < before : now > before,
        name = t[field === 'dmg' && WEAP[k].perSecond ? 'damagePerSecond' : field],
        number = formatNumber(now);
      return `<span class="value ${now === before ? '' : better ? 'good' : 'bad'}"><span>${name}</span> <strong>${['cd', 'duration'].includes(field) ? texts.stats.units.seconds(number) : number}</strong></span>`;
    })
    .join('');
}
