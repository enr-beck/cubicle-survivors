/* Seminars: every character can improve the special ability in three levels, for money. Texts are in src/lang/,
   the rules in src/game/seminars.ts. */
import type { Ability, AbilityId } from '../types.ts';

export const SEMINARS = {
  /* one price per level, the same for every character */
  p: [500, 1500, 3000],
  /* so many seconds less to recharge from level 1 on */
  sooner: 5,
};

/* What replaces a value of the ability from level 2 on, exactly one per character */
export const BETTER = {
  hero: { last: 6 },
  barista: { n: 9 },
  janitor: { last: 7 },
  developer: { inv: 2 },
  receptionist: { last: 8 },
  retiree: { last: 6 },
  intern: { xp: 1.2 },
  accountant: { last: 10 },
  it: { last: 2 },
  lead: { last: 6 },
  apprentice: { hops: 4 },
  gardener: { last: 6 },
  student: { last: 6 },
  projectlead: { last: 10 },
  technician: { last: 5 },
  designer: { wide: 80 },
  cleaner: { last: 8 },
  doctor: { heal: 0.4 },
  guard: { last: 7 },
  salesrep: { last: 13 },
} satisfies Record<AbilityId, Partial<Ability>>;

/* The special effect of level 3. speed and last replace the value of the ability, everything else is new.
   heal: health per second in an own puddle, more: factor for the damage to enemies who are locked in,
   lure: from this far the copy attracts enemies, bill: share of its health an enemy loses when the waiting area closes,
   bump: share of its health per collision, pause: seconds in between, limit: at most so many enemies per run count twice,
   back: factor for the damage of a projectile to its sender, xp: factor for the experience,
   push: how far a roll shoves enemies in pixels, around: from how close or how far around, poison: factor for the damage of the current plant,
   gain: seconds per defeated enemy, most: at most so many each time, blast: share of the target's health,
   slow: seconds, dm: factor for the damage of the current fan or mop, stay: seconds, cards: weapons to choose from */
export const SPECIAL = {
  hero: { speed: 1 },
  barista: { heal: 1.5 },
  janitor: { more: 1.3 },
  developer: { last: 4, lure: 420 },
  receptionist: { bill: 0.4 },
  retiree: { bump: 0.03, pause: 0.5 },
  intern: { last: 5 },
  accountant: { limit: 1000 },
  it: { back: 4 },
  lead: { xp: 1.5 },
  apprentice: { push: 90, around: 60 },
  gardener: { poison: 0.5, pause: 0.5 },
  student: { gain: 0.1, most: 3 },
  projectlead: { blast: 0.4, around: 130 },
  technician: { around: 80, slow: 3, dm: 1 },
  designer: { stay: 5, slow: 0.3 },
  cleaner: { dm: 3, pause: 0.5 },
  doctor: { reserve: 1 },
  guard: { chance: 0.15 },
  salesrep: { cards: 2 },
} satisfies Record<AbilityId, Record<string, number>>;
