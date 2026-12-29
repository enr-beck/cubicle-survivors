/* The coffee machine and the appraisal, which come to the open-plan office at 12:00 and 15:00 in turn with the printer
   and the meeting. Those two and the boss are in behavior.ts. */
import { TAU, abs, cos, floor, hypot, max, random, sin } from '../util.ts';
import { APPRAISAL, COFFEE } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.js';
import { game } from '../state.ts';
import { hit, hurt, near, shoot } from './combat.ts';
import { burst } from './debris.ts';
import { clearWay } from './map.ts';
import type { Body, Foe, Jet, Point } from '../types.ts';

const DROPS = ['#6b3d22', '#c98a4a', '#fff'];

const talk = (e: Foe, text: string) => {
  e.say = text;
  e.sayT = 1.8;
};

/* Does o have its feet in the puddle q? Puddles are flattened circles. */
export const inCoffee = (q: Point, o: Body) =>
  hypot(o.x - q.x, (o.y + o.r * 0.6 - q.y) / COFFEE.puddle.flat) < COFFEE.puddle.r + o.r * 0.3;

/* Where the jet points. During the announcement it waits at the start. */
export const jetAngle = (q: Jet) => q.from + q.dir * TAU * max(0, q.t / COFFEE.jet.last);

/* Does the jet of e hit o? r is how much of o counts */
export function inJet(e: Foe, o: Point, r: number) {
  const a = jetAngle(e.jet!),
    x = o.x - e.x,
    y = o.y - e.y,
    along = x * cos(a) + y * sin(a);
  return (
    along > 0 && along < COFFEE.jet.length + r && abs(y * cos(a) - x * sin(a)) < COFFEE.jet.half + r
  );
}

/* Portions of coffee: announced, then they splash down and stay hot for a while */
export function updateCoffee(dt: number) {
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

function updateJet(e: Foe, dt: number) {
  const { last, length, dm, foeDm, push } = COFFEE.jet,
    { p } = game,
    q = e.jet!,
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
export function coffeeAttack(e: Foe, a: number, dt: number) {
  const { puddle, jet } = COFFEE,
    { p } = game;
  if ((e.pour || 0) > 0 && (e.next! -= dt) <= 0) {
    /* in turn at the player's feet and ahead of them, so that walking straight on does not always help */
    const ahead = e.pour!-- % 2 ? 0 : puddle.ahead;
    e.next = puddle.every;
    game.brews.push({
      x: p.x + p.dx * ahead,
      y: p.y + p.r * 0.6 + p.dy * ahead,
      t: puddle.warn,
      from: { x: e.x, y: e.y },
    });
  }
  if (e.jet) updateJet(e, dt);
  if (e.act > 0) return !((e.pour || 0) > 0 || e.jet);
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

/* Is o in the field q? r is how much of o has to be inside */
export const inField = (q: Point, o: Point, r = 0) =>
  abs(o.x - q.x) < APPRAISAL.question.w - r && abs(o.y - q.y) < APPRAISAL.question.h - r;

/* Two places in reach of the player that don't overlap, side by side if possible, because that leaves room for the
   question above them. e must not stand on them. */
function findFields(e: Foe) {
  const { away, w, h } = APPRAISAL.question,
    { p } = game,
    spots = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * TAU,
        far = away * (abs(sin(a)) > 0.9 ? 0.8 : 1);
      return { x: p.x + cos(a) * far, y: p.y + sin(a) * far };
    }).filter((q) => clearWay(q.x, q.y));
  let best = null,
    most = 0;
  for (const [i, q] of spots.entries())
    for (const o of spots.slice(i + 1)) {
      const x = abs(q.x - o.x),
        y = abs(q.y - o.y);
      if (x < w * 2 + 12 && y < h * 2 + 12) continue;
      let score = 999 + x * 1.6 - y;
      for (const f of [q, o])
        if (abs(f.x - e.x) < w + e.r && abs(f.y - e.y) < h + e.r) score *= 0.4;
      if (score > most) [best, most] = [[q, o], score];
    }
  return best;
}

/* The question is only remembered by its number, its text is in texts.appraisal */
export function ask(e: Foe) {
  const fields = findFields(e);
  if (!fields) return false;
  const n = texts.appraisal.length;
  /* never the same one twice in a row */
  e.asked =
    e.asked === undefined ? floor(random() * n) : (e.asked + 1 + floor(random() * (n - 1))) % n;
  game.question = {
    by: e,
    i: e.asked,
    x: game.p.x,
    y: game.p.y,
    t: APPRAISAL.question.warn,
    fields,
    right: random() < 0.5 ? 0 : 1,
  };
  sfx('ding');
  return true;
}

/* Only whoever is in the field with the right answer when time is up gets away with it */
export function updateQuestion(dt: number) {
  const q = game.question,
    { last, w, dm, foeDm, r, push } = APPRAISAL.question,
    { p } = game;
  if (!q) return;
  const before = q.t;
  q.t -= dt;
  if (q.t <= -last) game.question = null;
  if (before <= 0 || q.t > 0) return;
  const right = q.fields[q.right]!,
    wrong = q.fields[1 - q.right]!;
  q.passed = inField(right, p);
  near(wrong.x, wrong.y, w, (e) => {
    if (!e.f.boss && inField(wrong, e)) hit(e, foeDm, 'appraisal');
  });
  if (q.passed) {
    near(p.x, p.y, r, (e) => {
      const l = hypot(e.x - p.x, e.y - p.y) || 1;
      if (!e.f.boss && l < r)
        hit(e, foeDm, 'appraisal', ((e.x - p.x) / l) * push, ((e.y - p.y) / l) * push);
    });
    q.by.tired = APPRAISAL.speechless;
    q.by.act += APPRAISAL.speechless;
    talk(q.by, texts.appraisalTalk.speechless);
    sfx('coin');
    burst(right.x, right.y, 12, ['#8ff0a8', '#ffd94a', '#fff']);
  } else {
    sfx('stamp');
    game.shake = max(game.shake, 7);
    hurt(dm);
  }
}

/* a is the direction to the player. Returns false while it stands still. */
export function appraisalAttack(e: Foe, a: number, dt: number) {
  const { question, fan, ring } = APPRAISAL;
  if ((e.tired || 0) > 0) {
    e.tired! -= dt;
    return false;
  }
  if ((e.volleys || 0) > 0 && (e.next! -= dt) <= 0) {
    const { n, spread, every, v, dm } = e.marks!,
      /* the next ring points into the gaps of the one before */
      shift = --e.volleys! % 2 ? 0.5 : 0;
    e.next = every;
    for (let i = 0; i < n; i++)
      shoot(
        'mark',
        e.x,
        e.y,
        a + (spread ? (i - (n - 1) / 2) * spread : ((i + shift) / n) * TAU),
        v,
        dm,
      );
    sfx('cards');
  }
  if (e.act > 0) return game.question?.by !== e && !((e.volleys || 0) > 0);
  /* there can be a second one because of stress, but only one question at a time */
  if (++e.n % 3 === 1 && !game.question && ask(e)) {
    e.act = question.warn + question.rest;
    return false;
  }
  e.marks = e.n % 3 === 2 ? fan : ring;
  e.volleys = e.marks.count;
  e.next = 0;
  e.act = e.marks.every * (e.marks.count - 1) + e.marks.rest;
  talk(e, texts.appraisalTalk.marks);
  return false;
}
