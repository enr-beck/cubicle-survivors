/* Effekte für die Stimmung: Teilchen, Leuchten, Licht im Raum, Spuren und Dampf. Sie zeigen nie etwas an,
   das man zum Spielen braucht, und lassen sich in den Einstellungen verringern oder abschalten. */
import { TAU, sin, cos, min, max, exp, abs, floor, hypot, clamp, ceil } from '../util.js';
import { g, calm, cam, shaking, W, Z } from '../canvas.js';
import { game } from '../state.js';
import { putPiece } from './sprites.js';
import { allEffects, someEffects } from './level.js';

const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/* '#fff' ausgeschrieben, damit sich die Deckkraft anhängen lässt */
const full = (color) => (color.length === 4 ? color.replace(/[^#]/g, '$&$&') : color);

/* Weicher Fleck in einer Farbe, einmal gezeichnet und dann gemerkt */
const spots = {};
function spot(color) {
  if (spots[color]) return spots[color];
  const c = canvas(128, 128),
    x = c.getContext('2d'),
    r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of [
    [0, 1],
    [0.25, 0.62],
    [0.55, 0.2],
    [1, 0],
  ]) {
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

/* ---- Teilchen ---- */

const SHAPES = {
  /* Blätter drehen sich im Fallen, dabei sieht man sie mal breit und mal schmal */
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
      /* Strich entlang der Flugbahn */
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
      putPiece(q);
      continue;
    }
    g.save();
    g.translate(q.x, q.y);
    g.rotate(q.r);
    g.fillStyle = q.c;
    if (q.k) SHAPES[q.k](q);
    else g.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * 0.7);
    g.restore();
  }
  g.globalAlpha = 1;
}

/* ---- Spuren ---- */

const paths = new WeakMap();

/* Merkt sich den Weg von o und zeichnet ihn als Schweif mit verblassenden Abbildern */
export function trail(o, color, ghost) {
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
    g.moveTo(a[i - 1].x, a[i - 1].y);
    g.lineTo(a[i].x, a[i].y);
    g.stroke();
  }
  for (let i = 2; i < a.length - 1; i += 3) {
    g.globalAlpha = (i / a.length) * 0.35;
    ghost(a[i]);
  }
  g.globalAlpha = 1;
}

/* ---- Dampf ---- */

