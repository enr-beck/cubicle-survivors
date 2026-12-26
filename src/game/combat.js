/* Gegner finden, treffen und erscheinen lassen. */
import { floor, rnd, max, random, TAU, sin, cos, pick, min } from '../util.js';
import { field } from '../canvas.js';
import { FOE, THEFT, COPY, QUEUE, BOARD } from '../data/foes.js';
import { PLACES, ROLL, TRAINING } from '../data/days.js';
import { WEAP } from '../data/weapons.js';
import { isUnlocked } from '../save.js';
import { sfx } from '../sound.js';
import { game, mulD, armorFactor, hitPause } from '../state.js';
import { texts } from '../i18n.js';
import { say, earn } from './messages.js';
import { bossRole } from './schedule.js';
import { flare, shatter } from './debris.js';
import { finish } from '../ui/result.js';

/* So viele Gegner in 60 Sekunden schalten den Schaumstoffblaster frei */
export const RUSH_KILLS = 500;

const grid = new Map();

export function regrid() {
  grid.clear();
  for (const e of game.foes) {
    const k = floor(e.x / 64) * 100003 + floor(e.y / 64);
    const a = grid.get(k);
    a ? a.push(e) : grid.set(k, [e]);
  }
}

export function near(x, y, r, fn) {
  r += 56;
  for (let i = floor((x - r) / 64); i <= floor((x + r) / 64); i++)
    for (let j = floor((y - r) / 64); j <= floor((y + r) / 64); j++) {
      const a = grid.get(i * 100003 + j);
      if (a) for (const e of a) if (!e.dead && fn(e) === false) return;
    }
}

export function target(rng = 560) {
  let b = null,
    bd = rng * rng;
  for (const e of game.foes) {
    const d = (e.x - game.p.x) ** 2 + (e.y - game.p.y) ** 2;
    if (d < bd) {
      bd = d;
      b = e;
    }
  }
  return b;
}

export function rim() {
  const [a, b] = field(),
    s = floor(rnd(0, 4)),
    m = 50;
  return s < 2
    ? [game.p.x + rnd(-a, a), game.p.y + (s ? 1 : -1) * (b + m)]
    : [game.p.x + (s - 2 ? 1 : -1) * (a + m), game.p.y + rnd(-b, b)];
}

/* Einarbeitungszeit, siehe TRAINING. In der täglichen Schicht sind alle Waffen verfügbar, dort gilt sie nicht. */
const training = () =>
  game.dailyRun
    ? 1
    : 1 - TRAINING.relief * TRAINING.weapons.filter((k) => !isUnlocked(WEAP[k])).length;

/* Wer im aktuellen Stockwerk für den Gegner k erscheint, siehe PLACES */
function localFoe(k) {
  let r = random();
  for (const [id, share] of Object.entries(PLACES[game.place].foes?.[k] || {}))
    if ((r -= share) < 0) return id;
  return k;
}

/* Wessen Verhalten ein Gegner hat: Das Datenpaket verhält sich zum Beispiel wie die E-Mail */
const roleOf = (k) => FOE[k].like || k;

const tooMany = (k) => {
  const { cap, pause } = FOE[k],
    role = roleOf(k);
  return (
    cap &&
    (game.foes.filter((e) => e.role === role && !e.dead).length >= cap ||
      game.T - game.lastSpawn[role] < pause)
  );
};

