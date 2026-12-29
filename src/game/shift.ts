/* Conditions of the daily shift. */
import { floor, seededRandom } from '../util.ts';
import { CHARACTERS } from '../data/career.ts';
import { PLACES } from '../data/days.ts';
import type { PlaceId, Shift } from '../types.ts';

/* Day for an ID like 2026-12-25, at noon, so that daylight saving time does not shift it */
export const shiftDate = (d: string) => new Date(d + 'T12:00');

/* The open-plan office takes 40% of the days, the other floors share the rest equally. New floors join by themselves
   as soon as they have their own enemies. */
const OTHERS = Object.keys(PLACES).filter((k) => PLACES[k].foes);
const placeOn = (r: number): PlaceId =>
  r < 0.4 ? 'office' : OTHERS[floor(((r - 0.4) / 0.6) * OTHERS.length)]!;

export function dailyShift(t = new Date()): Shift {
  const j = t.getFullYear(),
    m = t.getMonth(),
    q = t.getDate(),
    d = [j, String(m + 1).padStart(2, '0'), String(q).padStart(2, '0')].join('-'),
    team = Object.keys(CHARACTERS),
    z = seededRandom(d);
  z();
  return {
    d,
    character: team[floor(z() * team.length)]!,
    place: placeOn(z()),
    day: m % 3 === 2 && new Date(j, m, q + 1).getMonth() !== m ? 2 : t.getDay() === 1 ? 1 : 0,
  };
}
