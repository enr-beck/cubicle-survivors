/* Materials: find spots during the day and what bosses leave behind. Everything collected is kept, also after a loss.
   Not in the daily shift, in the boss marathon and in overtime. */
import { TAU, cos, hypot, rnd, sin } from '../util.ts';
import { BOSS_FINDS, ELITE_FINDS, FIND, FINDS, STAMP_STRESS } from '../data/materials.js';
import { PLACES } from '../data/days.js';
import { S, save } from '../save.ts';
import { extraMaterial, game } from '../state.ts';
import { sfx } from '../sound.js';
import { texts } from '../i18n.js';
import { txt } from './combat.js';
import { burst } from './debris.js';
import { clearSpot } from './map.js';
import { earn, say } from './messages.js';

const collecting = () => !game.dailyRun && !game.marathon;

function collect(k, n, x, y) {
  S.materials[k] = (S.materials[k] || 0) + n;
  game.collected[k] = (game.collected[k] || 0) + n;
  save();
  if (k === 'goldstamp') earn('sealed');
  /* materials that are used up are still in the list with 0 */
  if (Object.values(PLACES).every((o) => o.material in S.materials)) earn('inventory');
  txt(x, y, texts.materials[k] + ' +' + n, '#ffd94a', 22);
}

/* A place off to the side where nothing stands in the way. Null if there is none, which hardly ever happens. */
export function findPlace() {
  for (let i = 0; i < 200; i++) {
    const a = rnd(0, TAU),
      d = rnd(FIND.near, FIND.far),
      x = game.p.x + cos(a) * d,
      y = game.p.y + sin(a) * d;
    if (clearSpot(x, y, FIND.r)) return { x, y };
  }
  return null;
}

export function updateFinds(dt) {
  if (!collecting()) return;
  for (const o of game.fallen) bossFinds(o);
  game.fallen = [];
  const next = FINDS[game.findCount];
  if (next && game.T >= next.t) {
    game.findCount++;
    /* skipped if the day continues much later, only tests do that */
    const place = game.T < next.t + 5 && findPlace();
    if (place) {
      const k = PLACES[game.place].material;
      game.find = { ...place, k, n: next.n, held: 0, t: FIND.last };
      say(texts.messages.find(texts.materials[k]));
    }
  }
  const q = game.find;
  if (!q) return;
  q.inside = hypot(game.p.x - q.x, game.p.y - q.y) < FIND.r;
  if (q.inside) q.held += dt;
  if (q.held >= FIND.hold) {
    game.find = null;
    collect(q.k, q.n, q.x, q.y - 44);
    earn('finder');
    burst(q.x, q.y, 16, ['#ffd94a', '#fff']);
    sfx('lvl');
  } else if ((q.t -= dt) <= 0 || game.T >= FIND.end) game.find = null;
}

/* role: boss of the office whom the defeated one stands in for. A second one with stress brings nothing extra. */
function bossFinds({ role, x, y }) {
  if (role === 'elite') {
    collect(PLACES[game.place].material, ELITE_FINDS, x, y - 40);
    return;
  }
  if (!BOSS_FINDS[role] || game.bossFinds.includes(role)) return;
  game.bossFinds.push(role);
  const more = role === 'printer' ? extraMaterial() : 0;
  collect(PLACES[game.place].material, BOSS_FINDS[role] + more, x, y - 60);
  const stamps = STAMP_STRESS.filter((n) => game.stress >= n).length;
  if (role === 'manager' && stamps) collect('goldstamp', stamps, x, y - 90);
}
