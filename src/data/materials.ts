/* Materials that strengthen the starting weapons, see planning/phase-008-materials.md. Names are in src/lang/.
   Which floor has which one is in PLACES in days.ts. The value is the colour of its find spots.
   Only final bosses with enough stress drop the stamp, on every floor. */
import type { BossRole, MaterialId, Tier, WeaponId } from '../types.ts';

export const MATERIALS = {
  clips: '#6fd0ff',
  cable: '#ffb27a',
  steel: '#e3edf3',
  tape: '#e6b277',
  wax: '#ff8d80',
  goldleaf: '#ffe27a',
  oil: '#b7a6e8',
  goldstamp: '#ffd94a',
};
/* Find spots: at t seconds of the day one appears with n pieces. Later ones bring more, so that quitting early
   is not the fastest way. */
export const FINDS = [
  { t: 90, n: 1 },
  { t: 270, n: 2 },
  { t: 450, n: 3 },
];
/* r: radius of a find spot, hold: seconds you have to spend in it altogether, last: seconds until it disappears,
   end: second of the day at which it is gone at the latest, near and far: distance from the player */
export const FIND = { r: 75, hold: 2.5, last: 45, end: 480, near: 400, far: 700 };
/* What the first boss of 12:00, 15:00 and 17:00 brings, by the boss of the office they stand in for */
export const BOSS_FINDS: Record<BossRole, number> = { printer: 1, meeting: 1, manager: 2 };
/* What an elite enemy brings, see ELITE in src/data/days.ts */
export const ELITE_FINDS = 1;
/* Golden stamps from the final boss: one from the first of these stress levels on, two from the second one on */
export const STAMP_STRESS: [number, number] = [3, 6];
/* Materials trader in the HR office, see src/game/trader.ts. first: price of the first piece in the open-plan
   office, on the other floors times their pay. Every piece bought doubles the price of its material, every run of
   at least minTime seconds halves it again. most: a price doubles this often at the most. */
export const TRADER = { first: 200, minTime: 180, most: 20 };
/* Tiers of the starting weapons, bought one after the other. price: pieces of the first and the second
   material and golden stamps. The highest tier also brings the effect in SPECIALS.
   The factors apply to all levels and replace those of the tier before. dmg: damage, cd: pause between two uses,
   spin: rotation of the mugs, which have no pause. */
export const TIERS: Tier[] = [
  { price: [10, 0], dmg: 1.15 },
  { price: [15, 15, 0], dmg: 1.3, cd: 0.9, spin: 1.1 },
  { price: [20, 20, 3], dmg: 1.3, cd: 0.9, spin: 1.1 },
];
/* Effects of the highest tier, see src/game/specials.ts. nth: every so many uses or defeats, every: seconds. */
export const SPECIALS = {
  /* every tenth staple pins one enemy down for hold seconds, bosses take boss times the damage instead */
  stapler: { nth: 10, hold: 1.5, boss: 2 },
  /* the mugs swing out and back within last seconds, at most by this share further */
  mugs: { every: 8, last: 1.4, further: 0.6 },
  /* count new scraps from whoever the confetti defeats, pause: seconds between two such bursts */
  punch: { count: 6, pause: 1 / 3 },
  /* whoever is defeated in a puddle leaves a smaller one. size: share of the radius, limit: at the same time */
  spill: { size: 0.6, last: 2, limit: 6 },
  /* share of the damage that every bounce adds */
  chair: { gain: 0.2 },
  /* every fifth wave is followed by a second one, wait: seconds in between, dmg: share of the damage */
  mail: { nth: 5, wait: 0.5, dmg: 0.5 },
  /* for last seconds the beam confuses whoever it hits */
  laser: { every: 5, last: 1 },
  /* factor for the damage of the last jump */
  rubberband: { dmg: 3 },
  /* every tenth enemy the plants eat heals */
  plant: { nth: 10, heal: 1 },
  /* every fourth burst has times the darts, promoted every fourth shot */
  blaster: { nth: 4, times: 2 },
  /* share of the damage on the way back per enemy hit on the way out, and at most */
  briefcase: { gain: 0.05, most: 0.6 },
  /* notes that fly on from a burst that defeats somebody */
  sticky: { count: 1 },
  /* every fourth gust freezes for freeze seconds, those of the air conditioning always do for evo seconds */
  fan: { nth: 4, freeze: 0.5, evo: 1.5 },
  /* every fifth squeak has reach times the radius */
  duck: { nth: 5, reach: 1.8 },
  /* every tenth hit of the trail deals dmg times the damage, it flashes for show seconds */
  pen: { nth: 10, dmg: 3, show: 0.25 },
  /* every fourth swing goes all the way round, the floor polisher always does and wets the floor for wet seconds */
  mop: { nth: 4, wet: 4 },
  /* the bells of every third throw strike more times more */
  bell: { nth: 3, more: 1 },
  /* every sixth throw is a booster with dmg times the damage and heal times the healing */
  syringe: { nth: 6, dmg: 2, heal: 4 },
  /* every eighth hit is the high beam with reach times the range and dmg times the damage, visible for show seconds */
  flashlight: { nth: 8, reach: 1.6, dmg: 2, show: 0.25 },
  /* in every third line, copies more letters fly along with each one */
  typewriter: { nth: 3, copies: 1 },
} satisfies Record<WeaponId, Record<string, number>>;
/* First and second material of every weapon. The first one comes from the earlier floor, and over all weapons every
   floor's material is needed more than that of the next floor. */
export const TIER_MATERIALS: Record<WeaponId, [MaterialId, MaterialId]> = {
  stapler: ['clips', 'cable'],
  mugs: ['clips', 'steel'],
  punch: ['clips', 'tape'],
  spill: ['clips', 'steel'],
  chair: ['cable', 'tape'],
  mail: ['cable', 'wax'],
  laser: ['cable', 'goldleaf'],
  rubberband: ['clips', 'cable'],
  plant: ['steel', 'tape'],
  blaster: ['goldleaf', 'oil'],
  briefcase: ['wax', 'goldleaf'],
  sticky: ['wax', 'oil'],
  fan: ['tape', 'oil'],
  duck: ['cable', 'steel'],
  pen: ['tape', 'wax'],
  mop: ['clips', 'steel'],
  bell: ['steel', 'goldleaf'],
  syringe: ['clips', 'steel'],
  flashlight: ['cable', 'oil'],
  typewriter: ['tape', 'wax'],
};
