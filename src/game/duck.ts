/* Rubber ducks: companions that waddle to the enemies on their own and squeak there. The squeak hurts everyone around. */
import { TAU, abs, atan2, cos, hypot, min, sin } from '../util.ts';
import { DUCK } from '../data/weapons.ts';
import { game, mulC, rangeFactor } from '../state.ts';
import { sfx } from '../sound.js';
import { hit, near, shielded } from './combat.ts';
import { nthUse, special } from './specials.ts';
import type { Duck, Foe, WeaponValues } from '../types.ts';

/* Nearest enemy to the duck that is close enough to the player. Those another duck is after and those who would only
   be hit on the shield come last. */
function prey(q: Duck) {
  const taken = new Set(game.ducks.filter((o) => o !== q).map((o) => o.e));
  let best: Foe | null = null,
    least = Infinity;
  for (const e of game.foes) {
    if (e.dead || (e.under || 0) > 0 || hypot(e.x - game.p.x, e.y - game.p.y) > DUCK.range)
      continue;
    const d =
      hypot(e.x - q.x, e.y - q.y) +
      (taken.has(e) ? DUCK.range : 0) +
      (shielded(e, atan2(q.y - e.y, q.x - e.x)) ? DUCK.range * 3 : 0);
    if (d < least) [best, least] = [e, d];
  }
  return best;
}

const lost = (e: Foe | null) =>
  !e || e.dead || (e.under || 0) > 0 || hypot(e.x - game.p.x, e.y - game.p.y) > DUCK.range + 60;

function squeak(q: Duck, d: number, R: number) {
  q.quack = DUCK.quack;
  q.R = R;
  near(q.x, q.y, R, (e) => {
    const x = e.x - q.x,
      y = e.y - q.y,
      l = hypot(x, y) || 1;
    if (l < R + e.r) hit(e, d, 'duck', (x / l) * 60, (y / l) * 60);
  });
}

/* load: time that counts for recharging, it runs more slowly while being watched. fast and size: of the variant.
   Ducks hop over furniture, otherwise they would get stuck in the narrow aisles. */
export function huntDucks(
  dt: number,
  load: number,
  [count, d, cd, reach]: WeaponValues,
  { evo, fast = 1, size = 1 }: { evo: boolean; fast?: number; size?: number },
) {
  const { p, ducks } = game;
  while (ducks.length < count)
    ducks.push({ x: p.x, y: p.y, cd: 0.3, look: 0, quack: 0, walk: 0, fx: 1, e: null });
  let loud = false;
  ducks.forEach((q, i) => {
    q.cd -= load;
    q.look -= dt;
    q.quack -= dt;
    /* It has a spot of its own next to the player where it waits */
    const a = (i / ducks.length) * TAU,
      home = { x: p.x + cos(a) * DUCK.home, y: p.y + sin(a) * DUCK.home };
    /* after a lift or a revolving door */
    if (hypot(q.x - p.x, q.y - p.y) > DUCK.lost) Object.assign(q, home, { e: null });
    if (lost(q.e)) {
      q.e = null;
      if (q.look <= 0) {
        q.e = prey(q);
        q.look = 0.15;
      }
    }
    const goal = q.e || home,
      x = goal.x - q.x,
      y = goal.y - q.y,
      l = hypot(x, y) || 1,
      gap = q.e ? q.e.r + DUCK.r * size : 4;
    if (l > gap) {
      const way = min(l - gap, DUCK.speed * fast * (evo ? DUCK.hurry : 1) * dt);
      q.x += (x / l) * way;
      q.y += (y / l) * way;
      q.walk += dt * 14;
      if (abs(x) > 4) q.fx = x < 0 ? -1 : 1;
    } else if (!q.e) q.walk = 0;
    if (!q.e || q.cd > 0 || hypot(q.e.x - q.x, q.e.y - q.y) > gap + 6) return;
    squeak(q, d, reach * rangeFactor() * (nthUse('duck') ? special('duck')!.reach : 1));
    q.cd = cd * mulC();
    q.e = null;
    loud = true;
  });
  if (loud) sfx('squeak');
}
