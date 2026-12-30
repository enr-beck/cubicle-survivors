/* Bosses of the canteen at 12:00 and 15:00: dishwasher, vending machine and queue. The head cook is in canteen.ts. */
import { TAU, PI, abs, ceil, cos, floor, hypot, max, min, sin, atan2 } from '../util.ts';
import { field } from '../canvas.ts';
import { QUEUE, VENDING } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game, workTime } from '../state.ts';
import { hit, hurt, near, puddle, shoot, spawn } from './combat.ts';
import { burst } from './debris.ts';
import { solid } from './map.ts';
import type { Course, Foe, Game, Point } from '../types.ts';

/* Steam: radius, warning in seconds and damage */
export const STEAM = { r: 185, warn: 1.3, dm: 14 };

const talk = (e: Foe, text: string) => {
  e.say = text;
  e.sayT = 1.8;
};

/* a is the direction to the player. Returns false while the dishwasher stands still for the steam. */
export function dishwasherAttack(e: Foe, a: number, dt: number) {
  e.puff = (e.puff || 0) - dt;
  if ((e.steam || 0) > 0) {
    if ((e.steam! -= dt) > 0) return false;
    e.puff = 0.6;
    burst(e.x, e.y, 24, ['#fff', '#dff3ff', '#b8dcec']);
    sfx('steam');
    game.shake = max(game.shake, 7);
    for (let i = 0; i < 3; i++) {
      const w = a + PI / 3 + (i / 3) * TAU;
      puddle(e.x + cos(w) * 125, e.y + sin(w) * 125, 52, 6, true);
    }
    if (hypot(game.p.x - e.x, game.p.y - e.y) < STEAM.r + game.p.r * 0.5) hurt(STEAM.dm);
    return true;
  }
  if (e.act > 0) return true;
  e.n++;
  const m = e.n % 3;
  e.act = 2.2;
  if (m === 1) for (let i = -3; i < 4; i++) shoot('plate', e.x, e.y, a + i * 0.19, 205, 11);
  else if (m === 2) {
    e.steam = STEAM.warn;
    e.act += STEAM.warn;
    talk(e, texts.steam);
    sfx('rattle');
  } else for (let i = 0; i < 16; i++) shoot('plate', e.x, e.y, a + (i / 16) * TAU, 150, 11);
  return true;
}

/* n cans roll off from x, y in a fan around the angle a */
function rollCans(x: number, y: number, a: number, n: number, spread: number) {
  const { v, bounces, last } = VENDING.can;
  for (let i = 0; i < n; i++) {
    const w = a + (i - (n - 1) / 2) * spread;
    game.cans.push({
      x,
      y,
      vx: cos(w) * v,
      vy: sin(w) * v,
      bounces,
      t: last,
      look: i,
      hits: new Set(),
    });
  }
}

/* Turns a can around that has run into something. u, v points away from the obstacle. */
function bounce(q: Game['cans'][number], u: number, v: number) {
  const into = q.vx * u + q.vy * v;
  if (into >= 0) return;
  q.vx -= 2 * into * u;
  q.vy -= 2 * into * v;
  q.bounces--;
  sfx('can');
}

export function updateCans(dt: number) {
  const { r, dm, foeDm } = VENDING.can,
    { p } = game,
    [A, B] = field();
  for (const q of game.cans) {
    q.t -= dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    const o = { x: q.x, y: q.y, r };
    if (solid(o)) {
      const l = hypot(o.x - q.x, o.y - q.y) || 1;
      bounce(q, (o.x - q.x) / l, (o.y - q.y) / l);
      q.x = o.x;
      q.y = o.y;
    }
    if (abs(q.x - p.x) > A - r) bounce(q, q.x > p.x ? -1 : 1, 0);
    if (abs(q.y - p.y) > B - r) bounce(q, 0, q.y > p.y ? -1 : 1);
    near(q.x, q.y, r, (e) => {
      if (e.f.boss || e.f.fly || q.hits.has(e) || hypot(e.x - q.x, e.y - q.y) > e.r + r) return;
      q.hits.add(e);
      hit(e, foeDm, 'can', q.vx * 0.8, q.vy * 0.8);
    });
    if (p.roll || hypot(p.x - q.x, p.y - q.y) > p.r + r - 2) continue;
    q.t = 0;
    hurt(dm);
    if (game.state !== 'play') return;
  }
  game.cans = game.cans.filter((q) => {
    const left = q.t > 0 && q.bounces >= 0;
    if (!left) burst(q.x, q.y, 6, ['#fff', '#dff3ff', '#6fd0ff']);
    return left;
  });
}

/* Is o on the strip that the machine falls onto? r is how much of o counts */
export function underMachine(e: Foe, o: Point, r: number) {
  const { length, half } = VENDING.fall,
    x = o.x - e.x,
    y = o.y - e.y,
    along = x * cos(e.ang!) + y * sin(e.ang!);
  return along > 0 && along < length + r && abs(y * cos(e.ang!) - x * sin(e.ang!)) < half + r;
}