/* by: der Kopierer, wenn der neue Gegner eine Kopie ist */
export function spawn(k, x, y, by = null) {
  if (!by) k = localFoe(k);
  if (tooMany(k)) k = localFoe('note');
  const f = FOE[k],
    role = roleOf(k),
    m = game.T / 60;
  game.lastSpawn[role] = game.T;
  if (texts.foeIntros[k] && !game.seen[k]) {
    game.seen[k] = 1;
    say(texts.foeIntros[k]);
  }
  if (x === undefined) [x, y] = rim();
  const late = max(0, m - 8);
  const hp =
    game.day.hp *
    training() *
    (by ? COPY.hp : 1) *
    (f.boss
      ? f.hp * (1 + late * 0.4)
      : f.hp * ROLL.foeHp[game.place] * (1 + m * 0.2 + m * m * 0.052 + late * late * 0.7));
  const e = {
    k,
    role,
    f,
    x,
    y,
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

export function txt(x, y, s, c = '#fff', z = 17) {
  if (game.texts.length < 70) game.texts.push({ x: x + rnd(-8, 8), y, s, c, z, t: 0.7 });
}

export function hit(e, d, src, kx = 0, ky = 0) {
  if (e.dead) return;
  if (e.head) {
    e.fl = 0.09;
    hit(e.head, d * QUEUE.share, src);
    return;
  }
  d *= mulD();
  /* The board protects every member who does not have the floor */
  if (e.guarded) d *= BOARD.guard;
  const cr = random() < 0.08;
  if (cr) d *= 2;
  d = min(d, e.hp);
  e.hp -= d;
  if (e.k === 'update') e.load = max(0, (e.load || 0) - (d / e.mh) * 1.5);
  e.fl = 0.09;
  game.dealt[src] = (game.dealt[src] || 0) + d;
  const kr = e.f.boss ? 0.05 : 1;
  e.kx += kx * kr;
  e.ky += ky * kr;
  if (d >= 1)
    txt(
      e.x,
      e.y - e.r - 10,
      Math.round(d),
      cr ? '#ffd94a' : e.guarded ? '#c9b98a' : '#fff',
      cr ? 24 : 17,
    );
  sfx('hit');
  if (e.hp <= 0.01) die(e);
}

/* Returns the new clip, or nothing if there are so many that another one takes its value.
   safe: Rückgabe vom Dieb, die kein anderer noch einmal stehlen und verdoppeln kann */
export function gem(x, y, v, safe = false) {
  if (game.gems.length > 300) {
    pick(game.gems).v += v;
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

/* Pfütze am Boden: Suppe oder Spülwasser (water), beide gleich rutschig, t ist ihre Dauer in Sekunden */
export const puddle = (x, y, r, t, water = false) => game.soup.push({ x, y, r, t, n: t, water });

/* Mit dem Kopf der Warteschlange gehen auch alle Gäste */
const disband = (e) => {
  for (const o of e.guests || []) {
    if (o.dead) continue;
    o.dead = 1;
    shatter(o, 8, ['#fff', '#ffd94a', '#5b8fb0']);
  }
};

function die(e) {
  e.dead = 1;
  /* Kopien zählen nicht und lassen nichts fallen, sonst wäre der Kopierer eine Goldgrube */
  if (!e.by) {
    if (++game.kills === 300) earn('crowd');
    game.killTimes.push(game.T);
    if (game.killTimes.length > RUSH_KILLS) game.killTimes.shift();
    if (game.killTimes.length === RUSH_KILLS && game.T - game.killTimes[0] <= 60) earn('rush');
  }
  shatter(e, e.f.boss ? 60 : 7, ['#fff', '#fbf6e9', '#ffd94a', '#ff9dae']);
  if (e.role === 'xls')
    for (let i = 0, a = rnd(0, TAU); i < 5; i++) {
      shoot(e.f.shot, e.x, e.y, a + (i / 5) * TAU, 190, 7);
      game.bad[game.bad.length - 1].t = 1.25;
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
    /* Bosse anderer Stockwerke zählen für dieselben Erfolge wie ihre Kollegen im Büro */
    const role = bossRole(e.board ? e.board.members[0].k : e.k);
    if (role === 'printer') {
      earn('paperjam');
      if (e.hits === game.p.hits) earn('paperless');
    }
    if (role === 'meeting') earn('meeting');
    /* The paper shredder never keeps any XP */
    for (const { v, safe } of e.belly || [])
      gem(e.x + rnd(-110, 110), e.y + rnd(-110, 110), v, safe);
    sfx('boom');
    game.shake = 14;
    flare('bang', e.x, e.y, 0.8);
    /* Other board members may be left, the board is only defeated with the last one */
    const next = e.board?.members.find((o) => !o.dead) || null;
    if (game.boss === e) game.boss = next;
    for (let i = 0; i < 10; i++) gem(e.x + rnd(-60, 60), e.y + rnd(-60, 60), e.f.xp / 10);
    if (next) return;
    game.gems.push({ x: e.x, y: e.y, k: 'parcel', t: 0, go: 0 });
    game.bad = [];
    if (e.board) game.strikes = [];
    if (e.k === 'cabinet') game.surge = null;
    if (e.k === 'queue') disband(e);
    if (e.k === 'cook') {
      game.ladles = [];
      game.surf = [];
    }
    if (game.swap?.by === e) game.swap = null;
    if (role === 'manager' && !game.won) {
      game.won = true;
      game.winT = 1.1;
      game.p.inv = 3;
    }
  } else if (!e.by) {
    gem(e.x, e.y, e.f.xp);
    const r = random();
    if (r < 0.011) game.gems.push({ x: e.x + 12, y: e.y, k: 'bread', t: 0, go: 0 });
    else if (r < 0.0145) game.gems.push({ x: e.x + 12, y: e.y, k: 'magnet', t: 0, go: 0 });
  }
}

export function hurt(d) {
  if (game.p.inv > 0 || (game.won && game.state !== 'play')) return;
  d *= armorFactor() * game.day.dm;
  game.p.hp -= d;
  game.p.hits++;
  game.p.inv = hitPause();
  game.p.hurt = 0.2;
  game.shake = max(game.shake, 6);
  sfx('hurt');
  txt(game.p.x, game.p.y - 44, '-' + Math.round(d), '#ff8d80', 22);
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

export function shoot(k, x, y, a, v, dm) {
  game.bad.push({ k, x, y, vx: cos(a) * v, vy: sin(a) * v, dm, t: 5, rot: 0 });
}
