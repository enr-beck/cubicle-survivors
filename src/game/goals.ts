/* Performance target: deduct the stake, check the target during the run and pay out at the end. */
import { GOALS, PAYOUT } from '../data/goals.ts';
import { clock, min } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { S, save } from '../save.ts';
import { game, gearSlots, weaponLimit } from '../state.ts';
import { say } from './messages.ts';
import type { Character, CharacterId, DayType, GoalId } from '../types.ts';

const count: Partial<Record<GoalId, () => number>> &
  Record<'weapons' | 'gear' | 'promotions', () => number> = {
  weapons: () => Object.keys(game.p.w).length,
  /* every level counts, the same piece twice is two */
  gear: () => Object.values(game.p.p).reduce((sum, level) => sum + level, 0),
  promotions: () => Object.values(game.p.w).filter((level) => level > 5).length,
};
/* How often gear may be chosen next to this many weapons. A single weapon is hard enough, so gear is free then. */
export const gearNextTo = (weapons: number) => (weapons > 1 ? GOALS.weapons.gear! : Infinity);
/* When a target can no longer be hit */
const broken = {
  weapons: (limit: number) => count.weapons() > limit || count.gear() > gearNextTo(limit),
  gear: (limit: number) => count.gear() > limit,
  health: (limit: number) => game.p.hp < game.p.mh * limit,
  early: (limit: number) => game.T >= limit,
  promotions: () => false,
};

/* The selected target for the next day, as long as there is enough money for the stake */
export const agreement = () => (S.goal && S.money >= S.goal.stake ? S.goal : null);

/* Every promotion needs its gear. Whoever carries less of it also has to promote fewer weapons, and nobody can
   promote more than fit. Few weapons are only a challenge if there is room for more. */
export function goalLimit(k: GoalId, character = game.character, day = game.day) {
  const { limit } = GOALS[k],
    weapons = weaponLimit(character, day);
  if (k === 'promotions') return min(limit, gearSlots(character), weapons);
  return k === 'weapons' ? min(limit, weapons - 1) : limit;
}

export function goalText(k: GoalId, character?: Character, day?: DayType) {
  const limit = goalLimit(k, character, day);
  return texts.goals[k].text(
    k === 'health' ? texts.percent(limit * 100) : k === 'early' ? clock(limit) : limit,
    GOALS[k].gear,
  );
}

/* The stake is gone and saved immediately, so that reloading does not rescue a lost run.
   Each target applies for one day, the daily shift, the marathon and the work week leave it untouched. */
export function startGoal() {
  game.goal = null;
  if (game.dailyRun || game.marathon || game.week || !S.goal) return;
  const goal = agreement();
  S.goal = null;
  if (goal) {
    S.money -= goal.stake;
    game.goal = { ...goal, status: 'open', settled: false };
    say(texts.goal.started(texts.goals[goal.k].name, goalText(goal.k)));
  }
  save();
}

/* After defeating the final boss nothing counts any more, not even in overtime. */
export function checkGoal() {
  const { goal } = game;
  if (goal?.status !== 'open' || game.won || !broken[goal.k](goalLimit(goal.k))) return;
  goal.status = 'failed';
  say(texts.goal.failed(texts.goals[goal.k].name));
}

/* Settles at the first end of the run and returns the target, after that nothing. */
export function settleGoal(win: boolean) {
  const { goal } = game;
  if (!goal || goal.settled) return null;
  goal.settled = true;
  const limit = goalLimit(goal.k),
    reached = goal.k !== 'promotions' || count.promotions() >= limit;
  goal.status = win && goal.status === 'open' && reached ? 'done' : 'failed';
  if (goal.status === 'done') S.money += goal.stake * PAYOUT;
  return goal;
}

/* How many so far and how many are allowed or needed, weapons and gear together if both are limited */
function progress(k: GoalId): [number, number] {
  const limit = goalLimit(k);
  return k === 'weapons' && limit > 1
    ? [count.weapons() + count.gear(), limit + gearNextTo(limit)]
    : [count[k]!(), limit];
}

/* Progress for the pause menu and the selection when levelling up, empty without an active target */
export function goalStatus() {
  const { goal } = game;
  if (!goal || goal.settled) return '';
  const t = texts.goal,
    { name } = texts.goals[goal.k];
  if (goal.status === 'failed') return t.failed(name);
  return (
    t.current(name, goalText(goal.k)) + (count[goal.k] ? ' ' + t.progress(...progress(goal.k)) : '')
  );
}
export const stakeHint = () => {
  const { goal } = game;
  return goal?.status === 'open' && !goal.settled ? texts.goal.quitHint(euro(goal.stake)) : '';
};
