/* Basement archive: ceiling lamps with motion detectors and the attacks of the forgotten archivist. */
import { TAU, PI, abs, cos, hypot, max, rnd, sin, floor, random } from '../util.ts';
import { ARCHIVIST } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.js';
import { game } from '../state.ts';
import { LAMPS } from './map.ts';
import { hit, hurt, near, shoot } from './combat.ts';
import { burst } from './debris.ts';
import type { Foe, Point } from '../types.ts';

const FILES = ['#d9b98a', '#fbf6e9', '#8fb4d8', '#c9705c'];

/* Whoever switches on the lamps besides the player. Ordinary enemies don't, otherwise all would be on all the time. */
const NOTICED = [
  'thief',
  'copier',
  'consultant',
  'chatterbox',
  'sneezer',
  'micromanager',
  'racer',
  'auditor',
  'council',
];
const noticed = (e: Foe) => !e.dead && ((e.f.boss && !e.f.part) || NOTICED.includes(e.role));

/* The archivist while hiding between the false lanterns */
export const hiding = () => game.foes.find((e) => (e.hide || 0) > 0 && !e.dead);

/* The giant moth while it eats the light */
const eating = () => game.foes.some((e) => e.k === 'moth' && (e.swoops || 0) > 0 && !e.dead);

/* The lamps only change what you see, never a rule */
function updateLamps(dt: number) {
  for (const q of game.lamps) {
    q.t -= dt;
    q.on += dt;
  }
  if (game.ev?.k === 'dark' || hiding() || eating()) game.lamps = [];
  else
    for (const o of [game.p, ...game.foes.filter(noticed)]) {
      const x = floor(o.x / LAMPS.x + 0.5) * LAMPS.x,
        y = floor(o.y / LAMPS.y + 0.5) * LAMPS.y;
      if (hypot(o.x - x, o.y - y) > LAMPS.near) continue;
      const lit = game.lamps.find((q) => q.x === x && q.y === y);
      if (lit) lit.t = LAMPS.last;
      else {
        game.lamps.push({ x, y, t: LAMPS.last, on: 0 });
        if (o === game.p) sfx('lamp');
      }
    }
  game.lamps = game.lamps.filter((q) => q.t > 0);
}

/* Index cards fly outwards, stop and return to the archivist */
function updateCards(dt: number) {
  const { hold, back } = ARCHIVIST.cards;
  for (const b of game.bad) {
    if (!b.due) continue;
    const { due } = b;
    due.t -= dt;
    if (due.t > 0) continue;
    if (due.t > -hold) {
      b.vx = b.vy = 0;
      continue;
    }
    due.to ??= { x: due.by.x, y: due.by.y };
    const x = due.to.x - b.x,
      y = due.to.y - b.y,
      l = hypot(x, y);
    if (l < 22) b.t = 0;
    b.vx = (x / (l || 1)) * back;
    b.vy = (y / (l || 1)) * back;
  }
}

/* Is o within the strip that the shelf q covers? */
export function underShelf(q: Point & { a: number }, o: Point, more = 0) {
  const { half, length } = ARCHIVIST.topple,
    x = o.x - q.x,
    y = o.y - q.y;
  return (
    abs(x * cos(q.a) + y * sin(q.a)) < length / 2 + more &&
    abs(y * cos(q.a) - x * sin(q.a)) < half + more
  );
}
function updateTopples(dt: number) {
  const { topple } = ARCHIVIST,
    { p } = game;
  for (const q of game.topples) {
    const before = q.t;
    q.t -= dt;
    if (before > 0 && q.t <= 0) {
      sfx('boom');
      game.shake = max(game.shake, 7);
      for (const i of [-1, 0, 1])
        burst(
          q.x + (cos(q.a) * i * topple.length) / 3,
          q.y + (sin(q.a) * i * topple.length) / 3,
          7,
          FILES,
        );
      near(q.x, q.y, topple.length / 2, (e) => {
        if (!e.f.fly && !e.f.boss && underShelf(q, e, e.r * 0.5)) hit(e, topple.foeDm, 'topple');
      });
      if (underShelf(q, p, p.r * 0.5)) hurt(topple.dm);
      if (game.state !== 'play') return;
    }
    if (q.t > 0) continue;
    /* the files on the floor slow everyone down */
    if (underShelf(q, p) && !p.roll) p.slow = max(p.slow, 0.12);
    near(q.x, q.y, topple.length / 2, (e) => {
      if (!e.f.fly && !e.f.boss && underShelf(q, e)) e.slow = max(e.slow, 0.12);
    });
  }
  game.topples = game.topples.filter((q) => q.t > -topple.rest);
}

