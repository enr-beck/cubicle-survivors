/* Bosses of the executive floor at 12:00 and 15:00: the paper shredder, the management consultants and the
   supervisory board in its golf cart. The executive board is in board.ts. */
import { TAU, PI, abs, atan2, cos, hypot, max, min, rnd, sin } from '../util.ts';
import { CONSULTANCY, GOLF, SHRED } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { gem, hit, hurt, near, shoot, spawn, txt } from './combat.ts';
import { burst } from './debris.ts';
import { toSegment } from './executive.ts';
import { solid } from './map.ts';
import type { Body, Course, Firm, Foe, Point } from '../types.ts';

const talk = (e: Foe, text: string) => {
  e.say = text;
  e.sayT = 1.8;
};

/* Moves o towards e, never past it. Returns the distance that is left. */
function draw(e: Foe, o: Point, speed: number, dt: number) {
  const x = e.x - o.x,
    y = e.y - o.y,
    d = hypot(x, y) || 1,
    l = min(d, speed * dt);
  o.x += (x / d) * l;
  o.y += (y / d) * l;
  return d - l;
}

/* The closer, the stronger, but the player can always walk away from it */
const pull = (d: number, speed: number) => (d < SHRED.r ? speed * (1 - (0.7 * d) / SHRED.r) : 0);

function suck(e: Foe, dt: number) {
  const { p } = game,
    distance = (o: Point) => hypot(o.x - e.x, o.y - e.y);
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
    if (!q.v || q.go || q.dead || (q.fly || 0) > 0) continue;
    if (draw(e, q, pull(distance(q), SHRED.gems), dt) > e.r * 0.8) continue;
    q.dead = 1;
    e.belly!.push(q);
  }
}

/* Everything it has swallowed flies back out. If it is defeated before, see die in combat.ts. */
function giveBack(e: Foe) {
  for (const { v, safe } of e.belly || []) {
    const o = gem(e.x, e.y, v!, safe),
      a = rnd(0, TAU),
      speed = rnd(180, 460);
    if (o) Object.assign(o, { fly: 0.45, vx: cos(a) * speed, vy: sin(a) * speed });
  }
  e.belly = [];
}

