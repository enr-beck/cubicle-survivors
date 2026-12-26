/* The coffee machine, which comes to the open-plan office at 12:00 in turn with the printer. The printer,
   the meeting and the boss are in behavior.js. */
import { TAU, abs, cos, hypot, max, sin } from '../util.js';
import { COFFEE } from '../data/foes.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { hit, hurt, near } from './combat.js';
import { burst } from './debris.js';

const DROPS = ['#6b3d22', '#c98a4a', '#fff'];

const talk = (e, text) => {
  e.say = text;
  e.sayT = 1.8;
};

/* Does o have its feet in the puddle q? Puddles are flattened circles. */
export const inCoffee = (q, o) =>
  hypot(o.x - q.x, (o.y + o.r * 0.6 - q.y) / COFFEE.puddle.flat) < COFFEE.puddle.r + o.r * 0.3;

/* Where the jet points. During the announcement it waits at the start. */
export const jetAngle = (q) => q.from + q.dir * TAU * max(0, q.t / COFFEE.jet.last);

/* Does the jet of e hit o? r is how much of o counts */
export function inJet(e, o, r) {
  const a = jetAngle(e.jet),
    x = o.x - e.x,
    y = o.y - e.y,
    along = x * cos(a) + y * sin(a);
  return (
    along > 0 && along < COFFEE.jet.length + r && abs(y * cos(a) - x * sin(a)) < COFFEE.jet.half + r
  );
}

/* Portions of coffee: announced, then they splash down and stay hot for a while */
export function updateCoffee(dt) {
  const { r, last, splash, foeDm, dm } = COFFEE.puddle,
    { p } = game;
  for (const q of game.brews) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    const landed = before > 0;
    if (landed) {
      sfx('splash');
      burst(q.x, q.y, 8, DROPS);
      near(q.x, q.y, r, (e) => {
        if (!e.f.boss && !e.f.fly && inCoffee(q, e)) hit(e, foeDm, 'coffeemaker');
      });
    }
    if (inCoffee(q, p)) hurt(landed ? splash : dm);
    if (game.state !== 'play') return;
  }
  game.brews = game.brews.filter((q) => q.t > -last);
}

function updateJet(e, dt) {
  const { last, length, dm, foeDm, push } = COFFEE.jet,
    { p } = game,
    q = e.jet,
    before = q.t;
  q.t += dt;
  if (q.t < 0) return;
  if (q.t >= last) {
    e.jet = null;
    return;
  }
  if (before < 0) sfx('jet');
  near(e.x, e.y, length, (o) => {
    if (o.f.boss || q.hits.has(o) || !inJet(e, o, o.r * 0.5)) return;
    q.hits.add(o);
    const l = hypot(o.x - e.x, o.y - e.y) || 1;
    hit(o, foeDm, 'coffeemaker', ((o.x - e.x) / l) * push, ((o.y - e.y) / l) * push);
  });
  if (inJet(e, p, p.r * 0.5)) hurt(dm);
}

/* a is the direction to the player. Returns false while it stands still. */
export function coffeeAttack(e, a, dt) {
  const { puddle, jet } = COFFEE,
    { p } = game;
  if (e.pour > 0 && (e.next -= dt) <= 0) {
    /* in turn at the player's feet and ahead of them, so that walking straight on does not always help */
    const ahead = e.pour-- % 2 ? 0 : puddle.ahead;
    e.next = puddle.every;
    game.brews.push({
      x: p.x + p.dx * ahead,
      y: p.y + p.r * 0.6 + p.dy * ahead,
      t: puddle.warn,
      from: { x: e.x, y: e.y },
    });
  }
  if (e.jet) updateJet(e, dt);
  if (e.act > 0) return !(e.pour > 0 || e.jet);
  if (++e.n % 2) {
    e.pour = puddle.count;
    e.next = 0;
    e.act = puddle.every * (puddle.count - 1) + puddle.warn + puddle.rest;
    talk(e, texts.coffeeTalk.pour);
    sfx('rattle');
  } else {
    /* one time clockwise, one time the other way round */
    const dir = e.side * (e.n % 4 ? 1 : -1);
    e.jet = { from: a - dir * jet.lead, dir, t: -jet.warn, hits: new Set() };
    e.act = jet.warn + jet.last + jet.rest;
    talk(e, texts.coffeeTalk.jet);
    sfx('rattle');
  }
  return false;
}
