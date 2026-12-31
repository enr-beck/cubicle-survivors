/* Puddles of soup, water and coffee: drawn once, with depth, shine and what floats in them.
   The edge stays a plain ellipse, because that is exactly where the rules say they begin. */
import { TAU, cos, seededRandom, sin } from '../util.ts';
import { g } from '../canvas.ts';
import type { Ctx } from './types.ts';

/* Radii of the picture and the space around it */
const RX = 200,
  RY = 136,
  EDGE = 26;

/* border: light line around it, otherwise the puddle gets lost on the bought lawn.
   Then the edge, the liquid from the rim to the middle and the drawing of what floats in it */
type Look = [string | null, string, [string, string, string], (c: Ctx, r: () => number) => void];
const LOOKS: Record<string, Look> = {
  soup: ['rgba(251,246,233,.75)', '#4f6420', ['#7f9d33', '#95b641', '#b2cd5c'], vegetables],
  soup2: ['rgba(251,246,233,.75)', '#4f6420', ['#7f9d33', '#95b641', '#b2cd5c'], vegetables],
  water: ['rgba(251,246,233,.75)', '#2f6f8f', ['#62aecb', '#8dcde3', '#c3ebf5'], bubbles],
  coffee: [null, '#3a1e10', ['#4a2815', '#643820', '#7d4a2b'], crema],
  /* of the variants from the workshop */
  ristretto: [null, '#160804', ['#1f0c06', '#34160b', '#6b2c12'], hotCrema],
  filter: [null, '#6b4220', ['#86552a', '#a8733c', '#c9965a'], bubbles],
  gold: [null, '#7a4a08', ['#d08a14', '#efb024', '#ffd552'], crema],
};

const ellipse = (
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  a = 0,
  from = 0,
  to = TAU,
) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, a, from, to);
};
/* n places spread inside the puddle, as angle and distance from 0 to 1 */
const spread = (r: () => number, n: number, far: number) =>
  Array.from({ length: n }, (_, i): [number, number, number] => {
    const a = i * 2.4 + r() * 0.9,
      q = far * (0.3 + 0.7 * r());
    return [cos(a) * RX * q, sin(a) * RY * q, r() * TAU];
  });

function vegetables(c: Ctx, r: () => number) {
  /* Cream, stirred in */
  c.lineCap = 'round';
  for (const [k, w] of [
    [0.62, 9],
    [0.4, 7],
    [0.2, 5],
  ] as const) {
    c.strokeStyle = 'rgba(240,246,196,.3)';
    c.lineWidth = w;
    ellipse(c, 8, 6, RX * k, RY * k, 0, k * 9, k * 9 + 3.6);
    c.stroke();
  }
  for (const [i, [x, y, a]] of spread(r, 9, 0.78).entries()) {
    const carrot = i % 2;
    c.fillStyle = 'rgba(52,70,16,.35)';
    ellipse(c, x + 3, y + 5, 13, 9, a);
    c.fill();
    c.fillStyle = carrot ? '#ec7a2c' : '#66832a';
    ellipse(c, x, y, 12, 8.5, a);
    c.fill();
    c.fillStyle = carrot ? '#ffa75c' : '#8bab43';
    ellipse(c, x - 2, y - 2, 8, 5, a);
    c.fill();
  }
  /* Herbs */
  for (const [x, y, a] of spread(r, 24, 0.86)) {
    c.fillStyle = 'rgba(62,92,24,.75)';
    ellipse(c, x, y, 4.6, 1.9, a);
    c.fill();
  }
}

function bubbles(c: Ctx, r: () => number) {
  /* Light refracted on the floor */
  c.lineWidth = 4;
  for (const [x, y, a] of spread(r, 9, 0.66)) {
    c.strokeStyle = 'rgba(255,255,255,.2)';
    ellipse(c, x, y, 34, 17, a, 0, 3.4);
    c.stroke();
  }
  for (const [i, [x, y]] of spread(r, 11, 0.8).entries()) {
    const q = 5 + ((i * 5) % 9);
    c.fillStyle = 'rgba(255,255,255,.38)';
    ellipse(c, x, y, q, q * 0.85);
    c.fill();
    c.strokeStyle = 'rgba(47,111,143,.5)';
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = '#fff';
    ellipse(c, x - q * 0.3, y - q * 0.35, q * 0.28, q * 0.24);
    c.fill();
  }
}

