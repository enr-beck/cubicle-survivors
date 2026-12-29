/* Tiers of the starting weapons, paid with materials. They count for the original and both variants of the workshop,
   see tierOf in src/game/variants.ts. */
import { TIERS, TIER_MATERIALS } from '../data/materials.ts';
import { S } from '../save.ts';
import { earn } from './messages.ts';
import type { MaterialId, WeaponId } from '../types.ts';

export const boughtTier = (weapon: WeaponId) => S.tiers[weapon] || 0;

/* What the next tier costs: { k, n, enough } per material, null at the highest tier */
export function tierPrice(weapon: WeaponId) {
  const next = TIERS[boughtTier(weapon)];
  if (!next) return null;
  return ([...TIER_MATERIALS[weapon], 'goldstamp'] as MaterialId[])
    .map((k, i) => ({ k, n: next.price[i]!, enough: (S.materials[k] || 0) >= next.price[i]! }))
    .filter(({ n }) => n);
}

/* Buys the next tier. Returns whether that was possible. */
export function buyTier(weapon: WeaponId) {
  const price = tierPrice(weapon);
  if (!price?.every((o) => o.enough)) return false;
  for (const { k, n } of price) S.materials[k]! -= n;
  S.tiers[weapon] = boughtTier(weapon) + 1;
  earn('upgraded');
  if (!tierPrice(weapon)) earn('masterpiece');
  if (!Object.keys(TIER_MATERIALS).some(tierPrice)) earn('armoury');
  return true;
}