/* The false lanterns come closer like the real one and burst into cards at the end */
function updateLanterns(dt: number) {
  const { hide, cards } = ARCHIVIST,
    { p } = game;
  for (const q of game.lanterns) {
    q.t -= dt;
    const x = p.x - q.x,
      y = p.y - q.y,
      l = hypot(x, y) || 1;
    if (l > hide.stop) {
      q.x += (x / l) * hide.v * dt;
      q.y += (y / l) * hide.v * dt;
    }
    if (q.t > 0) continue;
    burst(q.x, q.y, 12, FILES);
    sfx('cards');
    for (let i = 0; i < hide.burst; i++)
      shoot('overdue', q.x, q.y, (i / hide.burst) * TAU + q.a, hide.speed, cards.dm);
  }
  game.lanterns = game.lanterns.filter((q) => q.t > 0);
}

export function updateArchive(dt: number) {
  if (game.place === 'archive') updateLamps(dt);
  updateCards(dt);
  updateTopples(dt);
  if (game.state === 'play') updateLanterns(dt);
}

/* One ring of cards, turned by a */
function throwCards(e: Foe, a: number) {
  const { n, v, out, dm } = ARCHIVIST.cards;
  for (let i = 0; i < n; i++) {
    shoot('overdue', e.x, e.y, a + (i / n) * TAU, v, dm);
    Object.assign(game.bad.at(-1)!, { t: 9, due: { by: e, t: out } });
  }
  sfx('cards');
}

/* a is the direction to the player, d the distance. Returns the speed. */
export function archivistAttack(e: Foe, a: number, v: number, d: number, dt: number) {
  const { cards, topple, hide } = ARCHIVIST,
    { p } = game,
    talk = (text: string) => {
      e.say = text;
      e.sayT = 1.8;
    };
  if ((e.rings || 0) > 0 && (e.next! -= dt) <= 0) {
    e.rings!--;
    e.next = cards.every;
    /* the gaps of the second ring lie behind the cards of the first */
    throwCards(e, a + (e.rings! % 2 ? 0.5 : 0) * (TAU / cards.n));
  }
  if ((e.shelves || 0) > 0 && (e.next! -= dt) <= 0) {
    e.shelves!--;
    e.next = topple.every;
    /* always across the aisle, so that the way out is along it */
    game.topples.push({
      x: p.x,
      y: p.y,
      a: PI / 2 + rnd(-topple.tilt, topple.tilt),
      t: topple.warn,
    });
    sfx('creak');
  }
  if ((e.hide || 0) > 0) {
    e.hide! -= dt;
    return d > hide.stop ? hide.v : 0;
  }
  if (e.act <= 0) {
    e.n++;
    const m = e.n % 3;
    if (m === 1) {
      e.rings = cards.rings;
      e.next = 0;
      e.act = cards.every + cards.out + cards.hold + 1.6;
      talk(texts.archivistTalk.cards);
    } else if (m === 2) {
      e.shelves = topple.count;
      e.next = 0;
      e.act = topple.every * topple.count + topple.warn + 0.4;
      talk(texts.archivistTalk.topple);
    } else {
      const from = rnd(0, TAU),
        real = floor(random() * hide.lanterns);
      for (let i = 0; i < hide.lanterns; i++) {
        const w = from + (i / hide.lanterns) * TAU,
          x = p.x + cos(w) * hide.away,
          y = p.y + sin(w) * hide.away;
        if (i === real) Object.assign(e, { x, y });
        else game.lanterns.push({ by: e, x, y, a: w, t: hide.last });
      }
      e.hide = hide.last;
      e.sayT = 0;
      e.act = hide.last + 1.2;
      sfx('power');
    }
  }
  /* stands still while throwing and pulling the shelves down */
  return (e.rings || 0) > 0 || (e.shelves || 0) > 0 ? 0 : v;
}
