/* Finding, hitting and spawning enemies. */
import { CLOSING } from './points.js';
import {
  floor,
  rnd,
  max,
  random,
  TAU,
  PI,
  sin,
  cos,
  atan2,
  abs,
  hypot,
  pick,
  min,
} from '../util.ts';
import { field } from '../canvas.ts';
import {
  FOE,
  THEFT,
  COPY,
  QUEUE,
  BOARD,
  DOG,
  COMPANY_CAR,
  CONSULTANCY,
  AUDIT,
} from '../data/foes.ts';
import { ACHIEVEMENTS } from '../data/career.ts';
import { MARATHON, PLACES, TRAINING, WEEK } from '../data/days.ts';
import { STATUS, WEAK_POINT, WEAP, WOUNDED } from '../data/weapons.ts';
import { isUnlocked } from '../save.ts';
import { sfx } from '../sound.ts';
import {
  game,
  demand,
  mulD,
  critChance,
  critDamage,
  armorFactor,
  bossFactor,
  freshFactor,
  woundedFactor,
  pushFactor,
  hitPause,
  stressFactor,
  workTime,
  working,
} from '../state.ts';
import { texts } from '../i18n.ts';
import { say, earn } from './messages.ts';
import { bossRole } from './schedule.ts';
import { mastered, skill } from './seminars.ts';
import { weaponLevel } from './variants.ts';
import { baseHealth, recordDefeat } from './defeated.ts';
import { finalBossDefeated } from './milestones.ts';
import { quip } from './quips.ts';
import { flare, shatter, SLOW } from './debris.ts';
import { finish } from '../ui/result.ts';
import type { BadShot, Foe, FoeId, WeaponId } from '../types.ts';

/* This many enemies within 60 seconds unlock the foam blaster */
export const RUSH_KILLS = 500;

const grid = new Map<number, Foe[]>();

export function regrid() {
  grid.clear();
  for (const e of game.foes) {
    const k = floor(e.x / 64) * 100003 + floor(e.y / 64);
    const a = grid.get(k);
    a ? a.push(e) : grid.set(k, [e]);
  }
}

export function near(x: number, y: number, r: number, fn: (e: Foe) => unknown) {
  r += 56;
  for (let i = floor((x - r) / 64); i <= floor((x + r) / 64); i++)
    for (let j = floor((y - r) / 64); j <= floor((y + r) / 64); j++) {
      const a = grid.get(i * 100003 + j);
      if (a) for (const e of a) if (!e.dead && fn(e) === false) return;
    }
}

/* Is the shield of the tax auditor between them and something at the angle a, seen from them? */
export const shielded = (e: Foe, a: number) =>
  e.shield !== undefined && abs(((((a - e.shield + PI) % TAU) + TAU) % TAU) - PI) < AUDIT.half;

/* The nearest enemy. Whoever would only be hit on the shield comes last. */
export function target(rng = 560) {
  let b: Foe | null = null,
    bd = Infinity;
  for (const e of game.foes) {
    if ((e.under || 0) > 0) continue;
    const x = game.p.x - e.x,
      y = game.p.y - e.y;
    let d = x * x + y * y;
    if (d >= rng * rng) continue;
    if (shielded(e, atan2(y, x))) d += rng * rng;
    if (d < bd) {
      bd = d;
      b = e;
    }
  }
  return b;
}

export function rim(): [number, number] {
  const [a, b] = field(),
    s = floor(rnd(0, 4)),
    m = 50;
  return s < 2
    ? [game.p.x + rnd(-a, a), game.p.y + (s ? 1 : -1) * (b + m)]
    : [game.p.x + (s - 2 ? 1 : -1) * (a + m), game.p.y + rnd(-b, b)];
}

/* Training period, see TRAINING. All weapons are available in the daily shift, so it does not apply there. */
const training = () =>
  game.dailyRun
    ? 1
    : 1 - TRAINING.relief * TRAINING.weapons.filter((k) => !isUnlocked(WEAP[k])).length;

/* Who appears on the current floor instead of the enemy k, see PLACES */
function localFoe(k: FoeId): FoeId {
  let r = random();
  for (const [id, share] of Object.entries(PLACES[game.place].foes?.[k] || {}))
    if ((r -= share) < 0) return id as FoeId;
  return k;
}

/* Whose behaviour an enemy has: the data packet, for example, behaves like the email */
const roleOf = (k: FoeId) => FOE[k].like || k;