function crema(c: Ctx, r: () => number) {
  c.lineCap = 'round';
  for (const k of [0.7, 0.48, 0.26]) {
    c.strokeStyle = 'rgba(196,138,84,.32)';
    c.lineWidth = 12 * k;
    ellipse(c, 6, 4, RX * k, RY * k, 0, k * 7, k * 7 + 3.2);
    c.stroke();
  }
  for (const [i, [x, y]] of spread(r, 16, 0.88).entries()) {
    c.fillStyle = 'rgba(222,170,116,.4)';
    ellipse(c, x, y, 2.5 + (i % 4), 2 + (i % 4) * 0.8);
    c.fill();
  }
}

/* Thick reddish crema along the edge, with a few glowing bubbles */
function hotCrema(c: Ctx, r: () => number) {
  c.lineCap = 'round';
  for (const [k, w, col] of [
    [0.86, 20, 'rgba(214,122,48,.6)'],
    [0.8, 8, 'rgba(255,190,110,.55)'],
    [0.42, 7, 'rgba(214,122,48,.4)'],
  ] as const) {
    c.strokeStyle = col;
    c.lineWidth = w;
    ellipse(c, 0, 0, RX * k, RY * k, 0, k * 5, k * 5 + 4.6);
    c.stroke();
  }
  for (const [i, [x, y]] of spread(r, 12, 0.62).entries()) {
    c.fillStyle = i % 3 ? 'rgba(224,138,60,.6)' : 'rgba(255,214,120,.8)';
    ellipse(c, x, y, 4 + (i % 3) * 2, 3 + (i % 3) * 1.5);
    c.fill();
  }
}

const images: Record<string, HTMLCanvasElement> = {};
function image(k: string) {
  if (images[k]) return images[k];
  const [border, edge, [rim, base, middle], floating] = LOOKS[k]!,
    a = document.createElement('canvas'),
    c = a.getContext('2d')!;
  a.width = (RX + EDGE) * 2;
  a.height = (RY + EDGE) * 2;
  c.translate(RX + EDGE, RY + EDGE);
  if (border) {
    c.fillStyle = border;
    ellipse(c, 0, 0, RX + 18, RY + 18);
    c.fill();
  }
  c.fillStyle = edge;
  ellipse(c, 0, 0, RX + (border ? 8 : 0), RY + (border ? 8 : 0));
  c.fill();
  c.save();
  ellipse(c, 0, 0, RX - (border ? 0 : 5), RY - (border ? 0 : 5));
  c.clip();
  c.save();
  c.scale(1, RY / RX);
  const depth = c.createRadialGradient(-26, -30, RX * 0.1, 0, 0, RX);
  depth.addColorStop(0, middle);
  depth.addColorStop(0.62, base);
  depth.addColorStop(0.9, rim);
  depth.addColorStop(1, edge);
  c.fillStyle = depth;
  c.fillRect(-RX, -RX, RX * 2, RX * 2);
  c.restore();
  floating(c, seededRandom(k));
  /* The liquid bulges: light along the inside of the lower edge, reflection of the lamps at the top left */
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,255,255,.2)';
  c.lineWidth = 7;
  ellipse(c, 0, 0, RX * 0.92, RY * 0.9, 0, 0.35, 1.7);
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.75)';
  c.lineWidth = 10;
  ellipse(c, 0, 0, RX * 0.82, RY * 0.78, 0, 3.55, 4.4);
  c.stroke();
  ellipse(c, 0, 0, RX * 0.82, RY * 0.78, 0, 4.58, 4.68);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.13)';
  ellipse(c, -RX * 0.3, -RY * 0.36, RX * 0.42, RY * 0.3, -0.25);
  c.fill();
  c.restore();
  return (images[k] = a);
}

/* rx and ry: the radii within which it counts */
export function drawPuddle(k: string, x: number, y: number, rx: number, ry: number) {
  const w = (rx / RX) * (RX + EDGE),
    h = (ry / RY) * (RY + EDGE);
  g.drawImage(image(k), x - w, y - h, w * 2, h * 2);
}
