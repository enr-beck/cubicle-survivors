/* Desk bells: they land near the player, ring and lure enemies, then they burst and stun. The gong does so several times. */
import { cos, hypot, max, min, sin } from '../util.ts';
import { BELL } from '../data/weapons.ts';
import { sfx } from '../sound.js';
import { game } from '../state.ts';
import { near, hit } from './combat.ts';
import { burst } from './debris.ts';
import { solid } from './map.ts';
import { afflict } from './status.ts';
import type { Bell, Foe } from '../types.ts';

/* A ring stays visible this long, only for the eye */
export const RING = 0.3;

/* a: direction, far: distance, at most BELL.throw. d: damage, R: radius of the burst, evo: gong,
   fuse: factor for the time until it bursts, more: how many times more it strikes */
export function throwBell(
  a: number,
  far: number,
  {
    d,
    R,
    evo,
    fuse = 1,
    more = 0,
  }: { d: number; R: number; evo: boolean; fuse?: number; more?: number },
) {
  const { x, y } = game.p,
    w = min(far, BELL.throw),
    q = { x: x + cos(a) * w, y: y + sin(a) * w, r: 12 };
  solid(q);
  game.bells.push({
    ...q,
    from: { x, y },
    d,
    R,
    evo,
    /* seconds in the air, then until it bursts */
    fly: BELL.fly,
    t: BELL.last * fuse,
    left: (evo ? BELL.rings : 1) + more,
    pop: 0,
  });
}

/* The nearest bell that an enemy hears, or null */
export function heard(e: Foe) {
  let nearest: Bell | null = null,
    d = Infinity;
  for (const q of game.bells) {
    if (q.fly > 0 || !q.left) continue;
    const l = hypot(q.x - e.x, q.y - e.y);
    if (l < q.R * BELL.lure && l < d) [nearest, d] = [q, l];
  }
  return nearest;
}

function ring(q: Bell) {
  q.pop = RING;
  q.left--;
  q.t = BELL.again;
  sfx(q.evo ? 'gong' : 'ding');
  if (!q.left) burst(q.x, q.y, 6, ['#ffd94a', '#fff']);
  near(q.x, q.y, q.R, (e) => {
    const x = e.x - q.x,
      y = e.y - q.y,
      l = hypot(x, y);
    if (l >= q.R + e.r) return;
    afflict(e, 'stunned');
    hit(e, q.d, 'bell', (x / (l || 1)) * 60, (y / (l || 1)) * 60);
  });
}

export function updateBells(dt: number) {
  for (const q of game.bells) {
    q.pop = max(0, q.pop - dt);
    if (q.fly > 0) {
      q.fly -= dt;
      if (q.fly <= 0) sfx('ding');
      continue;
    }
    if (q.left && (q.t -= dt) <= 0) ring(q);
  }
  game.bells = game.bells.filter((q) => q.left || q.pop);
}
