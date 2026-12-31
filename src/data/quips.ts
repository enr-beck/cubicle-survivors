/* What characters say on special occasions, only for show. The lines are in src/lang/ under quips, the rules in
   src/game/quips.ts. */

/* chance: how often they say something at all, delay: seconds until they do. The seal of a promotion is where the
   bubble would be, so that one waits for it. After a win the line is on the screen with the result, every time. */
export const QUIPS = {
  boss: { chance: 0.6, delay: 0.4 },
  beaten: { chance: 0.6, delay: 0.4 },
  promoted: { chance: 0.8, delay: 1.9 },
  low: { chance: 0.5, delay: 0 },
  cake: { chance: 0.7, delay: 0 },
};
/* last: how many seconds a line stays, gap: at least this many seconds from one to the next */
export const QUIP = { last: 2.8, gap: 60 };
