/* Furniture per floor, plus cables in the server room, puddles and tray lanes in the canteen, belts and chutes in the
   mail room, shelves in the archive, marble and revolving doors on the executive floor, lanes in the car park. */
import { abs, hypot, floor, clamp, max } from '../util.ts';
import { game } from '../state.ts';
import type { Body, Block, Cable, Chunk, PlaceId, Point } from '../types.ts';

const chunks = new Map<string, Chunk>();
export const CS = 460;
const mod = (n: number, m: number) => ((n % m) + m) % m;

/* Server room: staggered rows of racks, with cables in between that are live in a steady rhythm */
function racks(cx: number, cy: number, r: () => number) {
  const a: Chunk = [];
  a.cables = [];
  for (const v of [-115, 115]) {
    const x = cx * CS + (v > 0 ? 230 : 0),
      y = cy * CS + v;
    if (r() < 0.88) a.push({ k: 'rack', x, y, w: 150, h: 56, wide: true });
    if ((cx || cy) && r() < 0.5) {
      const x = cx * CS + (r() - 0.5) * 380;
      a.cables.push({ x1: x, y1: y + 2, x2: x, y2: y + 172, ph: r() * 6.5 });
    }
  }
  return a;
}
/* Open-plan office: desks, water coolers and plants, the starting place stays clear */
function furniture(cx: number, cy: number, r: () => number) {
  const a: Chunk = [];
  if (!cx && !cy) return a;
  const n = r();
  if (n < 0.62)
    a.push({
      k: 'desk',
      x: cx * CS + (r() - 0.5) * 180,
      y: cy * CS + (r() - 0.5) * 180,
      w: 70,
      h: 44,
    });
  else if (n < 0.8)
    a.push({
      k: 'cooler',
      x: cx * CS + (r() - 0.5) * 260,
      y: cy * CS + (r() - 0.5) * 260,
      w: 18,
      h: 20,
    });
  if (r() < 0.4)
    a.push({
      k: 'plant',
      x: cx * CS + 150 + r() * 50,
      y: cy * CS + 150 + r() * 50,
      w: 15,
      h: 16,
    });
  return a;
}
/* Canteen: rows of long dining tables, with wide aisles in between for puddles of soup and lanes on which trays roll */
function diningHall(cx: number, cy: number, r: () => number) {
  const a: Chunk = [],
    X = cx * CS,
    Y = cy * CS,
    start = !cx && !cy;
  a.soup = [];
  a.trays = [];
  for (const s of [-1, 1])
    if (r() < 0.55) a.push({ k: 'table', x: X + s * 115, y: Y + 150, w: 84, h: 46, wide: true });
  /* A lane spans two chunks */
  if (cx % 2 === 0 && r() < 0.6)
    a.trays.push({ x1: X - 200, x2: X + 660, y: Y - 170, ph: r() * 28 });
  if (start) return a;
  if (r() < 0.35)
    a.push({ k: 'traycart', x: X + (r() - 0.5) * 340, y: Y - 10 + r() * 60, w: 24, h: 22 });
  else if (r() < 0.3) a.push({ k: 'plant', x: X + (r() - 0.5) * 380, y: Y + 40, w: 15, h: 16 });
  for (let i = r() < 0.3 ? 2 : 1; i > 0; i--)
    if (r() < 0.75) {
      const q = 48 + r() * 30;
      a.soup.push({ x: X + (r() - 0.5) * 300, y: Y - 150 + r() * 200, r: q });
    }
  return a;
}
/* Mail room: conveyor belts in every second row of chunks, running to the right and to the left in turn.
   half is half their width, v is slow enough that everyone can walk against them. */
