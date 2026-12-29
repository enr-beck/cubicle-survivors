/* Graphics pen: whoever walks leaves a trail of paint that hurts and marks enemies. With the fill tool, a closed loop fills up
   and hits everyone inside. */
import { abs, floor, hypot, max, min } from '../util.ts';
import { PAINT } from '../data/weapons.ts';
import { durationFactor, game, mulC, rangeFactor } from '../state.ts';
import { sfx } from '../sound.ts';
import { hit, near } from './combat.ts';
import { nthUse, special } from './specials.ts';
import { afflict } from './status.ts';
import type { Foe, Game, Point, WeaponValues } from '../types.ts';

/* Area of a closed line in square pixels */
const area = (points: Point[]) =>
  abs(
    points.reduce((sum, o, i) => {
      const q = points[(i + 1) % points.length]!;
      return sum + o.x * q.y - q.x * o.y;
    }, 0),
  ) / 2;

function inside(points: Point[], x: number, y: number) {
  let odd = false;
  points.forEach((o, i) => {
    const q = points[(i + 1) % points.length]!;
    if (o.y > y !== q.y > y && x < ((q.x - o.x) * (y - o.y)) / (q.y - o.y) + o.x) odd = !odd;
  });
  return odd;
}

/* Has the newest dab come back to an older one? Then everything in between is the loop. Walking back on your own
   trail encloses nothing. */
function close(d: number) {
  const { ink } = game,
    end = ink[ink.length - 1]!,
    start = ink.findIndex(
      (o, i) =>
        !o.used && i <= ink.length - PAINT.least && hypot(o.x - end.x, o.y - end.y) < PAINT.snap,
    );
  if (start < 0) return;
  const loop = ink.slice(start);
  if (area(loop) < PAINT.area) return;
  for (const o of loop) o.used = true;
  game.fills.push({ points: loop.map(({ x, y }) => ({ x, y })), t: PAINT.show });
  for (const e of game.foes) {
    if (!inside(loop, e.x, e.y)) continue;
    afflict(e, 'marked');
    hit(e, d * PAINT.fill, 'pen');
  }
  sfx('splash');
}

/* A new dab every few pixels of the way, no matter whether walking, rolling or being carried */
function draw(d: number, r: number, t: number, evo: boolean) {
  const { p, ink } = game,
    last = ink[ink.length - 1],
    way = last ? hypot(p.x - last.x, p.y - last.y) : Infinity,
    /* after a lift or a revolving door the trail starts anew */
    jump = way > PAINT.jump,
    n = jump ? 1 : floor(way / PAINT.step);
  for (let i = 1; i <= n; i++) {
    const q = jump ? 1 : (i * PAINT.step) / way;
    if (jump) for (const o of ink) o.used = true;
    ink.push({
      x: last && !jump ? last.x + (p.x - last.x) * q : p.x,
      y: last && !jump ? last.y + (p.y - last.y) * q : p.y,
      r,
      t,
      n: (game.p.dabs = (game.p.dabs || 0) + 1),
      used: false,
    });
    if (evo) close(d);
  }
}

/* The whole trail hurts at the same moment, everyone in it once */
export function paintTrail(dt: number, [d, cd, reach, duration]: WeaponValues, evo: boolean) {
  for (const o of game.ink) o.t -= dt;
  if ((game.special.flash || 0) > 0) game.special.flash! -= dt;
  for (const o of game.fills) o.t -= dt;
  game.ink = game.ink.filter((o) => o.t > 0);
  game.fills = game.fills.filter((o) => o.t > 0);
  draw(d, reach * rangeFactor(), duration * durationFactor(), evo);
  if (game.p.cd.pen! > 0) return;
  game.p.cd.pen = cd * mulC();
  const soaked = new Set<Foe>();
  for (const o of game.ink)
    near(o.x, o.y, o.r, (e) => {
      if (!((e.under || 0) > 0) && hypot(e.x - o.x, e.y - o.y) < o.r + e.r * 0.6) soaked.add(e);
    });
  /* pulses that hit nobody don't count */
  const strong = soaked.size > 0 && nthUse('pen');
  if (strong) {
    d *= special('pen')!.dmg;
    game.special.flash = special('pen')!.show;
  }
  for (const e of soaked) {
    /* wet paint is sticky, bosses are too heavy for that */
    if (!e.f.boss) e.slow = max(e.slow, PAINT.slow);
    afflict(e, 'marked');
    hit(e, d, 'pen');
  }
}

/* It dries at the end by getting thinner */
export const dabRadius = (o: Game['ink'][number]) => o.r * min(1, 0.25 + o.t * 1.5);
