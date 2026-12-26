/* Fan: gusts blow outwards from the player in a cone and shove enemies away. Those of the air conditioning freeze. */
import { PI, abs, asin, atan2, cos, hypot, max, min, sin } from '../util.js';
import { FAN } from '../data/weapons.js';
import { game } from '../state.js';
import { near, hit } from './combat.js';
import { solid } from './map.js';

/* Knockback fades by this factor per second in brain(), so this speed carries an enemy one pixel far */
export const FADE = 7;

/* Gusts in these directions. d: damage, R: reach, push: how far they shove in pixels, evo: do they freeze?
   They share whom they have hit, otherwise somebody right in front of the player would get all of them. */
export function blow(directions, { d, R, push, evo }) {
  const h = new Set();
  directions.forEach((a, i) =>
    game.gusts.push({ x: game.p.x, y: game.p.y, a, d, R, push, evo, r: 14, h, first: !i }),
  );
}

/* Bosses are too big to freeze. Whoever has just thawed stays warm for a while. */
function freeze(e) {
  if (e.f.boss || e.head || game.T < (e.warmUntil || 0)) return;
  e.frozen = FAN.freeze;
  e.warmUntil = game.T + FAN.freeze + FAN.immune;
}

export function updateGusts(dt) {
  for (const w of game.gusts) {
    w.r = min(w.R, w.r + FAN.speed * dt);
    w.x = game.p.x;
    w.y = game.p.y;
    near(w.x, w.y, w.r, (e) => {
      if (w.h.has(e) || e.under > 0) return;
      const x = e.x - w.x,
        y = e.y - w.y,
        l = hypot(x, y) || 1;
      if (l >= w.r + e.r) return;
      /* It is enough if the cone grazes the enemy */
      const turn = atan2(y, x) - w.a,
        off = abs(atan2(sin(turn), cos(turn)));
      if (off > FAN.half + (l > e.r ? asin(e.r / l) : PI)) return;
      w.h.add(e);
      if (w.evo) freeze(e);
      hit(e, w.d, 'fan', (x / l) * w.push * FADE, (y / l) * w.push * FADE);
    });
  }
  game.gusts = game.gusts.filter((w) => w.r < w.R);
}

/* A frozen enemy does nothing and hurts nobody, it can only be shoved. Returns whether it is still frozen. */
export function frozen(e, dt) {
  if (!(e.frozen > 0)) return false;
  e.frozen -= dt;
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
