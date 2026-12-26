/* Bosses of the mail room at 12:00 and 15:00: the pneumatic tube and the guard dog. The parcel sorting
   machine is in mailroom.js. */
import { TAU, abs, atan2, cos, floor, hypot, max, min, random, rnd, sin } from '../util.js';
import { DOG, TUBE } from '../data/foes.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { near, shoot } from './combat.js';
import { burst } from './debris.js';
import { solid } from './map.js';

const talk = (e, text) => {
  e.say = text;
  e.sayT = 1.8;
};

/* It disappears into the floor at once. Openings around the player show where it may come out. */
function dive(e) {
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

function emerge(e) {
  const { ring } = TUBE,
    { x, y } = e.holes[floor(random() * e.holes.length)];
  Object.assign(e, { x, y, kx: 0, ky: 0, under: 0, holes: null, up: game.T });
  for (let i = 0; i < ring.n; i++) shoot('capsule', x, y, (i / ring.n) * TAU, ring.v, TUBE.dm);
  burst(x, y, 16, ['#fff', '#c7d0dc', '#ffd94a']);
  sfx('boom');
  game.shake = max(game.shake, 6);
}

/* a is the direction to the player. Returns false while the tube is in the floor. */
export function tubeAttack(e, a, dt) {
  const { fan } = TUBE;
  if (e.under > 0) {
    if ((e.under -= dt) <= 0) emerge(e);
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
function hears(e, o) {
  const a = atan2(o.y - e.y, o.x - e.x) - e.ang;
  return hypot(o.x - e.x, o.y - e.y) < DOG.bark.range && abs(atan2(sin(a), cos(a))) < DOG.bark.half;
}

function bark(e, dt) {
  const { last, push } = DOG.bark,
    { p } = game,
    before = e.bark;
  e.bark -= dt;
  if (e.bark > last) return;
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

/* a is the direction to the player. Returns direction and speed. */
export function dogMove(e, a, v, dt) {
  const { leap } = DOG;
  if (e.tired > 0) {
    e.tired -= dt;
    return [a, 0];
  }
  if (e.leap) {
    const { leap: q } = e,
      waiting = q.t > 0;
    /* the next leap aims anew */
    q.a ??= a;
    q.t -= dt;
    if (q.t > 0) return [q.a, 0];
    if (waiting) sfx('leap');
    /* the last step may only cover what is left of the line */
    const step = min(leap.v * dt, q.left);
    q.left -= step;
    if (q.left <= 0) {
      e.leap = null;
      if (--e.leaps > 0) e.leap = { a: null, t: leap.warn, left: leap.length };
      else {
        e.tired = DOG.tired.last;
        talk(e, texts.dogTalk.tired);
      }
    }
    return [q.a, step / dt];
  }
  if (e.bark > 0) {
    bark(e, dt);
    return [a, 0];
  }
  if (e.act > 0) return [a, v];
  e.n++;
  if (e.n % 2) {
    e.leaps = leap.count;
    e.leap = { a, t: leap.warn, left: leap.length };
    e.act = leap.count * (leap.warn + leap.length / leap.v) + DOG.tired.last + 1.2;
  } else {
    e.ang = a;
    e.bark = DOG.bark.warn + DOG.bark.last;
    e.act = e.bark + 1.4;
  }
  sfx('growl');
  return [a, 0];
}
