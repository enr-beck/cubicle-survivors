/* Underground car park: moving cars that wait at barriers, and the attacks of the boss's company car. */
import { abs, atan2, cos, floor, hypot, max, min, random, sin } from '../util.ts';
import { COMPANY_CAR, FOE } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { CS, laneRow, solid } from './map.ts';
import { hit, hurt, near } from './combat.ts';
import { runOver, steer } from './executive-bosses.ts';
import { burst } from './debris.ts';
import type { Body, Convoy, Foe, Headlights, Point, Race } from '../types.ts';

/* Every so many seconds the barriers of a lane open together for open seconds, a yellow light flashes for warn
   seconds beforehand. The waiting cars, one or two, then drive on to the next barrier, stretch pixels away.
   v is their top speed, stop the distance from the barrier to the middle of the first car and gap the one to the
   second. w and h are half the length and depth of a car. look: seconds that the headlights reach ahead. */
export const TRAFFIC = {
  every: 9.5,
  warn: 1.5,
  open: 2,
  stretch: CS * 4,
  v: 430,
  stop: 110,
  gap: 190,
  w: 74,
  h: 21,
  look: 1.25,
  dm: 14,
  foeDm: 70,
};
const mod = (n: number, m: number) => ((n % m) + m) % m;

/* The barriers stand halfway between two crossings, never at the starting place */
export const barrierX = (k: number) => k * TRAFFIC.stretch + CS * 2;
const phase = (cy: number) => mod(cy * 3.7, TRAFFIC.every);

/* 0: closed, 1: about to open, 2: open. t: seconds since the start of this state. */
export function barrierState(cy: number) {
  const t = (game.T + phase(cy)) % TRAFFIC.every;
  if (t < TRAFFIC.warn) return { state: 1, t };
  if (t < TRAFFIC.warn + TRAFFIC.open) return { state: 2, t: t - TRAFFIC.warn };
  return { state: 0, t: t - TRAFFIC.warn - TRAFFIC.open };
}

/* Distance driven and speed, u seconds after setting off. One second each to speed up and to brake. */
function drive(u: number): [number, number] {
  const { v, stretch } = TRAFFIC,
    cruise = stretch / v;
  if (u <= 0) return [0, 0];
  if (u < 1) return [(v * u * u) / 2, v * u];
  if (u < cruise) return [v * (u - 0.5), v];
  const left = cruise + 1 - u;
  return left > 0 ? [stretch - (v * left * left) / 2, v * left] : [stretch, 0];
}

/* id: tells the cars apart, so that each hits only once. look: which of the drawings it has */
export interface Car extends Point {
  id: string;
  dir: number;
  v: number;
  look: number;
}

/* All cars on the lane of this row of chunks between the two x. Where they are depends only on the time. */
export function carsOn(cy: number, from: number, to: number) {
  const { every, warn, stop, gap, stretch, w } = TRAFFIC,
    dir = laneRow(cy),
    list: Car[] = [];
  if (!dir) return list;
  const t = game.T + phase(cy),
    pass = floor(t / every),
    [way, v] = drive(t - pass * every - warn);
  for (let k = floor((from - CS * 2) / stretch) - 1; barrierX(k) < to + stretch; k++) {
    /* the same cars move on from barrier to barrier */
    const id = k - dir * pass,
      kind = mod(id * 7 + cy * 3, 5);
    for (let i = 0; i < (kind < 2 ? 2 : 1); i++) {
      const x = barrierX(k) + dir * (way - stop - i * gap);
      if (x < from - w || x > to + w) continue;
      list.push({ id: [cy, id, i, pass].join(), x, y: cy * CS, dir, v, look: (kind + i) % 3 });
    }
  }
  return list;
}

/* Rows of chunks around y */
const rowsAround = (y: number) => {
  const cy = floor(y / CS + 0.5);
  return [cy - 2, cy - 1, cy, cy + 1, cy + 2];
};
export const carsAround = ({ x, y }: Point, reach = 1100): Car[] =>
  game.place === 'carpark' ? rowsAround(y).flatMap((cy) => carsOn(cy, x - reach, x + reach)) : [];

export const touches = (q: Point, o: Body) =>
  hypot(max(0, abs(o.x - q.x) - TRAFFIC.w), max(0, abs(o.y - q.y) - TRAFFIC.h)) < o.r * 0.8;

/* Cars below this speed only stand in the way */
const CRAWL = 60;
/* Something to walk around, with its feet at y like the furniture */
const block = (q: Point, w: number, h: number) => ({ x: q.x, y: q.y + h, w, h: h * 2 });

