/* Small items on the floor, only decoration and no obstacle: pale and without an outline, so that nobody takes them
   for an enemy, experience or danger. Fixed for each chunk, depending only on its position. */
import { TAU, floor, seededRandom } from '../util.ts';
import { g } from '../canvas.ts';
import { CS, beltAt, onLane, props } from '../game/map.ts';
import type { PlaceId } from '../types.ts';
import type { Ctx } from './types.ts';

type Item = [number, (c: Ctx, r: () => number) => void, 'own'?];
type Items = Record<string, Item>;

const SCALE = 2,
  SHADOW = 'rgba(10,30,40,.22)',
  PAPER = '#a9c3c4';

const fill = (c: Ctx, col: string, d: string) => {
  c.fillStyle = col;
  c.fill(new Path2D(d));
};
const stroke = (c: Ctx, col: string, w: number, d: string) => {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke(new Path2D(d));
};
const sheet = (c: Ctx, x: number, y: number, a: number) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  fill(c, SHADOW, 'M-12-15H16V20H-12Z');
  fill(c, PAPER, 'M-14-18H14V12L8 18H-14Z');
  fill(c, '#86a5a8', 'M14 12L8 18V12Z');
  stroke(c, 'rgba(40,84,92,.45)', 1.6, 'M-9-11H3M-9-5H9M-9 0H7M-9 5H9M-9 10H1');
  c.restore();
};

/* Marks from wheels and shoes */
const scuffs = (col: string): Item => [
  130,
  (c) => stroke(c, col, 3, 'M-52 12Q-20-20 10-6T54-22M-44 24Q-14-6 14 6T56-8M-10 34Q8 20 30 26'),
  'own',
];

/* Per floor: side length of the picture and drawing around the centre. own: belongs to the floor that comes
   with the game and is missing on bought ones. */
