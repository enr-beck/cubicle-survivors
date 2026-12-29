/* Attacks of the bosses in the server room: server cabinet, cable tangle and hacker. */
import { PI, TAU, abs, atan2, max, sin, cos, rnd } from '../util.ts';
import { TANGLE } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.js';
import { game } from '../state.ts';
import { solid, SURGE } from './map.ts';
import { hit, hurt, near, spawn, shoot } from './combat.ts';
import { burst } from './debris.ts';
import type { Foe, Point } from '../types.ts';

/* How long the hacker announces the swapped controls and how long they then last, in seconds */
export const SWAP = { warn: 1.6, last: 2.6 };
/* How long you can see where the hacker is about to appear */
const TELEPORT = 1;

const talk = (e: Foe, text: string) => {
  e.say = text;
  e.sayT = 1.8;
};

/* seven projectiles fanned out in the direction a */
const fan = (k: string, e: Foe, a: number, v: number, dm: number) => {
  for (let i = -3; i < 4; i++) shoot(k, e.x, e.y, a + i * 0.19, v, dm);
};

/* a is the direction to the player. */
export function cabinetAttack(e: Foe, a: number) {
  if (e.act > 0) return;
  e.n++;
  e.act = 2.1;
  const m = e.n % 3;
  /* With a second cabinet around, only one switches its cables on at a time */
  if (m === 1 && game.surge) e.act = 0.6;
  else if (m === 1) {
    /* Its own cables in a star, one of them aimed at the player. All cables in the room come on too. */
    const cables = Array.from({ length: 6 }, (_, i) => {
      const c = cos(a + (i / 6) * TAU),
        s = sin(a + (i / 6) * TAU);
      return {
        x1: e.x + c * 40,
        y1: e.y + s * 40,
        x2: e.x + c * 340,
        y2: e.y + s * 340,
        ph: i,
        own: true,
      };
    });
    game.surge = { by: e, from: game.T, cables };
    /* the next attack comes while the cables are still live */
    e.act = SURGE.warn + 0.4;
    talk(e, texts.surge);
    sfx('power');
  } else if (m === 2) {
    for (let i = 0; i < 6; i++) spawn('error', e.x + rnd(-70, 70), e.y + rnd(-40, 40));
    fan('popup', e, a, 215, 12);
  } else for (let i = 0; i < 16; i++) shoot('popup', e.x, e.y, a + (i / 16) * TAU, 150, 12);
}

/* Is o on the line of the arm q? r is how much of o counts */
export function underArm(q: Point & { a: number }, o: Point, r: number) {
  const { length, half } = TANGLE.arm,
    x = o.x - q.x,
    y = o.y - q.y,
    along = x * cos(q.a) + y * sin(q.a);
  return along > 0 && along < length + r && abs(y * cos(q.a) - x * sin(q.a)) < half + r;
}

/* Arms lie still on the floor during the announcement, then they lash out once */
export function updateArms(dt: number) {
  const { last, length, dm, foeDm, hold } = TANGLE.arm,
    { p } = game;
  p.tied = max(0, p.tied - dt);
  for (const q of game.arms) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) {
      sfx('whip');
      near(q.x, q.y, length, (e) => {
        if (e.f.boss || e.f.fly || !underArm(q, e, e.r * 0.5)) return;
        e.slow = max(e.slow, hold);
        hit(e, foeDm, 'tangle');
      });
    }
    /* whoever is already tied up is not hit by the next arm as well */
    if (q.hit || p.tied > 0 || p.inv > 0 || !underArm(q, p, p.r * 0.5)) continue;
    q.hit = true;
    p.tied = hold;
    sfx('clamp');
    hurt(dm);
    if (game.state !== 'play') return;
  }
  game.arms = game.arms.filter((q) => q.t > -last);
}

const reachOut = (e: Foe, a: number) =>
  game.arms.push({ x: e.x, y: e.y, a, t: TANGLE.arm.warn, ph: rnd(0, 6) });

/* a is the direction to the player. Returns false while the tangle stands still to lash out. */
export function tangleAttack(e: Foe, a: number, dt: number) {
  const { arm, whip, star } = TANGLE,
    { p } = game;
  if ((e.whips || 0) > 0 && (e.next! -= dt) <= 0) {
    /* in turn at the player and ahead of them, so that walking straight on does not always help */
    const ahead = e.whips!-- % 2 ? whip.ahead : 0;
    e.next = whip.every;
    reachOut(e, atan2(p.y + p.dy * ahead - e.y, p.x + p.dx * ahead - e.x));
  }
  if ((e.stars || 0) > 0 && (e.next! -= dt) <= 0) {
    e.next = star.every;
    for (let i = 0; i < star.arms; i++) reachOut(e, e.ang! + (i / star.arms) * TAU);
    e.ang! += PI / star.arms;
    e.stars!--;
  }
  if (e.act > 0) return e.act < e.rest!;
  e.next = 0;
  if (++e.n % 2) {
    e.whips = whip.count;
    e.rest = whip.rest;
    e.act = whip.every * (whip.count - 1) + arm.warn + arm.last + whip.rest;
    talk(e, texts.tangleTalk.whip);
  } else {
    e.stars = star.count;
    e.ang = a;
    e.rest = star.rest;
    e.act = star.every * (star.count - 1) + arm.warn + arm.last + star.rest;
    talk(e, texts.tangleTalk.star);
  }
  sfx('rattle');
  return false;
}

/* Returns false while the hacker stands still. */
export function hackerAttack(e: Foe, a: number, dt: number) {
  if (e.port) {
    e.port.t -= dt;
    if (e.port.t > 0) return false;
    const colors = ['#8ff0a8', '#2f9e5b', '#1f1a24'];
    burst(e.x, e.y, 18, colors);
    e.x = e.port.x;
    e.y = e.port.y;
    e.port = null;
    burst(e.x, e.y, 18, colors);
    for (let i = 0; i < 18; i++) shoot('bit', e.x, e.y, (i / 18) * TAU, 165, 12);
    sfx('boom');
    game.shake = max(game.shake, 6);
  }
  if (game.swap?.by === e) return false;
  if (e.act > 0) return true;
  e.n++;
  e.act = 2.1;
  const m = e.n % 3;
  if (m === 1) {
    const w = rnd(0, TAU),
      q = { x: game.p.x + cos(w) * 190, y: game.p.y + sin(w) * 190, r: e.r };
    solid(q);
    e.port = { x: q.x, y: q.y, t: TELEPORT, n: TELEPORT };
    e.act += TELEPORT;
    sfx('power');
  } else if (m === 2) {
    /* there can be two hackers in overtime, but the controls are only swapped once */
    if (!game.swap) {
      game.swap = { by: e, warn: SWAP.warn, t: SWAP.last };
      e.act = SWAP.warn + SWAP.last + 0.4;
      talk(e, texts.hackerTalk);
      sfx('siren');
    }
  } else {
    for (let i = 0; i < 6; i++) spawn('mail', e.x + rnd(-70, 70), e.y + rnd(-40, 40));
    fan('bit', e, a, 210, 12);
  }
  return true;
}

export function updateSwap(dt: number) {
  const q = game.swap;
  if (!q) return;
  if (q.warn > 0) q.warn -= dt;
  else if ((q.t -= dt) <= 0) game.swap = null;
}