function updateTraffic(dt: number) {
  const { p } = game,
    { w, h, dm, foeDm, look } = TRAFFIC,
    cars = carsAround(p);
  game.blocks = cars.filter((q) => q.v < CRAWL).map((q) => block(q, w, h));
  if (game.wreck) game.blocks.push(block(game.wreck, COMPANY_CAR.wreck.w, COMPANY_CAR.wreck.h));
  for (const q of cars) {
    if (q.v < CRAWL) continue;
    const ahead = (p.x - q.x) * q.dir;
    if (abs(p.y - q.y) < h + p.r && ahead > w && ahead < w + q.v * look && p.honk !== q.id) {
      p.honk = q.id;
      sfx('honk');
    }
    if (!p.roll && touches(q, p)) {
      /* pushes the player along and out of the lane, damage is dealt once per car */
      p.x += q.dir * q.v * 0.8 * dt;
      p.y += (p.y < q.y ? -1 : 1) * 200 * dt;
      if (p.car !== q.id) {
        p.car = q.id;
        hurt(dm);
        if (game.state !== 'play') return;
      }
    }
    near(q.x, q.y, w + 10, (e) => {
      if (e.f.fly || e.f.boss || (e.carUntil || 0) > game.T || !touches(q, e)) return;
      e.carUntil = game.T + 0.6;
      hit(e, foeDm, 'car', q.dir * 460, (e.y < q.y ? -1 : 1) * 260);
    });
  }
}

/* Skid marks of the company car, slippery like soup */
function updateSkids(dt: number) {
  for (const q of game.skids) q.t -= dt;
  game.skids = game.skids.filter((q) => q.t > 0);
}

/* Middle of the lanes of the motorcade, the free one is missing. x is the same for all cars. */
export const convoyLanes = (q: Convoy) =>
  Array.from({ length: COMPANY_CAR.convoy.lanes }, (_, i) => i - (COMPANY_CAR.convoy.lanes >> 1))
    .filter((i) => i !== q.free)
    .map((i) => q.y + i * COMPANY_CAR.convoy.gap);
export const convoyX = (q: Convoy) =>
  q.x + q.dir * (max(0, -q.t) * COMPANY_CAR.convoy.v - COMPANY_CAR.convoy.away);

function updateConvoy(dt: number) {
  const q = game.convoy,
    { convoy } = COMPANY_CAR,
    { p } = game;
  if (!q) return;
  const before = q.t;
  q.t -= dt;
  if (before > 0 && q.t <= 0) sfx('honk');
  if (q.t > 0) return;
  const x = convoyX(q);
  for (const y of convoyLanes(q)) {
    const car = { x, y };
    near(x, y, TRAFFIC.w + 10, (e) => {
      if (e.f.fly || e.f.boss || (e.carUntil || 0) > game.T || !touches(car, e)) return;
      e.carUntil = game.T + 0.6;
      hit(e, convoy.foeDm, 'car', q.dir * 460, (e.y < y ? -1 : 1) * 260);
    });
    if (q.hit || p.roll || !touches(car, p)) continue;
    q.hit = true;
    hurt(convoy.dm);
    if (game.state !== 'play') return;
  }
  if (-q.t * convoy.v > convoy.away * 2) game.convoy = null;
}

/* The wreck stops the briefcases of the boss */
function updateWreck() {
  const q = game.wreck;
  if (!q) return;
  const { w, h } = COMPANY_CAR.wreck;
  for (const b of game.bad)
    if (b.k === 'briefcase' && abs(b.x - q.x) < w && abs(b.y - q.y) < h + 8) b.t = 0;
}

export function updateCarpark(dt: number) {
  game.blocks = [];
  updateTraffic(dt);
  updateSkids(dt);
  updateWreck();
  if (game.state === 'play') updateConvoy(dt);
}

const talk = (e: Foe, text: string) => {
  e.say = text;
  e.sayT = 1.8;
};

/* Directions of the two cones of the headlights. The first time the player stands between them, the second time
   one of them points straight at the player. */
export const flashCones = ({ a, n, side }: Headlights): [number, number] => {
  const { apart } = COMPANY_CAR.flash;
  return n % 2 ? [a, a + side * apart * 2] : [a - apart, a + apart];
};
export const inCone = (e: Foe, a: number, o: Point) => {
  const { length, half } = COMPANY_CAR.flash,
    x = o.x - e.x,
    y = o.y - e.y,
    w = atan2(y, x) - a;
  return hypot(x, y) < length && abs(atan2(sin(w), cos(w))) < half;
};
function flash(e: Foe, a: number, dt: number) {
  const { flash } = COMPANY_CAR,
    q = e.beams!,
    { p } = game;
  q.t -= dt;
  if (q.t > 0) return;
  if (!q.lit) {
    q.lit = true;
    sfx('flash');
    const cones = flashCones(q),
      seen = (o: Point) => cones.some((w) => inCone(e, w, o));
    near(e.x, e.y, flash.length, (o) => {
      if (!o.f.boss && seen(o)) hit(o, flash.foeDm, 'flash');
    });
    if (!p.roll && seen(p)) hurt(flash.dm);
    return;
  }
  if (q.t > -flash.live) return;
  e.beams =
    q.n + 1 < flash.count ? { n: q.n + 1, a, t: flash.warn, side: random() < 0.5 ? -1 : 1 } : null;
}