/* a is the direction to the player. Returns false while the shredder stands still to suck. */
export function shredderAttack(e: Foe, a: number, dt: number) {
  e.belly ||= [];
  if ((e.suck || 0) > 0) {
    const before = e.suck!;
    e.suck! -= dt;
    if (e.suck! > SHRED.last) return false;
    if (before > SHRED.last) sfx('suck');
    if ((e.suck || 0) > 0) {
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

/* Is o inside a bar of the chart? r is how much of o counts */
export const inBar = (q: Body, o: Point, r: number) =>
  hypot(o.x - q.x, (o.y - q.y) / CONSULTANCY.chart.flat) < q.r + r;

/* Growth, as everyone knows, only points in one direction */
function presentChart(e: Foe, a: number, n: number) {
  const { first, gap, r, grow, every, warn } = CONSULTANCY.chart;
  for (let i = 0; i < n; i++) {
    const d = first + i * gap;
    game.charts.push({
      x: e.x + cos(a) * d,
      y: e.y + sin(a) * d,
      r: r + i * grow,
      i,
      t: warn + i * every,
      n: warn + i * every,
    });
  }
  sfx('rattle');
}

function updateCharts(dt: number) {
  const { last, dm, foeDm } = CONSULTANCY.chart,
    { p } = game;
  for (const q of game.charts) {
    const before = q.t;
    q.t -= dt;
    if (before <= 0 || q.t > 0) continue;
    sfx('chart');
    near(q.x, q.y, q.r, (e) => {
      if (!e.f.boss && !e.f.fly && inBar(q, e, e.r * 0.5)) hit(e, foeDm, 'chart');
    });
    if (!p.roll && inBar(q, p, p.r * 0.5)) hurt(dm);
    if (game.state !== 'play') return;
  }
  game.charts = game.charts.filter((q) => q.t > -last);
}

const partners = (firm: Firm) => firm.members.filter((e) => !e.dead);

/* While t is above 0 they announce it, after that they heal each other until someone crosses the line */
function updateLink(firm: Firm, dt: number) {
  const { every, last, heal, stun } = CONSULTANCY.link,
    { p } = game,
    link = firm.link!,
    before = link.t,
    [one, two] = firm.members as [Foe, Foe];
  link.t -= dt;
  if (link.t > 0) return;
  if (before > 0) sfx('scan');
  if (toSegment(p, [one.x, one.y], [two.x, two.y]) < p.r + 5) {
    for (const e of firm.members) {
      e.dizzy = stun;
      e.sayT = 0;
    }
    burst(p.x, p.y, 16, ['#8ff0a8', '#fff', '#5cae5a']);
    sfx('power');
    talk(one, texts.consultancyTalk.cut);
  } else {
    for (const e of firm.members) e.hp = min(e.full!, e.hp + e.mh * heal * dt);
    if ((link.tick -= dt) <= 0) {
      link.tick = 0.5;
      for (const e of firm.members)
        if (e.hp < e.full!)
          txt(e.x, e.y - e.r - 40, '+' + Math.round(e.mh * heal * 0.5), '#8ff0a8');
    }
    if (link.t > -last) return;
  }
  firm.link = null;
  firm.t = every;
}

export function updateConsultants(dt: number) {
  updateCharts(dt);
  if (game.state !== 'play') return;
  for (const firm of new Set(game.foes.filter((e) => e.firm).map((e) => e.firm!))) {
    if (partners(firm).length < 2) firm.link = null;
    else if (firm.link) updateLink(firm, dt);
    else if ((firm.t -= dt) <= 0) {
      firm.link = { t: CONSULTANCY.link.warn, tick: 0.5 };
      talk(firm.members[0]!, texts.consultancyTalk.link);
      sfx('fuse');
    }
  }
}

/* The coat falls, and there were two of them all along. Together they keep the health that was left. */
function part(e: Foe) {
  const { split, small, link } = CONSULTANCY,
    o = spawn(e.k, e.x, e.y),
    firm: Firm = { members: [e, o], link: null, t: link.every * 0.6 },
    /* half the health each, so that the bar on the door sign goes on where it was */
    mh = e.mh / 2;
  for (const [i, m] of firm.members.entries())
    Object.assign(m, {
      firm,
      look: ['partner', 'junior'][i],
      side: i ? 1 : -1,
      r: small.r,
      v: small.v * game.day.v,
      hp: mh * split,
      full: mh * split,
      mh,
      x: e.x + (i ? 70 : -70),
      act: 1 + i * 0.8,
      n: i,
    });
  /* for the achievement for not getting hit */
  Object.assign(o, { hits: e.hits, born: e.born });
  burst(e.x, e.y - 20, 34, ['#c9a878', '#a8865a', '#fff', '#ffd94a']);
  sfx('boom');
  game.shake = max(game.shake, 7);
  talk(o, texts.consultancyTalk.split);
}

/* a is the direction to the player, d the distance. Returns direction and speed. */
export function consultancyMove(e: Foe, a: number, v: number, d: number, dt: number): Course {
  const { split, chart, fan, small, link } = CONSULTANCY,
    { firm } = e;
  if (!firm) {
    if (e.hp <= e.mh * split + 0.01) {
      part(e);
      return [a, 0];
    }
  } else if ((e.dizzy || 0) > 0) {
    e.dizzy! -= dt;
    return [a, 0];
  } else if (firm.link) {
    /* step aside far enough for someone to fit in between */
    const o = firm.members.find((m) => m !== e)!,
      close = hypot(e.x - o.x, e.y - o.y) < link.apart;
    return [atan2(e.y - o.y, e.x - o.x || -e.side), close && firm.link.t > 0 ? link.v : 0];
  }
  if (e.act <= 0) {
    const pace = !firm ? 1 : partners(firm).length < 2 ? CONSULTANCY.alone : CONSULTANCY.pace;
    if (++e.n % 2) {
      const n = firm ? small.fan : fan.n;
      for (let i = 0; i < n; i++)
        shoot('percent', e.x, e.y, a + (i - (n - 1) / 2) * fan.spread, fan.v, fan.dm);
      sfx('cards');
      e.act = fan.rest * pace;
    } else {
      presentChart(e, a, firm ? small.bars : chart.n);
      if (!firm) talk(e, texts.consultancyTalk.chart);
      e.act = chart.warn + chart.rest * pace;
    }
  }
  /* the two come from different sides */
  return [firm && d > 110 ? a + e.side * small.side : a, v];
}

/* Directions of the balls for the next stroke, fixed as soon as the cart stops */
export const teeAngles = (e: Foe) =>
  Array.from({ length: GOLF.balls }, (_, i) => e.ang! + (i - (GOLF.balls - 1) / 2) * GOLF.spread);

/* Vehicles only steer slowly by turn radians per second, so they drive past the player in wide curves. a is the direction
   to the player, d the distance, closer than pass they keep going and turn around further away. Returns the direction. */
export function steer(e: Foe, a: number, d: number, turn: number, pass: number, dt: number) {
  e.heading ??= a;
  const w = atan2(sin(a - e.heading), cos(a - e.heading)),
    rate = turn * (d < pass && abs(w) > PI / 3 ? 0.3 : 1) * dt;
  return (e.heading += max(-rate, min(rate, w)));
}

/* Whoever is in the way of a vehicle gets hit and thrown aside */
export function runOver(e: Foe, dm: number, src: string) {
  near(e.x, e.y, e.r, (o) => {
    if (o.f.boss || (o.ranOver || 0) > game.T || hypot(o.x - e.x, o.y - e.y) > e.r + o.r) return;
    o.ranOver = game.T + 0.8;
    const w = atan2(o.y - e.y, o.x - e.x);
    hit(o, dm, src, cos(w) * 380, sin(w) * 380);
  });
}

/* Returns direction and speed. */
export function golfMove(e: Foe, a: number, v: number, d: number, dt: number): Course {
  e.heading ??= a;
  if ((e.tee || 0) > 0) {
    if ((e.tee! -= dt) > 0) return [e.heading, 0];
    for (const w of teeAngles(e)) {
      shoot('ball', e.x, e.y, w, GOLF.speed, GOLF.dm);
      Object.assign(game.bad.at(-1)!, { bounce: 1, t: 6 });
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
