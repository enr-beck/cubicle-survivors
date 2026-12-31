/* Seminars: buying them and what they change about the special ability. Values in src/data/seminars.ts, the special
   effects are where they happen, mostly in src/game/ability.ts and src/game/combat.ts. */
import { round } from '../util.ts';
import { ABILITIES, abilityNumber } from '../data/abilities.ts';
import { BETTER, SEMINARS, SPECIAL } from '../data/seminars.ts';
import { S } from '../save.ts';
import { game } from '../state.ts';
import type { Ability, AbilityId, CharacterId } from '../types.ts';

export const boughtSeminars = (k: CharacterId) => S.seminars[k] || 0;

/* The last level is only for characters who have survived a day */
export const seminarOpen = (k: CharacterId, level: number) =>
  level < SEMINARS.p.length || S.winners.includes(k);

/* Books the next seminar. Returns whether that was possible. */
export function buySeminar(k: CharacterId) {
  const level = boughtSeminars(k) + 1,
    price = SEMINARS.p[level - 1];
  if (!price || S.money < price || !seminarOpen(k, level)) return false;
  S.money -= price;
  S.seminars[k] = level;
  return true;
}

type Abilities = typeof ABILITIES;
/* Calculated once per character and level */
const cache: Record<string, Ability> = {};
/* What the special effect replaces, everything else in it is new and has nothing to do with the ability's own values */
const replaced = (k: AbilityId) => {
  const { speed, last } = SPECIAL[k] as Partial<Ability>;
  return { ...(speed && { speed }), ...(last && { last }) };
};
/* Values of an ability at a seminar level */
export const abilityAt = <K extends AbilityId>(k: K, level: number) =>
  (cache[k + level] ||= {
    ...ABILITIES[k],
    ...(level > 0 && { every: ABILITIES[k].every - SEMINARS.sooner }),
    ...(level > 1 && BETTER[k]),
    ...(level > 2 && replaced(k)),
  }) as Abilities[K];

/* The same in this run. This is the only way to read them while playing. */
export const skill = <K extends AbilityId>(k: K) => abilityAt(k, game.seminar);

/* Values of the special effect if this character is on duty and has completed all seminars, otherwise null */
export const mastered = <K extends AbilityId>(k: K): (typeof SPECIAL)[K] | null =>
  game.characterId === k && game.seminar >= SEMINARS.p.length ? SPECIAL[k] : null;

/* What level 2 changes: new and old value, as they appear in the text */
export function improvement(k: AbilityId): [number, number] {
  const [field] = Object.keys(BETTER[k]) as ['heal' | 'wide' | 'xp' | 'last'],
    [now, before] = [BETTER, ABILITIES].map((o) => (o[k] as Ability)[field]!) as [number, number];
  if (field === 'heal') return [round(now * 100), round(before * 100)];
  if (field === 'wide' || field === 'xp') return [round((now / before - 1) * 100), 0];
  return [now, before];
}

/* The number in the description of the ability with everything that has been booked */
export const currentNumber = (k: CharacterId) => abilityNumber(abilityAt(k, boughtSeminars(k)));
