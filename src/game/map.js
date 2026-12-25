/* Büromöbel, Serverschränke und Kabel. */
import { hypot, floor, clamp, max } from '../util.js';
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
    if (r() < 0.88) a.push({ k: 'rack', x, y, w: 150, h: 56 });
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
const LAYOUTS = { office: furniture, server: racks };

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
