/* Bosses of the archive at 12:00 and 15:00: the rolling shelf, the giant moth and the data protection officer. The
   forgotten archivist is in archive.ts. */
import { abs, floor, hypot, max, min, random, rnd, sin } from '../util.ts';
import { MOTH, PRIVACY, ROLLSHELF } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { hit, hurt, near, shoot } from './combat.ts';
import { burst } from './debris.ts';
import { charge, line } from './mailroom-bosses.ts';
import { CS, SHELF, clearWay, readingRoom } from './map.ts';
import type { Course, Foe, Point } from '../types.ts';

const FILES = ['#d9b98a', '#fbf6e9', '#8fb4d8', '#c9705c'];

const talk = (e: Foe, text: string) => {
  e.say = text;
  e.sayT = 1.8;
};

/* Middle of the aisle at height y, or y itself in a reading room, where there is space everywhere */
const ROW = CS / SHELF.rows;
const inAisle = (y: number) => game.place === 'archive' && !readingRoom(floor(y / CS + 0.5));
const aisle = (y: number) => (inAisle(y) ? (floor(y / ROW) + 0.5) * ROW : y);

/* A wall next to the player, from the left (side -1) or right. up: -1 for a gap above the middle, 1 for one below.
   The gap always overlaps the player's aisle, otherwise a shelf could block the way to it. */
export function startWall(side: number, up: number) {
  const { warn, away, shift } = ROLLSHELF.wall,
    { p } = game,
    y = aisle(p.y);
  game.walls.push({
    x: p.x + side * away,
    y,
    side,
    gap: y + up * (inAisle(p.y) ? shift.aisle : shift.room),
    t: warn,
    left: away * 2,
    hits: new Set(),
  });
  sfx('creak');
}

/* Does the wall q touch o? r is how much of o counts */
export function touchesWall(q: Point & { gap: number }, o: Point, r: number) {
  const { half, length, gap } = ROLLSHELF.wall;
  return (
    abs(o.x - q.x) < half + r && abs(o.y - q.y) < length / 2 + r && abs(o.y - q.gap) > gap / 2 - r
  );
}

function updateWalls(dt: number) {
  const { v, length, dm, foeDm } = ROLLSHELF.wall,
    { p } = game;
  for (const q of game.walls) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) sfx('trundle');
    const step = min(v * dt, q.left);
    q.x -= q.side * step;
    q.left -= step;
    if (q.left <= 0) burst(q.x, q.gap, 8, FILES);
    near(q.x, q.y, length / 2, (e) => {
      if (e.f.boss || q.hits.has(e) || !touchesWall(q, e, e.r * 0.5)) return;
      q.hits.add(e);
      hit(e, foeDm, 'rollshelf');
    });
    if (touchesWall(q, p, p.r * 0.5)) hurt(dm);
    if (game.state !== 'play') return;
  }
  game.walls = game.walls.filter((q) => q.left > 0);
}

/* With stress there can be a second shelf or the officer. Walls with different gaps, or walls together with bars or
   the deadline, could leave no way out, so whoever comes later attacks differently in the meantime. */
const wallsClear = () =>
  !game.walls.length &&
  !game.bars.length &&
  !game.deadline &&
  !game.foes.some((e) => (e.walls || 0) > 0 || (e.bars || 0) > 0);

/* a is the direction to the player. Returns false while it stands still. */
export function rollshelfAttack(e: Foe, a: number, dt: number) {
  const { wall, fan } = ROLLSHELF;
  if ((e.walls || 0) > 0 && (e.next! -= dt) <= 0) {
    e.walls!--;
    e.next = wall.every;
    startWall(e.from!, e.up!);
    /* the next one comes from the other side and has its gap elsewhere */
    e.from! *= -1;
    e.up! *= -1;
  }
  if (e.act > 0) return !((e.walls || 0) > 0);
  if (e.n % 3 === 0 && wallsClear()) {
    e.n++;
    e.walls = wall.count;
    e.next = 0;
    e.from = random() < 0.5 ? -1 : 1;
    e.up = random() < 0.5 ? -1 : 1;
    e.act = wall.every * (wall.count - 1) + wall.warn + (wall.away * 1.4) / wall.v;
    talk(e, texts.rollshelfTalk);
    return false;
  }
  /* walls that have to wait are due next time */
  if (e.n % 3) e.n++;
  for (let i = 0; i < fan.n; i++)
    shoot('file', e.x, e.y, a + (i - (fan.n - 1) / 2) * fan.spread, fan.v, fan.dm);
  sfx('cards');
  e.act = fan.rest;
  return true;
}

/* Scales come off the wings in a fan, every other one points into the gaps of the one before */
function flap(e: Foe, a: number) {
  const { n, spread, v, dm, every } = MOTH.dust;
  const shift = --e.flaps! % 2 ? 0 : 0.5;
  e.next = every;
  for (let i = 0; i < n; i++)
    shoot('wingdust', e.x, e.y, a + (i - (n - 1) / 2 + shift) * spread, v, dm);
  sfx('gust');
}

