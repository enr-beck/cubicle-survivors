/* Kleinkram am Boden, nur Deko und kein Hindernis: blass und ohne Umriss, damit ihn niemand für einen
   Gegner, Erfahrung oder eine Gefahr hält. Liegt je Feld fest, abhängig nur von dessen Lage. */
import { TAU, floor, seededRandom } from '../util.js';
import { g } from '../canvas.js';
import { CS, props } from '../game/map.js';

const SCALE = 2,
  SHADOW = 'rgba(10,30,40,.22)',
  PAPER = '#a9c3c4';

const fill = (c, col, d) => {
  c.fillStyle = col;
  c.fill(new Path2D(d));
};
const stroke = (c, col, w, d) => {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke(new Path2D(d));
};
const sheet = (c, x, y, a) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  fill(c, SHADOW, 'M-12-15H16V20H-12Z');
  fill(c, PAPER, 'M-14-18H14V12L8 18H-14Z');
  fill(c, '#86a5a8', 'M14 12L8 18V12Z');
  stroke(c, 'rgba(40,84,92,.45)', 1.6, 'M-9-11H3M-9-5H9M-9 0H7M-9 5H9M-9 10H1');
  c.restore();
};

/* Seitenlänge des Bilds und Zeichnung um die Mitte. carpet: nur auf dem mitgelieferten Teppich. */
const ITEMS = {
  sheet: [60, (c) => sheet(c, 0, 0, 0)],
  sheets: [
    100,
    (c) => {
      sheet(c, -20, 6, -0.5);
      sheet(c, 14, -10, 0.35);
      sheet(c, 8, 22, 1.2);
    },
  ],
  crumple: [
    40,
    (c) => {
      fill(c, SHADOW, 'M-8 8Q4 14 13 6L10-2L-6 0Z');
      fill(c, PAPER, 'M-10 2L-7-8L2-11L10-5L9 5L1 9L-7 8Z');
      stroke(c, 'rgba(40,84,92,.5)', 1.4, 'M-7-8L0-3L2-11M0-3L9 5M0-3L-4 4L-10 2M-4 4L1 9');
    },
  ],
  pen: [
    50,
    (c) => {
      stroke(c, SHADOW, 4, 'M-14 3H17');
      stroke(c, '#28627f', 4, 'M-16 0H10');
      stroke(c, PAPER, 3, 'M10 0L15 0');
      stroke(c, 'rgba(255,255,255,.35)', 1, 'M-14-1H6');
    },
  ],
  /* Konfetti aus dem Locher */
  dots: [
    90,
    (c, r) => {
      for (let i = 0; i < 26; i++) {
        c.fillStyle = i % 4 ? PAPER : '#8ab0a0';
        c.beginPath();
        c.arc((r() + r() - 1) * 38, (r() + r() - 1) * 28, 1.9, 0, TAU);
        c.fill();
      }
    },
  ],
  /* Rand einer Tasse */
  ring: [
    70,
    (c) => {
      c.strokeStyle = 'rgba(38,34,38,.24)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(-6, 0, 15, 0.4, 5.6);
      c.stroke();
      c.lineWidth = 1.8;
      c.beginPath();
      c.arc(10, 8, 15, 2, 5);
      c.stroke();
    },
    'carpet',
  ],
  stain: [
    130,
    (c) => {
      fill(
        c,
        'rgba(18,40,48,.13)',
        'M-50 4Q-46-24-14-22Q14-38 38-18Q60-4 42 16Q24 34-6 26Q-40 32-50 4Z',
      );
      fill(
        c,
        'rgba(18,40,48,.1)',
        'M-34 2Q-30-14-8-13Q14-24 28-10Q38 2 26 11Q8 22-8 16Q-28 20-34 2Z',
      );
    },
    'carpet',
  ],
  /* Abdrücke von Stuhlrollen */
  scuffs: [
    130,
    (c) =>
      stroke(
        c,
        'rgba(12,36,44,.2)',
        3,
        'M-52 12Q-20-20 10-6T54-22M-44 24Q-14-6 14 6T56-8M-10 34Q8 20 30 26',
      ),
    'carpet',
  ],
  /* Bodendose, aus der Kabel kommen */
  socket: [
    40,
    (c) => {
      c.fillStyle = '#285a61';
      c.beginPath();
      c.roundRect(-14, -12, 28, 24, 4);
      c.fill();
      stroke(c, '#5d9093', 1.8, 'M-12-10H12V10H-12Z');
      fill(c, '#173a42', 'M-7-5H-1V5H-7ZM2-5H8V5H2Z');
    },
  ],
};
const LOOSE = Object.keys(ITEMS).filter((k) => k !== 'socket'),
  CARPET = LOOSE.filter((k) => ITEMS[k][2]),
  images = {};