export const BELT = { half: 60, v: 70 };
/* 1 to the right, -1 to the left, 0 without a belt */
export const beltRow = (cy: number) => (mod(cy, 2) ? (mod(cy, 4) === 1 ? 1 : -1) : 0);
/* Direction of the belt under the feet of o */
export const beltAt = (o: Body) => {
  const y = o.y + o.r * 0.6,
    cy = floor(y / CS + 0.5);
  return abs(y - cy * CS) < BELT.half ? beltRow(cy) : 0;
};
/* Nothing stands on the belts, parcels only fall onto them */
function sortingHall(cx: number, cy: number, r: () => number) {
  const a: Chunk = [],
    X = cx * CS,
    Y = cy * CS,
    belt = !!beltRow(cy);
  a.chutes = [];
  if (belt && r() < 0.45) a.chutes.push({ x: X + (r() - 0.5) * 320, y: Y, ph: r() * 6 });
  if (belt) {
    if (r() < 0.6) a.push({ k: 'pigeonholes', x: X - 100, y: Y + 186, w: 88, h: 40, wide: true });
    if (r() < 0.4) a.push({ k: 'parcels', x: X + 110 + r() * 60, y: Y + 176, w: 30, h: 26 });
    else if (r() < 0.4) a.push({ k: 'mailcart', x: X + 90 + r() * 80, y: Y - 110, w: 30, h: 22 });
    return a;
  }
  if (!cx && !cy) return a;
  const n = r();
  if (n < 0.45)
    a.push({ k: 'packingtable', x: X + (r() - 0.5) * 200, y: Y + r() * 60, w: 74, h: 42 });
  else if (n < 0.75)
    a.push({ k: 'parcels', x: X + (r() - 0.5) * 280, y: Y + r() * 60, w: 30, h: 26 });
  else if (n < 0.9)
    a.push({ k: 'mailcart', x: X + (r() - 0.5) * 280, y: Y + r() * 60, w: 30, h: 22 });
  return a;
}
/* Ceiling lamps stand in a grid with these distances. In the archive they are switched on by motion detectors:
   whoever comes closer than near keeps one on, and it goes out last seconds after that. */
export const LAMPS = { x: 520, y: 420, near: 185, last: 6 };
/* Archive: three staggered rows of shelves per chunk with narrow aisles in between. The end of every shelf
   is open, so there is always a way into the next aisle. Every third row of chunks is a reading room without shelves. */
export const SHELF = { w: 110, h: 44, rows: 3 };
export const readingRoom = (cy: number) => mod(cy, 3) === 0;
function shelves(cx: number, cy: number, r: () => number) {
  const a: Chunk = [],
    X = cx * CS,
    Y = cy * CS,
    { w, h, rows } = SHELF;
  if (!readingRoom(cy)) {
    for (let i = 0; i < rows; i++)
      if (r() < 0.92)
        a.push({
          k: 'shelf',
          x: X + (mod(cy * rows + i, 2) ? 230 : 0),
          y: Y + ((i - 1) * CS) / rows + h / 2,
          w,
          h,
          wide: true,
          narrow: true,
        });
    return a;
  }
  /* the starting place stays clear */
  if (!cx && !cy) return a;
  const n = r();
  if (n < 0.4)
    a.push({ k: 'readingtable', x: X + (r() - 0.5) * 200, y: Y + r() * 60, w: 74, h: 42 });
  else if (n < 0.65)
    a.push({ k: 'cardcabinet', x: X + (r() - 0.5) * 260, y: Y + r() * 60, w: 40, h: 24 });
  if (r() < 0.35)
    a.push({ k: 'stepstool', x: X + 150 + r() * 50, y: Y - 110 + r() * 40, w: 17, h: 14 });
  return a;
}
/* Executive floor: marble lanes through the carpet, horizontal in every second row of chunks and
   vertical in every third column. half is half their width. */