/* a is the direction to the player, d the distance. Returns direction and speed.
   dusk: how much of the light is gone, from 0 to 1. It only changes what you see, never a rule. */
export function mothMove(e: Foe, a: number, v: number, d: number, dt: number): Course {
  const { swoop, dust, fade } = MOTH;
  const eating = (e.swoops || 0) > 0;
  e.dusk = min(1, max(0, (e.dusk || 0) + (eating ? dt : -dt) / fade));
  if (e.leap) {
    const way = charge(e, a, swoop, dt);
    if (e.leap.left > 0) return way;
    e.leap = --e.swoops! > 0 ? line(swoop) : null;
    if (!e.leap) e.act = swoop.rest;
    return way;
  }
  if (eating) {
    /* first it gets dark, then it sets off */
    if (e.dusk >= 1) e.leap = line(swoop, a);
    return [a, 0];
  }
  if ((e.flaps || 0) > 0 && (e.next! -= dt) <= 0) flap(e, a);
  /* flutters towards the player */
  const way = a + (d > 120 ? sin(e.t * 3) * 0.7 : 0);
  if (e.act > 0) return [way, v];
  if (++e.n % 2) {
    e.swoops = swoop.count;
    talk(e, texts.mothTalk);
    sfx('power');
    return [a, 0];
  }
  e.flaps = dust.flaps;
  e.next = 0;
  e.act = dust.every * (dust.flaps - 1) + dust.rest;
  return [way, v];
}

/* Is o on the strip that the bar q blacks out? */
export function underBar(q: Point, o: Point, r: number) {
  const { length, half } = PRIVACY.bar;
  return abs(o.x - q.x) < length / 2 + r && abs(o.y - q.y) < half + r;
}

function updateBars(dt: number) {
  const { bar } = PRIVACY,
    { p } = game;
  for (const q of game.bars) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) {
      sfx('thud');
      near(q.x, q.y, bar.length / 2, (e) => {
        if (!e.f.boss && underBar(q, e, e.r * 0.5)) hit(e, bar.foeDm, 'privacy');
      });
    }
    if (underBar(q, p, p.r * 0.5)) hurt(bar.dm);
    if (game.state !== 'play') return;
  }
  game.bars = game.bars.filter((q) => q.t > -bar.last);
}

/* The circle lies in the player's aisle, if possible on the side facing away from e and always in reach */
export function startDeadline(e: Foe) {
  const { away, warn } = PRIVACY.deadline,
    { p } = game,
    side = e.x > p.x ? -1 : 1,
    d = rnd(...away),
    y = aisle(p.y),
    x = [side * d, -side * d, side * d * 0.6, -side * d * 0.6]
      .map((q) => p.x + q)
      .find((q) => clearWay(q, y));
  game.deadline = x === undefined ? { x: p.x, y: p.y, t: warn } : { x, y, t: warn };
  sfx('fuse');
}

/* Whoever is in the circle when time is up stays, all others are deleted */
function updateDeadline(dt: number) {
  const q = game.deadline,
    { r, dm, foeDm, range } = PRIVACY.deadline,
    { p } = game;
  if (!q || (q.t -= dt) > 0) return;
  game.deadline = null;
  sfx('boom');
  game.shake = max(game.shake, 8);
  const outside = (o: Point) => hypot(o.x - q.x, o.y - q.y) > r;
  near(q.x, q.y, range, (e) => {
    if (!e.f.boss && outside(e)) hit(e, foeDm, 'privacy');
  });
  if (outside(p)) hurt(dm);
}

/* Returns false while standing still */
export function privacyAttack(e: Foe, dt: number) {
  const { bar, deadline } = PRIVACY,
    { p } = game;
  if ((e.bars || 0) > 0 && (e.next! -= dt) <= 0) {
    /* every other one lies right where the player is */
    const aimed = e.bars!-- % 2;
    e.next = bar.every;
    game.bars.push({
      x: p.x + (aimed ? 0 : (random() < 0.5 ? -1 : 1) * rnd(110, 190)),
      y: p.y + (aimed ? 0 : rnd(-60, 60)),
      t: bar.warn,
    });
  }
  if (e.act > 0) return !((e.bars || 0) > 0 || game.deadline);
  /* bars and deadline wait for the walls of a shelf, see wallsClear */
  if (game.walls.length || game.foes.some((o) => (o.walls || 0) > 0)) {
    e.act = 0.3;
    return true;
  }
  if (++e.n % 2) {
    e.bars = bar.count;
    e.next = 0;
    /* the deadline waits until the last bar is gone, so none can be in the way */
    e.act = bar.every * (bar.count - 1) + bar.warn + bar.last + 0.2;
    talk(e, texts.privacyTalk.bars);
  } else {
    /* there can be a second officer because of stress */
    if (!game.deadline && !game.bars.length) {
      startDeadline(e);
      talk(e, texts.privacyTalk.deadline);
    }
    e.act = deadline.warn + deadline.rest;
  }
  return false;
}

export function updateArchiveBosses(dt: number) {
  updateWalls(dt);
  if (game.state === 'play') updateBars(dt);
  if (game.state === 'play') updateDeadline(dt);
}
