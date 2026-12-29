/* Canteen: slippery soup, rolling trays and the attacks of the head cook. */
import { TAU, PI, abs, floor, hypot, min, max, sin, cos, atan2, clamp, rnd } from '../util.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { CS, props } from './map.ts';
import { toSegment } from './executive.ts';
import { near, hit, hurt, shoot, puddle } from './combat.ts';
import { burst } from './debris.ts';
import type { Body, Foe, Player, Tray } from '../types.ts';

/* grip: how fast the player changes direction in soup, the smaller, the more slippery.
   Enemies slide straight ahead for at most last seconds, faster by the factor speed. */
const SLIP = { grip: 1.7, speed: 1.25, last: 1.2 };
/* A tray waits, clatters for warn seconds and then rolls along its lane, back and forth in turn. */
export const TRAY = { every: 7, warn: 1.3, speed: 430, r: 24, dm: 6, foeDm: 22 };
/* Ladle strike: radius and warning in seconds */
export const LADLE = { r: 80, warn: 1, dm: 18 };
/* Soup wave: speed, largest radius, half the thickness, number and half the width of the gaps (in radians) */
export const SURF = { v: 190, R: 560, thick: 13, gaps: 4, gap: 0.36, dm: 14 };

/* Puddles are flattened circles */
const within = (q: Body, x: number, y: number) => hypot(x - q.x, (y - q.y) / 0.68) < q.r;

/* Half the width of the skid marks of the company car */
export const SKID = 30;

/* Is o standing in soup or on skid marks with its feet? Fixed puddles always lie completely within their chunk. */
export function inSoup(o: Body) {
  const y = o.y + o.r * 0.6,
    { soup } = props(floor(o.x / CS + 0.5), floor(y / CS + 0.5));
  return (
    !!soup?.some((q) => within(q, o.x, y)) ||
    game.soup.some((q) => within(q, o.x, y)) ||
    game.skids.some((q) => toSegment({ x: o.x, y }, [q.x1, q.y1], [q.x2, q.y2]) < SKID)
  );
}

/* Velocity of the player: in soup it only changes slowly, otherwise the target applies immediately. */
export function glide(p: Player, vx: number, vy: number, dt: number): [number, number] {
  if (!inSoup(p)) {
    p.glide = null;
    return [vx, vy];
  }
  const q = (p.glide ??= { x: vx, y: vy }),
    k = min(1, SLIP.grip * dt);
  q.x += (vx - q.x) * k;
  q.y += (vy - q.y) * k;
  return [q.x, q.y];
}

/* Direction and speed of an enemy in soup */
export function slip(e: Foe, a: number, v: number, dt: number): [number, number] {
  if (!inSoup(e)) {
    e.slip = null;
    return [a, v];
  }
  e.slip ??= { a, t: SLIP.last };
  e.slip.t -= dt;
  return e.slip.t > 0 && v > 0 ? [e.slip.a, v * SLIP.speed] : [a, v];
}

/* Where is the tray of lane q? pass counts the trips, dir is the direction. */
export function trayAt(q: Tray) {
  const t = (game.T + q.ph) / TRAY.every,
    pass = floor(t),
    dir = pass % 2 ? -1 : 1,
    roll = (q.x2 - q.x1) / TRAY.speed,
    s = (t - pass) * TRAY.every - (TRAY.every - TRAY.warn - roll),
    way = clamp((s - TRAY.warn) / roll, 0, 1);
  return {
    pass,
    dir,
    state: s < 0 ? 0 : s < TRAY.warn ? 1 : 2,
    x: dir > 0 ? q.x1 + (q.x2 - q.x1) * way : q.x2 - (q.x2 - q.x1) * way,
    y: q.y,
  };
}

