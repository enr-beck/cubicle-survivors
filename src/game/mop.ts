/* Mop: swings in a half circle around the player, shoves enemies away and makes them wet. The floor polisher goes all the way round
   and leaves a wet floor on which enemies are slower. */
import { PI, abs, asin, atan2, cos, hypot, max, sin } from '../util.ts';
import { MOP } from '../data/weapons.ts';
import { game } from '../state.ts';
import { near, hit } from './combat.ts';
import { FADE } from './fan.ts';
import { afflict } from './status.ts';
import type { Swing } from '../types.ts';

/* Where the mop is right now, dir: 1 or -1 */
export const mopAngle = (w: Swing) => w.a + w.dir * w.half * (2 * (w.t / MOP.sweep) - 1);

/* a: direction of the middle of the swing. d: damage, R: reach, push: how far it shoves in pixels, evo: floor polisher,
   round: does it go all the way round? wet: seconds for which the floor stays wet */
export function swingMop(
  a: number,
  {
    d,
    R,
    push,
    evo,
    round = evo,
    wet = MOP.wet,
  }: { d: number; R: number; push: number; evo: boolean; round?: boolean; wet?: number },
) {
  /* from left to right and back again */
  game.p.mopSide = game.p.mopSide === 1 ? -1 : 1;
  const { x, y } = game.p;
  const half = round ? PI : MOP.half;
  game.swings.push({ x, y, a, d, R, push, evo, half, dir: game.p.mopSide, t: 0, h: new Set() });
  if (evo) game.wet.push({ x, y, r: R * MOP.wetSize, t: wet, n: wet });
}

export function updateSwings(dt: number) {
  for (const w of game.swings) {
    w.t += dt;
    w.x = game.p.x;
    w.y = game.p.y;
    const { half } = w,
      /* how far the mop has come, seen from where it started */
      swept = 2 * half * (w.t / MOP.sweep);
    near(w.x, w.y, w.R, (e) => {
      if (w.h.has(e) || (e.under || 0) > 0) return;
      const x = e.x - w.x,
        y = e.y - w.y,
        l = hypot(x, y) || 1;
      if (l >= w.R + e.r) return;
      /* It is enough if the mop grazes the enemy. Whoever stands on the player's feet is always hit. */
      const turn = atan2(y, x) - w.a,
        off = atan2(sin(turn), cos(turn)) * w.dir,
        wide = l > e.r ? asin(e.r / l) : PI;
      if (abs(off) > half + wide || off - wide > swept - half) return;
      w.h.add(e);
      afflict(e, 'wet');
      hit(e, w.d, 'mop', (x / l) * w.push * FADE, (y / l) * w.push * FADE);
    });
  }
  game.swings = game.swings.filter((w) => w.t < MOP.sweep);
  for (const q of game.wet) {
    q.t -= dt;
    near(q.x, q.y, q.r, (e) => {
      if (e.f.fly || hypot(e.x - q.x, (e.y + e.r * 0.6 - q.y) * 1.5) >= q.r) return;
      afflict(e, 'wet');
      if (!e.f.boss) e.slow = max(e.slow, 0.1);
    });
  }
  game.wet = game.wet.filter((q) => q.t > 0);
}
