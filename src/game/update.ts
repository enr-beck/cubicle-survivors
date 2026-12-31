/* One time step of the game. */
import {
  abs,
  floor,
  TAU,
  PI,
  min,
  max,
  sin,
  cos,
  atan2,
  hypot,
  random,
  rnd,
  pick,
  clock,
} from '../util.ts';
import { field } from '../canvas.ts';
import { BOSSES, DAY, MARATHON, PLACES, STRESS } from '../data/days.ts';
import { CROWD_LIMIT } from '../data/requests.ts';
import { BOOMERANG } from '../data/weapons.ts';
import { texts } from '../i18n.ts';
import { S } from '../save.ts';
import { sfx } from '../sound.ts';
import {
  game,
  demand,
  speedFactor,
  currentHealing,
  cardsAt,
  pickupRange,
  experienceFactor,
  mealFactor,
  stressValue,
  levelHeal,
  workTime,
  working,
} from '../state.ts';
import { CS, SURGE, cableState, props, solid } from './map.ts';
import { say, earn } from './messages.ts';
import { near, hit, hurt, regrid, spawn, enterBoss, txt } from './combat.ts';
import { fire } from './attacks.ts';
import { afflict, scald, updateStatus } from './status.ts';
import { updateNotes } from './sticky.ts';
import { hold, updateGusts } from './fan.ts';
import { updateSwings } from './mop.ts';
import { updateBells } from './bell.ts';
import { updatePaper } from './typewriter.ts';
import { inject, updateSplashes } from './syringe.ts';
import { nthUse, scraps, special } from './specials.ts';
import { brain } from './behavior.ts';
import { events } from './events.ts';
import { updateQuips } from './quips.ts';
import { updateRequests } from './requests.ts';
import { updateFinds } from './materials.ts';
import { updateBoards } from './board.ts';
import { glide, updateCanteen } from './canteen.ts';
import { updateClouds, updateTapes, updateTreats } from './colleagues.ts';
import { updateSwap } from './server-bosses.ts';
import { carry, updateMailroom } from './mailroom.ts';
import { updateCarpark } from './carpark.ts';
import { updateCarparkBosses } from './carpark-bosses.ts';
import { updateArchive } from './archive.ts';
import { updateArchiveBosses } from './archive-bosses.ts';
import { marbleFactor, revolve } from './executive.ts';
import { updateRoll } from './roll.ts';
import { abilitySpeed, updateAbility } from './ability.ts';
import { updateCompanion } from './companion.ts';
import { updateBits } from './debris.ts';
import { checkGoal } from './goals.ts';
import { checkOvertime } from './milestones.ts';
import { updateMarathon } from './marathon.ts';
import { dayIsOver, updateWeek } from './week.ts';
import { bossAt, bossIn } from './schedule.ts';
import { updateOverload } from './overload.ts';
import { updateCoffee, updateQuestion } from './office-bosses.ts';
import { updateArms } from './server-bosses.ts';
import { updateCans } from './canteen-bosses.ts';
import { updateCrates } from './mailroom-bosses.ts';
import { updateConsultants } from './executive-bosses.ts';
import { openCall } from '../ui/call.ts';
import { openEvening } from '../ui/evening.ts';
import { offer, offerSamples } from '../ui/offers.ts';
import { finish } from '../ui/result.ts';
import { input } from '../input.ts';
import type { BadShot, Body, BossRole, Cable, Foe, Pool, Shot } from '../types.ts';

/* Does o touch the cable q? */
function touches(q: Cable, o: Body) {
  const x = q.x2 - q.x1,
    y = q.y2 - q.y1,
    l = hypot(x, y),
    along = ((o.x - q.x1) * x + (o.y - q.y1) * y) / l,
    across = abs((o.x - q.x1) * y - (o.y - q.y1) * x) / l;
  return along > 0 && along < l && across < o.r + 4;
}

