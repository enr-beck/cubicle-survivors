/* Statistik: merkt sich gespielte Runden und zählt Siege. */
import { S } from '../save.js';
import { game, shop } from '../state.js';
import { DAY_TYPES, PLACES, STRESS } from '../data/days.js';
import { CHARACTERS, UPGRADES } from '../data/career.js';
import { ROUND_LIMIT, MIN_TIME, UPGRADE_GROUPS } from '../data/statistics.js';

/* Zählt eine Runde nur einmal, am ersten Ende: Überstunden nach dem Sieg ändern nichts mehr.
   Wer kurz nach dem Start abbricht, hat sich nur umentschieden. Späteres Abbrechen gilt als Niederlage. */
export function recordRound(win) {
  if (game.recorded) return;
  game.recorded = true;
  if (!win && game.p.hp > 0 && game.T < MIN_TIME) return;
  S.rounds.push({
    character: game.p.k,
    place: game.place,
    day: DAY_TYPES.indexOf(game.day),
    stress: game.stress,
    /* gekaufte Stufen aus dem Shop, in der täglichen Schicht zählen sie nicht */
    upgrades: Object.keys(UPGRADES).reduce((sum, k) => sum + shop(k), 0),
    won: win,
    daily: !!game.dailyRun,
  });
  S.rounds = S.rounds.slice(-ROUND_LIMIT);
}

const count = (rounds) => ({ rounds: rounds.length, wins: rounds.filter((r) => r.won).length });

/* Runden und Siege je Wert von key, in der Reihenfolge von values. Was noch nie vorkam, fehlt. */
const countBy = (rounds, values, key) =>
  values.map((k) => ({ k, ...count(rounds.filter((r) => key(r) === k)) })).filter((o) => o.rounds);

/* Die tägliche Schicht zählt extra: Dort gelten keine Upgrades, dafür sind alle Waffen dabei. */
export function statistics() {
  const normal = S.rounds.filter((r) => !r.daily);
  return {
    total: count(normal),
    daily: count(S.rounds.filter((r) => r.daily)),
    places: countBy(normal, Object.keys(PLACES), (r) => r.place),
    days: countBy(normal, [...DAY_TYPES.keys()], (r) => r.day),
    stress: countBy(normal, [0, ...STRESS.map((_, i) => i + 1)], (r) => r.stress),
    characters: countBy(normal, Object.keys(CHARACTERS), (r) => r.character),
    upgrades: countBy(normal, UPGRADE_GROUPS, (r) =>
      UPGRADE_GROUPS.findLast((from) => r.upgrades >= from),
    ),
  };
}
