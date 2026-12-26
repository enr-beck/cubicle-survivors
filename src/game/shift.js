/* Bedingungen der täglichen Schicht. */
import { floor, seededRandom } from '../util.js';
import { CHARACTERS } from '../data/career.js';

/* Tag zur Kennung wie 2026-12-25, mittags, damit die Zeitumstellung ihn nicht verschiebt */
export const shiftDate = (d) => new Date(d + 'T12:00');

const placeOn = (r) => (r < 0.5 ? 'office' : r < 0.75 ? 'server' : 'canteen');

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
