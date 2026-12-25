/* Kantine: rutschige Suppe, rollende Tabletts und die Angriffe der Kantinenchefin. */
import { TAU, PI, abs, floor, hypot, min, max, sin, cos, atan2, clamp, rnd } from '../util.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { CS, props } from './map.js';
import { near, hit, hurt, shoot, burst } from './combat.js';

/* grip: wie schnell die Spielfigur in Suppe die Richtung wechselt, je kleiner, desto rutschiger.
   Gegner rutschen höchstens last Sekunden geradeaus, um den Faktor speed schneller. */
const SLIP = { grip: 1.7, speed: 1.25, last: 1.2 };
/* Ein Tablett wartet, klappert warn Sekunden lang und rollt dann seine Bahn entlang, abwechselnd hin und zurück. */
export const TRAY = { every: 7, warn: 1.3, speed: 430, r: 24, dm: 6, foeDm: 22 };
/* Kellenschlag: Radius und Vorwarnung in Sekunden */
export const LADLE = { r: 80, warn: 1, dm: 18 };
/* Suppenwelle: Tempo, größter Radius, halbe Dicke, Zahl und halbe Breite der Lücken (im Bogenmaß) */
export const SURF = { v: 190, R: 560, thick: 13, gaps: 4, gap: 0.36, dm: 14 };

/* Pfützen sind flach gedrückte Kreise */
const within = (q, x, y) => hypot(x - q.x, (y - q.y) / 0.68) < q.r;

/* Steht o mit den Füßen in Suppe? Feste Pfützen liegen immer ganz in ihrem Feld. */
export function inSoup(o) {
  const y = o.y + o.r * 0.6,
    { soup } = props(floor(o.x / CS + 0.5), floor(y / CS + 0.5));
  return !!soup?.some((q) => within(q, o.x, y)) || game.soup.some((q) => within(q, o.x, y));
}

/* Geschwindigkeit der Spielfigur: In Suppe ändert sie sich nur langsam, sonst gilt sofort das Ziel. */
export function glide(p, vx, vy, dt) {
  if (!inSoup(p)) {
    p.glide = null;
    return [vx, vy];
  }
  const q = (p.glide ??= { x: vx, y: vy }),
    k = min(1, SLIP.grip * dt);
  q.x += (vx - q.x) * k;
  q.y += (vy - q.y) * k;
  return [q.x, q.y];
}

/* Richtung und Tempo eines Gegners in Suppe */
export function slip(e, a, v, dt) {
  if (!inSoup(e)) {
    e.slip = null;
    return [a, v];
  }
  e.slip ??= { a, t: SLIP.last };
  e.slip.t -= dt;
  return e.slip.t > 0 && v > 0 ? [e.slip.a, v * SLIP.speed] : [a, v];
}

/* Wo ist das Tablett der Bahn q? pass zählt die Fahrten, dir ist die Richtung. */
export function trayAt(q) {
  const t = (game.T + q.ph) / TRAY.every,
    pass = floor(t),
    dir = pass % 2 ? -1 : 1,
    roll = (q.x2 - q.x1) / TRAY.speed,
    s = (t - pass) * TRAY.every - (TRAY.every - TRAY.warn - roll),
    way = clamp((s - TRAY.warn) / roll, 0, 1);
  return {
    pass,
    dir,
    state: s < 0 ? 0 : s < TRAY.warn ? 1 : 2,
    x: dir > 0 ? q.x1 + (q.x2 - q.x1) * way : q.x2 - (q.x2 - q.x1) * way,
    y: q.y,
  };
}

function updateTrays(dt) {
  const cx = floor(game.p.x / CS + 0.5),
    cy = floor(game.p.y / CS + 0.5);
  for (let i = -3; i < 3; i++)
    for (let j = -2; j < 3; j++)
      for (const q of props(cx + i, cy + j).trays || []) {
        const o = trayAt(q),
          { p } = game;
        if (o.state === 1 && abs(q.y - p.y) < 260 && p.x > q.x1 - 200 && p.x < q.x2 + 200)
          sfx('rattle');
        if (o.state < 2) continue;
        if (hypot(p.x - o.x, p.y - o.y) < p.r + TRAY.r) {
          /* Das Tablett nimmt die Spielfigur mit und schiebt sie dabei zur Seite, Schaden gibt es einmal pro Fahrt. */
          p.x += o.dir * TRAY.speed * 0.8 * dt;
          p.y += (p.y < o.y ? -1 : 1) * 150 * dt;
          const id = [q.x1, q.y, o.pass].join();
          if (p.tray !== id) {
            p.tray = id;
            hurt(TRAY.dm);
            if (game.state !== 'play') return;
          }
        }
        near(o.x, o.y, TRAY.r + 20, (e) => {
          if (e.f.fly || e.f.boss || (e.trayUntil || 0) > game.T) return;
          if (hypot(e.x - o.x, e.y - o.y) > e.r + TRAY.r) return;
          e.trayUntil = game.T + 0.5;
          hit(e, TRAY.foeDm, 'tray', o.dir * 420, (e.y < o.y ? -1 : 1) * 200);
        });
      }
}

