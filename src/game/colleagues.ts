/* Colleagues with a behaviour of their own: most get in the way through their position. */
import { abs, atan2, cos, hypot, round, sin, max, min, pick, rnd, PI, TAU } from '../util.ts';
import { SNEEZE, GAZE, RACE, AUDIT, COUNCIL, TREAT, TAPE, JUMP } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game, mealFactor, working } from '../state.ts';
import { near, hit, hurt, txt, vigor } from './combat.ts';
import { burst } from './debris.ts';
import { furnitureAt, solid } from './map.ts';
import type { Course, Foe } from '../types.ts';

/* Shortest way from the angle b to the angle a, from -PI to PI */
const between = (a: number, b: number) => ((((a - b + PI) % TAU) + TAU) % TAU) - PI;

function speak(e: Foe, words: string, last: number) {
  e.say = words;
  e.sayT = last;
}

/* Where the cloud forms when e sneezes in its direction ang */
export const cloudSpot = (e: Foe) => ({
  x: e.x + cos(e.ang!) * SNEEZE.ahead,
  y: e.y + sin(e.ang!) * SNEEZE.ahead,
});

/* The colleague with a cold takes a breath, which fixes her direction. Then she sneezes.
   a and d are the direction and distance to the player. Returns whether she is standing still. */
export function sneeze(e: Foe, a: number, d: number) {
  if (e.act > 0) return e.inhale;
  if (e.inhale) {
    e.inhale = false;
    e.act = SNEEZE.every;
    game.clouds.push({ ...cloudSpot(e), t: SNEEZE.last, by: e });
    e.say = texts.sneeze.out;
    e.sayT = 0.9;
    sfx('sneeze');
  } else if (d < SNEEZE.range) {
    e.inhale = true;
    e.ang = a;
    e.act = SNEEZE.warn;
    e.say = texts.sneeze.warn;
    e.sayT = SNEEZE.warn;
  }
  return e.inhale;
}

/* Clouds hurt the player and all enemies except bosses and the one who sneezed. */
export function updateClouds(dt: number) {
  for (const q of game.clouds) {
    q.t -= dt;
    if (hypot(game.p.x - q.x, game.p.y - q.y) < SNEEZE.r) hurt(SNEEZE.dm * vigor(q.by));
    if (game.state !== 'play') return;
    near(q.x, q.y, SNEEZE.r, (e) => {
      if (e === q.by || e.f.boss || (e.coughUntil || 0) > game.T) return;
      if (hypot(e.x - q.x, e.y - q.y) > SNEEZE.r) return;
      e.coughUntil = game.T + SNEEZE.tick;
      hit(e, SNEEZE.foeDm, 'cloud');
    });
  }
  game.clouds = game.clouds.filter((q) => q.t > 0);
}

/* The micromanager only turns her gaze slowly towards the player, so you can walk around her.
   During a fire alarm and power cut she does not look. */
export function watch(e: Foe, a: number, d: number, dt: number) {
  e.gaze ??= a;
  const turn = between(a, e.gaze);
  e.gaze += max(-GAZE.turn * dt, min(GAZE.turn * dt, turn));
  e.sees = !game.ev && d < GAZE.range && abs(turn) < GAZE.half;
  if (!e.sees) return;
  game.p.watched = 0.12;
  if (!((e.sayT || 0) > 0) && e.t > (e.talk || 0)) {
    e.say = pick(texts.micromanagerTalk);
    e.sayT = 2;
    e.talk = e.t + 6;
  }
}

/* The swivel chair racer rolls back to take a run-up, which fixes the line, and then races along it. Whoever is confused
   or running from the fire alarm loses their momentum. heading is only for the drawing. Returns direction and speed. */
export function race(e: Foe, a: number, v: number, d: number, dt: number): Course {
  if (game.ev?.k === 'fire' || (e.confused || 0) > 0 || working('retiree') || working('lead')) {
    e.windup = e.race = e.dizzy = 0;
    e.heading = undefined;
    return [a, v];
  }
  if ((e.windup || 0) > 0) {
    if ((e.windup! -= dt) <= 0) {
      e.race = RACE.last;
      sfx('roll');
    }
    return [e.ang! + PI, RACE.back];
  }
  if (typeof e.race === 'number' && e.race > 0) {
    if ((e.race -= dt) <= 0) {
      e.dizzy = RACE.rest;
      e.heading = undefined;
    }
    return [e.ang!, RACE.v];
  }
  if ((e.dizzy || 0) > 0) {
    e.dizzy! -= dt;
    return [a, 0];
  }
  if (e.act > 0 || d > RACE.near) return [a, v];
  e.windup = RACE.warn;
  e.ang = e.heading = a;
  speak(e, pick(texts.racerTalk), RACE.warn);
  return [a, 0];
}

/* x and y: how far the furniture has pushed the racer away, this is where they bounce off to */
export function bounceRacer(e: Foe, x: number, y: number) {
  const l = hypot(x, y);
  if (!l) return;
  const u = x / l,
    w = y / l,
    into = cos(e.ang!) * u + sin(e.ang!) * w;
  if (into >= 0) return;
  e.ang = e.heading = atan2(sin(e.ang!) - 2 * into * w, cos(e.ang!) - 2 * into * u);
}