export const MARBLE = { half: 78, rows: 2, columns: 3 };
export const marbleRow = (cy: number) => mod(cy, MARBLE.rows) === 1;
export const marbleColumn = (cx: number) => mod(cx, MARBLE.columns) === 1;
export const onMarble = ({ x, y }: Point) => {
  const cx = floor(x / CS + 0.5),
    cy = floor(y / CS + 0.5);
  return (
    (marbleRow(cy) && abs(y - cy * CS) < MARBLE.half) ||
    (marbleColumn(cx) && abs(x - cx * CS) < MARBLE.half)
  );
};
/* Only revolving doors stand on the marble, furniture stands next to it on the carpet */
function boardroom(cx: number, cy: number, r: () => number) {
  const a: Chunk = [],
    X = cx * CS,
    Y = cy * CS,
    row = marbleRow(cy),
    column = marbleColumn(cx);
  a.doors = [];
  if (row && r() < (column ? 0.8 : 0.3)) a.doors.push({ x: X, y: Y, dir: r() < 0.5 ? 1 : -1 });
  for (const s of [-1, 1]) {
    const x = X + s * (column ? 152 : 115),
      n = r();
    if (n < 0.5 && !column) a.push({ k: 'longtable', x, y: Y + 192, w: 84, h: 46, wide: true });
    else if (n < 0.62) a.push({ k: 'armchair', x, y: Y + 170, w: 26, h: 24 });
    else if (n < 0.8) a.push({ k: 'goldplant', x, y: Y + 176, w: 15, h: 16 });
  }
  if (!cx && !cy) return a;
  /* Columns flank the lanes */
  if (row && r() < 0.4)
    for (const s of [-1, 1]) a.push({ k: 'column', x: X + s * 160, y: Y - 96, w: 20, h: 18 });
  else if (!row && !column && r() < 0.4)
    a.push({ k: 'armchair', x: X + (r() - 0.5) * 300, y: Y - 60 + r() * 60, w: 26, h: 24 });
  return a;
}
/* Car park: lanes in every second row of chunks, driving to the right and to the left in turn. half is half their width. */
export const LANE = { half: 56 };
/* 1 to the right, -1 to the left, 0 without a lane */
export const laneRow = beltRow;
export const onLane = (y: number, more = 0) => {
  const cy = floor(y / CS + 0.5);
  return !!laneRow(cy) && abs(y - cy * CS) < LANE.half + more;
};
/* Parking bays between the lanes, three per chunk and this far apart, with their lower edge at y */
export const BAY = { x: CS / 3, y: 84 };
function parking(cx: number, cy: number, r: () => number) {
  const a: Chunk = [],
    X = cx * CS,
    Y = cy * CS;
  if (laneRow(cy)) {
    if (r() < 0.32) a.push({ k: 'longcar', x: X - 60, y: Y + 186, w: 74, h: 40, wide: true });
    else if (r() < 0.3) a.push({ k: 'cones', x: X + r() * 160, y: Y + 160, w: 24, h: 14 });
    if (r() < 0.45) a.push({ k: 'pillar', x: X + 192, y: Y - 104, w: 19, h: 20 });
    return a;
  }
  if (!cx && !cy) return a;
  for (const i of [-1, 0, 1])
    if (r() < 0.42) a.push({ k: 'parkedcar', x: X + i * BAY.x, y: Y + BAY.y, w: 44, h: 48 });
  if (r() < 0.45) a.push({ k: 'pillar', x: X + BAY.x / 2, y: Y - 120, w: 19, h: 20 });
  return a;
}
const LAYOUTS: Record<PlaceId, (cx: number, cy: number, r: () => number) => Chunk> = {
  office: furniture,
  server: racks,
  canteen: diningHall,
  mailroom: sortingHall,
  archive: shelves,
  executive: boardroom,
  carpark: parking,
};

/* Surge of the server cabinet: all cables warn for this long, then they are live for this long */
export const SURGE = { warn: 1.4, live: 1.4 };
const surgeState = () => {
  const t = game.surge ? game.T - game.surge.from : Infinity;
  return t < SURGE.warn ? 1 : t < SURGE.warn + SURGE.live ? 2 : 0;
};
/* 0: off, 1: warning, 2: live. The cables of the server cabinet (own) do not follow the rhythm. */
export const cableState = (q: Cable) => {
  const t = q.own ? 0 : (game.T + q.ph) % 6.5;
  return max(surgeState(), t < 3.6 ? 0 : t < 4.9 ? 1 : 2);
};