/* water: Spülwasser statt Suppe, genauso rutschig */
export const puddle = (x, y, r, t, water = false) => game.soup.push({ x, y, r, t, n: t, water });

function updateLadles(dt) {
  for (const q of game.ladles) {
    q.t -= dt;
    if (q.t > 0) continue;
    puddle(q.x, q.y, LADLE.r * 0.9, 6);
    burst(q.x, q.y, 14, ['#a9c653', '#7f9c34', '#ff8a3c']);
    sfx('splash');
    game.shake = max(game.shake, 6);
    if (within({ ...q, r: LADLE.r }, game.p.x, game.p.y + 8)) hurt(LADLE.dm);
    if (game.state !== 'play') return;
  }
  game.ladles = game.ladles.filter((q) => q.t > 0);
}

/* Liegt die Richtung a in einer Lücke der Welle? */
export const inGap = (w, a) => {
  const part = TAU / SURF.gaps,
    q = (((a - w.a) % part) + part) % part;
  return min(q, part - q) < SURF.gap;
};

function updateSurf(dt) {
  for (const w of game.surf) {
    w.r += SURF.v * dt;
    const dx = game.p.x - w.x,
      dy = game.p.y - w.y;
    if (w.hit || abs(hypot(dx, dy) - w.r) > SURF.thick + game.p.r * 0.5) continue;
    if (inGap(w, atan2(dy, dx))) continue;
    w.hit = true;
    hurt(SURF.dm);
    if (game.state !== 'play') return;
  }
  /* Beim Verlaufen bleibt zwischen den Lücken Suppe liegen */
  for (const w of game.surf)
    if (!w.spilt && w.r > 230) {
      w.spilt = true;
      for (let i = 0; i < SURF.gaps; i++) {
        const a = w.a + ((i + 0.5) / SURF.gaps) * TAU;
        puddle(w.x + cos(a) * 230, w.y + sin(a) * 230, 58, 5);
      }
    }
  game.surf = game.surf.filter((w) => w.r < SURF.R);
}

export function updateCanteen(dt) {
  for (const q of game.soup) q.t -= dt;
  game.soup = game.soup.filter((q) => q.t > 0);
  for (const f of [updateTrays, updateLadles, updateSurf]) {
    f(dt);
    if (game.state !== 'play') return;
  }
}

/* a ist die Richtung zur Spielfigur. */
export function cookAttack(e, a, dt) {
  /* Kellenschlag: mehrmals nacheinander dorthin, wo die Spielfigur gerade ist */
  if (e.serve > 0 && (e.next -= dt) <= 0) {
    e.serve--;
    e.next = 0.55;
    game.ladles.push({ x: game.p.x, y: game.p.y + 8, t: LADLE.warn });
  }
  if (e.act > 0) return;
  e.n++;
  const m = e.n % 3;
  if (m === 1) {
    e.serve = 4;
    e.next = 0;
    e.act = 3;
    e.say = texts.cookTalk.ladle;
  } else if (m === 2) {
    /* Die nächste Lücke liegt schräg neben der Spielfigur, mal links, mal rechts */
    game.surf.push({ x: e.x, y: e.y, r: e.r, a: a + (rnd(0, 1) < 0.5 ? -1 : 1) * 0.6 });
    e.act = 2.6;
    e.say = texts.cookTalk.wave;
    sfx('splash');
  } else {
    for (let i = 0; i < 18; i++) shoot('dumpling', e.x, e.y, a + (i / 18) * TAU, 165, 13);
    for (let i = -2; i < 3; i++) shoot('dumpling', e.x, e.y, a + (i * PI) / 14, 235, 13);
    e.act = 2.4;
    e.say = texts.cookTalk.dumplings;
  }
  e.sayT = 1.8;
}
