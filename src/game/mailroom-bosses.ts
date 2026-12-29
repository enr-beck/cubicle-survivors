/* Bosses of the mail room at 12:00 and 15:00: the pneumatic tube, the forklift and the guard dog. The parcel
   sorting machine is in mailroom.ts. */
import { TAU, abs, atan2, cos, floor, hypot, max, min, random, rnd, sin } from '../util.ts';
import { DOG, FORKLIFT, TUBE } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.js';
import { game } from '../state.ts';
import { hit, hurt, near, shoot } from './combat.ts';
import { burst } from './debris.ts';
import { runOver } from './executive-bosses.ts';
import { solid } from './map.ts';
import type { Body, Course, Foe, Game, Leap, Point } from '../types.ts';

const talk = (e: Foe, text: string) => {
  e.say = text;
  e.sayT = 1.8;
};

/* It disappears into the floor at once. Openings around the player show where it may come out. */
function dive(e: Foe) {
  const { p } = game,
    from = rnd(0, TAU);
  e.under = TUBE.warn;
  e.holes = Array.from({ length: TUBE.holes }, (_, i) => {
    const a = from + (i / TUBE.holes) * TAU,
      d = rnd(...TUBE.away);
    return { x: p.x + cos(a) * d, y: p.y + sin(a) * d };
  });
  talk(e, texts.tubeTalk);
  sfx('whoosh');
}

function emerge(e: Foe) {
  const { ring } = TUBE,
    { x, y } = e.holes![floor(random() * e.holes!.length)]!;
  Object.assign(e, { x, y, kx: 0, ky: 0, under: 0, holes: null, up: game.T });
  for (let i = 0; i < ring.n; i++) shoot('capsule', x, y, (i / ring.n) * TAU, ring.v, TUBE.dm);
  burst(x, y, 16, ['#fff', '#c7d0dc', '#ffd94a']);
  sfx('boom');
  game.shake = max(game.shake, 6);
}

/* a is the direction to the player. Returns false while the tube is in the floor. */
export function tubeAttack(e: Foe, a: number, dt: number) {
  const { fan } = TUBE;
  if ((e.under || 0) > 0) {
    if ((e.under! -= dt) <= 0) emerge(e);
    return false;
  }
  if (e.act > 0) return true;
  e.n++;
  if (e.n % 2) {
    for (let i = 0; i < fan.n; i++)
      shoot('capsule', e.x, e.y, a + (i - (fan.n - 1) / 2) * fan.spread, fan.v, TUBE.dm);
    sfx('tee');
    e.act = fan.rest;
    return true;
  }
  dive(e);
  e.act = TUBE.warn + TUBE.ring.rest;
  return false;
}

/* Is o within the cone of the bark? */
function hears(e: Foe, o: Point) {
  const a = atan2(o.y - e.y, o.x - e.x) - e.ang!;
  return hypot(o.x - e.x, o.y - e.y) < DOG.bark.range && abs(atan2(sin(a), cos(a))) < DOG.bark.half;
}

function bark(e: Foe, dt: number) {
  const { last, push } = DOG.bark,
    { p } = game,
    before = e.bark!;
  e.bark! -= dt;
  if ((e.bark || 0) > last) return;
  if (before > last) {
    sfx('bark');
    talk(e, texts.dogTalk.bark);
    near(e.x, e.y, DOG.bark.range, (o) => {
      if (o.f.boss || !hears(e, o)) return;
      const a = atan2(o.y - e.y, o.x - e.x);
      o.kx += cos(a) * push;
      o.ky += sin(a) * push;
    });
  }
  if (p.roll || p.door || !hears(e, p)) return;
  const a = atan2(p.y - e.y, p.x - e.x);
  p.x += cos(a) * push * dt;
  p.y += sin(a) * push * dt;
  solid(p);
}

/* Runs along an announced line. e.leap: direction a, warn seconds of announcement, t until it starts and pixels left.
   a is the direction to the player, v the speed. Returns direction and speed. */
export function charge(e: Foe, a: number, { v }: { v: number }, dt: number): [number, number] {
  const q = e.leap!,
    waiting = q.t > 0;
  /* the next one aims anew */
  q.a ??= a;
  q.t -= dt;
  if (q.t > 0) return [q.a, 0];
  if (waiting) sfx('leap');
  /* the last step may only cover what is left of the line */
  const step = min(v * dt, q.left);
  q.left -= step;
  return [q.a, step / dt];
}
export const line = (
  { warn, length }: { warn: number; length: number },
  a: number | null = null,
): Leap => ({ a, warn, t: warn, left: length });