function image(k) {
  if (images[k]) return images[k];
  const [size, paint] = ITEMS[k],
    c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = c.height = size * SCALE;
  x.scale(SCALE, SCALE);
  x.translate(size / 2, size / 2);
  x.lineCap = x.lineJoin = 'round';
  paint(x, seededRandom(k));
  return (images[k] = c);
}

/* Was in einem Feld liegt: Teppichinsel und Kabel am Schreibtisch, dazu lose Kleinigkeiten */
const cells = new Map();
function cell(i, j) {
  const id = i + ',' + j;
  if (cells.has(id)) return cells.get(id);
  const r = seededRandom('decor' + id),
    desk = props(i, j).find((q) => q.k === 'desk'),
    items = [];
  let cable = null;
  if (desk) {
    const s = r() < 0.5 ? -1 : 1,
      x = desk.x + s * 128,
      y = desk.y + 26 + r() * 18;
    items.push({ k: 'socket', x, y, a: 0 });
    cable = new Path2D(
      `M${desk.x + s * 52} ${desk.y - 8}C${desk.x + s * 60} ${y + 34} ${x - s * 46} ${y - 34} ${x - s * 6} ${y}`,
    );
  }
  for (let n = 3 + floor(r() * 3); n > 0; n--)
    items.push({
      k: LOOSE[floor(r() * LOOSE.length)],
      x: (i + r() - 0.5) * CS,
      y: (j + r() - 0.5) * CS,
      a: r() * TAU,
    });
  const mat = desk && { x: desk.x - 160, y: desk.y - 112, w: 320, h: 190 };
  const a = { mat, cable, items };
  if (cells.size > 900) cells.clear();
  cells.set(id, a);
  return a;
}

/* a und b: halbe Breite und Höhe des Ausschnitts um x und y, bought: gekaufter Boden */
export function drawDecor(x, y, a, b, bought) {
  const all = [];
  for (let i = floor((x - a) / CS); i <= (x + a) / CS + 1; i++)
    for (let j = floor((y - b) / CS); j <= (y + b) / CS + 1; j++) all.push(cell(i, j));
  g.lineCap = 'round';
  if (!bought)
    for (const { mat } of all)
      if (mat) {
        g.fillStyle = 'rgba(22,58,78,.34)';
        g.beginPath();
        g.roundRect(mat.x, mat.y, mat.w, mat.h, 10);
        g.fill();
        g.strokeStyle = 'rgba(150,208,200,.28)';
        g.lineWidth = 3;
        g.beginPath();
        g.roundRect(mat.x + 9, mat.y + 9, mat.w - 18, mat.h - 18, 5);
        g.stroke();
      }
  for (const { cable } of all)
    if (cable) {
      g.strokeStyle = 'rgba(14,34,44,.6)';
      g.lineWidth = 4;
      g.stroke(cable);
      g.strokeStyle = 'rgba(120,160,168,.35)';
      g.lineWidth = 1.2;
      g.stroke(cable);
    }
  for (const { items } of all)
    for (const q of items) {
      if (bought && CARPET.includes(q.k)) continue;
      const size = ITEMS[q.k][0];
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.a);
      g.drawImage(image(q.k), -size / 2, -size / 2, size, size);
      g.restore();
    }
}
