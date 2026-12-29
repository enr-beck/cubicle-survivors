/* Effects of the highest tier, one per starting weapon, see SPECIALS in src/data/materials.ts.
   game.special counts uses and seconds for them during a run. */
import { PI, sin } from '../util.ts';
import { SPECIALS, TIERS } from '../data/materials.ts';
import { game } from '../state.ts';
import { tierOf } from './variants.ts';
import type { WeaponId } from '../types.ts';

type Specials = typeof SPECIALS;
/* Weapons whose effect comes every so many uses */
type Counted = {
  [K in WeaponId]: Specials[K] extends { nth: number } ? K : never;
}[WeaponId];

/* Values of the effect if the weapon has it in this run, otherwise null */
export const special = <K extends WeaponId>(weapon: K): Specials[K] | null =>
  tierOf(weapon) >= TIERS.length ? SPECIALS[weapon] : null;

/* Counts one more use. Returns whether it is the one that brings the effect. */
export function nthUse(weapon: Counted) {
  const o = special(weapon);
  if (!o) return false;
  const n = (game.special[weapon] || 0) + 1;
  game.special[weapon] = n % o.nth;
  return !game.special[weapon];
}

/* Mugs: time until they swing out and back */
export function swing(dt: number) {
  const o = special('mugs');
  if (o) game.special.mugs = ((game.special.mugs || 0) + dt) % o.every;
}
/* Distance of the mugs from the player, reach is the normal one */
export function mugReach(reach: number) {
  const o = special('mugs'),
    left = o ? o.every - (game.special.mugs || 0) : Infinity;
  return o && left < o.last ? reach * (1 + o.further * sin((left / o.last) * PI)) : reach;
}

/* Laser: call while the beam is on. Returns whether it dazzles right now. */
export function dazzles() {
  const o = special('laser');
  if (!o) return false;
  if (game.T >= (game.special.laser ?? 0)) game.special.laser = game.T + o.every;
  return isDazzling();
}
export const isDazzling = () => {
  const o = special('laser');
  return !!o && game.special.laser! - game.T > o.every - o.last;
};

/* Hole punch: whoever is defeated by a scrap of confetti bursts into new ones, but not too many at once */
export function scraps() {
  const o = special('punch');
  if (!o || game.T < (game.special.punch || 0)) return 0;
  game.special.punch = game.T + o.pause;
  return o.count;
}
