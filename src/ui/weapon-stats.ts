/* Current values of the weapons with all bonuses, as cards when pausing. */
import { TAU } from '../util.ts';
import { WEAP } from '../data/weapons.ts';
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
} from '../state.ts';
import { variantId, weaponLevel, weaponPause } from '../game/variants.ts';
import { formatNumber, texts } from '../i18n.ts';
import type { VariantId, WeaponField, WeaponId } from '../types.ts';

/* Name of a weapon you carry: that of its variant until it is promoted */
export const weaponName = (k: WeaponId, evolved = false) =>
  evolved
    ? texts.weapons[k].evolved
    : (texts.variants[variantId(k) as VariantId] || texts.weapons[k]).name;

/* Weapons whose projectiles hit once more with the paper clip chain, and those with a fixed reach,
   see src/game/attacks.ts */
const CHAINED: WeaponId[] = ['stapler', 'chair', 'rubberband'],
  FIXED_REACH: WeaponId[] = ['mugs', 'briefcase'];

const chain = (k: WeaponId) => (CHAINED.includes(k) ? fromGear('pierce') : 0);
/* How a value of the weapon turns into the current one */
const CURRENT: Record<WeaponField, (n: number, k: WeaponId) => number> = {
  count: (n: number, k: WeaponId) => n + extraShots(k),
  dmg: (n: number) => n * mulD(),
  cd: (n: number) => n * mulC(),
  pierce: (n: number, k: WeaponId) => n + chain(k),
  bounces: (n: number, k: WeaponId) => n + chain(k),
  jumps: (n: number, k: WeaponId) => n + chain(k),
  reach: (n: number, k: WeaponId) => (FIXED_REACH.includes(k) ? n : n * rangeFactor()),
  duration: (n: number) => n * durationFactor(),
  size: (n: number) => n * sizeFactor(),
  spin: (n: number) => n,
  push: (n: number) => n * pushFactor(),
  targets: (n: number) => n,
  heal: (n: number) => n,
  width: (n: number) => n,
};
/* Seconds, turns per second and healing need decimals, everything else is shown as a whole number */
const DECIMALS: WeaponField[] = ['cd', 'duration', 'spin', 'heal'];
const rounded = (field: WeaponField, n: number) =>
  DECIMALS.includes(field) ? Math.round(n * 100) / 100 : Math.round(n);

/* All values of a weapon at its current level: { field, base, value }, base is without any bonuses */
export function weaponValues(k: WeaponId) {
  const base = rawValues(k, 0);
  return (Object.entries(rawValues(k)) as [WeaponField, number][]).map(([field, n]) => ({
    field,
    base: base[field]!,
    value: CURRENT[field](n, k),
  }));
}
/* tier: as in weaponLevel */
function rawValues(k: WeaponId, tier?: number) {
  const { fields, pause, pauseShare } = WEAP[k],
    values = weaponLevel(k, game.p.w[k]!, tier),
    raw: Partial<Record<WeaponField, number>> = Object.fromEntries(
      fields.map((field: WeaponField, i) => [field, values[i]]).filter(([, n]) => n !== undefined),
    );
  /* A promoted laser never goes out and therefore has no pause */
  if (pauseShare || (pause && (k !== 'laser' || raw.duration)))
    raw.cd = weaponPause(k, raw.duration, tier);
  return raw;
}

/* Rows of a card. Green is better than without bonuses, red is worse. */
export function weaponRows(k: WeaponId) {
  const t = texts.weaponStats;
  return weaponValues(k)
    .map(({ field, base, value }) => {
      /* the first enemy counts as a hit too, and turns per second are easier to grasp than angles */
      const shown = (n: number) =>
          rounded(field, field === 'pierce' ? n + 1 : field === 'spin' ? n / TAU : n),
        [now, before] = [shown(value), shown(base)],
        better = field === 'cd' ? now < before : now > before,
        name = t[field === 'dmg' && WEAP[k].perSecond ? 'damagePerSecond' : field],
        number = formatNumber(now);
      return `<span class="value ${now === before ? '' : better ? 'good' : 'bad'}"><span>${name}</span> <strong>${['cd', 'duration'].includes(field) ? texts.stats.units.seconds(number) : number}</strong></span>`;
    })
    .join('');
}