export function props(cx: number, cy: number): Chunk {
  const k = game.place + cx + ',' + cy;
  let a = chunks.get(k);
  if (a) return a;
  let s = ((cx * 73856093) ^ (cy * 19349663)) >>> 0;
  const r = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  r();
  r();
  a = LAYOUTS[game.place](cx, cy, r);
  if (chunks.size > 900) chunks.clear();
  chunks.set(k, a);
  return a;
}

/* Pushes o out of the obstacle q. Returns whether the two touched. */
function pushOut(o: Body, q: Block) {
  const nx = clamp(o.x, q.x - q.w, q.x + q.w),
    ny = clamp(o.y, q.y - q.h, q.y),
    dx = o.x - nx,
    dy = o.y - ny,
    d = hypot(dx, dy);
  if (d >= o.r) return false;
  if (d > 0.01) {
    o.x = nx + (dx / d) * o.r;
    o.y = ny + (dy / d) * o.r;
  } else if (q.upright) o.x = o.x < q.x ? q.x - q.w - o.r : q.x + q.w + o.r;
  else if (o.y - (q.y - q.h) < q.y - o.y) o.y = q.y - q.h - o.r;
  else o.y = q.y + o.r;
  return true;
}

/* Is there furniture at this point? */
export function furnitureAt(x: number, y: number) {
  const cx = floor(x / CS + 0.5),
    cy = floor(y / CS + 0.5);
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++)
      for (const q of props(cx + i, cy + j))
        if (abs(x - q.x) < q.w && y < q.y && y > q.y - q.h) return true;
  return false;
}

/* Is there room for a circle of radius r where you can stay safely? Nothing stands in its middle, and there are
   no cables, puddles, tray lanes, belts, revolving doors or cars in it. Shelves may reach in, the aisles are narrow. */
export function clearSpot(x: number, y: number, r: number) {
  const cx = floor(x / CS + 0.5),
    cy = floor(y / CS + 0.5),
    inside = (q: Point, more = 0) => hypot(x - q.x, y - q.y) < r + more;
  if (solid({ x, y, r: 20 })) return false;
  if (game.place === 'mailroom' && beltRow(cy) && abs(y - cy * CS) < BELT.half + r) return false;
  if (game.place === 'carpark' && onLane(y, r)) return false;
  for (let i = -2; i < 3; i++)
    for (let j = -1; j < 2; j++) {
      const { cables = [], soup = [], trays = [], doors = [] } = props(cx + i, cy + j);
      if (soup.some((q) => inside(q, q.r)) || doors.some((q) => inside(q, 80))) return false;
      if (cables.some((q) => inside({ x: q.x1, y: clamp(y, q.y1, q.y2) }, 10))) return false;
      if (trays.some((q) => inside({ x: clamp(x, q.x1, q.x2), y: q.y }, 25))) return false;
    }
  return true;
}

/* Furniture and whatever else stands in the way right now, see blocks in src/state.ts */
export function solid(o: Body & { roll?: unknown }) {
  const cx = floor(o.x / CS + 0.5),
    cy = floor(o.y / CS + 0.5);
  let hit: Block | null = null;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) for (const q of props(cx + i, cy + j)) if (pushOut(o, q)) hit = q;
  /* a dodge roll gets through the arms of the pay station */
  for (const q of game.blocks) if (!(q.gate && o.roll) && pushOut(o, q)) hit = q;
  /* and through the barrier tape */
  if (!o.roll) for (const q of game.tapes) if (q.warn <= 0 && pushOut(o, q)) hit = q;
  return hit;
}

/* Can the player walk there in a straight line without bumping into anything? */
export function clearWay(x: number, y: number) {
  const { p } = game,
    n = max(1, floor(hypot(x - p.x, y - p.y) / 12));
  for (let i = 1; i <= n; i++)
    if (solid({ x: p.x + ((x - p.x) * i) / n, y: p.y + ((y - p.y) * i) / n, r: p.r })) return false;
  return true;
}
