/* Möbel je Stockwerk, dazu Kabel im Serverraum sowie Pfützen und Tablettbahnen in der Kantine, Marmor und Drehtüren in der Chefetage. */
import { abs, hypot, floor, clamp, max } from '../util.js';
import { game } from '../state.js';

const chunks = new Map();
export const CS = 460;

/* Serverraum: versetzte Rack-Reihen, dazwischen Kabel, die im Takt unter Strom stehen */
function racks(cx, cy, r) {
  const a = [];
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
/* Großraumbüro: Schreibtische, Wasserspender und Pflanzen, am Startplatz bleibt es frei */
function furniture(cx, cy, r) {
  const a = [];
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
/* Kantine: Reihen langer Esstische, dazwischen breite Gänge mit Suppenpfützen und Bahnen, auf denen Tabletts rollen */
function diningHall(cx, cy, r) {
  const a = [],
    X = cx * CS,
    Y = cy * CS,
    start = !cx && !cy;
  a.soup = [];
  a.trays = [];
  for (const s of [-1, 1])
    if (r() < 0.55) a.push({ k: 'table', x: X + s * 115, y: Y + 150, w: 84, h: 46, wide: true });
  /* Eine Bahn reicht über zwei Felder */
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
/* Executive floor: marble lanes through the carpet, horizontal in every second row of chunks and
   vertical in every third column. half is half their width. */
export const MARBLE = { half: 78, rows: 2, columns: 3 };
const mod = (n, m) => ((n % m) + m) % m;
export const marbleRow = (cy) => mod(cy, MARBLE.rows) === 1;
export const marbleColumn = (cx) => mod(cx, MARBLE.columns) === 1;
export const onMarble = ({ x, y }) => {
  const cx = floor(x / CS + 0.5),
    cy = floor(y / CS + 0.5);
  return (
    (marbleRow(cy) && abs(y - cy * CS) < MARBLE.half) ||
    (marbleColumn(cx) && abs(x - cx * CS) < MARBLE.half)
  );
};
/* Only revolving doors stand on the marble, furniture stands next to it on the carpet */
function boardroom(cx, cy, r) {
  const a = [],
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
const LAYOUTS = {
  office: furniture,
  server: racks,
  canteen: diningHall,
  executive: boardroom,
};

/* Stromstoß des Serverschranks: so lange warnen alle Kabel, so lange stehen sie dann unter Strom */
export const SURGE = { warn: 1.4, live: 1.4 };
const surgeState = () => {
  const t = game.surge ? game.T - game.surge.from : Infinity;
  return t < SURGE.warn ? 1 : t < SURGE.warn + SURGE.live ? 2 : 0;
};
/* 0: aus, 1: warnt, 2: unter Strom. Die Kabel des Serverschranks (own) laufen nicht im Takt mit. */
export const cableState = (q) => {
  const t = q.own ? 0 : (game.T + q.ph) % 6.5;
  return max(surgeState(), t < 3.6 ? 0 : t < 4.9 ? 1 : 2);
};

export function props(cx, cy) {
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

export function solid(o) {
  const cx = floor(o.x / CS + 0.5),
    cy = floor(o.y / CS + 0.5);
  let hit = null;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++)
      for (const q of props(cx + i, cy + j)) {
        const nx = clamp(o.x, q.x - q.w, q.x + q.w),
          ny = clamp(o.y, q.y - q.h, q.y),
          dx = o.x - nx,
          dy = o.y - ny,
          d = hypot(dx, dy);
        if (d < o.r) {
          hit = q;
          if (d > 0.01) {
            o.x = nx + (dx / d) * o.r;
            o.y = ny + (dy / d) * o.r;
          } else {
            const up = o.y - (q.y - q.h),
              dn = q.y - o.y;
            if (up < dn) o.y = q.y - q.h - o.r;
            else o.y = q.y + o.r;
          }
        }
      }
  return hit;
}
