/* Particles that enemies break into, and short light effects. None of this affects the run. */
import { TAU, sin, cos, max, min, rnd, pick } from '../util.ts';
import { DEBRIS } from '../data/debris.ts';
import { effectLevel, someEffects } from '../graphics/level.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import type { Bit, DebrisMaterial, Foe, MinMax, WeaponId } from '../types.ts';

const LIMIT = { off: 260, low: 260, full: 360 };

/* Movement per material: speed, gravity, air drag, duration, size and rotation */
const MATERIAL: Record<
  DebrisMaterial | 'piece',
  { v: MinMax; g: number; drag: number; t: MinMax; s: MinMax; spin: number }
> = {
  paper: { v: [60, 230], g: 210, drag: 3.2, t: [0.6, 1.1], s: [6, 10], spin: 5 },
  crumb: { v: [40, 180], g: 520, drag: 0.6, t: [0.35, 0.65], s: [3, 6], spin: 6 },
  shard: { v: [70, 230], g: 430, drag: 0.8, t: [0.35, 0.65], s: [5, 9], spin: 10 },
  drop: { v: [40, 190], g: 460, drag: 0.8, t: [0.35, 0.6], s: [4, 8], spin: 0 },
  spark: { v: [150, 360], g: 260, drag: 2.4, t: [0.18, 0.42], s: [2, 3.2], spin: 0 },
  piece: { v: [50, 130], g: 330, drag: 1, t: [0.35, 0.6], s: [1, 1], spin: 6 },
};

function add(x: number, y: number, k: keyof typeof MATERIAL, c: string, more?: Partial<Bit>) {
  if (game.bits.length >= LIMIT[effectLevel()]) return;
  const m = MATERIAL[k],
    a = rnd(0, TAU),
    v = rnd(...m.v);
  game.bits.push({
    k,
    c,
    x,
    y,
    vx: cos(a) * v,
    vy: sin(a) * v - 50,
    g: m.g,
    drag: m.drag,
    t: rnd(...m.t),
    s: rnd(...m.s),
    r: rnd(0, TAU),
    spin: rnd(-m.spin, m.spin),
    ...more,
  });
}

/* Confetti in fixed colours */
export function burst(x: number, y: number, n: number, cols: string[]) {
  for (let i = 0; i < n && game.bits.length < LIMIT[effectLevel()]; i++) {
    const a = rnd(0, TAU),
      v = rnd(40, 190);
    game.bits.push({
      x,
      y,
      vx: cos(a) * v,
      vy: sin(a) * v - 50,
      g: 260,
      drag: 0,
      spin: 8,
      t: rnd(0.3, 0.7),
      c: pick(cols),
      r: rnd(0, 3),
      s: rnd(3, 7),
    });
  }
}

/* A defeated enemy breaks apart. cols is its confetti when the effects are off. */
export function shatter(e: Foe, n: number, cols: string[]) {
  if (!someEffects()) {
    burst(e.x, e.y, n, cols);
    return;
  }
  const { cut, ...parts } = DEBRIS[e.k],
    /* Copies are black and white */
    gray = ['#fff', '#d8d8d8', '#9a9a9a'],
    kinds = Object.entries(parts) as [DebrisMaterial, string[]][];
  if (cut) {
    const cells = e.f.boss ? 5 : 3;
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < cells; j++) {
        /* away from the centre of the drawing */
        const u = (i + 0.5) / cells - 0.5,
          v = (j + 0.5) / cells - 0.5,
          q = e.f.boss ? 420 : 230;
        add(e.x, e.y + e.r, 'piece', '', {
          vx: u * q + rnd(-40, 40),
          vy: v * q * 0.7 - 70 + rnd(-40, 40),
          r: 0,
          of: e.k,
          gray: !!e.by,
          i,
          j,
          cells,
          face: e.x > game.p.x ? -1 : 1,
        });
      }
  }
  for (let i = 0; i < n; i++) {
    const [k, colors] = kinds[i % kinds.length]!;
    add(e.x + rnd(-0.4, 0.4) * e.r, e.y + rnd(-0.4, 0.4) * e.r, k, pick(e.by ? gray : colors));
  }
}

export function updateBits(dt: number) {
  for (const b of game.bits) {
    b.t -= dt;
    const slow = max(0, 1 - b.drag * dt);
    b.vx *= slow;
    b.vy = b.vy * slow + b.g * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.r += dt * b.spin;
  }
  game.bits = game.bits.filter((b) => b.t > 0);
  for (const o of game.flares) o.t += dt;
  game.flares = game.flares.filter((o) => o.t < o.n);
  for (const o of game.muzzles) o.t += dt;
  game.muzzles = game.muzzles.filter((o) => o.t < o.n);
}

/* Entrance of a super weapon, see src/graphics/promotion.ts. In seconds: how long it lasts, from when to when the
   weapon turns over, when the stamp comes down and when it flies back to the player. */
export const PROMOTION = { last: 1.9, flip: [0.15, 0.55], stamped: 0.75, leave: 1.6 };
export function promote(weapon: WeaponId) {
  /* Only one at a time, two on top of each other could not be read */
  game.flares = game.flares.filter((o) => o.k !== 'promotion');
  flare('promotion', game.p.x, game.p.y, PROMOTION.last, weapon);
  game.slowT = SLOW.last;
  sfx('promotion');
}

/* Light effect lasting n seconds: 'boss' when one appears, 'bang' when one is defeated, 'promotion' for the promotion of a weapon */
export const flare = (k: string, x: number, y: number, n: number, weapon?: WeaponId) =>
  game.flares.push({ k, x, y, t: 0, n, weapon });

/* Muzzle flash of weapon k in every direction it fires. The next shot replaces it, so that a burst glows
   instead of flickering. It moves along with the player. */
export function muzzleFlash(k: WeaponId, angles: number[]) {
  if (!someEffects()) return;
  game.muzzles = game.muzzles.filter((o) => o.k !== k);
  game.muzzles.push({ k, angles, t: 0, n: 0.1 });
}

/* Slow motion when a boss appears or a weapon is promoted, in real seconds. It only stretches the time on the screen:
   the game loop takes smaller steps, the clock and rules stay the same, and the bot does not notice. */
export const SLOW = { last: 0.9, speed: 0.3, ease: 0.35 };
export function slowed(dt: number) {
  if (game.slowT <= 0) return dt;
  game.slowT -= dt;
  return dt * (1 - (1 - SLOW.speed) * min(1, max(0, game.slowT) / SLOW.ease));
}