/* a is the direction to the player. Returns direction and speed. */
export function dogMove(e: Foe, a: number, v: number, dt: number): Course {
  const { leap } = DOG;
  if ((e.tired || 0) > 0) {
    e.tired! -= dt;
    return [a, 0];
  }
  if (e.leap) {
    const way = charge(e, a, leap, dt);
    if (e.leap.left <= 0) {
      e.leap = null;
      if (--e.leaps! > 0) e.leap = line(leap);
      else {
        e.tired = DOG.tired.last;
        talk(e, texts.dogTalk.tired);
      }
    }
    return way;
  }
  if ((e.bark || 0) > 0) {
    bark(e, dt);
    return [a, 0];
  }
  if (e.act > 0) return [a, v];
  e.n++;
  if (e.n % 2) {
    e.leaps = leap.count;
    e.leap = line(leap, a);
    e.act = leap.count * (leap.warn + leap.length / leap.v) + DOG.tired.last + 1.2;
  } else {
    e.ang = a;
    e.bark = DOG.bark.warn + DOG.bark.last;
    e.act = e.bark + 1.4;
  }
  sfx('growl');
  return [a, 0];
}

const WOOD = ['#d9a066', '#b57f4a', '#8a5a30'];

/* Crates land around the player on the side away from the forklift, with gaps in between to slip through */
function stack(a: number) {
  const { n, r, arc, warn, h } = FORKLIFT.crate,
    { p } = game;
  for (let i = 0; i < n; i++) {
    const w = a + (i / (n - 1) - 0.5) * arc,
      q = { x: p.x + cos(w) * r, y: p.y + sin(w) * r, r: 20 };
    /* none on top of the furniture, that could close the gap next to it */
    if (!solid(q)) game.crates.push({ x: q.x, y: q.y + h / 2, t: warn });
  }
}

/* x and y are at the bottom of the crate, like for the furniture */
const middle = (q: Point) => q.y - FORKLIFT.crate.h / 2;

function smash(q: Game['crates'][number]) {
  const { n, v, dm } = FORKLIFT.splinter,
    from = rnd(0, TAU);
  q.t = -Infinity;
  burst(q.x, middle(q), 14, WOOD);
  sfx('boom');
  for (let i = 0; i < n; i++) shoot('splinter', q.x, middle(q), from + (i / n) * TAU, v, dm);
}

/* Runs after updateCarpark, which collects the obstacles anew */
export function updateCrates(dt: number) {
  const { last, w, h, dm, foeDm } = FORKLIFT.crate,
    { p } = game;
  for (const q of game.crates) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) {
      const y = middle(q),
        under = (o: Body) => hypot(o.x - q.x, o.y - y) < w + o.r * 0.5;
      sfx('thud');
      near(q.x, y, w, (e) => {
        if (!e.f.boss && !e.f.fly && under(e)) hit(e, foeDm, 'crate');
      });
      if (under(p)) hurt(dm);
      if (game.state !== 'play') return;
    }
    game.blocks.push({ x: q.x, y: q.y, w, h });
  }
  game.crates = game.crates.filter((q) => {
    if (q.t > -last) return true;
    if (q.t > -Infinity) burst(q.x, middle(q), 8, WOOD);
    return false;
  });
}

/* a is the direction to the player. Returns direction and speed. */
export function forkliftMove(e: Foe, a: number, v: number, dt: number): Course {
  const { crate, ram, rest } = FORKLIFT;
  if (e.leap) {
    const way = charge(e, a, ram, dt);
    if (e.leap.t <= 0) {
      runOver(e, ram.foeDm, 'forklift');
      for (const q of game.crates)
        if (q.t <= 0 && hypot(q.x - e.x, middle(q) - e.y) < e.r + crate.w) smash(q);
    }
    if (e.leap.left > 0) return way;
    e.leap = --e.rams! > 0 ? line(ram) : null;
    if (e.leap) sfx('honk');
    else e.act = rest;
    return way;
  }
  if ((e.load || 0) > 0) {
    if ((e.load! -= dt) > 0) return [a, 0];
    e.rams = ram.count;
    e.leap = line(ram, a);
    sfx('honk');
    return [a, 0];
  }
  if (e.act > 0) return [a, v];
  stack(a);
  e.load = crate.warn + 0.1;
  talk(e, texts.forkliftTalk);
  sfx('rattle');
  return [a, 0];
}