const OFFICE: Items = {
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
  /* Confetti from the hole punch */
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
  /* Ring left by a mug */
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
    'own',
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
    'own',
  ],
  scuffs: scuffs('rgba(12,36,44,.2)'),
  /* Floor socket with cables coming out */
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
/* Server room. No cables, those are live there. */
const SERVER: Items = {
  screws: [
    60,
    (c) => {
      for (const [x, y, a] of [
        [-14, -6, 0.4],
        [6, 8, 2.1],
        [16, -12, 4],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        stroke(c, 'rgba(16,18,40,.35)', 4, 'M1 2H9');
        stroke(c, '#9aa3c2', 3, 'M0 0H8');
        fill(c, '#b7bfda', 'M-4-4H0V4H-4Z');
        c.restore();
      }
    },
  ],
  ties: [
    60,
    (c) => {
      stroke(c, '#3b4260', 2.4, 'M-18 6Q-22-12-6-12T4 4M8 10Q14-6 22 2');
      fill(c, '#3b4260', 'M1 2H8V8H1Z');
    },
  ],
  /* peeled-off label */
  label: [
    50,
    (c) => {
      fill(c, 'rgba(16,18,40,.25)', 'M-15-7H17V11H-15Z');
      fill(c, '#a9b2cf', 'M-17-9H15V5L10 9H-17Z');
      stroke(c, 'rgba(50,58,100,.6)', 1.8, 'M-12-4V4M-9-4V4M-5-4V4M-3-4V4M1-4V4M5-4V4M7-4V4');
    },
  ],
  dust: [
    70,
    (c) =>
      stroke(
        c,
        'rgba(190,198,226,.3)',
        1.6,
        'M-12 2Q-14-12 0-9T8 4T-6 8T-8-4M2 0Q14-10 16 2T4 10M-18 8Q-10 14-2 10',
      ),
  ],
  scuffs: scuffs('rgba(20,22,52,.2)'),
};
/* Canteen. Nothing round and green, that would look like soup or peas. */
const CANTEEN: Items = {
  napkin: [
    60,
    (c) => {
      fill(c, 'rgba(70,42,28,.2)', 'M-14-12H18V18H-14Z');
      fill(c, '#d8c6ac', 'M-17-15L14-16L15 14L-15 15Z');
      stroke(c, 'rgba(120,86,56,.35)', 1.6, 'M-1-15.5L0 14.5M-16 0L14.5-1');
    },
  ],
  crumpled: [
    40,
    (c) => {
      fill(c, 'rgba(70,42,28,.25)', 'M-8 8Q4 14 13 6L10-2L-6 0Z');
      fill(c, '#d8c6ac', 'M-10 2L-7-8L2-11L10-5L9 5L1 9L-7 8Z');
      stroke(c, 'rgba(120,86,56,.5)', 1.4, 'M-7-8L0-3L2-11M0-3L9 5M0-3L-4 4L-10 2M-4 4L1 9');
    },
  ],
  fork: [
    60,
    (c) => {
      stroke(c, 'rgba(70,42,28,.25)', 4, 'M-20 3H8');
      stroke(c, '#c3b9ad', 3.4, 'M-22 0H6');
      stroke(c, '#c3b9ad', 2, 'M20-5H10Q5-5 5 0T10 5H20M6 0H20');
    },
  ],
  receipt: [
    60,
    (c) => {
      fill(c, 'rgba(70,42,28,.2)', 'M-7-18H12V22H-7Z');
      fill(c, '#d8c6ac', 'M-10-21H9V18L6 15L3 18L0 15L-3 18L-6 15L-10 18Z');
      stroke(
        c,
        'rgba(110,78,50,.5)',
        1.5,
        'M-6-16H5M-6-11H1M-6-7H2M-6-3H0M-6 3H5M4-11H5M4-7H5M4-3H5',
      );
    },
  ],
  straw: [
    60,
    (c) => {
      stroke(c, 'rgba(70,42,28,.22)', 4, 'M-18 7L8 5L18-3');
      stroke(c, '#d8c6ac', 4, 'M-20 4L6 2L17-6');
      stroke(c, 'rgba(184,96,80,.55)', 4, 'M-14 3.6H-12M-5 3H-3M3 2.4H5');
    },
  ],
  crumbs: [
    80,
    (c, r) => {
      for (let i = 0; i < 18; i++) {
        c.fillStyle = i % 3 ? 'rgba(96,56,28,.4)' : 'rgba(236,214,176,.6)';
        c.fillRect((r() + r() - 1) * 32, (r() + r() - 1) * 24, 2 + r() * 2.5, 2 + r() * 1.5);
      }
    },
  ],
  scuffs: scuffs('rgba(70,42,28,.17)'),
};
/* Mail room. Nothing that looks like a parcel in the air or its shadow. */
const MAILROOM: Items = {
  letter: [
    60,
    (c) => {
      fill(c, 'rgba(20,26,40,.25)', 'M-15-9H19V15H-15Z');
      fill(c, '#a9b0ba', 'M-18-12H16V12H-18Z');
      stroke(c, 'rgba(60,66,84,.5)', 1.6, 'M-17-11L-1 2L15-11');
    },
  ],
  tape: [
    60,
    (c) => {
      stroke(c, 'rgba(20,26,40,.22)', 6, 'M-18 6Q-4-6 6 4T22 2');
      stroke(c, '#a08a68', 6, 'M-20 3Q-6-9 4 1T20-1');
    },
  ],
  chips: [
    80,
    (c, r) => {
      for (let i = 0; i < 9; i++) {
        const x = (r() + r() - 1) * 28,
          y = (r() + r() - 1) * 20;
        stroke(c, '#a3aab4', 4.5, `M${x} ${y}q3-4 6 0t5 1`);
      }
    },
  ],
  form: [
    70,
    (c) => {
      fill(c, 'rgba(20,26,40,.24)', 'M-12-15H17V20H-12Z');
      fill(c, '#a9b0ba', 'M-15-18H14V17H-15Z');
      stroke(
        c,
        'rgba(60,66,84,.5)',
        1.6,
        'M-10-12H3M-10-6H9M-10 0H7M-10 6V12M-7 6V12M-3 6V12M-1 6V12M3 6V12M6 6V12',
      );
    },
  ],
  scuffs: scuffs('rgba(24,30,44,.2)'),
};
/* Archive. No loose index cards or files, those fly around and lie below fallen shelves. */
const ARCHIVE: Items = {
  dust: [
    110,
    (c, r) => {
      for (let i = 0; i < 16; i++) {
        c.fillStyle = 'rgba(214,204,184,.13)';
        c.beginPath();
        c.ellipse((r() + r() - 1) * 40, (r() + r() - 1) * 30, 4 + r() * 9, 3 + r() * 4, 0, 0, TAU);
        c.fill();
      }
    },
  ],
  /* Footprints in the dust */
  steps: [
    120,
    (c) => {
      c.fillStyle = 'rgba(36,28,34,.2)';
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.ellipse(-44 + i * 21, i % 2 ? 9 : -7, 8, 4, 0.1, 0, TAU);
        c.ellipse(-55 + i * 21, i % 2 ? 9 : -7, 3.4, 3, 0, 0, TAU);
        c.fill();
      }
    },
  ],
  cobweb: [
    80,
    (c) =>
      stroke(
        c,
        'rgba(230,226,214,.26)',
        1.6,
        'M-30-30L26 20M-30-30L30-14M-30-30L-10 30M-8-24Q-12-8-23-8M10-19Q2 0-17 8M26-15Q20 14-12 24',
      ),
  ],
  string: [
    60,
    (c) => {
      stroke(c, 'rgba(24,18,24,.24)', 4, 'M-20 6Q-6-14 4 4T20 0');
      stroke(c, '#a5946f', 2.6, 'M-22 3Q-8-17 2 1T18-3');
    },
  ],
  scuffs: scuffs('rgba(34,24,30,.2)'),
};
/* Executive floor. No coins or letters, the board throws those. */
const EXECUTIVE: Items = {
  /* Paper strips from the shredder */
  shreds: [
    80,
    (c, r) => {
      for (let i = 0; i < 13; i++) {
        const x = (r() + r() - 1) * 28,
          y = (r() + r() - 1) * 20,
          s = (r() - 0.5) * 10;
        stroke(
          c,
          i % 3 ? '#c9b3b4' : '#a98f95',
          2,
          `M${x} ${y}q${s} ${5 + r() * 4} ${6 - s} ${12 + r() * 5}`,
        );
      }
    },
  ],
  cork: [
    40,
    (c) => {
      fill(c, 'rgba(40,12,26,.3)', 'M-7-2H10V9H-7Z');
      fill(c, '#b08a63', 'M-9-5H3V5H-9Z');
      fill(c, '#c9a57c', 'M3-7Q10-7 10 0T3 7Z');
      stroke(c, 'rgba(70,36,20,.5)', 1.4, 'M-5-3v3M-1 0v3');
    },
  ],
  pen: [
    50,
    (c) => {
      stroke(c, 'rgba(40,12,26,.3)', 4.5, 'M-14 3H17');
      stroke(c, '#2f2a3d', 4.5, 'M-16 0H8');
      stroke(c, '#c49a4a', 4.5, 'M-3 0H0M8 0H10');
      stroke(c, '#c49a4a', 2, 'M10 0L16 0');
    },
  ],
  tee: [
    40,
    (c) => {
      stroke(c, 'rgba(40,12,26,.3)', 3, 'M-9 8L9-4');
      stroke(c, '#c9b3b4', 3, 'M-10 5L6-5');
      stroke(c, '#c9b3b4', 3, 'M3-10L9-1');
    },
  ],
  report: [
    70,
    (c) => {
      fill(c, 'rgba(40,12,26,.28)', 'M-13-16H17V21H-13Z');
      fill(c, '#c0aaae', 'M-15-19H14V17H-15Z');
      stroke(c, 'rgba(90,50,70,.5)', 1.6, 'M-10-13H4M-10 5H9M-10 10H5M-10-1L-4-6L1-3L8-9');
    },
  ],
  scuffs: scuffs('rgba(40,10,24,.2)'),
};
/* Car park. No loose tickets, those will walk around. */
const CARPARK: Items = {
  oil: [
    110,
    (c, r) => {
      for (const [n, col] of [
        [7, 'rgba(24,22,34,.3)'],
        [4, 'rgba(110,90,150,.16)'],
      ] as const)
        for (let i = 0; i < n; i++) {
          c.fillStyle = col;
          c.beginPath();
          c.ellipse((r() - 0.5) * 44, (r() - 0.5) * 26, 8 + r() * 14, 6 + r() * 8, 0, 0, TAU);
          c.fill();
        }
    },
  ],
  crack: [
    110,
    (c) =>
      stroke(
        c,
        'rgba(24,22,34,.3)',
        2,
        'M-46-20L-24-8L-14 6L8 2L22 18L46 22M-14 6L-22 24M8 2L16-18L34-24',
      ),
  ],
  nut: [
    30,
    (c) => {
      stroke(c, 'rgba(24,22,34,.3)', 4, 'M-4 2L0-2L6 0L6 5L2 8L-3 6Z');
      stroke(c, '#a3a9b4', 3.4, 'M-6-1L-2-5L4-3L4 2L0 5L-5 3Z');
    },
  ],
  leaves: [
    90,
    (c, r) => {
      for (let i = 0; i < 6; i++) {
        c.save();
        c.translate((r() - 0.5) * 60, (r() - 0.5) * 50);
        c.rotate(r() * TAU);
        fill(c, i % 2 ? '#9a8a5c' : '#a07658', 'M-8 0Q0-7 8 0Q0 7-8 0Z');
        c.restore();
      }
    },
  ],
  tread: [
    130,
    (c) => {
      for (const y of [-14, 14]) {
        stroke(c, 'rgba(24,22,34,.17)', 9, `M-56 ${y + 8}Q0 ${y - 12} 56 ${y + 4}`);
        c.setLineDash([3, 5]);
        stroke(c, 'rgba(200,205,215,.1)', 9, `M-56 ${y + 8}Q0 ${y - 12} 56 ${y + 4}`);
        c.setLineDash([]);
      }
    },
    'own',
  ],
};
const ITEMS: Record<PlaceId, Items> = {
    office: OFFICE,
    server: SERVER,
    canteen: CANTEEN,
    mailroom: MAILROOM,
    archive: ARCHIVE,
    executive: EXECUTIVE,
    carpark: CARPARK,
  },
  images: Record<string, HTMLCanvasElement> = {};

