/* Statistics: remembers the runs played and counts wins. */
import { S, addWin } from '../save.ts';
import { game, shop } from '../state.ts';
import { DAY_TYPES, PLACES, STRESS } from '../data/days.ts';
import { TEAM, UPGRADES } from '../data/career.ts';
import { lowerPrices } from './trader.ts';
import { MARATHON_BOSSES } from './schedule.ts';
import { ROUND_LIMIT, MIN_TIME, UPGRADE_GROUPS } from '../data/statistics.ts';
import type { Round } from '../types.ts';

/* Quitting shortly after the start just means a change of mind. Quitting later counts as a loss. */
export const countsAsRun = (win: boolean) => win || game.p.hp <= 0 || game.T >= MIN_TIME;

/* Counts a run only once, at its first end: overtime after a win no longer changes anything. */
export function recordRound(win: boolean) {
  if (game.recorded) return;
  game.recorded = true;
  lowerPrices();
  if (!countsAsRun(win)) return;
  const round: Round = {
    character: game.p.k,
    place: game.place,
    day: DAY_TYPES.indexOf(game.day),
    stress: game.stress,
    /* levels bought in the shop, they do not count in the daily shift */
    upgrades: Object.keys(UPGRADES).reduce((sum, k) => sum + shop(k), 0),
    won: win,
    daily: !!game.dailyRun,
  };
  addWin(S.wins, round);
  S.rounds.push(round);
  S.rounds = S.rounds.slice(-ROUND_LIMIT);
}

const count = (rounds: Round[]) => ({
  rounds: rounds.length,
  wins: rounds.filter((r) => r.won).length,
});

/* Runs and wins per value of key, in the order of values. Whatever has never occurred is left out. */
const countBy = <K>(rounds: Round[], values: readonly K[], key: (r: Round) => K | undefined) =>
  values.map((k) => ({ k, ...count(rounds.filter((r) => key(r) === k)) })).filter((o) => o.rounds);

/* The daily shift is counted separately: upgrades do not apply there, but all weapons are included. */
export function statistics() {
  const normal = S.rounds.filter((r) => !r.daily);
  return {
    total: count(normal),
    daily: count(S.rounds.filter((r) => r.daily)),
    places: countBy(normal, Object.keys(PLACES), (r) => r.place),
    days: countBy(normal, [...DAY_TYPES.keys()], (r) => r.day),
    stress: countBy(normal, [0, ...STRESS.map((_, i) => i + 1)], (r) => r.stress),
    characters: countBy(normal, TEAM, (r) => r.character),
    upgrades: countBy(normal, UPGRADE_GROUPS, (r) =>
      UPGRADE_GROUPS.findLast((from) => r.upgrades >= from),
    ),
  };
}

/* Remembers the best marathon at this stress level: more bosses count first, then the time for all of them. Returns whether it is new. */
export function recordMarathon() {
  const { beaten } = game.marathon!,
    best = S.marathon.best[game.stress];
  if (
    !beaten ||
    (best &&
      (beaten < best.beaten ||
        (beaten === best.beaten && (beaten < MARATHON_BOSSES.length || game.T >= best.t))))
  )
    return false;
  S.marathon.best[game.stress] = { beaten, t: game.T };
  return true;
}

/* The same for the work week: more days survived count first, then the pay */
export function recordWeek(days: number) {
  const best = S.week;
  if (!days || (best && (days < best.days || (days === best.days && game.paid <= best.pay))))
    return false;
  S.week = { days, pay: game.paid };
  return true;
}
