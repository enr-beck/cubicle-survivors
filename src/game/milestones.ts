/* Achievements that look at the whole run or at several runs. The values are in src/data/career.ts. */
import { ACHIEVEMENTS, CLOSE_CALL, HIGH_VALUES, DAILY_SHIFTS, OVERTIME } from '../data/career.ts';
import { PLACES } from '../data/days.ts';
import { STAKES } from '../data/goals.ts';
import { CALLS } from '../data/requests.ts';
import { VARIANTS, WEAP } from '../data/weapons.ts';
import { S } from '../save.ts';
import { game } from '../state.ts';
import { valueOf } from '../ui/stats.ts';
import { isGood } from '../ui/traits.ts';
import { foesOf } from './defeated.ts';
import { earn } from './messages.ts';
import { countsAsRun } from './statistics.ts';
import type { AchievementId, CurrentGoal, Foe, VariantId, WeaponId } from '../types.ts';

/* Every enemy and boss of the overview once, no matter on which floor each was defeated */
const everyone = () =>
  new Map(
    Object.keys(PLACES)
      .flatMap(foesOf)
      .map((o) => [o.k, o.known]),
  );

/* How far those are that take several runs: what is done and what is needed */
const PROGRESS = {
  resume: () => [S.promoted.length, Object.keys(WEAP).length],
  everyone: () => {
    const known = [...everyone().values()];
    return [known.filter(Boolean).length, known.length];
  },
  dailyregular: () => [S.shifts.length, DAILY_SHIFTS],
} satisfies Partial<Record<AchievementId, () => number[]>> as Record<
  'resume' | 'everyone' | 'dailyregular',
  () => [number, number]
>;
export const progress = (k: AchievementId) =>
  (PROGRESS as Partial<Record<AchievementId, () => [number, number]>>)[k]?.() || null;
const earnIfReached = (k: keyof typeof PROGRESS) => {
  const [n, needed] = PROGRESS[k]();
  if (n >= needed) earn(k);
};

export function recordPromotion(weapon: WeaponId) {
  if (!S.promoted.includes(weapon)) S.promoted.push(weapon);
  earnIfReached('resume');
}

/* The moment a final boss falls, before healing and experience change anything. e: the boss */
export function finalBossDefeated(e: Foe, wins: boolean) {
  const { p } = game;
  if (e.rolled === p.rolled) earn('noroll');
  if (wins && p.hp > 0 && p.hp <= CLOSE_CALL) earn('closecall');
}

/* A won workday or daily shift */
export function checkWin() {
  const { p, stress, variant } = game,
    weapon = game.character.w;
  if (!Object.values(p.w).some((level) => level > 5)) earn('ownsteam');
  if (!Object.keys(p.p).length) earn('minimalist');
  /* accepting is enough, the requests may fail */
  if (game.accepted >= CALLS.length) earn('yesboss');
  for (const k of Object.keys(ACHIEVEMENTS))
    if (stress >= (ACHIEVEMENTS[k].stress ?? Infinity)) earn(k);
  if (variant && !S.variantWins.includes(variant)) S.variantWins.push(variant);
  if ((Object.keys(VARIANTS[weapon]) as VariantId[]).every((id) => S.variantWins.includes(id)))
    earn('tinkerer');
}

/* Every end of a run. goal: the performance target that was just settled, if there was one */
export function checkEnd(win: boolean, goal: CurrentGoal | null) {
  if (goal?.status === 'done' && goal.stake === STAKES.at(-1)) earn('ambitious');
  earnIfReached('everyone');
  if (!game.dailyRun || !countsAsRun(win)) return;
  /* Another attempt on the same day is still the same shift. More days than needed are not stored. */
  const { d } = game.dailyRun;
  if (!S.shifts.includes(d) && S.shifts.length < DAILY_SHIFTS) S.shifts.push(d);
  earnIfReached('dailyregular');
}

/* Whenever something was picked, only that changes the values during a run. They never get worse again. */
export function checkValues() {
  let reached = 0;
  for (const k of Object.keys(ACHIEVEMENTS)) {
    const { stat, value } = ACHIEVEMENTS[k];
    if (!stat) continue;
    const more = valueOf(stat) - value!;
    if (more && !isGood(stat, more)) continue;
    reached++;
    earn(k);
  }
  if (reached >= HIGH_VALUES) earn('allrounder');
}

/* wonAt is set at the first end of the run, from then on it is overtime */
export function checkOvertime() {
  if (game.wonAt !== null && game.T - game.wonAt >= OVERTIME * 60) earn('overtime');
}
