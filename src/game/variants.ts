/* Workshop: variants of the starting weapon, buying and choosing them and the values they result in. */
import { max, round } from '../util.ts';
import { CHARACTERS } from '../data/career.ts';
import { VARIANTS, VARIANT_PRICE, WEAP } from '../data/weapons.ts';
import { TIERS } from '../data/materials.ts';
import { S } from '../save.ts';
import { game } from '../state.ts';

export const ownsVariant = (id) => !id || S.variants.owned.includes(id);

/* The workshop opens for a character after the first day they survive */
export const workshopOpen = (character) => S.winners.includes(character);

/* Chosen variant of a weapon, empty means the original */
export const chosenVariant = (weapon) => S.variants.chosen[weapon] || '';

/* Chooses a variant and buys it first if necessary. Returns 'bought', 'chosen' or, if it is not possible, null. */
export function pickVariant(character, id) {
  const { w } = CHARACTERS[character],
    buy = !ownsVariant(id);
  if (id && !VARIANTS[w]?.[id]) return null;
  if (buy) {
    if (!workshopOpen(character) || S.money < VARIANT_PRICE) return null;
    S.money -= VARIANT_PRICE;
    S.variants.owned.push(id);
  }
  if (id) S.variants.chosen[w] = id;
  else delete S.variants.chosen[w];
  return buy ? 'bought' : 'chosen';
}

/* Id of the variant with which a weapon attacks in this run. Only the starting weapon can have one. */
export const variantId = (weapon) => (weapon === game.character.w && game.variant) || '';
const NONE = {};
export const variantOf = (weapon) => VARIANTS[weapon]?.[variantId(weapon)] || NONE;

/* Fields that are whole numbers, with the least they can be */
const LEAST = { count: 1, jumps: 1, targets: 1, pierce: 0, bounces: 0 };

/* Calculated once per weapon and variant */
const tables = {};
const table = (weapon, id) =>
  (tables[weapon + '/' + id] ||= WEAP[weapon].s.map((values) => {
    const { times = NONE, plus = NONE } = VARIANTS[weapon][id];
    return values.map((n, i) => {
      const field = WEAP[weapon].fields[i],
        value = n * (times[field] ?? 1) + (plus[field] ?? 0);
      return field in LEAST ? max(LEAST[field], round(value)) : value;
    });
  }));

/* Tier of a weapon in this run, 0 without one. Only the starting weapon can have one, see src/game/tiers.js. */
export const tierOf = (weapon) => (weapon === game.character.w && game.tier) || 0;

/* Values of a weapon at a level from 1 to 6, in the order of its fields. This is the only way to read them during a run. */
export function weaponLevel(weapon, level, tier = tierOf(weapon)) {
  const id = variantId(weapon),
    values = (id ? table(weapon, id) : WEAP[weapon].s)[level - 1],
    factors = TIERS[tier - 1];
  return factors ? values.map((n, i) => n * (factors[WEAP[weapon].fields[i]] ?? 1)) : values;
}

/* Seconds between two uses for weapons whose pause is the same at every level. duration: how long the plant stays. */
export function weaponPause(weapon, duration, tier = tierOf(weapon)) {
  const { pause, pauseShare } = WEAP[weapon];
  return (pauseShare ? duration * pauseShare : pause) * (TIERS[tier - 1]?.cd ?? 1);
}