function image(place: PlaceId, k: string) {
  const id = place + k;
  if (images[id]) return images[id];
  const [size, paint] = ITEMS[place][k]!,
    c = document.createElement('canvas'),
    x = c.getContext('2d')!;
  c.width = c.height = size * SCALE;
  x.scale(SCALE, SCALE);
  x.translate(size / 2, size / 2);
  x.lineCap = x.lineJoin = 'round';
  paint(x, seededRandom(k));
  return (images[id] = c);
}

/* Areas under the furniture: distance to the left, top, width, height and colours for fill and border */
const MATS: Record<PlaceId, [string, number, number, number, number, string, string]> = {
  office: ['desk', 160, 112, 320, 190, 'rgba(22,58,78,.34)', 'rgba(150,208,200,.28)'],
  server: ['rack', 172, 74, 344, 98, 'rgba(24,26,60,.2)', 'rgba(255,217,74,.2)'],
  canteen: ['table', 108, 112, 216, 136, 'rgba(96,56,32,.2)', 'rgba(255,240,214,.2)'],
  mailroom: ['packingtable', 96, 94, 192, 112, 'rgba(26,32,48,.2)', 'rgba(255,217,74,.35)'],
  archive: ['shelf', 122, 62, 244, 78, 'rgba(28,22,34,.22)', 'rgba(255,233,176,.14)'],
  carpark: ['longcar', 88, 66, 176, 78, 'rgba(24,22,34,.14)', 'rgba(255,255,255,.4)'],
  executive: ['longtable', 106, 104, 212, 122, 'rgba(38,14,34,.28)', 'rgba(224,176,74,.4)'],
};

