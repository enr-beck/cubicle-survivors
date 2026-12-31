/* Effects for the mood: particles, glow, light in the room, trails and steam. They never show anything
   you need for playing, and can be reduced or turned off in the settings. */
import { TAU, sin, cos, min, max, exp, abs, floor, hypot, ceil } from '../util.ts';
import { g, calm, cam, shaking, W, Z } from '../canvas.ts';
import { clockTime, game } from '../state.ts';
import { hasGoldenShots } from '../game/looks.ts';
import { putPiece } from './sprites.ts';
import type { Piece } from './sprites.ts';
import { allEffects, someEffects } from './level.ts';
import { LAMPS } from '../game/map.ts';
import { daylight, drawSun } from './daylight.ts';
import type { Bit, Body, Foe, FoeId, Game, PlaceId, Point } from '../types.ts';
import type { XY } from './types.ts';

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/* '#fff' written out, so that the opacity can be appended */
const full = (color: string) => (color.length === 4 ? color.replace(/[^#]/g, '$&$&') : color);

/* Soft spot in one colour, drawn once and then remembered */
const spots: Record<string, HTMLCanvasElement> = {};
function spot(color: string) {
  if (spots[color]) return spots[color];
  const c = canvas(128, 128),
    x = c.getContext('2d')!,
    r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of [
    [0, 1],
    [0.25, 0.62],
    [0.55, 0.2],
    [1, 0],
  ] as const) {
    x.globalAlpha = 1;
    r.addColorStop(
      at,
      full(color) +
        floor(a * 255)
          .toString(16)
          .padStart(2, '0'),
    );
  }
  x.fillStyle = r;
  x.fillRect(0, 0, 128, 128);
  return (spots[color] = c);
}

/* ---- Particles ---- */

const SHAPES: Record<string, (q: Bit) => void> = {
  /* Sheets turn as they fall, so you see them wide at times and narrow at others */
  paper(q) {
    g.scale(1, 0.25 + 0.75 * abs(sin(q.r * 1.7)));
    g.fillRect(-q.s / 2, -q.s * 0.65, q.s, q.s * 1.3);
    g.fillStyle = 'rgba(32,28,40,.28)';
    g.fillRect(-q.s * 0.3, -q.s * 0.25, q.s * 0.6, 1.2);
    g.fillRect(-q.s * 0.3, q.s * 0.1, q.s * 0.4, 1.2);
  },
  crumb(q) {
    g.beginPath();
    g.roundRect(-q.s / 2, -q.s * 0.4, q.s, q.s * 0.8, q.s * 0.3);
    g.fill();
  },
  shard(q) {
    g.beginPath();
    g.moveTo(-q.s * 0.6, q.s * 0.4);
    g.lineTo(q.s * 0.1, -q.s * 0.7);
    g.lineTo(q.s * 0.6, q.s * 0.3);
    g.fill();
  },
  drop(q) {
    g.beginPath();
    g.arc(0, 0, q.s * 0.5, 0, TAU);
    g.fill();
  },
};

export function drawBits() {
  for (const q of game.bits) {
    g.globalAlpha = min(1, q.t * (q.k === 'piece' ? 4 : 3));
    if (q.k === 'spark') {
      /* Line along the trajectory */
      g.strokeStyle = q.c;
      g.lineWidth = q.s;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(q.x, q.y);
      g.lineTo(q.x - q.vx * 0.05, q.y - q.vy * 0.05);
      g.stroke();
      continue;
    }
    if (q.k === 'piece') {
      putPiece(q as Piece);
      continue;
    }
    g.save();
    g.translate(q.x, q.y);
    g.rotate(q.r);
    g.fillStyle = q.c;
    if (q.k) SHAPES[q.k]!(q);
    else g.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * 0.7);
    g.restore();
  }
  g.globalAlpha = 1;
}

/* ---- Muzzle flashes ---- */

/* Distance from the player, length, colours from outside to inside, light */
const MUZZLES: Record<string, { from: number; size: number; colors: string[]; glow: string }> = {
  stapler: { from: 25, size: 30, colors: ['#ffb02e', '#ffe98a', '#fff'], glow: '#ffd98a' },
  blaster: { from: 27, size: 33, colors: ['#ff7a2e', '#ffc44a', '#fff6d0'], glow: '#ffa85a' },
  gold: { from: 26, size: 36, colors: ['#e89a12', '#ffd94a', '#fffbe0'], glow: '#ffd94a' },
};
/* Outline of a flash that points to the right: a long tip in front, short ones at the sides */
const FLASH: XY[] = [
  [-0.12, 0],
  [0.02, -0.2],
  [0.2, -0.5],
  [0.34, -0.2],
  [0.7, -0.3],
  [0.62, -0.1],
  [1.15, 0],
  [0.62, 0.1],
  [0.7, 0.3],
  [0.34, 0.2],
  [0.2, 0.5],
  [0.02, 0.2],
];

export function drawMuzzles() {
  for (const { k, angles, t, n } of game.muzzles) {
    const { from, size, colors, glow } = MUZZLES[hasGoldenShots(k) ? 'gold' : k]!,
      q = 1 - t / n,
      /* many at once are smaller and further out, so that the player stays visible */
      many = angles.length > 1,
      s = size * (0.55 + 0.45 * q) * (many ? 0.75 : 1),
      out = from + (many ? 8 : 0);
    for (const a of angles) {
      const x = game.p.x + cos(a) * out,
        y = game.p.y - 8 + sin(a) * out;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.globalAlpha = min(1, q * 2);
      for (const [i, color] of colors.entries()) {
        const z = s * (1 - i * 0.3);
        g.fillStyle = color;
        g.beginPath();
        for (const [u, v] of FLASH) g.lineTo(u * z, v * z);
        g.fill();
      }
      g.restore();
      light(x + cos(a) * s * 0.4, y + sin(a) * s * 0.4, s * 1.7, glow, 0.45 * q);
    }
  }
}

/* ---- Trails ---- */

type Step = Point & { rot: number };
const paths = new WeakMap<object, Step[]>();

/* Remembers the path of o and draws it as a trail of fading images */
export function trail(o: Body & { rot: number }, color: string, ghost: (q: Step) => void) {
  if (!someEffects()) return;
  let a = paths.get(o);
  if (!a) paths.set(o, (a = []));
  const last = a.at(-1);
  if (!last || hypot(o.x - last.x, o.y - last.y) > 12) a.push({ x: o.x, y: o.y, rot: o.rot });
  if (a.length > 9) a.shift();
  g.lineCap = 'round';
  g.strokeStyle = color;
  for (let i = 1; i < a.length; i++) {
    g.globalAlpha = (i / a.length) * 0.32;
    g.lineWidth = (i / a.length) * o.r * 1.1;
    g.beginPath();
    g.moveTo(a[i - 1]!.x, a[i - 1]!.y);
    g.lineTo(a[i]!.x, a[i]!.y);
    g.stroke();
  }
  for (let i = 2; i < a.length - 1; i += 3) {
    g.globalAlpha = (i / a.length) * 0.35;
    ghost(a[i]!);
  }
  g.globalAlpha = 1;
}

/* ---- Steam ---- */

/* Three wisps that get wider as they rise and then drift away */
export function steam(x: number, y: number, t: number, size = 1, strength = 1) {
  if (!someEffects()) return;
  const c = spot('#ffffff');
  for (let i = 0; i < 3; i++) {
    const w = calm ? (i + 0.5) / 3 : (t * 0.45 + i / 3 + abs(x) * 0.013) % 1,
      r = (7 + w * 12) * size;
    g.globalAlpha = sin(w * TAU * 0.5) * 0.4 * strength;
    g.drawImage(
      c,
      x + sin(w * 5 + i * 2 + x) * 6 * size - r,
      y - w * 44 * size - r * 1.3,
      r * 2,
      r * 2.6,
    );
  }
  g.globalAlpha = 1;
}

/* ---- Light ---- */

/* Where furniture glows: distance from the base, radius and colour. Steam rises above the mugs. */
/* x, y, radius, colour */
type Glow = [number, number, number, string];
const SHINING: Record<string, { lights: Glow[]; mug?: XY }> = {
  desk: { lights: [[0, -88, 78, '#8fdcff']], mug: [49, -62] },
  desk2: {
    lights: [
      [-29, -88, 66, '#a8ccff'],
      [29, -88, 60, '#8ff0a8'],
    ],
    mug: [31, -62],
  },
  desk3: {
    lights: [
      [-2, -78, 62, '#8fe8e0'],
      [-40, -84, 74, '#ffc46a'],
    ],
    mug: [-41, -58],
  },
  readingtable: { lights: [[-42, -84, 80, '#d8ffb0']] },
  cooler: { lights: [[0, -58, 44, '#8fd8ff']] },
};
const FOE_LIGHTS: Partial<Record<FoeId, Glow>> = {
  microwave: [-6, -26, 44, '#ffc44a'],
  doorbell: [0, -20, 34, '#ffd94a'],
  caralarm: [0, -50, 38, '#ff8a3c'],
  satnav: [0, -34, 38, '#8fd0f0'],
  charger: [0, -48, 40, '#8ff0a8'],
  microfilm: [0, -38, 40, '#bff0dc'],
  spider: [0, -34, 34, '#8ff0a8'],
  log: [0, -28, 40, '#8ff0a8'],
  router: [0, -14, 34, '#ffd94a'],
  cabinet: [0, -70, 120, '#6fd0ff'],
  hacker: [0, -36, 90, '#8ff0a8'],
  tangle: [-60, -100, 60, '#6fd0ff'],
  vending: [0, -90, 90, '#fff3b0'],
  forklift: [-34, -100, 50, '#ff8a3c'],
  wrecker: [0, -126, 60, '#ffb35c'],
  tube: [0, -112, 60, '#8fdcff'],
  sorter: [2, -146, 70, '#ff6a5c'],
  archivist: [40, -26, 110, '#ffc46a'],
  update: [0, -70, 140, '#8fb8ff'],
  printer: [0, -60, 80, '#8ff0a8'],
  coffeemaker: [0, -70, 80, '#ffb35c'],
};
const LAMP: Record<PlaceId, string> = {
  office: '#fff0c4',
  server: '#c4d4ff',
  canteen: '#ffe2a8',
  mailroom: '#eef0dc',
  archive: '#ffe9b0',
  executive: '#ffe6bc',
  carpark: '#dfeaf0',
};
/* Lights of this frame: x, y, radius, colour, strength */
type Light = [number, number, number, string, number];
let lights: Light[] = [];
export const light = (x: number, y: number, r: number, color: string, a = 0.4) => {
  if (allEffects()) lights.push([x, y, r, color, a]);
};

export function furnitureEffects(k: string, x: number, y: number, t: number) {
  const o = SHINING[k];
  if (!o) return;
  for (const [u, v, r, c] of o.lights) light(x + u, y + v, r, c, 0.3);
  if (o.mug) steam(x + o.mug[0], y + o.mug[1], t, 0.5, 0.8);
}
export function foeLight(e: Foe) {
  const o = FOE_LIGHTS[e.k];
  if (o && !e.by) light(e.x + o[0], e.y + e.r + o[1], o[2], o[3], 0.26);
}
/* Glow along a line, for example for the laser pointer */
export function beam([x1, y1]: XY, [x2, y2]: XY, width: number, color: string) {
  if (!allEffects()) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  g.strokeStyle = color;
  for (const [w, a] of [
    [5, 0.08],
    [3.2, 0.12],
    [1.9, 0.18],
  ] as const) {
    g.globalAlpha = a;
    g.lineWidth = width * w;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }
  g.restore();
  const n = ceil(hypot(x2 - x1, y2 - y1) / 90);
  for (let i = 1; i <= n; i++)
    light(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, 60, color, i === n ? 0.6 : 0.2);
}

/* Cone of a ceiling lamp, narrow at the top and ending at the bottom in the bright spot on the floor */
const cones: Record<string, HTMLCanvasElement> = {};
function cone(color: string) {
  if (cones[color]) return cones[color];
  const c = canvas(256, 256),
    x = c.getContext('2d')!;
  /* several inside each other, so that the edge gets soft */
  for (let i = 0; i < 12; i++) {
    const w = 1 - i * 0.055,
      r = x.createLinearGradient(0, 0, 0, 256);
    r.addColorStop(0, color + '00');
    r.addColorStop(0.3, color + '12');
    r.addColorStop(0.8, color + '1c');
    r.addColorStop(1, color + '06');
    x.fillStyle = r;
    x.beginPath();
    x.moveTo(128 - 26 * w, 0);
    x.lineTo(128 + 26 * w, 0);
    x.lineTo(128 + 122 * w, 214);
    x.ellipse(128, 214, 122 * w, 38 * w, 0, 0, TAU / 2);
    x.closePath();
    x.fill();
  }
  return (cones[color] = c);
}

const map = canvas(1, 1),
  m = map.getContext('2d')!;
const SCALE = 0.17;

/* All light at once, after the figures: first darken where no light falls, then make things glow.
   Returns false if the simple tint should be drawn instead. */
export function drawLight(a: number, b: number, t: number) {
  if (!allEffects()) return false;
  g.save();
  try {
    paintLight(a, b, t);
  } finally {
    /* even after an error, otherwise the lights pile up from frame to frame */
    g.restore();
    shown = lights;
    lights = [];
  }
  return true;
}
function paintLight(a: number, b: number, t: number) {
  const { tint, evening, dim, sun } = daylight(game.place, clockTime()),
    dark = game.ev?.k === 'dark',
    left = cam.x - a - 12,
    top = cam.y - b - 12,
    w = a * 2 + 24,
    h = b * 2 + 24,
    color = LAMP[game.place],
    boss = game.flares.find((o) => o.k === 'boss');
  /* after a boss has appeared, the lamps slowly swing out */
  const swing = boss && shaking() ? sin(boss.t * 6.5) * exp(-boss.t * 1.3) * 46 : 0;
  const lamps: XY[] = [];
  if (game.place === 'archive') lamps.push(...game.lamps.map((q): XY => [q.x, q.y]));
  else if (!dark)
    for (let i = floor(left / LAMPS.x); i <= (left + w) / LAMPS.x + 1; i++)
      for (let j = floor(top / LAMPS.y); j <= (top + h) / LAMPS.y + 1; j++)
        lamps.push([i * LAMPS.x, j * LAMPS.y]);
  map.width = ceil(w * SCALE);
  map.height = ceil(h * SCALE);
  m.setTransform(SCALE, 0, 0, SCALE, -left * SCALE, -top * SCALE);
  m.fillStyle = `rgb(${tint})`;
  m.fillRect(left, top, w, h);
  m.globalCompositeOperation = 'lighter';
  if (sun) drawSun(m, left, top, w, h, sun, 0.2 * sun.strength);
  if (dim) {
    m.globalAlpha = 0.42 * dim;
    for (const [x, y] of lamps) m.drawImage(spot(color), x - 290 + swing, y - 220, 580, 440);
    m.globalAlpha = 0.3 * dim;
    m.drawImage(spot('#ffffff'), cam.x - 170, cam.y - 150, 340, 300);
    for (const [x, y, r, c, q] of lights) {
      m.globalAlpha = min(1, q * 1.5) * dim;
      m.drawImage(spot(c), x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
    }
    m.globalAlpha = 1;
  }
  m.globalCompositeOperation = 'source-over';
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(map, left, top, w, h);
  g.restore();
  g.save();
  g.globalCompositeOperation = 'lighter';
  if (sun) {
    /* the sun also brightens what it falls on, multiplying alone cannot do that */
    m.clearRect(left, top, w, h);
    /* reddish glow, otherwise the carpet just turns green in the evening light */
    m.fillStyle = `rgba(255,106,60,${0.1 * sin(evening * TAU * 0.5)})`;
    m.fillRect(left, top, w, h);
    m.globalCompositeOperation = 'lighter';
    drawSun(m, left, top, w, h, sun, 0.3 * sun.strength);
    g.drawImage(map, left, top, w, h);
  }
  for (const [x, y] of lamps) {
    g.save();
    g.translate(x, y - 300);
    g.transform(1, 0, swing / 300, 1, 0, 0);
    g.globalAlpha = 0.2 + 0.2 * evening;
    g.drawImage(cone(color), -200, 0, 400, 340);
    g.restore();
    dust(x + swing * 0.7, y, t);
  }
  for (const [x, y, r, c, q] of lights) {
    g.globalAlpha = q * (0.75 + 0.25 * evening);
    g.drawImage(spot(c), x - r, y - r, r * 2, r * 2);
  }
  for (const q of game.bits)
    if (q.k === 'spark') {
      g.globalAlpha = min(1, q.t * 4) * 0.5;
      g.drawImage(spot(q.c), q.x - 11, q.y - 11, 22, 22);
    }
  for (const o of game.flares) if (o.k !== 'boss') FLARES[o.k]!(o, t);
  g.restore();
}

/* Light sources of the last frame as a small map, for the bloom on the graphics card (post.ts) */
let shown: Light[] = [];
export function drawGlowMap(c: HTMLCanvasElement, w: number, h: number) {
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.fillStyle = '#000';
  x.fillRect(0, 0, w, h);
  if (game.ev?.k === 'dark') return;
  const s = (w / W) * Z;
  x.setTransform(s, 0, 0, s, w / 2 - cam.x * s, h / 2 - cam.y * s);
  x.globalCompositeOperation = 'lighter';
  const add = (u: number, v: number, r: number, color: string, a: number) => {
    x.globalAlpha = a;
    x.drawImage(spot(color), u - r, v - r, r * 2, r * 2);
  };
  for (const [u, v, r, color, a] of shown) add(u, v, r, color, min(1, a * 1.6));
  for (const q of game.bits) if (q.k === 'spark') add(q.x, q.y, 18, q.c, min(1, q.t * 4));
  for (const o of game.flares)
    if (o.k === 'bang') add(o.x, o.y, 190, '#ffd98a', 0.8 * (1 - o.t / o.n));
    else if (o.k === 'promotion')
      add(game.p.x, game.p.y - 14, 130, '#ffd94a', 0.5 * (1 - o.t / o.n));
}

/* Dust floating through the cone of light */
function dust(x: number, y: number, t: number) {
  const s = calm ? 0 : t;
  g.fillStyle = '#fff';
  for (let i = 0; i < 9; i++) {
    const w = (i * 0.37 + s * 0.035) % 1,
      u = sin(i * 2.4 + s * 0.3) * (30 + w * 110);
    g.globalAlpha = sin(w * TAU * 0.5) * 0.4;
    g.fillRect(x + u, y - 250 + w * 250, 1.8, 1.8);
  }
}

const FLARES: Record<string, (o: Game['flares'][number], t: number) => void> = {
  bang({ x, y, t, n }) {
    const q = t / n,
      r = 90 + 190 * (1 - (1 - q) ** 3);
    g.globalAlpha = (1 - q) * 0.55;
    g.drawImage(spot('#ffd98a'), x - r, y - r, r * 2, r * 2);
    ring(x, y, r * 1.1, 30 * (1 - q) + 4, '#fff0c4', (1 - q) ** 2 * 0.16);
  },
  /* golden rays around the player */
  promotion({ t, n }) {
    const q = t / n,
      a = sin(min(1, q * 1.6) * TAU * 0.25) * (1 - q),
      { x, y } = game.p,
      R = 120 + q * 90;
    g.globalAlpha = a * 0.3;
    g.drawImage(spot('#ffd94a'), x - R, y - 14 - R, R * 2, R * 2);
    const r = g.createRadialGradient(x, y - 14, 20, x, y - 14, R * 1.3);
    r.addColorStop(0, 'rgba(255,217,74,.55)');
    r.addColorStop(1, 'rgba(255,217,74,0)');
    g.fillStyle = r;
    g.globalAlpha = a;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const w = (i / 10) * TAU + (calm ? 0 : t * 0.7);
      g.moveTo(x, y - 14);
      g.lineTo(x + cos(w - 0.13) * R * 1.3, y - 14 + sin(w - 0.13) * R * 1.3);
      g.lineTo(x + cos(w + 0.13) * R * 1.3, y - 14 + sin(w + 0.13) * R * 1.3);
    }
    g.fill();
  },
};

const ring = (x: number, y: number, r: number, w: number, color: string, a: number) => {
  g.strokeStyle = color;
  /* three strokes on top of each other look soft */
  for (const q of [1, 0.6, 0.25]) {
    g.globalAlpha = max(0, a) * 0.6;
    g.lineWidth = w * q;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.stroke();
  }
};

/* Shockwave when a boss appears, on the floor below the figures. It hurts nobody and is therefore pale. */
export function drawShockwaves() {
  if (!allEffects() || calm) return;
  for (const o of game.flares)
    if (o.k === 'boss')
      for (const late of [0, 0.22]) {
        const q = (o.t - late) / 1.5;
        if (q > 0 && q < 1)
          ring(o.x, o.y, 60 + 1150 * (1 - (1 - q) ** 2), 70, '#fff', (1 - q) * 0.22);
      }
}