const tooMany = (k: FoeId) => {
  const { cap, pause } = FOE[k],
    role = roleOf(k);
  return (
    cap &&
    (game.foes.filter((e) => e.role === role && !e.dead).length >= cap ||
      game.T - (game.lastSpawn[role] ?? -Infinity) < (pause || 0))
  );
};

/* by: the copier, if the new enemy is a copy */
export function spawn(k: FoeId, x?: number, y?: number, by: Foe | null = null) {
  if (!by) k = localFoe(k);
  if (tooMany(k)) k = localFoe('note');
  const f = FOE[k],
    role = roleOf(k),
    m = workTime() / 60;
  game.lastSpawn[role] = game.T;
  const intro = (texts.foeIntros as Partial<Record<FoeId, string>>)[k];
  if (intro && !game.seen[k]) {
    game.seen[k] = 1;
    say(intro);
  }
  if (x === undefined) [x, y] = rim();
  /* The marathon has no overtime. Its bosses and those of the work week keep their full thousands. */
  const late = game.marathon ? 0 : max(0, m - 8);
  const hp =
    game.day.hp *
    training() *
    (by ? COPY.hp : 1) *
    baseHealth(k, game.place) *
    (f.boss
      ? game.week
        ? WEEK.days[game.week.day]!.hp
        : (game.marathon ? MARATHON.hp : 1) * (1 + late * 0.4)
      : stressFactor('hp') * (1 + m * 0.2 + m * m * 0.052 + late * late * 0.7));
  const e: Foe = {
    k,
    role,
    f,
    x,
    y: y!,
    hp,
    mh: hp,
    r: f.r,
    v: f.v * game.day.v * rnd(0.9, 1.12) * (1 + late * 0.05),
    kx: 0,
    ky: 0,
    fl: 0,
    cup: 0,
    side: random() < 0.5 ? 1 : -1,
    turn: 0,
    t: rnd(0, 3),
    act: 2,
    n: 0,
    slow: 0,
    dash: 0,
    tele: 0,
    hits: game.p.hits,
    rolled: game.p.rolled,
    born: game.T,
    calm: rnd(28, 55),
    lure: random() < 0.6,
    pan: 0,
    pt: 0,
    by,
    loot: [],
    flee: 0,
    aim: null,
  };
  game.foes.push(e);
  return e;
}

/* A boss makes its entrance and gets the health bar */
export function enterBoss(k: FoeId) {
  game.boss = spawn(k);
  sfx('boss');
  game.shake = 8;
  flare('boss', game.boss.x, game.boss.y, 2.6);
  quip('boss');
  game.slowT = SLOW.last;
}

export function txt(x: number, y: number, s: number | string, c = '#fff', z = 17) {
  if (game.texts.length < 70) game.texts.push({ x: x + rnd(-8, 8), y, s, c, z, t: 0.7 });
}

/* Does the enemy have a status that this weapon benefits from? */
const weakTo = (e: Foe, src: string) =>
  Object.keys(STATUS).some((k) => (e[k] || 0) > 0 && STATUS[k].weapons.includes(src as WeaponId));

/* Factor for the damage of an enemy to the player, bosses don't get drowsy */
export const vigor = (e: Foe) => ((e.drowsy || 0) > 0 && !e.f.boss ? STATUS.drowsy.dm! : 1);

/* Wet enemies slide further, bosses are too heavy for that */
const slide = (e: Foe, src: string) =>
  (e.wet || 0) > 0 && !e.f.boss && src !== STATUS.wet.by ? STATUS.wet.slide! : 1;

/* Does the hit bounce off? The shield of the tax auditor only stops the player's weapons, and those come from where
   they push away from. The works council saves everyone near them once, no matter from what. */
function bounces(e: Foe, src: string, kx: number, ky: number) {
  if (e.shield !== undefined && WEAP[src as WeaponId] && !AUDIT.through.includes(src as WeaponId))
    return shielded(e, kx || ky ? atan2(-ky, -kx) : atan2(game.p.y - e.y, game.p.x - e.x));
  if (!((e.covered || 0) > 0) || e.spared) return false;
  return (e.spared = true);
}

