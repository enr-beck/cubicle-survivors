/* Overview of enemies: who appears on which floor and how often you have defeated them there. */
import { S } from '../save.js';
import { game } from '../state.js';
import { BOARD, FOE } from '../data/foes.js';
import { BOSSES, DAY, PLACES, ROLL } from '../data/days.js';
import { bossesIn } from './schedule.js';

export function recordDefeat(k) {
  const counts = S.defeated[game.place];
  counts[k] = (counts[k] || 0) + 1;
}

/* Health at 09:00 on a normal day. Only regular enemies make up for the dodge roll. */
export const baseHealth = (k, place) => FOE[k].hp * (FOE[k].boss ? 1 : ROLL.foeHp[place]);

/* Everyone who can appear instead of k, see PLACES. The original stays if the shares add up to less than 1. */
function standIns(k, place) {
  const shares = PLACES[place].foes?.[k] || {},
    sum = Object.values(shares).reduce((a, b) => a + b, 0);
  return [...Object.keys(shares), ...(sum < 0.999 ? [k] : [])];
}

/* All enemies of a floor with the hour of the workday from which they appear, bosses last.
   Derived from the daily schedule, so new enemies and floors show up by themselves. */
export function foesOf(place) {
  const from = new Map(),
    add = (k, hour) => {
      if (from.has(k)) return;
      from.set(k, hour);
      const { parts } = FOE[k];
      if (parts) for (const id of standIns(parts, place)) add(id, hour);
    };
  DAY.forEach((kinds, hour) => {
    for (const k of kinds) for (const id of standIns(k, place)) add(id, hour);
  });
  for (const [hour, role] of Object.entries(BOSSES)) {
    for (const k of bossesIn(role, place))
      for (const id of BOARD.members.includes(k) ? BOARD.members : [k]) add(id, +hour);
  }
  /* known: defeated on any floor, count: only on this one */
  return [...from].map(([k, hour]) => ({
    k,
    hour,
    count: S.defeated[place][k] || 0,
    known: Object.values(S.defeated).some((counts) => counts[k]),
  }));
}
