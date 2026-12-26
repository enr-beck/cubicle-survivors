/* Teilchen, in die Gegner zerfallen, und kurze Lichteffekte. Nichts davon beeinflusst die Runde. */
import { TAU, sin, cos, max, min, rnd, pick } from '../util.js';
import { DEBRIS } from '../data/debris.js';
import { effectLevel, someEffects } from '../graphics/level.js';
import { game } from '../state.js';

const LIMIT = { off: 260, low: 260, full: 360 };

/* Bewegung je Material: Tempo, Schwerkraft, Bremse durch die Luft, Dauer, Größe und Drehung */
const MATERIAL = {
  paper: { v: [60, 230], g: 210, drag: 3.2, t: [0.6, 1.1], s: [6, 10], spin: 5 },
  crumb: { v: [40, 180], g: 520, drag: 0.6, t: [0.35, 0.65], s: [3, 6], spin: 6 },
  shard: { v: [70, 230], g: 430, drag: 0.8, t: [0.35, 0.65], s: [5, 9], spin: 10 },
  drop: { v: [40, 190], g: 460, drag: 0.8, t: [0.35, 0.6], s: [4, 8], spin: 0 },
  spark: { v: [150, 360], g: 260, drag: 2.4, t: [0.18, 0.42], s: [2, 3.2], spin: 0 },
  piece: { v: [50, 130], g: 330, drag: 1, t: [0.35, 0.6], s: [1, 1], spin: 6 },
};

function add(x, y, k, c, more) {
  if (game.bits.length >= LIMIT[effectLevel()]) return;
  const m = MATERIAL[k],
    a = rnd(0, TAU),
    v = rnd(...m.v);
  game.bits.push({
    k,
    c,
    x,
    y,
    vx: cos(a) * v,
    vy: sin(a) * v - 50,
    g: m.g,
    drag: m.drag,
    t: rnd(...m.t),
    s: rnd(...m.s),
    r: rnd(0, TAU),
    spin: rnd(-m.spin, m.spin),
    ...more,
  });
}

/* Konfetti in festen Farben */
export function burst(x, y, n, cols) {
  for (let i = 0; i < n && game.bits.length < LIMIT[effectLevel()]; i++) {
    const a = rnd(0, TAU),
      v = rnd(40, 190);
    game.bits.push({
      x,
      y,
      vx: cos(a) * v,
      vy: sin(a) * v - 50,
      g: 260,
      drag: 0,
      spin: 8,
      t: rnd(0.3, 0.7),
      c: pick(cols),
      r: rnd(0, 3),
      s: rnd(3, 7),
    });
  }
}

/* Ein besiegter Gegner zerfällt. cols ist sein Konfetti, wenn die Effekte aus sind. */
export function shatter(e, n, cols) {
  if (!someEffects()) {
    burst(e.x, e.y, n, cols);
    return;
  }
  const { cut, ...parts } = DEBRIS[e.k],
    /* Kopien sind schwarz-weiß */
    gray = ['#fff', '#d8d8d8', '#9a9a9a'],
    kinds = Object.entries(parts);
  if (cut) {
    const cells = e.f.boss ? 5 : 3;
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < cells; j++) {
        /* vom Mittelpunkt der Zeichnung weg */
        const u = (i + 0.5) / cells - 0.5,
          v = (j + 0.5) / cells - 0.5,
          q = e.f.boss ? 420 : 230;
        add(e.x, e.y + e.r, 'piece', '', {
          vx: u * q + rnd(-40, 40),
          vy: v * q * 0.7 - 70 + rnd(-40, 40),
          r: 0,
          of: e.k,
          gray: !!e.by,
          i,
          j,
          cells,
          face: e.x > game.p.x ? -1 : 1,
        });
      }
  }
  for (let i = 0; i < n; i++) {
    const [k, colors] = kinds[i % kinds.length];
    add(e.x + rnd(-0.4, 0.4) * e.r, e.y + rnd(-0.4, 0.4) * e.r, k, pick(e.by ? gray : colors));
  }
}

export function updateBits(dt) {
  for (const b of game.bits) {
    b.t -= dt;
    const slow = max(0, 1 - b.drag * dt);
    b.vx *= slow;
    b.vy = b.vy * slow + b.g * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.r += dt * b.spin;
  }
  game.bits = game.bits.filter((b) => b.t > 0);
  for (const o of game.flares) o.t += dt;
  game.flares = game.flares.filter((o) => o.t < o.n);
}

/* Lichteffekt von n Sekunden: 'boss' beim Auftritt, 'bang' beim Sieg über einen Boss, 'promotion' bei einer Beförderung */
export const flare = (k, x, y, n) => game.flares.push({ k, x, y, t: 0, n });

/* Zeitlupe beim Auftritt eines Bosses, in echten Sekunden. Sie streckt nur die Zeit auf dem Bildschirm:
   Die Spielschleife rechnet kleinere Schritte, Uhr und Regeln bleiben gleich, und der Bot merkt nichts davon. */
export const SLOW = { last: 0.9, speed: 0.3, ease: 0.35 };
export function slowed(dt) {
  if (game.slowT <= 0) return dt;
  game.slowT -= dt;
  return dt * (1 - (1 - SLOW.speed) * min(1, max(0, game.slowT) / SLOW.ease));
}
