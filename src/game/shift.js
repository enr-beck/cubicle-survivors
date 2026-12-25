/* Bedingungen der täglichen Schicht. */
import { floor, seededRandom } from '../util.js';
import { CHARACTERS, FIRST_TEAM } from '../data/career.js';

/* Ab diesem Datum kommen alle Figuren vor, danach darf sich ihre Reihenfolge in CHARACTERS nicht mehr ändern. Frühere Schichten behalten ihre Figur, damit schon gespielte Ergebnisse stimmen. */
const ALL_CHARACTERS_FROM = '2027-01-01';

/* Tag zur Kennung wie 2026-12-25, mittags, damit die Zeitumstellung ihn nicht verschiebt */
export const shiftDate = (d) => new Date(d + 'T12:00');

export function dailyShift(t = new Date()) {
  const j = t.getFullYear(),
    m = t.getMonth(),
    q = t.getDate(),
    d = [j, String(m + 1).padStart(2, '0'), String(q).padStart(2, '0')].join('-'),
    team = d < ALL_CHARACTERS_FROM ? FIRST_TEAM : Object.keys(CHARACTERS),
    z = seededRandom(d);
  z();
  return {
    d,
    character: team[floor(z() * team.length)],
    place: z() < 0.6 ? 'office' : 'server',
    day: m % 3 === 2 && new Date(j, m, q + 1).getMonth() !== m ? 2 : t.getDay() === 1 ? 1 : 0,
  };
}
