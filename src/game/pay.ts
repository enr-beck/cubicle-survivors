/* What a run pays. */
import { game, payRate } from '../state.ts';

/* Base value for time, enemies, bosses and requests. Enemies from a cash audit can count twice. */
export const work = () => game.T / 6 + (game.kills + game.audited) / 40 + game.bonus + game.tips;
const WIN = 150;

/* In the work week every floor has a pay of its own, so what the days before brought is already fixed.
   Returns the total pay of the run. What has already been paid out is deducted elsewhere. */
export const wage = () =>
  Math.round(
    (game.week?.pay ?? 0) +
      (work() - (game.week?.settled ?? 0) + (game.won ? WIN : 0)) * payRate() +
      game.saved,
  );
