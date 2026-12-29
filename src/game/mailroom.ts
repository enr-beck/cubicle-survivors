/* Mail room: conveyor belts, parcel chutes and the attacks of the parcel sorting machine. */
import { TAU, PI, abs, cos, floor, hypot, max, sin } from '../util.ts';
import { SORTER } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { BELT, CS, beltAt, props } from './map.ts';
import { hit, hurt, near, shoot } from './combat.ts';
import { burst } from './debris.ts';
import type { Body, Chute, Foe, Lane, Point, Scan } from '../types.ts';

/* Every so many seconds a parcel falls out of a chute, its shadow shows for warn seconds beforehand */
export const CHUTE = { every: 6, warn: 1.2, r: 40, dm: 8, foeDm: 24 };
const CARDBOARD = ['#d9a066', '#b57f4a', '#fbf6e9'];

/* The four directions of the belts of the sorting machine */
export const laneAngles = (q: Lane) => [0, 1, 2, 3].map((i) => q.a + (i * PI) / 2);
export const laneRuns = (q: Lane) => q.t < SORTER.lane.last;

/* Angle of the belt that o is standing on, undefined next to the belts */
function laneAt(q: Lane, o: Point) {
  const x = o.x - q.x,
    y = o.y - q.y;
  return laneAngles(q).find((a) => {
    const along = x * cos(a) + y * sin(a);
    return (
      along > 0 && along < SORTER.lane.length && abs(y * cos(a) - x * sin(a)) < SORTER.lane.half
    );
  });
}

/* Belts carry the player and enemies along. The ones of the sorting machine take precedence, both
   together could be faster than the player. */
export function carry(o: Body, dt: number) {
  for (const q of game.lanes) {
    const a = laneRuns(q) ? laneAt(q, o) : undefined;
    if (a === undefined) continue;
    o.x -= cos(a) * SORTER.lane.pull * dt;
    o.y -= sin(a) * SORTER.lane.pull * dt;
    return;
  }
  if (game.place === 'mailroom') o.x += beltAt(o) * BELT.v * dt;
}

/* Seconds until the next parcel falls out of the chute q */
export const chuteWait = (q: Chute) => CHUTE.every - ((game.T + q.ph) % CHUTE.every);

function updateChutes(dt: number) {
  const { p } = game,
    cx = floor(p.x / CS + 0.5),
    cy = floor(p.y / CS + 0.5);
  for (let i = -2; i < 3; i++)
    for (let j = -2; j < 3; j++)
      for (const q of props(cx + i, cy + j).chutes || []) {
        /* landed in this time step */
        if (CHUTE.every - chuteWait(q) >= dt) continue;
        const distance = (o: Point) => hypot(o.x - q.x, o.y - q.y);
        burst(q.x, q.y, 9, CARDBOARD);
        if (distance(p) < 420) sfx('thud');
        near(q.x, q.y, CHUTE.r, (e) => {
          const l = distance(e) || 1;
          if (e.f.fly || e.f.boss || l > CHUTE.r + e.r) return;
          hit(e, CHUTE.foeDm, 'chute', ((e.x - q.x) / l) * 260, ((e.y - q.y) / l) * 260);
        });
        if (distance(p) < CHUTE.r + p.r * 0.5) hurt(CHUTE.dm);
        if (game.state !== 'play') return;
      }
}

function updateLanes(dt: number) {
  const { lane } = SORTER;
  for (const q of game.lanes) {
    const ran = laneRuns(q);
    q.t -= dt;
    if (!laneRuns(q)) continue;
    if (!ran) sfx('belt');
    if ((q.next -= dt) > 0) continue;
    q.next = lane.every;
    for (const a of laneAngles(q)) {
      shoot('express', q.x + cos(a) * 50, q.y + sin(a) * 50, a, lane.v, lane.dm);
      game.bad.at(-1)!.t = (lane.length - 50) / lane.v;
    }
  }
  game.lanes = game.lanes.filter((q) => q.t > 0);
}