export function hit(e: Foe, d: number, src: string, kx = 0, ky = 0) {
  /* the pneumatic tube is out of reach in the floor */
  if (e.dead || (e.under || 0) > 0) return;
  if (e.head) {
    e.fl = 0.09;
    hit(e.head, d * QUEUE.share, src);
    return;
  }
  if (bounces(e, src, kx, ky)) {
    e.blocked = 0.15;
    txt(e.x, e.y - e.r - 10, '0', '#8fc7ea');
    sfx('block');
    return;
  }
  d *= mulD();
  if (e.f.boss && WEAP[src as WeaponId]) d *= bossFactor();
  if (e.hp >= e.mh && WEAP[src as WeaponId]) d *= freshFactor();
  if (e.hp < e.mh * WOUNDED && WEAP[src as WeaponId]) d *= woundedFactor();
  /* The board protects every member who does not have the floor */
  if (e.guarded) d *= BOARD.guard;
  if ((e.tired || 0) > 0) d *= DOG.tired.dm;
  if (e === game.priority) d *= skill('projectlead').mark;
  if (e.locked && (e.frozen || 0) > 0) d *= mastered('janitor')?.more ?? 1;
  const weak = weakTo(e, src);
  if (weak) d *= WEAK_POINT;
  const cr = random() * 100 < critChance() + ((e.marked || 0) > 0 ? STATUS.marked.crit! : 0);
  if (cr) d *= critDamage() / 100;
  /* The boss gets out of the company car before anyone can defeat him, and the consultants part first */
  const keep =
    e.k === 'companycar' && !e.foot
      ? COMPANY_CAR.keep
      : e.k === 'consultancy' && !e.firm
        ? CONSULTANCY.split
        : 0;
  d = min(d, e.hp - e.mh * keep);
  e.hp -= d;
  if (e.k === 'update') e.load = max(0, (e.load || 0) - (d / e.mh) * 1.5);
  e.fl = 0.09;
  game.dealt[src] = (game.dealt[src] || 0) + d;
  const kr = (e.f.boss ? 0.05 : 1) * (WEAP[src as WeaponId] ? pushFactor() : 1) * slide(e, src);
  e.kx += kx * kr;
  e.ky += ky * kr;
  if (d >= 1)
    txt(
      e.x,
      e.y - e.r - 10,
      Math.round(d),
      weak ? '#7ef0e0' : cr ? '#ffd94a' : e.guarded ? '#c9b98a' : '#fff',
      cr ? 24 : 17,
    );
  sfx('hit');
  if (e.hp <= 0.01) die(e, src);
}

/* Returns the new clip, or nothing if there are so many that another one takes its value.
   safe: given back by a thief, no other thief can steal and double it again */
export function gem(x: number, y: number, v: number, safe = false) {
  if (game.gems.length > 300) {
    /* only clips have a value, sandwiches, magnets and parcels don't */
    const clips = game.gems.filter((q) => q.v && !q.dead);
    if (clips.length) pick(clips).v! += v;
    return;
  }
  const q = {
    x,
    y,
    v,
    k: v >= 10 ? 'clip3' : v >= 3 ? 'clip2' : 'clip1',
    go: 0,
    t: rnd(0, 6),
    safe,
  };
  game.gems.push(q);
  return q;
}

/* Puddle on the floor: soup or dishwater (water), both equally slippery, t is its duration in seconds */
export const puddle = (x: number, y: number, r: number, t: number, water = false) =>
  game.soup.push({ x, y, r, t, n: t, water });

/* All guests leave together with the head of the queue */
const disband = (e: Foe) => {
  for (const o of e.guests || []) {
    if (o.dead) continue;
    o.dead = 1;
    shatter(o, 8, ['#fff', '#ffd94a', '#5b8fb0']);
  }
};

/* Cash audit of the accountant: enemies near the player bring more experience */
function audit(e: Foe) {
  const { reach, xp } = skill('accountant');
  if (!working('accountant') || hypot(e.x - game.p.x, e.y - game.p.y) > reach) return 1;
  const limit = mastered('accountant')?.limit || 0;
  if (game.audited < limit) game.audited++;
  txt(e.x, e.y - e.r - 26, '×' + xp, '#7ef08a', 20);
  return xp;
}

/* With stress a second boss may still be around, the display then shows that one */
const otherBoss = () => game.foes.find((o) => o.f.boss && !o.f.part && !o.dead) || null;

/* What the seminars add when an enemy is defeated */
function aftermath(e: Foe) {
  const blast = e === game.priority && mastered('projectlead'),
    ice = (e.frozen || 0) > 0 && !e.pinned && mastered('technician'),
    rush = working('student') && mastered('student');
  if (blast) {
    flare('bang', e.x, e.y, 0.5);
    near(e.x, e.y, blast.around, (o) => {
      if (hypot(o.x - e.x, o.y - e.y) < blast.around + o.r) hit(o, e.mh * blast.blast, 'blast');
    });
  }
  if (ice) {
    const [, damage] = weaponLevel('fan', game.p.w.fan || 1);
    shatter(e, 8, ['#fff', '#bfe9ff', '#7fd4ff']);
    near(e.x, e.y, ice.around, (o) => {
      if (hypot(o.x - e.x, o.y - e.y) >= ice.around + o.r) return;
      o.slow = max(o.slow, ice.slow);
      hit(o, damage * ice.dm, 'ice');
    });
  }
  if (rush) {
    const more = min(rush.gain, rush.most - game.extended);
    game.extended += more;
    game.p.ability.left += more;
  }
}

