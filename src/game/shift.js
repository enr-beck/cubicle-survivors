/* Conditions of the daily shift. */
import { floor, seededRandom } from '../util.js';
import { CHARACTERS } from '../data/career.js';

/* Day for an ID like 2026-12-25, at noon, so that daylight saving time does not shift it */
export const shiftDate = (d) => new Date(d + 'T12:00');

const placeOn = (r) =>
  r < 0.4
    ? 'office'
    : r < 0.55
      ? 'server'
      : r < 0.7
        ? 'canteen'
        : r < 0.85
          ? 'mailroom'
          : 'executive';

export function dailyShift(t = new Date()) {
  const j = t.getFullYear(),
    m = t.getMonth(),
    q = t.getDate(),
    d = [j, String(m + 1).padStart(2, '0'), String(q).padStart(2, '0')].join('-'),
    team = Object.keys(CHARACTERS),
    z = seededRandom(d);
  z();
  return {
    d,
    character: team[floor(z() * team.length)],
    place: placeOn(z()),
    day: m % 3 === 2 && new Date(j, m, q + 1).getMonth() !== m ? 2 : t.getDay() === 1 ? 1 : 0,
  };
}
