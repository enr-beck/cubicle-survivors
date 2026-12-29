/* Performance target: a stake before the workday on a target that you hit or miss.
   Every target also requires surviving the day. Texts are in src/lang/.
   The limits were measured with the bot, see planning/decisions.md. */
const goals = {
  /* at most this many different weapons, and gear chosen at most this many times. On a workday with fewer slots for weapons one less than
     those, then gear is free, see src/game/goals.js */
  weapons: { limit: 2, gear: 4 },
  /* choose gear at most this many times, a higher level of the same piece counts too */
  gear: { limit: 1 },
  /* never drop below this share of health */
  health: { limit: 0.75 },
  /* defeat the final boss before this point in time, 510 is 17:30 */
  early: { limit: 510 },
  /* promote this many weapons, 4 is all you can carry.
     The sales rep only needs 3, and nobody more than the workday has slots, see goalLimit in src/game/goals.js */
  promotions: { limit: 4 },
} satisfies Record<string, { limit: number; gear?: number }>;
export const GOALS: Record<keyof typeof goals, { limit: number; gear?: number }> = goals;
export const STAKES = [100, 250, 500];
/* The stake comes back this many times if the target is hit */
export const PAYOUT = 2;