function die(e: Foe, src: string) {
  e.dead = 1;
  /* The boss is only defeated with the second consultant */
  const partner = e.firm?.members.find((o) => !o.dead);
  if (partner) {
    shatter(e, 24, ['#fff', '#fbf6e9', '#ffd94a', '#c9a878']);
    sfx('boom');
    game.shake = max(game.shake, 8);
    if (game.boss === e) game.boss = partner;
    return;
  }
  /* Copies do not count and drop nothing, otherwise the copier would be a gold mine */
  if (!e.by) {
    recordDefeat(e.k);
    if (++game.kills === 300) earn('crowd');
    if (game.T < CLOSING) game.countedKills++;
    game.killTimes.push(game.T);
    if (game.killTimes.length > RUSH_KILLS) game.killTimes.shift();
    if (game.killTimes.length === RUSH_KILLS && game.T - game.killTimes[0]! <= 60) earn('rush');
  }
  aftermath(e);
  /* the guard dog gets a bone and trots off, away from the player */
  if (e.k === 'dog') game.strays.push({ x: e.x, y: e.y + e.r, dir: e.x < game.p.x ? -1 : 1, t: 0 });
  shatter(e, e.k === 'dog' ? 14 : e.f.boss ? 60 : 7, ['#fff', '#fbf6e9', '#ffd94a', '#ff9dae']);
  if (e.role === 'xls')
    for (let i = 0, a = rnd(0, TAU); i < 5; i++) {
      shoot(e.f.shot!, e.x, e.y, a + (i / 5) * TAU, 190, 7 * vigor(e));
      game.bad[game.bad.length - 1]!.t = 1.25;
    }
  if (e.f.parts)
    for (let i = 0; i < 3; i++) spawn(e.f.parts, e.x + rnd(-16, 16), e.y + rnd(-16, 16), e.by);
  if (e.f.spill) {
    puddle(e.x, e.y, e.f.spill, 5);
    sfx('splash');
  }
  for (const v of e.loot) gem(e.x + rnd(-40, 40), e.y + rnd(-40, 40), v * THEFT.back, true);
  if (e.role === 'copier')
    for (const o of game.foes)
      if (o.by === e && !o.dead) {
        o.dead = 1;
        shatter(o, 5, ['#fff', '#d8d8d8', '#9a9a9a']);
      }
  if (e.f.boss) {
    game.bonus += e.f.xp;
    const own = Object.keys(ACHIEVEMENTS).find((k) => ACHIEVEMENTS[k].boss === e.k);
    if (own) earn(own);
    /* On every floor someone else stands in for the bosses of the office */
    const role = bossRole(e.board ? e.board.members[0]!.k : e.k);
    if (role === 'printer' && e.hits === game.p.hits) earn('paperless');
    /* The paper shredder never keeps any XP */
    for (const { v, safe } of e.belly || [])
      gem(e.x + rnd(-110, 110), e.y + rnd(-110, 110), v!, safe);
    sfx('boom');
    game.shake = 14;
    flare('bang', e.x, e.y, 0.8);
    /* Other board members may be left, the board is only defeated with the last one */
    const next = e.board?.members.find((o) => !o.dead) || null;
    if (game.boss === e) game.boss = next || otherBoss();
    for (let i = 0; i < 10; i++) gem(e.x + rnd(-60, 60), e.y + rnd(-60, 60), e.f.xp / 10);
    if (next) return;
    /* what it leaves behind is collected in src/game/materials.ts */
    if (!game.won) game.fallen.push({ role, x: e.x, y: e.y });
    game.gems.push({ x: e.x, y: e.y, k: 'parcel', t: 0, go: 0 });
    game.bad = [];
    if (e.board) game.strikes = [];
    if (game.surge?.by === e) game.surge = null;
    if (e.k === 'queue') disband(e);
    if (e.k === 'sorter') {
      game.lanes = [];
      game.fragile = [];
      game.scan = null;
    }
    if (e.k === 'coffeemaker') game.brews = [];
    if (e.k === 'appraisal') game.question = null;
    if (e.k === 'tangle') {
      game.arms = [];
      game.p.tied = 0;
    }
    if (e.k === 'vending') game.cans = [];
    if (e.k === 'forklift') game.crates = [];
    if (e.k === 'rollshelf') game.walls = [];
    if (e.k === 'privacy') {
      game.bars = [];
      game.deadline = null;
    }
    if (e.k === 'archivist') {
      game.topples = [];
      game.lanterns = [];
    }
    if (e.k === 'paystation') {
      game.gate = null;
      game.coins = [];
    }
    if (e.k === 'consultancy') game.charts = [];
    if (e.k === 'wrecker') {
      game.towed = [];
      if (game.p.hooked === e) game.p.hooked = null;
    }
    if (e.k === 'attendant') {
      game.clamps = [];
      game.tows = [];
      game.noStopping = null;
    }
    if (e.k === 'companycar') game.convoy = null;
    if (e.k === 'cook') {
      game.ladles = [];
      game.surf = [];
    }
    if (game.swap?.by === e) game.swap = null;
    const wins = role === 'manager' && !game.won && !game.marathon;
    if (role === 'manager') finalBossDefeated(e, wins);
    /* another one from a stress level may be left */
    if (!wins && !game.boss) quip('beaten');
    if (wins) {
      game.won = true;
      game.winT = 1.1;
      game.p.inv = 3;
    }
  } else if (!e.by) {
    if (e.elite && !game.won) game.fallen.push({ role: 'elite', x: e.x, y: e.y });
    /* In the marathon only bosses bring experience, otherwise you could farm their helpers */
    if (!game.marathon) {
      gem(e.x, e.y, e.f.xp * audit(e) * ((src === 'quarrel' && mastered('lead')?.xp) || 1));
      if ((e.dazzled || 0) > 0 && random() < (mastered('guard')?.chance || 0))
        gem(e.x + rnd(-20, 20), e.y + rnd(-20, 20), e.f.xp);
    }
    const r = random();
    if (r < 0.011) game.gems.push({ x: e.x + 12, y: e.y, k: 'bread', t: 0, go: 0 });
    else if (r < 0.0145) game.gems.push({ x: e.x + 12, y: e.y, k: 'magnet', t: 0, go: 0 });
  }
}