/* Drei Schwaden, die beim Aufsteigen breiter werden und verwehen */
export function steam(x, y, t, size = 1, strength = 1) {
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

/* ---- Licht ---- */

/* Wo Möbel leuchten: Abstand vom Fußpunkt, Radius und Farbe. Dampf steigt über den Tassen auf. */
const SHINING = {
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
  cooler: { lights: [[0, -58, 44, '#8fd8ff']] },
};
const FOE_LIGHTS = {
  microwave: [-6, -26, 44, '#ffc44a'],
  log: [0, -28, 40, '#8ff0a8'],
  router: [0, -14, 34, '#ffd94a'],
  cabinet: [0, -70, 120, '#6fd0ff'],
  hacker: [0, -36, 90, '#8ff0a8'],
  update: [0, -70, 140, '#8fb8ff'],
  printer: [0, -60, 80, '#8ff0a8'],
};
const LAMP = { office: '#fff0c4', server: '#c4d4ff', canteen: '#ffe2a8', executive: '#ffe6bc' };
/* Farbe, mit der das Bild gegen Abend abgetönt wird: Nachmittag, Sonnenuntergang, Dämmerung */
const EVENING = {
  office: [
    [255, 255, 255],
    [255, 208, 190],
    [166, 134, 178],
  ],
  server: [
    [255, 255, 255],
    [214, 218, 250],
    [150, 146, 200],
  ],
  canteen: [
    [255, 255, 255],
    [255, 212, 178],
    [178, 138, 168],
  ],
  executive: [
    [255, 255, 255],
    [255, 210, 182],
    [172, 138, 182],
  ],
};
const LX = 520,
  LY = 420;

/* Lichter dieses Bildes: x, y, Radius, Farbe, Stärke */
let lights = [];
export const light = (x, y, r, color, a = 0.4) => {
  if (allEffects()) lights.push([x, y, r, color, a]);
};

export function furnitureEffects(k, x, y, t) {
  const o = SHINING[k];
  if (!o) return;
  for (const [u, v, r, c] of o.lights) light(x + u, y + v, r, c, 0.3);
  if (o.mug) steam(x + o.mug[0], y + o.mug[1], t, 0.5, 0.8);
}
export function foeLight(e) {
  const o = FOE_LIGHTS[e.k];
  if (o && !e.by) light(e.x + o[0], e.y + e.r + o[1], o[2], o[3], 0.26);
}
/* Leuchten entlang einer Linie, zum Beispiel für den Laserpointer */
export function beam([x1, y1], [x2, y2], width, color) {
  if (!allEffects()) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  g.strokeStyle = color;
  for (const [w, a] of [
    [5, 0.08],
    [3.2, 0.12],
    [1.9, 0.18],
  ]) {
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

/* Kegel einer Deckenlampe, oben schmal und unten im hellen Fleck am Boden endend */
const cones = {};
function cone(color) {
  if (cones[color]) return cones[color];
  const c = canvas(256, 256),
    x = c.getContext('2d');
  /* mehrere ineinander, damit der Rand weich wird */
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

/* Fortschritt des Feierabends von 0 bis 1 */
const evening = () => clamp((game.T - 240) / 300, 0, 1);
const mix = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);

const map = canvas(1, 1),
  m = map.getContext('2d');
const SCALE = 0.17;

/* Alles Licht auf einmal, nach den Figuren: erst abdunkeln, wo kein Licht hinfällt, dann leuchten lassen.
   Gibt false zurück, wenn stattdessen die einfache Dämmerung gezeichnet werden soll. */
export function drawLight(a, b, t) {
  if (!allEffects()) return false;
  g.save();
  try {
    paintLight(a, b, t);
  } finally {
    /* auch nach einem Fehler, sonst sammeln sich die Lichter von Bild zu Bild an */
    g.restore();
    shown = lights;
    lights = [];
  }
  return true;
}
function paintLight(a, b, t) {
  const n = evening(),
    dark = game.ev?.k === 'dark',
    left = cam.x - a - 12,
    top = cam.y - b - 12,
    w = a * 2 + 24,
    h = b * 2 + 24,
    color = LAMP[game.place],
    boss = game.flares.find((o) => o.k === 'boss');
  /* nach dem Auftritt eines Bosses schaukeln die Lampen langsam aus */
  const swing = boss && shaking() ? sin(boss.t * 6.5) * exp(-boss.t * 1.3) * 46 : 0;
  const lamps = [];
  if (!dark)
    for (let i = floor(left / LX); i <= (left + w) / LX + 1; i++)
      for (let j = floor(top / LY); j <= (top + h) / LY + 1; j++) lamps.push([i * LX, j * LY]);
  if (n) {
    const [day, sunset, dusk] = EVENING[game.place],
      c = n < 0.45 ? mix(day, sunset, n / 0.45) : mix(sunset, dusk, (n - 0.45) / 0.55);
    map.width = ceil(w * SCALE);
    map.height = ceil(h * SCALE);
    m.setTransform(SCALE, 0, 0, SCALE, -left * SCALE, -top * SCALE);
    m.fillStyle = `rgb(${c.map(floor)})`;
    m.fillRect(left, top, w, h);
    m.globalCompositeOperation = 'lighter';
    if (game.place !== 'server') sunbeams(left, top, w, h, sin(n * TAU * 0.5));
    m.globalAlpha = 0.42 * n;
    for (const [x, y] of lamps) m.drawImage(spot(color), x - 290 + swing, y - 220, 580, 440);
    m.globalAlpha = 0.3 * n;
    m.drawImage(spot('#ffffff'), cam.x - 170, cam.y - 150, 340, 300);
    for (const [x, y, r, c, q] of lights) {
      m.globalAlpha = min(1, q * 1.5) * n;
      m.drawImage(spot(c), x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
    }
    m.globalAlpha = 1;
    m.globalCompositeOperation = 'source-over';
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(map, left, top, w, h);
    g.restore();
  }
  g.save();
  g.globalCompositeOperation = 'lighter';
  if (n && n < 1 && game.place !== 'server') {
    /* rötlicher Schein, sonst wird der Teppich im Abendlicht nur grün */
    g.globalAlpha = 0.1 * sin(n * TAU * 0.5);
    g.fillStyle = '#ff6a3c';
    g.fillRect(left, top, w, h);
  }
  for (const [x, y] of lamps) {
    g.save();
    g.translate(x, y - 300);
    g.transform(1, 0, swing / 300, 1, 0, 0);
    g.globalAlpha = 0.2 + 0.2 * n;
    g.drawImage(cone(color), -200, 0, 400, 340);
    g.restore();
    dust(x + swing * 0.7, y, t);
  }
  for (const [x, y, r, c, q] of lights) {
    g.globalAlpha = q * (0.75 + 0.25 * n);
    g.drawImage(spot(c), x - r, y - r, r * 2, r * 2);
  }
  for (const q of game.bits)
    if (q.k === 'spark') {
      g.globalAlpha = min(1, q.t * 4) * 0.5;
      g.drawImage(spot(q.c), q.x - 11, q.y - 11, 22, 22);
    }
  for (const o of game.flares) if (o.k !== 'boss') FLARES[o.k](o, t);
  g.restore();
}

/* Lichtquellen des letzten Bildes als kleine Karte, für das Überstrahlen auf der Grafikkarte (post.js) */
let shown = [];
export function drawGlowMap(c, w, h) {
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, w, h);
  if (game.ev?.k === 'dark') return;
  const s = (w / W) * Z;
  x.setTransform(s, 0, 0, s, w / 2 - cam.x * s, h / 2 - cam.y * s);
  x.globalCompositeOperation = 'lighter';
  const add = (u, v, r, color, a) => {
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

/* Tief stehende Sonne durch die Lamellen der Fenster */
function sunbeams(left, top, w, h, strength) {
  m.fillStyle = '#ff9a3c';
  m.globalAlpha = 0.3 * strength;
  for (let i = floor((left - h) / 620) - 1; i <= (left + w + h) / 620 + 1; i++)
    for (let k = 0; k < 4; k++) {
      const x = i * 620 + k * 62;
      m.beginPath();
      /* die Streifen liegen fest im Raum, auch wenn sich das Bild bewegt */
      m.moveTo(x - top * 0.55, top);
      m.lineTo(x + 36 - top * 0.55, top);
      m.lineTo(x + 36 - (top + h) * 0.55, top + h);
      m.lineTo(x - (top + h) * 0.55, top + h);
      m.fill();
    }
}

/* Staub, der durch den Lichtkegel schwebt */
function dust(x, y, t) {
  const s = calm ? 0 : t;
  g.fillStyle = '#fff';
  for (let i = 0; i < 9; i++) {
    const w = (i * 0.37 + s * 0.035) % 1,
      u = sin(i * 2.4 + s * 0.3) * (30 + w * 110);
    g.globalAlpha = sin(w * TAU * 0.5) * 0.4;
    g.fillRect(x + u, y - 250 + w * 250, 1.8, 1.8);
  }
}

const FLARES = {
  bang({ x, y, t, n }) {
    const q = t / n,
      r = 90 + 190 * (1 - (1 - q) ** 3);
    g.globalAlpha = (1 - q) * 0.55;
    g.drawImage(spot('#ffd98a'), x - r, y - r, r * 2, r * 2);
    ring(x, y, r * 1.1, 30 * (1 - q) + 4, '#fff0c4', (1 - q) ** 2 * 0.16);
  },
  /* goldene Strahlen um die Spielfigur */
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

const ring = (x, y, r, w, color, a) => {
  g.strokeStyle = color;
  /* drei Striche übereinander wirken weich */
  for (const q of [1, 0.6, 0.25]) {
    g.globalAlpha = max(0, a) * 0.6;
    g.lineWidth = w * q;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.stroke();
  }
};

/* Druckwelle beim Auftritt eines Bosses, am Boden unter den Figuren. Sie schadet niemandem und ist deshalb blass. */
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
