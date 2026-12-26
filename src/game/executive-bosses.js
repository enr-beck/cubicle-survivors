/* Bosses of the executive floor at 12:00 and 15:00: the paper shredder and the supervisory board in its
   golf cart. The executive board is in board.js. */
import { TAU, PI, abs, atan2, cos, hypot, max, min, rnd, sin } from '../util.js';
import { GOLF, SHRED } from '../data/foes.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { gem, hit, near, shoot } from './combat.js';
import { burst } from './debris.js';
import { solid } from './map.js';

const talk = (e, text) => {
  e.say = text;
  e.sayT = 1.8;
};

/* Moves o towards e, never past it. Returns the distance that is left. */
function draw(e, o, speed, dt) {
  const x = e.x - o.x,
    y = e.y - o.y,
    d = hypot(x, y) || 1,
    l = min(d, speed * dt);
  o.x += (x / d) * l;
  o.y += (y / d) * l;
  return d - l;
}

/* The closer, the stronger, but the player can always walk away from it */
const pull = (d, speed) => (d < SHRED.r ? speed * (1 - (0.7 * d) / SHRED.r) : 0);

function suck(e, dt) {
  const { p } = game,
    distance = (o) => hypot(o.x - e.x, o.y - e.y);
  if (!p.door && !p.roll) {
    draw(e, p, pull(distance(p), SHRED.player), dt);
    solid(p);
  }
  near(e.x, e.y, SHRED.r, (o) => {
    if (o.f.boss) return;
    if (draw(e, o, pull(distance(o), SHRED.foes), dt) < e.r) hit(o, o.hp * 100, 'shredder');
  });
  for (const q of game.gems) {
    /* XP on its way to the player stays theirs */
    if (!q.v || q.go || q.dead || q.fly > 0) continue;
    if (draw(e, q, pull(distance(q), SHRED.gems), dt) > e.r * 0.8) continue;
    q.dead = 1;
    e.belly.push(q);
  }
}

/* Everything it has swallowed flies back out. If it is defeated before, see die in combat.js. */
function giveBack(e) {
  for (const { v, safe } of e.belly || []) {
    const o = gem(e.x, e.y, v, safe),
      a = rnd(0, TAU),
      speed = rnd(180, 460);
    if (o) Object.assign(o, { fly: 0.45, vx: cos(a) * speed, vy: sin(a) * speed });
  }
  e.belly = [];
}

/* a is the direction to the player. Returns false while the shredder stands still to suck. */
export function shredderAttack(e, a, dt) {
  e.belly ||= [];
  if (e.suck > 0) {
    const before = e.suck;
    e.suck -= dt;
    if (e.suck > SHRED.last) return false;
    if (before > SHRED.last) sfx('suck');
    if (e.suck > 0) {
      suck(e, dt);
      return false;
    }
    giveBack(e);
    burst(e.x, e.y, 26, ['#fff', '#fbf6e9', '#ffd94a', '#ff9dae']);
    sfx('boom');
    game.shake = max(game.shake, 6);
    return true;
  }
  if (e.act > 0) return true;
  e.n++;
  if (e.n % 2) {
    for (let i = -3; i < 4; i++) shoot('strip', e.x, e.y, a + i * 0.19, 200, 9);
    e.act = 1.8;
  } else {
    e.suck = SHRED.warn + SHRED.last;
    e.act = e.suck + 1.4;
    talk(e, texts.shredderTalk);
    sfx('rattle');
  }
  return true;
}

/* Directions of the balls for the next stroke, fixed as soon as the cart stops */
export const teeAngles = (e) =>
  Array.from({ length: GOLF.balls }, (_, i) => e.ang + (i - (GOLF.balls - 1) / 2) * GOLF.spread);

/* Vehicles only steer slowly by turn radians per second, so they drive past the player in wide curves. a is the direction
   to the player, d the distance, closer than pass they keep going and turn around further away. Returns the direction. */
export function steer(e, a, d, turn, pass, dt) {
  e.heading ??= a;
  const w = atan2(sin(a - e.heading), cos(a - e.heading)),
    rate = turn * (d < pass && abs(w) > PI / 3 ? 0.3 : 1) * dt;
  return (e.heading += max(-rate, min(rate, w)));
}

/* Whoever is in the way of a vehicle gets hit and thrown aside */
export function runOver(e, dm, src) {
  near(e.x, e.y, e.r, (o) => {
    if (o.f.boss || o.ranOver > game.T || hypot(o.x - e.x, o.y - e.y) > e.r + o.r) return;
    o.ranOver = game.T + 0.8;
    const w = atan2(o.y - e.y, o.x - e.x);
    hit(o, dm, src, cos(w) * 380, sin(w) * 380);
  });
}

/* Returns direction and speed. */
export function golfMove(e, a, v, d, dt) {
  e.heading ??= a;
  if (e.tee > 0) {
    if ((e.tee -= dt) > 0) return [e.heading, 0];
    for (const w of teeAngles(e)) {
      shoot('ball', e.x, e.y, w, GOLF.speed, GOLF.dm);
      Object.assign(game.bad.at(-1), { bounce: 1, t: 6 });
    }
    sfx('tee');
    return [e.heading, 0];
  }
  if (e.act <= 0) {
    e.tee = GOLF.warn;
    e.ang = a;
    e.act = GOLF.warn + GOLF.every;
    talk(e, texts.golfTalk);
    return [e.heading, 0];
  }
  runOver(e, GOLF.foeDm, 'golfcart');
  return [steer(e, a, d, GOLF.turn, GOLF.pass, dt), v];
}