/* The tax auditor only turns the shield slowly towards the player, so you can get behind it */
export function turnShield(e: Foe, a: number, dt: number) {
  e.shield ??= a;
  if ((e.confused || 0) > 0) return;
  const step = AUDIT.turn * dt;
  e.shield += max(-step, min(step, between(a, e.shield)));
}

/* Everyone near the works council member is covered, see hit() in combat.ts */
export const protect = (e: Foe) =>
  near(e.x, e.y, COUNCIL.r, (o) => {
    if (o.f.boss || o === e || hypot(o.x - e.x, o.y - e.y) > COUNCIL.r) return;
    o.covered = 0.2;
  });

/* The birthday colleague puts a piece of cake on the floor next to them */
export function handOut(e: Foe) {
  if (e.act > 0 || e.n >= TREAT.count) return;
  e.n++;
  e.act = TREAT.every;
  const a = rnd(0, TAU),
    q = { x: e.x + cos(a) * 60, y: e.y + sin(a) * 60, r: 16, t: TREAT.last };
  solid(q);
  game.treats.push(q);
  speak(e, pick(texts.birthdayTalk), 1.6);
}

/* Whoever is first gets something out of the cake */
export function updateTreats(dt: number) {
  const { p } = game;
  for (const q of game.treats) {
    q.t -= dt;
    if (hypot(p.x - q.x, p.y - q.y) < p.r + q.r) {
      q.t = 0;
      const heal = TREAT.bite * mealFactor();
      p.hp = min(p.mh, p.hp + heal);
      txt(p.x, p.y - 44, '+' + max(1, round(heal)), '#a8f0a0', 22);
      sfx('munch');
    } else if (q.t <= 0) {
      burst(q.x, q.y, 12, ['#ff9dae', '#fbf6e9', '#8ff0a8']);
      near(q.x, q.y, TREAT.r, (e) => {
        if (e.f.boss || e.hp >= e.mh || hypot(e.x - q.x, e.y - q.y) > TREAT.r) return;
        e.hp = min(e.mh, e.hp + e.mh * TREAT.heal);
        txt(e.x, e.y - e.r - 10, '+', '#8ff0a8', 24);
      });
    }
  }
  game.treats = game.treats.filter((q) => q.t > 0);
}

/* How far the tape reaches from the point x, y in the direction u, w until it meets furniture */
function reach(x: number, y: number, u: number, w: number) {
  let l = 0;
  while (l < TAPE.reach && !furnitureAt(x + u * l, y + w * l)) l += 6;
  return min(l, TAPE.reach);
}

/* The system administrator closes off the way the player is walking */
export function closeOff(e: Foe, d: number) {
  if (e.act > 0 || d > TAPE.range) return;
  const { p } = game,
    along = abs(p.dx) >= abs(p.dy),
    x = p.x + (along ? (p.dx < 0 ? -1 : 1) * TAPE.ahead : 0),
    y = p.y + (along ? 0 : (p.dy < 0 ? -1 : 1) * TAPE.ahead);
  /* there is a rack anyway */
  if (furnitureAt(x, y)) {
    e.act = 0.5;
    return;
  }
  e.act = TAPE.every;
  const [u, w] = along ? [0, 1] : [1, 0],
    from = reach(x, y, -u, -w),
    to = reach(x, y, u, w),
    { half } = TAPE;
  /* x is the middle and y the lower edge, as with furniture */
  game.tapes.push({
    x: x + (u * (to - from)) / 2,
    y: along ? y + to : y + half,
    w: along ? half : (from + to) / 2,
    h: along ? from + to : half * 2,
    upright: along,
    warn: TAPE.warn,
    t: TAPE.last,
  });
  speak(e, pick(texts.sysadminTalk), 1.8);
  sfx('tape');
}

export function updateTapes(dt: number) {
  for (const q of game.tapes) {
    if (q.warn > 0) q.warn -= dt;
    else q.t -= dt;
  }
  game.tapes = game.tapes.filter((q) => q.t > 0);
}

/* The queue jumper fixes the direction, then charges like the meeting, see tele and dash in behavior.ts */
export function jumpQueue(e: Foe, a: number, d: number) {
  if (e.act > 0 || e.tele > 0 || e.dash > 0 || d > JUMP.near) return;
  if (game.ev?.k === 'fire' || (e.confused || 0) > 0) return;
  e.act = JUMP.every;
  e.tele = JUMP.warn;
  e.ang = a;
  speak(e, pick(texts.queuejumperTalk), 1.4);
}

/* Everyone in the way is pushed aside, away from the line of the charge */
export function shove(e: Foe) {
  const x = -sin(e.ang!),
    y = cos(e.ang!);
  near(e.x, e.y, e.r + 10, (o) => {
    if (o === e || o.f.boss || hypot(o.x - e.x, o.y - e.y) > e.r + o.r + 10) return;
    const side = (o.x - e.x) * x + (o.y - e.y) * y < 0 ? -1 : 1;
    o.kx = x * side * JUMP.push;
    o.ky = y * side * JUMP.push;
  });
}
