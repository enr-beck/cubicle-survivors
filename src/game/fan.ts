/* Fan: gusts blow outwards from the player in a cone and shove enemies away. Those of the air conditioning freeze. */
import { PI, abs, asin, atan2, cos, hypot, max, min, sin } from '../util.ts';
import { FAN } from '../data/weapons.ts';
import { game } from '../state.ts';
import { near, hit } from './combat.ts';
import { solid } from './map.ts';
import type { Foe } from '../types.ts';

/* Knockback fades by this factor per second in brain(), so this speed carries an enemy one pixel far */
export const FADE = 7;

/* Gusts in these directions. d: damage, R: reach, push: how far they shove in pixels, evo: are they from
   the air conditioning? freeze: seconds for which they freeze.
  
   They share whom they have hit, otherwise somebody right in front of the player would get all of them. */
export function blow(
  directions: number[],
  {
    d,
    R,
    push,
    evo,
    freeze = evo ? FAN.freeze : 0,
  }: { d: number; R: number; push: number; evo: boolean; freeze?: number },
) {
  const h = new Set<Foe>();
  directions.forEach((a, i) =>
    game.gusts.push({ x: game.p.x, y: game.p.y, a, d, R, push, evo, freeze, r: 14, h, first: !i }),
  );
}

/* Holds an enemy in place for some seconds, pinned by a staple instead of frozen. Returns false for bosses, they are too big. */
export function hold(e: Foe, seconds: number, pinned = false) {
  if (e.f.boss || e.head) return false;
  e.pinned = pinned;
  e.locked = e.vines = false;
  e.frozen = max(e.frozen || 0, seconds);
  return true;
}

/* Whoever has just thawed stays warm for a while. */
function freeze(e: Foe, seconds: number) {
  if (game.T < (e.warmUntil || 0) || !hold(e, seconds)) return;
  e.warmUntil = game.T + seconds + FAN.immune;
}

export function updateGusts(dt: number) {
  for (const w of game.gusts) {
    w.r = min(w.R, w.r + FAN.speed * dt);
    w.x = game.p.x;
    w.y = game.p.y;
    near(w.x, w.y, w.r, (e) => {
      if (w.h.has(e) || (e.under || 0) > 0) return;
      const x = e.x - w.x,
        y = e.y - w.y,
        l = hypot(x, y) || 1;
      if (l >= w.r + e.r) return;
      /* It is enough if the cone grazes the enemy */
      const turn = atan2(y, x) - w.a,
        off = abs(atan2(sin(turn), cos(turn)));
      if (off > FAN.half + (l > e.r ? asin(e.r / l) : PI)) return;
      w.h.add(e);
      if (w.freeze) freeze(e, w.freeze);
      hit(e, w.d, 'fan', (x / l) * w.push * FADE, (y / l) * w.push * FADE);
    });
  }
  game.gusts = game.gusts.filter((w) => w.r < w.R);
}

/* A frozen or stunned enemy does nothing and hurts nobody, it can only be shoved. Bosses don't get stunned.
   Returns whether it stands still. */
export function frozen(e: Foe, dt: number) {
  if (!((e.frozen || 0) > 0) && !((e.stunned || 0) > 0 && !e.f.boss)) return false;
  if ((e.frozen || 0) > 0) e.frozen! -= dt;
  e.fl -= dt;
  e.cup -= dt;
  e.x += e.kx * dt;
  e.y += e.ky * dt;
  const q = max(0, 1 - dt * FADE);
  e.kx *= q;
  e.ky *= q;
  if (!e.f.fly) solid(e);
  return true;
}
