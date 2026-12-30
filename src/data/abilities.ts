/* Special abilities of the characters, one each on a button of its own. Not everyone has one yet, see planning/backlog.md.
   Texts are in src/lang/, the rules in src/game/ability.ts. */
import type { Ability, CharacterId } from '../types.ts';

/* i: picture, every: recharge time in seconds from the start on, last: how many seconds it works, sound: see src/sound.ts.
   speed: factor for how fast the player walks meanwhile.
   back: goes back so many seconds, inv: seconds without damage afterwards.
   n: puddles in a ring of radius ring, dm: factor for the damage of the current puddles, boss: the same for bosses.
   reach: how far it works in pixels, seat: this close to the waiting area enemies stand still,
   slowBoss: bosses only get slower for so many seconds */
export const ABILITIES = {
  hero: { i: 'rulebook', every: 50, last: 5, sound: 'gavel', speed: 0.7 },
  barista: {
    i: 'spill',
    every: 40,
    last: 4,
    sound: 'steam',
    speed: 1.3,
    n: 7,
    ring: 105,
    dm: 1.2,
    boss: 0.5,
  },
  janitor: { i: 'padlock', every: 60, last: 6, sound: 'block', reach: 260, slowBoss: 3 },
  developer: { i: 'undo', every: 45, last: 0, sound: 'scan', back: 4, inv: 0.8 },
  receptionist: { i: 'armchair', every: 45, last: 6, sound: 'gong', reach: 650, seat: 60 },
  retiree: { i: 'pocketwatch', every: 55, last: 5, sound: 'rewind' },
} satisfies Partial<Record<CharacterId, Ability>>;

/* undefined for characters without an ability */
export const abilityOf = (k: CharacterId) =>
  (ABILITIES as Partial<Record<CharacterId, Ability>>)[k];