function updateTrays(dt: number) {
  const cx = floor(game.p.x / CS + 0.5),
    cy = floor(game.p.y / CS + 0.5);
  for (let i = -3; i < 3; i++)
    for (let j = -2; j < 3; j++)
      for (const q of props(cx + i, cy + j).trays || []) {
        const o = trayAt(q),
          { p } = game;
        if (o.state === 1 && abs(q.y - p.y) < 260 && p.x > q.x1 - 200 && p.x < q.x2 + 200)
          sfx('rattle');
        if (o.state < 2) continue;
        if (!p.roll && hypot(p.x - o.x, p.y - o.y) < p.r + TRAY.r) {
          /* The tray carries the player along and pushes them aside, damage is dealt once per trip. */
          p.x += o.dir * TRAY.speed * 0.8 * dt;
          p.y += (p.y < o.y ? -1 : 1) * 150 * dt;
          const id = [q.x1, q.y, o.pass].join();
          if (p.tray !== id) {
            p.tray = id;
            hurt(TRAY.dm);
            if (game.state !== 'play') return;
          }
        }
        near(o.x, o.y, TRAY.r + 20, (e) => {
          if (e.f.fly || e.f.boss || (e.trayUntil || 0) > game.T) return;
          if (hypot(e.x - o.x, e.y - o.y) > e.r + TRAY.r) return;
          e.trayUntil = game.T + 0.5;
          hit(e, TRAY.foeDm, 'tray', o.dir * 420, (e.y < o.y ? -1 : 1) * 200);
        });
      }
}

function updateLadles(dt: number) {
  for (const q of game.ladles) {
    q.t -= dt;
    if (q.t > 0) continue;
    puddle(q.x, q.y, LADLE.r * 0.9, 6);
    burst(q.x, q.y, 14, ['#a9c653', '#7f9c34', '#ff8a3c']);
    sfx('splash');
    game.shake = max(game.shake, 6);
    if (within({ ...q, r: LADLE.r }, game.p.x, game.p.y + 8)) hurt(LADLE.dm);
    if (game.state !== 'play') return;
  }
  game.ladles = game.ladles.filter((q) => q.t > 0);
}

/* Is the direction a inside a gap of the wave? */
export const inGap = (w: { a: number }, a: number) => {
  const part = TAU / SURF.gaps,
    q = (((a - w.a) % part) + part) % part;
  return min(q, part - q) < SURF.gap;
};

function updateSurf(dt: number) {
  for (const w of game.surf) {
    w.r += SURF.v * dt;
    const dx = game.p.x - w.x,
      dy = game.p.y - w.y;
    if (w.hit || abs(hypot(dx, dy) - w.r) > SURF.thick + game.p.r * 0.5) continue;
    if (inGap(w, atan2(dy, dx))) continue;
    w.hit = true;
    hurt(SURF.dm);
    if (game.state !== 'play') return;
  }
  /* When it runs out, soup stays on the floor between the gaps */
  for (const w of game.surf)
    if (!w.spilt && w.r > 230) {
      w.spilt = true;
      for (let i = 0; i < SURF.gaps; i++) {
        const a = w.a + ((i + 0.5) / SURF.gaps) * TAU;
        puddle(w.x + cos(a) * 230, w.y + sin(a) * 230, 58, 5);
      }
    }
  game.surf = game.surf.filter((w) => w.r < SURF.R);
}

export function updateCanteen(dt: number) {
  for (const q of game.soup) q.t -= dt;
  game.soup = game.soup.filter((q) => q.t > 0);
  for (const f of [updateTrays, updateLadles, updateSurf]) {
    f(dt);
    if (game.state !== 'play') return;
  }
}

/* a is the direction to the player. */
export function cookAttack(e: Foe, a: number, dt: number) {
  /* Ladle strike: several times in a row at the spot where the player is right now */
  if ((e.serve || 0) > 0 && (e.next! -= dt) <= 0) {
    e.serve!--;
    e.next = 0.55;
    game.ladles.push({ x: game.p.x, y: game.p.y + 8, t: LADLE.warn });
  }
  if (e.act > 0) return;
  e.n++;
  const m = e.n % 3;
  if (m === 1) {
    e.serve = 4;
    e.next = 0;
    e.act = 3;
    e.say = texts.cookTalk.ladle;
  } else if (m === 2) {
    /* The next gap is diagonally next to the player, sometimes left, sometimes right */
    game.surf.push({ x: e.x, y: e.y, r: e.r, a: a + (rnd(0, 1) < 0.5 ? -1 : 1) * 0.6 });
    e.act = 2.6;
    e.say = texts.cookTalk.wave;
    sfx('splash');
  } else {
    for (let i = 0; i < 18; i++) shoot('dumpling', e.x, e.y, a + (i / 18) * TAU, 165, 13);
    for (let i = -2; i < 3; i++) shoot('dumpling', e.x, e.y, a + (i * PI) / 14, 235, 13);
    e.act = 2.4;
    e.say = texts.cookTalk.dumplings;
  }
  e.sayT = 1.8;
}