/* One of the lanes next to the player stays free: the one with the least in the way */
function startConvoy(e: Foe) {
  const { p } = game,
    { convoy } = COMPANY_CAR,
    trouble = (s: number) => {
      let n = random() * 0.5;
      for (let i = 1; i <= 7; i++)
        if (solid({ x: p.x, y: p.y + (s * i * convoy.gap) / 7, r: p.r })) n++;
      if (abs(e.y - p.y - s * convoy.gap) < e.r + p.r + 20 && abs(e.x - p.x) < 150) n += 9;
      return n;
    };
  game.convoy = {
    by: e,
    x: p.x,
    y: p.y,
    dir: random() < 0.5 ? -1 : 1,
    free: trouble(-1) < trouble(1) ? -1 : 1,
    t: convoy.warn,
  };
}

/* The engine gives out: the boss continues on foot, and the wreck stays */
function getOut(e: Foe) {
  const { r, v } = FOE.manager;
  game.wreck = { x: e.x, y: e.y, dir: cos(e.heading ?? 0) < 0 ? -1 : 1 };
  game.convoy = null;
  Object.assign(e, {
    foot: true,
    look: 'manager',
    race: null,
    beams: null,
    heading: undefined,
    r,
    v: v * game.day.v,
    n: 0,
    act: COMPANY_CAR.out,
    /* gets out on the side facing the player */
    y: e.y + (game.p.y < e.y ? -1 : 1) * 62,
  });
  burst(e.x, game.wreck.y, 26, ['#4b4562', '#c7d0dc', '#ff9a3c', '#ffd94a']);
  sfx('boom');
  sfx('door');
  game.shake = max(game.shake, 8);
  talk(e, texts.companyCarTalk.out);
}

/* a is the direction to the player, d the distance. Returns direction and speed. On foot the attacks are those of the
   boss in the open-plan office, see behavior.ts. */
export function companyCarMove(
  e: Foe,
  a: number,
  v: number,
  d: number,
  dt: number,
): [number, number] {
  if (e.foot) return [a, v];
  const { throttle, flash: beams, convoy, turn, pass, keep } = COMPANY_CAR;
  if (e.hp <= e.mh * keep + 0.01) {
    getOut(e);
    return [a, 0];
  }
  if (e.race) {
    const q = e.race as Race;
    if (q.t > 0) {
      e.heading = q.a;
      if ((q.t -= dt) > 0) return [q.a, 0];
      q.skid = { x1: e.x, y1: e.y, x2: e.x, y2: e.y, t: throttle.skid };
      game.skids.push(q.skid);
      sfx('tyres');
    }
    /* the marks grow with the way driven */
    Object.assign(q.skid!, { x2: e.x, y2: e.y, t: throttle.skid });
    runOver(e, throttle.foeDm, 'companycar');
    if ((q.left -= throttle.v * dt) <= 0)
      e.race = --q.runs > 0 ? { runs: q.runs, a, t: throttle.warn, left: throttle.length } : null;
    return [q.a, throttle.v];
  }
  if (e.beams) {
    e.heading = e.beams.a;
    flash(e, a, dt);
    return [a, 0];
  }
  if (game.convoy?.by === e) return [e.heading ?? a, 0];
  if (e.act <= 0) {
    e.n++;
    const m = e.n % 3;
    if (m === 1) {
      e.race = { runs: throttle.runs, a, t: throttle.warn, left: throttle.length };
      e.act = throttle.runs * (throttle.warn + throttle.length / throttle.v) + 1.6;
      talk(e, texts.companyCarTalk.throttle);
      sfx('engine');
    } else if (m === 2) {
      e.beams = { n: 0, a, t: beams.warn, side: 1 };
      e.act = beams.count * (beams.warn + beams.live) + 1.6;
      talk(e, texts.companyCarTalk.flash);
    } else {
      startConvoy(e);
      e.act = convoy.warn + (convoy.away * 2) / convoy.v + 1.4;
      talk(e, texts.companyCarTalk.convoy);
    }
    return [e.heading ?? a, 0];
  }
  runOver(e, throttle.foeDm / 2, 'companycar');
  return [steer(e, a, d, turn, pass, dt), v];
}