/* What lies in a chunk: areas under furniture, cables at the desk, plus loose bits and pieces */
interface Cell {
  mats: { x: number; y: number; w: number; h: number }[];
  cable: Path2D | null;
  items: { k: string; x: number; y: number; a: number }[];
}
const cells = new Map<string, Cell>();
function cell(place: PlaceId, i: number, j: number) {
  const id = place + i + ',' + j;
  if (cells.has(id)) return cells.get(id)!;
  const r = seededRandom('decor' + (place === 'office' ? '' : place) + i + ',' + j),
    desk = props(i, j).find((q) => q.k === 'desk'),
    items: Cell['items'] = [],
    loose = Object.keys(ITEMS[place]).filter((k) => k !== 'socket'),
    [k, left, up, w, h] = MATS[place];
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
      k: loose[floor(r() * loose.length)]!,
      x: (i + r() - 0.5) * CS,
      y: (j + r() - 0.5) * CS,
      a: r() * TAU,
    });
  /* belts and cars move, so nothing may lie there */
  const lying =
    place === 'mailroom'
      ? items.filter((q) => ![-30, 0, 30].some((v) => beltAt({ x: q.x, y: q.y + v, r: 0 })))
      : place === 'carpark'
        ? items.filter((q) => !onLane(q.y, 36))
        : items;
  const mats = props(i, j)
    .filter((q) => q.k === k)
    .map((q) => ({ x: q.x - left, y: q.y - up, w, h }));
  const a = { mats, cable, items: lying };
  if (cells.size > 900) cells.clear();
  cells.set(id, a);
  return a;
}

/* a and b: half the width and height of the section around x and y, bought: bought floor covering */
export function drawDecor(
  place: PlaceId,
  x: number,
  y: number,
  a: number,
  b: number,
  bought: string | undefined,
) {
  const all: Cell[] = [];
  for (let i = floor((x - a) / CS); i <= (x + a) / CS + 1; i++)
    for (let j = floor((y - b) / CS); j <= (y + b) / CS + 1; j++) all.push(cell(place, i, j));
  g.lineCap = 'round';
  if (!bought)
    for (const { mats } of all)
      for (const mat of mats) {
        g.fillStyle = MATS[place][5];
        g.beginPath();
        g.roundRect(mat.x, mat.y, mat.w, mat.h, 10);
        g.fill();
        g.strokeStyle = MATS[place][6];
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
      const [size, , own] = ITEMS[place][q.k]!;
      if (bought && own) continue;
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.a);
      g.drawImage(image(place, q.k), -size / 2, -size / 2, size, size);
      g.restore();
    }
}