function crash(e: Foe) {
  const { length, dm, foeDm, cans, wide } = VENDING.fall,
    { p } = game;
  sfx('boom');
  game.shake = max(game.shake, 9);
  near(e.x, e.y, length, (o) => {
    if (!o.f.boss && !o.f.fly && underMachine(e, o, o.r * 0.5)) hit(o, foeDm, 'vending');
  });
  const x = e.x + cos(e.ang!) * length,
    y = e.y + sin(e.ang!) * length;
  burst(x, y, 16, ['#fff', '#6fd0ff', '#c7d0dc']);
  rollCans(x, y, e.ang!, cans, wide);
  if (underMachine(e, p, p.r * 0.5)) hurt(dm);
}

/* a is the direction to the player. Returns false while the machine topples over and lies on the floor.
   fall: seconds until it hits the floor, below 0 it lies there. */
export function vendingAttack(e: Foe, a: number, dt: number) {
  const { can, fall } = VENDING;
  if (e.fall !== undefined) {
    const before = e.fall;
    e.fall -= dt;
    if (before > 0 && e.fall <= 0) crash(e);
    if (e.fall > -fall.last) return false;
    e.fall = undefined;
    sfx('clunk');
  }
  if (e.act > 0) return true;
  if (++e.n % 3) {
    rollCans(e.x, e.y, a, can.n, can.spread);
    e.act = can.rest;
    sfx('clunk');
    return true;
  }
  e.fall = fall.warn;
  e.ang = a;
  e.act = fall.warn + fall.last + fall.rest;
  talk(e, texts.vendingTalk);
  sfx('rattle');
  return false;
}

/* The first time, all guests line up behind the head of the queue. */
function lineUp(e: Foe) {
  e.trail = [];
  e.guests = Array.from({ length: QUEUE.guests }, (_, i) => {
    const o = spawn('guest', e.x, e.y);
    o.head = e;
    o.place = i + 1;
    o.look = QUEUE.looks[i % QUEUE.looks.length];
    return o;
  });
}

/* The queue runs in an arc around the player and only steers slowly. Returns direction and speed. */
export function queueMove(e: Foe, a: number, v: number, d: number, dt: number): Course {
  if (!e.guests) lineUp(e);
  if (e.act <= 0 && e.tele <= 0 && e.dash <= 0) {
    e.n++;
    if (e.n % 2) {
      /* jumping the queue: the head runs straight ahead, after a warning */
      e.tele = 0.8;
      e.ang = a;
      e.act = 4.2;
      talk(e, texts.queueTalk.push);
    } else {
      /* every second guest throws their plate at the player */
      for (const o of e.guests!)
        if (!o.dead && o.place! % 2)
          shoot('plate', o.x, o.y, atan2(game.p.y - o.y, game.p.x - o.x), 125, 11);
      e.act = 3.4;
      talk(e, texts.queueTalk.plates);
    }
  }
  if (e.tele > 0 || e.dash > 0) {
    e.dir = e.ang;
    return [a, v];
  }
  /* straight there from far away, sideways when close, so in a circle */
  const goal = a + e.side * (PI / 2) * min(1, max(0, 1.25 - d / QUEUE.orbit / 2)) * 1.1,
    turn = atan2(sin(goal - (e.dir ?? a)), cos(goal - (e.dir ?? a)));
  e.dir = (e.dir ?? a) + max(-QUEUE.turn * dt, min(QUEUE.turn * dt, turn));
  return [e.dir, v];
}

/* After the head has moved: record the trail, let guests move up, on damage the ones at the back leave. */
export function queueFollow(e: Foe) {
  const { trail, guests } = e as Foe & { trail: Point[]; guests: Foe[] },
    last = trail[0];
  /* if the head jumps back to the edge of the screen, everyone lines up there again */
  if (last && hypot(e.x - last.x, e.y - last.y) > 120) trail.length = 0;
  if (!trail.length || hypot(e.x - trail[0]!.x, e.y - trail[0]!.y) >= QUEUE.step)
    trail.unshift({ x: e.x, y: e.y });
  trail.length = min(trail.length, ceil(((QUEUE.guests + 1) * QUEUE.gap) / QUEUE.step));
  const left = ceil((e.hp / e.mh) * QUEUE.guests);
  for (const o of guests) {
    if (o.dead) continue;
    if (o.place! > left) {
      o.dead = 1;
      burst(o.x, o.y, 10, ['#fff', '#ffd94a', '#5b8fb0']);
      continue;
    }
    const q = trail[min(trail.length - 1, floor((o.place! * QUEUE.gap) / QUEUE.step))]!;
    /* glides into place, so that moving up does not jerk */
    o.x += (q.x - o.x) * 0.35;
    o.y += (q.y - o.y) * 0.35;
  }
}

/* A guest only walks along and hurts on contact. */
export function guestStep(e: Foe, dt: number) {
  e.t += dt;
  e.fl -= dt;
  e.cup -= dt;
  if (hypot(game.p.x - e.x, game.p.y - e.y) < e.r + game.p.r - 2)
    hurt(e.f.dm * (1 + workTime() / 600));
}