function updateCables() {
  if (game.surge && game.T > game.surge.from + SURGE.warn + SURGE.live) game.surge = null;
  const cx = floor(game.p.x / CS + 0.5),
    cy = floor(game.p.y / CS + 0.5),
    cables = [...(game.surge?.cables || [])];
  for (let i = -2; i < 3; i++)
    for (let j = -2; j < 3; j++) cables.push(...(props(cx + i, cy + j).cables || []));
  for (const q of cables) {
    if (cableState(q) < 2) continue;
    if (touches(q, game.p)) hurt(6);
    if (game.state !== 'play') return;
    const reach = hypot(q.x2 - q.x1, q.y2 - q.y1) / 2 + 10;
    near((q.x1 + q.x2) / 2, (q.y1 + q.y2) / 2, reach, (e) => {
      if (!e.f.fly && !e.f.boss && !((e.shockedUntil || 0) > game.T) && touches(q, e)) {
        e.shockedUntil = game.T + 0.4;
        hit(e, 16, 'cable');
      }
    });
  }
}

/* A foam dart bounces to the nearest enemy it has not hit yet. */
function ricochet(s: Shot) {
  let b = null as Foe | null,
    d = 200 ** 2;
  near(s.x, s.y, 200, (e) => {
    const q = (e.x - s.x) ** 2 + (e.y - s.y) ** 2;
    if (q < d && !s.h.includes(e)) {
      d = q;
      b = e;
    }
  });
  if (!b) return false;
  const a = atan2(b.y - s.y, b.x - s.x),
    v = hypot(s.vx, s.vy);
  s.vx = cos(a) * v;
  s.vy = sin(a) * v;
  s.rot = a + PI / 2;
  s.t = max(s.t, 0.4);
  s.bounce!--;
  return true;
}

/* A staple that pins: the first enemy it hits is held in place, bosses take more damage instead. Returns the damage. */
function pin(s: Shot, e: Foe) {
  const { hold: seconds, boss } = special(s.src as 'stapler')!;
  s.pins = false;
  return hold(e, seconds, true) || !e.f.boss ? s.d : s.d * boss;
}

/* Confetti from an enemy that the scrap s has just defeated */
function scatter(s: Shot, e: Foe) {
  const n = scraps(),
    turn = rnd(0, TAU);
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * TAU;
    game.shots.push({
      ...s,
      x: e.x,
      y: e.y,
      vx: cos(a) * 380,
      vy: sin(a) * 380,
      pc: 0,
      t: 0.45,
      h: [e],
    });
  }
}

/* A small puddle where somebody was defeated in the puddle o */
function drip(o: Pool, e: Foe) {
  const { size, last, limit } = special('spill')!;
  if (game.pools.filter((q) => q.small).length >= limit) return;
  game.pools.push({
    ...o,
    x: e.x,
    y: e.y,
    r: o.R * size,
    t: last,
    n: last,
    tick: 0.35,
    small: true,
  });
}

/* Briefcase: flies more and more slowly to the turning point, then back to the player. It hits
   every enemy once on each way. The wheeled suitcase hits more often and drags enemies along, but only
   on the way out, otherwise it would bring them right to the player's feet. */
function flyCases(dt: number) {
  const { out, pull, speed, drag } = BOOMERANG;
  for (const c of game.cases) {
    c.t += dt;
    c.rot += dt * 13;
    let a = c.a,
      v = max(0, (2 * c.reach * (1 - c.t / out)) / out);
    if (c.t >= out) {
      if (!c.back) {
        c.back = true;
        const o = special('briefcase');
        if (o) c.d *= 1 + min(o.most, o.gain * c.h.size);
        c.h.clear();
      }
      a = atan2(game.p.y - c.y, game.p.x - c.x);
      v = min(speed, (c.t - out) * pull);
      if (hypot(game.p.x - c.x, game.p.y - c.y) < 16 + v * dt) {
        c.caught = true;
        continue;
      }
    }
    const x = cos(a) * v,
      y = sin(a) * v;
    c.x += x * dt;
    c.y += y * dt;
    near(c.x, c.y, c.r, (e) => {
      if (hypot(e.x - c.x, e.y - c.y) >= e.r + c.r) return;
      if (c.evo && !c.back && !e.f.boss) {
        e.x += x * dt * drag;
        e.y += y * dt * drag;
      }
      if ((c.h.get(e) || 0) > game.T) return;
      c.h.set(e, c.evo ? game.T + 0.3 : Infinity);
      /* on the way back it only tells the tax auditor's shield where it comes from */
      const push = c.back ? 1e-6 : 0.25;
      hit(e, c.d, 'briefcase', x * push, y * push);
    });
  }
}

