/* Sticky notes: they fly to an enemy, stick to it, slow it down and burst after a moment. */
import { TAU, atan2, cos, sin, hypot, max, pick, rnd } from '../util.ts';
import { STICKY } from '../data/weapons.ts';
import { game } from '../state.ts';
import { special } from './specials.ts';
import { afflict } from './status.ts';
import { near, hit } from './combat.ts';
import { burst } from './debris.ts';
import type { Foe, Note } from '../types.ts';

/* Drawings of the notes, see art.ts. Before the promotion all are pink. */
const COLORS: Record<string, string> = {
  pinknote: '#ff7ab8',
  bluenote: '#6fd0ff',
  greennote: '#b9e64c',
};
/* A burst note stays this long as a fading circle, only for the eye */
export const POP = 0.22;

/* Enemies around a point without a note, the nearest first */
export function untagged(x: number, y: number, range: number) {
  const taken = new Set(game.notes.filter((q) => !q.pop).map((q) => q.e)),
    distance = (e: Foe) => (e.x - x) ** 2 + (e.y - y) ** 2;
  return game.foes
    .filter((e) => !e.dead && !((e.under || 0) > 0) && !taken.has(e) && distance(e) < range * range)
    .sort((a, b) => distance(a) - distance(b));
}

/* d: damage, R: radius of the burst, spread: whether new notes fly on from there, last: whether it flew on itself and
   so sends off no others, fuse: factor for the time until it bursts, from: enemy it just came off */
export function throwNote(
  x: number,
  y: number,
  e: Foe,
  {
    d,
    R,
    spread = false,
    last = false,
    colorful = spread,
    fuse = 1,
    from = null,
  }: {
    d: number;
    R: number;
    spread?: boolean;
    last?: boolean;
    colorful?: boolean;
    fuse?: number;
    from?: Foe | null;
  },
) {
  if (game.notes.length >= STICKY.limit) return;
  const a = atan2(e.y - y, e.x - x);
  game.notes.push({
    x,
    y,
    vx: cos(a) * STICKY.speed,
    vy: sin(a) * STICKY.speed,
    d,
    R,
    spread,
    last,
    fuse,
    from,
    k: colorful ? pick(Object.keys(COLORS)) : 'pinknote',
    rot: rnd(0, TAU),
    /* seconds left in flight, once stuck until it bursts */
    t: STICKY.range / STICKY.speed + 0.2,
    e: null,
    pop: 0,
  });
}

function stick(q: Note, e: Foe) {
  q.e = e;
  q.t = STICKY.fuse * q.fuse;
  q.rot = rnd(-0.35, 0.35);
  /* where on the enemy it sticks */
  q.u = rnd(-0.45, 0.45) * e.r;
  q.v = rnd(-0.7, 0.1) * e.r;
}

function pop(q: Note) {
  const { x, y, d, R, e: stuckTo } = q;
  let defeated = false;
  q.pop = POP;
  burst(x, y, 5, [COLORS[q.k]!, '#fff']);
  near(x, y, R, (e) => {
    const l = hypot(e.x - x, e.y - y);
    if (l >= R + e.r) return;
    hit(e, d, 'sticky', ((e.x - x) / (l || 1)) * 60, ((e.y - y) / (l || 1)) * 60);
    if (e.dead) defeated = true;
  });
  if (q.last) return;
  const onward = (q.spread ? STICKY.spread : 0) + (defeated ? special('sticky')?.count || 0 : 0);
  if (!onward) return;
  for (const e of untagged(x, y, STICKY.far)
    .filter((o) => o !== stuckTo)
    .slice(0, onward))
    throwNote(x, y, e, { d, R, last: true, colorful: q.spread, fuse: q.fuse, from: stuckTo });
}

export function updateNotes(dt: number) {
  /* Notes that a burst sends off only start moving in the next step */
  for (const q of [...game.notes]) {
    if (q.pop) {
      q.pop = max(0, q.pop - dt);
      q.gone = !q.pop;
      continue;
    }
    q.t -= dt;
    if (q.e) {
      q.x = q.e.x + q.u!;
      q.y = q.e.y + q.v!;
      afflict(q.e, 'stuck');
      /* bosses are too heavy to be slowed down */
      if (!q.e.f.boss) q.e.slow = max(q.e.slow, 0.1);
      /* If the enemy is defeated beforehand, the note bursts right there */
      if (q.t <= 0 || q.e.dead) pop(q);
      continue;
    }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.rot += dt * 9;
    near(q.x, q.y, 10, (e) => {
      if (e === q.from || (e.under || 0) > 0 || hypot(e.x - q.x, e.y - q.y) >= e.r + 10) return;
      stick(q, e);
      return false;
    });
    if (!q.e && q.t <= 0) q.gone = true;
  }
  game.notes = game.notes.filter((q) => !q.gone);
}