export function hurt(d: number) {
  if (game.p.inv > 0 || working('hero') || (game.won && game.state !== 'play')) return;
  if (game.marathon) d *= 1 + MARATHON.rise * game.marathon.beaten;
  if (game.week) d *= WEEK.days[game.week.day]!.dm;
  d *=
    armorFactor() * game.day.dm * PLACES[game.place].dm * stressFactor('dm') * (demand('dm') ?? 1);
  /* The company doctor's reserve goes first */
  const kept = min(game.p.reserve, d);
  game.p.reserve -= kept;
  d -= kept;
  game.p.hp -= d;
  game.p.hits++;
  game.p.inv = hitPause();
  game.p.hurt = 0.2;
  game.shake = max(game.shake, 6);
  sfx('hurt');
  if (kept) txt(game.p.x, game.p.y - 66, '-' + Math.round(kept), '#8fc7ea', 22);
  if (d || !kept) txt(game.p.x, game.p.y - 44, '-' + Math.round(d), '#ff8d80', 22);
  if (game.p.hp <= 0) {
    if (game.p.rev > 0) {
      game.p.rev--;
      game.p.hp = game.p.mh / 2;
      game.p.inv = 3;
      game.waves.push({ x: game.p.x, y: game.p.y, R: 320, r: 10, d: 20, h: new Set() });
      sfx('win');
      say(texts.messages.sicknote);
    } else {
      game.p.hp = 0;
      finish(false);
    }
  }
}

/* The enemy at whose place a projectile starts */
function sender(x: number, y: number) {
  let by: Foe | undefined,
    least = Infinity;
  near(x, y, 60, (e) => {
    const d = hypot(e.x - x, e.y - y) - e.r;
    if (d < least && d < 30) [by, least] = [e, d];
  });
  return by;
}

export function shoot(k: string, x: number, y: number, a: number, v: number, dm: number) {
  const shot: BadShot = { k, x, y, vx: cos(a) * v, vy: sin(a) * v, dm, t: 5, rot: 0 };
  /* only the restart of the IT colleague needs to know who it was */
  if (mastered('it')) shot.by = sender(x, y);
  game.bad.push(shot);
}