/* Golf balls bounce off the edge of the screen */
function rebound(b: BadShot) {
  const [A, B] = field(),
    x = b.x - game.p.x,
    y = b.y - game.p.y;
  if (abs(x) > A - 10 && x * b.vx > 0) b.vx *= -1;
  else if (abs(y) > B - 10 && y * b.vy > 0) b.vy *= -1;
  else return;
  b.bounce!--;
}

function walk(ix: number, iy: number, dt: number) {
  const l = hypot(ix, iy);
  let vx = 0,
    vy = 0;
  if (l > 0.12 && !(game.p.tied > 0) && !game.p.hooked) {
    const s = min(1, l),
      v =
        game.p.v *
        speedFactor() *
        marbleFactor(game.p) *
        (game.p.slow > 0 ? 0.64 : 1) *
        abilitySpeed();
    game.p.dx = ix / l;
    game.p.dy = iy / l;
    vx = game.p.dx * v * s;
    vy = game.p.dy * v * s;
    game.p.walk += dt * 11;
    if (abs(ix) > 0.1) game.p.fx = ix < 0 ? -1 : 1;
  } else game.p.walk = 0;
  [vx, vy] = glide(game.p, vx, vy, dt);
  game.p.x += vx * dt;
  game.p.y += vy * dt;
  carry(game.p, dt);
  solid(game.p);
}

/* The workday: messages every hour, bosses and reinforcements */
function schedule(dt: number) {
  const m = floor(game.T / 60);
  if (m !== game.hour) {
    game.hour = m;
    if (m === 3) earn('noon');
    const b = bossAt(m, game.place, game.alternate);
    const arrivals: Partial<Record<string, string>> = texts.arrivals,
      { hours } = texts.places[game.place] as {
        name: string;
        hours?: Partial<Record<number, string>>;
      };
    if (DAY[m]) say(arrivals[b || ''] || hours?.[m] || texts.hours[m]!);
    else if (m > 8) say(texts.messages.overtime(clock(game.T)));
    if (b) {
      for (const { extra } of STRESS.slice(0, game.stress))
        /* it attacks a bit later, so both don't act at the same moment */
        if (extra?.[m]) spawn(bossIn(extra[m], game.place, game.alternate)).act += 1;
      enterBoss(
        b === 'random'
          ? bossIn(pick<BossRole>(['printer', 'meeting', 'manager']), game.place, game.alternate)
          : b,
      );
      /* Only a boss that has shown up gives way to the other one, the daily shift stays out of it */
      const role = BOSSES[m],
        second = role && PLACES[game.place].alternates?.[role];
      if (second && !game.dailyRun) S.alternate[second] = !game.alternate[second];
    }
  }
  reinforcements(dt);
}

function reinforcements(dt: number) {
  /* unless the janitor has locked the doors */
  if (working('janitor')) return;
  const t = workTime(),
    m = floor(t / 60),
    kinds = DAY[min(m, 8)]!,
    { crowd = 1 } = game.day,
    /* what the boss wants comes on top, and unlike the workday it also brings the experience of all of them */
    rush = demand('crowd') ?? 1,
    count = PLACES[game.place].count * crowd,
    usual = min(200, 15 + t * 0.3) * game.day.count * count,
    want = max(usual, min(CROWD_LIMIT, usual * rush));
  game.spawnT -= dt;
  if (game.spawnT <= 0) {
    game.spawnT = max(0.16, 0.62 - t * 0.0011) / (count * rush);
    if (game.foes.length < want) for (let i = 0; i < 1 + floor(t / 110); i++) spawn(pick(kinds));
    else if (game.foes.length < want * 1.35) spawn(pick(kinds));
  }
  game.rushT -= dt;
  if (game.rushT <= 0) {
    game.rushT = max(22, 40 - m * 2) * (stressValue('rush') ?? 1);
    const [a, b] = field(),
      n = (12 + m * 4) * crowd * rush;
    if (random() < 0.5 || m < 1)
      for (let i = 0; i < n; i++) {
        const w = (i / n) * TAU,
          R = max(a, b) * 0.95 + 30;
        spawn('note', game.p.x + cos(w) * R, game.p.y + sin(w) * R);
      }
    else {
      const s = random() < 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++)
        spawn('mail', game.p.x + s * (a + 50 + rnd(0, 90)), game.p.y + rnd(-b, b) * 0.6);
    }
  }
}