function updateFragile(dt: number) {
  const { fragile } = SORTER,
    { p } = game;
  for (const q of game.fragile) {
    const before = q.t;
    q.t -= dt;
    if (before > 0 && q.t <= 0) {
      sfx('thud');
      game.shake = max(game.shake, 4);
      if (hypot(p.x - q.x, p.y - q.y) < fragile.r + p.r * 0.5) hurt(fragile.dm);
      if (game.state !== 'play') return;
    }
    if (q.t > -fragile.rest) continue;
    burst(q.x, q.y, 14, CARDBOARD);
    sfx('boom');
    for (let i = 0; i < 4; i++)
      shoot('shard', q.x, q.y, q.a + (i / 4) * TAU, fragile.v, fragile.shardDm);
  }
  game.fragile = game.fragile.filter((q) => q.t > -fragile.rest);
}

/* Where the beam points. During the announcement it waits at the start. */
export const scanAngle = (q: Scan) =>
  q.from + q.dir * SORTER.scan.sweep * max(0, q.t / SORTER.scan.last);

function updateScan(dt: number) {
  const { scan } = SORTER,
    { p } = game,
    q = game.scan;
  if (!q) return;
  const before = q.t;
  q.t += dt;
  if (before < 0 && q.t >= 0) sfx('scan');
  if (q.t >= scan.last) {
    game.scan = null;
    return;
  }
  if (q.t < 0 || q.hit || p.inv > 0) return;
  const a = scanAngle(q),
    x = p.x - q.x,
    y = p.y - q.y,
    along = x * cos(a) + y * sin(a);
  if (along < 0 || along > scan.length) return;
  if (abs(y * cos(a) - x * sin(a)) > scan.half + p.r * 0.5) return;
  q.hit = true;
  hurt(scan.dm);
}

/* Seconds until a defeated guard dog is out of sight, and how fast it trots */
export const STRAY = { last: 5, v: 210 };
function updateStrays(dt: number) {
  for (const q of game.strays) {
    q.t += dt;
    q.x += q.dir * STRAY.v * dt;
  }
  game.strays = game.strays.filter((q) => q.t < STRAY.last);
}

export function updateMailroom(dt: number) {
  for (const f of [updateStrays, updateChutes, updateLanes, updateFragile, updateScan]) {
    f(dt);
    if (game.state !== 'play') return;
  }
}

/* a is the direction to the player. Returns false while the machine has to stand still. */
export function sorterAttack(e: Foe, a: number, dt: number) {
  const { lane, fragile, scan } = SORTER,
    { p } = game,
    talk = (text: string) => {
      e.say = text;
      e.sayT = 1.8;
    };
  if ((e.serve || 0) > 0 && (e.next! -= dt) <= 0) {
    e.next = fragile.every;
    e.serve!--;
    /* cross and diagonal cross in turn */
    game.fragile.push({ x: p.x, y: p.y, t: fragile.warn, a: (e.serve! % 2) * (PI / 4) });
  }
  if (e.act <= 0) {
    e.n++;
    const m = e.n % 3;
    if (m === 1) {
      /* one belt leads straight to the player */
      game.lanes.push({ by: e, x: e.x, y: e.y, a, t: lane.warn + lane.last, next: 0 });
      e.act = lane.warn + 3;
      talk(texts.sorterTalk.lanes);
      sfx('rattle');
    } else if (m === 2) {
      e.serve = fragile.count;
      e.next = 0;
      e.act = 3.2;
      talk(texts.sorterTalk.fragile);
    } else {
      const dir = e.n % 2 ? 1 : -1;
      game.scan = {
        by: e,
        x: e.x,
        y: e.y,
        from: a - (dir * scan.sweep) / 2,
        dir,
        t: -scan.warn,
      };
      e.act = scan.warn + scan.last + 0.8;
      talk(texts.sorterTalk.scan);
    }
  }
  return game.scan?.by !== e && !game.lanes.some((q) => q.by === e);
}
