/* Performance target: a stake before the workday on a target that you hit or miss.
   Every target also requires surviving the day. Texts are in src/lang/.
   The limits were measured with the bot, see planning/decisions.md. */
export const GOALS = {
  /* at most this many different weapons, one less than the slots on a workday with fewer of them */
  weapons: { limit: 2 },
  /* at most this many different pieces of gear */
  gear: { limit: 1 },
  /* never drop below this share of health */
  health: { limit: 0.7 },
  /* defeat the final boss before this point in time, 525 is 17:45 */
  early: { limit: 525 },
  /* promote this many weapons, 4 is all you can carry.
     The sales rep only needs 3, and nobody more than the workday has slots, see goalLimit in src/game/goals.js */
  promotions: { limit: 4 },
};
export const STAKES = [100, 250, 500];
/* The stake comes back this many times if the target is hit */
export const PAYOUT = 2;