export function update(dt: number) {
  game.T += dt;
  if (game.winT > 0 && (game.winT -= dt) <= 0) {
    finish(true);
    return;
  }
  if (game.marathon) updateMarathon(dt);
  else if (game.week) {
    if (updateWeek(dt)) {
      openEvening();
      return;
    }
    if (!dayIsOver()) reinforcements(dt);
  } else schedule(dt);
  checkOvertime();
  /* Player */
  updateSwap(dt);
  const [ix, iy] = input();
  /* Rolling gets you past a revolving door or out of it */
  if (updateRoll(ix, iy, dt)) game.p.door = null;
  else if (!revolve(game.p, dt)) walk(ix, iy, dt);
  updateAbility(dt);
  if (game.samples) {
    offerSamples();
    return;
  }
  updateCompanion(dt);
  updateQuips(dt);
  game.p.inv -= dt;
  game.p.hurt -= dt;
  game.p.slow -= dt;
  game.p.watched -= dt;
  game.p.hp = min(game.p.mh, game.p.hp + currentHealing() * dt);
  checkGoal();
  regrid();
  if (!game.marathon && !dayIsOver()) events(dt);
  const news = updateRequests(dt);
  if (news) {
    if (news === 'call') openCall();
    else offer(texts.requests.offer);
    return;
  }
  updateFinds(dt);
  updateOverload(dt);
  updateCables();
  if (game.state !== 'play') return;
  updateCanteen(dt);
  if (game.state !== 'play') return;
  updateCoffee(dt);
  if (game.state !== 'play') return;
  updateQuestion(dt);
  if (game.state !== 'play') return;
  updateBoards(dt);
  if (game.state !== 'play') return;
  updateMailroom(dt);
  if (game.state !== 'play') return;
  updateArchive(dt);
  if (game.state !== 'play') return;
  updateArchiveBosses(dt);
  if (game.state !== 'play') return;
  updateCarpark(dt);
  if (game.state !== 'play') return;
  updateCarparkBosses(dt);
  if (game.state !== 'play') return;
  updateArms(dt);
  if (game.state !== 'play') return;
  updateCans(dt);
  if (game.state !== 'play') return;
  updateCrates(dt);
  if (game.state !== 'play') return;
  updateConsultants(dt);
  if (game.state !== 'play') return;
  updateClouds(dt);
  if (game.state !== 'play') return;
  updateTreats(dt);
  updateTapes(dt);
  fire(dt);
  for (let i = 0, n = game.foes.length; i < n; i++)
    if (!game.foes[i]!.dead) {
      brain(game.foes[i]!, dt);
      if (game.state !== 'play') return;
    }
  for (const s of game.shots) {
    s.t -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.k === 'dot') {
      s.vx *= 1 - dt * 2;
      s.vy *= 1 - dt * 2;
    }
    near(s.x, s.y, s.r, (e) => {
      if (s.h.includes(e)) return;
      if (hypot(e.x - s.x, e.y - s.y) < e.r + s.r) {
        s.h.push(e);
        const q = hypot(s.vx, s.vy) || 1;
        hit(e, s.pins ? pin(s, e) : s.d, s.src, (s.vx / q) * 75, (s.vy / q) * 75);
        if (e.dead && s.src === 'punch') scatter(s, e);
        if (s.k === 'syringe') inject(s, e);
        if ((s.bounce || 0) > 0 && ricochet(s)) return false;
        if (s.pc-- <= 0) {
          s.t = 0;
          return false;
        }
      }
    });
  }
  /* Darts of the minigun stay on the floor for a moment and slow down whoever walks over them */
  for (const s of game.shots)
    if (s.litter && s.t <= 0 && game.litter.length < 120)
      game.litter.push({ x: s.x, y: s.y + 8, rot: s.rot, t: 1.6 });
  for (const o of game.litter) {
    o.t -= dt;
    near(o.x, o.y, 14, (e) => {
      if (hypot(e.x - o.x, e.y + e.r * 0.6 - o.y) < e.r + 14) e.slow = max(e.slow, 0.25);
    });
  }
  for (const c of game.chairs) {
    c.t -= dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += dt * 3 * (c.vx < 0 ? -1 : 1);
    const [a, b] = field();
    if (c.b > 0) {
      if (abs(c.x - game.p.x) > a - 20 && (c.x - game.p.x) * c.vx > 0) {
        c.vx *= -1;
        c.b--;
        c.d += c.gain;
        c.h.clear();
      }
      if (abs(c.y - game.p.y) > b - 20 && (c.y - game.p.y) * c.vy > 0) {
        c.vy *= -1;
        c.b--;
        c.d += c.gain;
        c.h.clear();
      }
    } else if (abs(c.x - game.p.x) > a + 60 || abs(c.y - game.p.y) > b + 60) c.t = 0;
    near(c.x, c.y, c.r, (e) => {
      if (c.h.has(e) && c.h.get(e)! > game.T) return;
      if (hypot(e.x - c.x, e.y - c.y) < e.r + c.r) {
        c.h.set(e, game.T + 0.6);
        hit(e, c.d, 'chair', c.vx * 0.6, c.vy * 0.6);
      }
    });
  }
  flyCases(dt);
  updateNotes(dt);
  updateGusts(dt);
  updateSwings(dt);
  updateBells(dt);
  updatePaper(dt);
  updateSplashes(dt);
  updateStatus(dt);
  for (const o of game.bands) {
    o.t -= dt;
    o.px = o.x;
    o.py = o.y;
    o.rot += dt * 14;
    const retarget = () => {
      let b = null as Foe | null,
        d = 52900;
      near(o.x, o.y, 230, (e) => {
        const q = (e.x - o.x) ** 2 + (e.y - o.y) ** 2;
        if (q < d && !o.h.includes(e)) {
          d = q;
          b = e;
        }
      });
      o.e = b;
      if (!b) o.t = 0;
    };
    if (o.e!.dead) retarget();
    if (!o.e) continue;
    const x = o.e.x - o.x,
      y = o.e.y - o.y,
      d = hypot(x, y) || 1,
      m = 620 * dt;
    if (d < o.e.r + m) {
      const e = o.e;
      o.x = e.x;
      o.y = e.y;
      o.h.push(e);
      if (o.h.length > 3) o.h.shift();
      hit(
        e,
        o.d * (o.j === 1 ? special('rubberband')?.dmg || 1 : 1),
        'rubberband',
        (x / d) * 70,
        (y / d) * 70,
      );
      if (--o.j <= 0) o.t = 0;
      else retarget();
    } else {
      o.x += (x / d) * m;
      o.y += (y / d) * m;
    }
  }
  for (const o of game.plants) {
    o.t -= dt;
    o.tick -= dt;
    o.bite -= dt;
    if (o.tick <= 0) {
      const c: [number, Foe][] = [];
      near(o.x, o.y, o.R, (e) => {
        const d = hypot(e.x - o.x, e.y - o.y);
        if (d < o.R + e.r) c.push([d, e]);
      });
      if (c.length) {
        c.sort((a, b) => a[0] - b[0]);
        o.tick = 0.65;
        o.bite = 0.16;
        o.b = [];
        for (const [d, e] of c.slice(0, o.targets)) {
          o.b.push([e.x, e.y]);
          hit(e, o.d, 'plant', ((o.x - e.x) / (d || 1)) * 30, ((o.y - e.y) / (d || 1)) * 30);
          if (e.dead && nthUse('plant')) {
            const heal = special('plant')!.heal;
            game.p.hp = min(game.p.mh, game.p.hp + heal);
            txt(o.x, o.y - 40, '+' + Math.round(heal), '#a8f0a0', 20);
          }
        }
      } else o.tick = 0.12;
    }
  }
  for (const o of game.pools) {
    o.t -= dt;
    o.tick -= dt;
    if (o.tick <= 0) {
      o.tick = 0.35;
      near(o.x, o.y, o.r, (e) => {
        if (hypot(e.x - o.x, (e.y + e.r * 0.6 - o.y) * 1.5) < o.r + e.r * 0.4) {
          if (o.slow) e.slow = 0.5;
          scald(e, o.d);
          hit(e, o.d * 0.35 * (e.f.boss ? (o.boss ?? 1) : 1), 'spill');
          if (e.dead && special('spill')) drip(o, e);
        }
      });
    }
  }
  for (const w of game.waves) {
    if ((w.wait || 0) > 0) {
      w.wait! -= dt;
      continue;
    }
    w.r += dt * 430;
    w.x = game.p.x;
    w.y = game.p.y;
    near(w.x, w.y, w.r, (e) => {
      const d = hypot(e.x - w.x, e.y - w.y);
      if (!w.h.has(e) && d < w.r + e.r) {
        w.h.add(e);
        afflict(e, 'confused');
        hit(e, w.d, 'mail', ((e.x - w.x) / d) * 330, ((e.y - w.y) / d) * 330);
      }
    });
  }
  for (const b of game.bad) {
    b.t -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += dt * 4;
    if (b.bounce) rebound(b);
    if (hypot(b.x - game.p.x, b.y - game.p.y) < game.p.r + 7) {
      b.t = 0;
      hurt(b.dm);
      if (game.state !== 'play') return;
    }
  }
  const pr = pickupRange(),
    /* more enemies, same experience, see PLACES and DAY_TYPES. In the marathon there are no reinforcements. */
    { crowd = 1, xp = 1 } = game.day,
    count = game.marathon ? 1 : (PLACES[game.place].count * crowd) / xp;
  let lvl = false,
    mail = false;
  for (const q of game.gems) {
    if (q.dead) continue;
    q.t += dt;
    const dx = game.p.x - q.x,
      dy = game.p.y - q.y,
      d = hypot(dx, dy) || 1;
    /* thrown out by the paper shredder */
    if ((q.fly || 0) > 0) {
      q.fly! -= dt;
      q.x += q.vx! * dt;
      q.y += q.vy! * dt;
      continue;
    }
    if (d < pr) q.go = max(q.go, 120);
    if (q.go) {
      q.go += dt * 900;
      q.x += (dx / d) * min(d, q.go * dt);
      q.y += (dy / d) * min(d, q.go * dt);
    }
    if (d < 20) {
      q.dead = 1;
      if (q.v) {
        sfx('get');
        game.p.xp += (q.v / count) * experienceFactor();
      } else if (q.k === 'bread') {
        const heal = 35 * mealFactor();
        game.p.hp = min(game.p.mh, game.p.hp + heal);
        txt(game.p.x, game.p.y - 44, '+' + Math.round(heal), '#a8f0a0', 22);
        sfx('get');
      } else if (q.k === 'magnet') {
        for (const o of game.gems) if (o.v) o.go = 300;
        sfx('lvl');
      } else if (q.k === 'parcel') mail = true;
    }
  }
  updateBits(dt);
  for (const t of game.texts) {
    t.t -= dt;
    t.y -= 38 * dt;
  }
  game.foes = game.foes.filter((e) => !e.dead);
  game.shots = game.shots.filter((s) => s.t > 0);
  game.chairs = game.chairs.filter((s) => s.t > 0);
  game.cases = game.cases.filter((c) => !c.caught);
  game.pools = game.pools.filter((s) => s.t > 0);
  game.bands = game.bands.filter((s) => s.t > 0);
  game.plants = game.plants.filter((s) => s.t > 0);
  game.litter = game.litter.filter((s) => s.t > 0);
  game.waves = game.waves.filter((w) => w.r < w.R);
  game.bad = game.bad.filter((b) => b.t > 0);
  game.gems = game.gems.filter((q) => !q.dead);
  game.texts = game.texts.filter((t) => t.t > 0);
  game.shake = max(0, game.shake - dt * 30);
  if (mail) {
    offer(texts.offers.parcel);
    return;
  }
  if (game.p.xp >= game.p.need) {
    game.p.xp -= game.p.need;
    game.p.lv++;
    if (game.p.lv === 20) earn('greenthumb');
    game.p.need = game.marathon
      ? MARATHON.xp
      : floor(5 + game.p.lv * 3 + game.p.lv * game.p.lv * 0.5);
    game.p.hp = min(game.p.mh, game.p.hp + levelHeal());
    offer(texts.offers.levelUp(game.p.lv), cardsAt(game.p.lv));
  }
}
