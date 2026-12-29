/* Packing list: weapons that stay at home are not offered in the next runs. Not in the daily shift, see reset in run.ts. */
import { clamp } from '../util.ts';
import { CHARACTERS } from '../data/career.ts';
import { PACKING, WEAP } from '../data/weapons.ts';
import { S, isUnlocked } from '../save.ts';
import type { WeaponId } from '../types.ts';

const ownWeapon = () => CHARACTERS[S.character].w;

/* Weapons to choose from, locked ones are not offered anyway */
export const packable = () => Object.keys(WEAP).filter((k) => isUnlocked(WEAP[k]));

/* How many weapons may stay at home, 0 while there are too few to choose from */
export const homeLimit = () => clamp(packable().length - PACKING.keep, 0, PACKING.max);

/* Weapons that stay at home today. The starting weapon always comes along, but its entry is kept for other characters. */
export const leftAtHome = () =>
  S.leftAtHome.filter((k) => k !== ownWeapon() && isUnlocked(WEAP[k])).slice(0, homeLimit());

/* Leaves a weapon at home or packs it again. Returns false if that is not possible. */
export function togglePacked(k: WeaponId) {
  if (!packable().includes(k) || k === ownWeapon()) return false;
  if (S.leftAtHome.includes(k)) {
    S.leftAtHome = S.leftAtHome.filter((o) => o !== k);
    return true;
  }
  const today = leftAtHome();
  if (today.length >= homeLimit()) return false;
  /* If it gets too many, the entry of the starting weapon makes room, it has no effect today */
  S.leftAtHome = [...(S.leftAtHome.length < homeLimit() ? S.leftAtHome : today), k];
  return true;
}
