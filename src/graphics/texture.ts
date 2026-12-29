/* Structure of the floors: what ground.ts and floors.ts are drawn with, and how a drawing becomes a pattern. */
import { cos, random, sin } from '../util.ts';
import { D, Z, g } from '../canvas.ts';
import type { Ctx, XY } from './types.ts';

/* Units after which a floor repeats */
export const SIZE = 512;

/* Pixels per unit. Large and sharp screens show more than one pixel per unit, there the floor is drawn
   twice as fine. Phones and small windows would only pay for it with memory. */
const fineness = () => (D * Z > 1.25 ? 2 : 1);

/* Soft patch of a color without alpha, for example '20,30,40' */
export function patch(x: Ctx, u: number, v: number, r: number, color: string, a: number, ry = r) {
  x.save();
  x.translate(u, v);
  x.scale(1, ry / r);
  const fade = x.createRadialGradient(0, 0, 0, 0, 0, r);
  fade.addColorStop(0, `rgba(${color},${a})`);
  fade.addColorStop(1, `rgba(${color},0)`);
  x.fillStyle = fade;
  x.fillRect(-r, -r, r * 2, r * 2);
  x.restore();
}
/* Patches all over the tile. Those at the edge continue on the other side, so that no seam shows. */
export function patches(x: Ctx, n: number, colors: string[], a: number, r: number) {
  for (let i = 0; i < n; i++) {
    const u = random() * SIZE,
      v = random() * SIZE,
      q = r * (0.5 + random() * 0.5);
    for (const s of [-SIZE, 0, SIZE])
      for (const t of [-SIZE, 0, SIZE])
        if (u + s > -q && u + s < SIZE + q && v + t > -q && v + t < SIZE + q)
          patch(x, u + s, v + t, q, colors[i % colors.length]!, a, q * 0.7);
  }
}
/* Many small strokes w × h in alternating colours, l: how much longer they can be in both directions */
export function grain(
  x: Ctx,
  u: number,
  v: number,
  size: number,
  n: number,
  colors: string[],
  w: number,
  h: number,
  l: XY = [0, 0],
) {
  for (let i = 0; i < n; i++) {
    const a = w + random() * l[0],
      b = h + random() * l[1];
    x.fillStyle = colors[i % colors.length]!;
    x.fillRect(u + random() * (size - a), v + random() * (size - b), a, b);
  }
}
/* Edge of a slab: light at the top left, dark at the bottom right, then the joint */
export function bevel(
  x: Ctx,
  u: number,
  v: number,
  size: number,
  light: string,
  dark: string,
  joint: string,
  w = 2,
) {
  x.fillStyle = light;
  x.fillRect(u + w, v + w, size - w, 1.5);
  x.fillRect(u + w, v + w, 1.5, size - w);
  x.fillStyle = dark;
  x.fillRect(u + w, v + size - 2, size - w, 2);
  x.fillRect(u + size - 2, v + w, 2, size - w);
  x.fillStyle = joint;
  x.fillRect(u, v, size, w);
  x.fillRect(u, v, w, size);
}
/* Light falls across a slab from the top left */
export function slope(x: Ctx, u: number, v: number, size: number, a: number, b: number) {
  const fade = x.createLinearGradient(u, v, u + size, v + size);
  fade.addColorStop(0, `rgba(255,255,255,${a})`);
  fade.addColorStop(0.5, 'rgba(255,255,255,0)');
  fade.addColorStop(0.5, 'rgba(20,10,30,0)');
  fade.addColorStop(1, `rgba(20,10,30,${b})`);
  x.fillStyle = fade;
  x.fillRect(u, v, size, size);
}
/* Hairline crack with a light edge that ends before it leaves the slab */
export function crack(x: Ctx, u: number, v: number, angle: number, length: number, color: string) {
  const points: XY[] = [[u, v]];
  for (let l = 0; l < length; l += 9) {
    angle += (random() - 0.5) * 1.1;
    points.push([(u += cos(angle) * 9), (v += sin(angle) * 9)]);
  }
  for (const [d, c, w] of [
    [1.2, 'rgba(255,255,255,.12)', 1.2],
    [0, color, 1.3],
  ] as const) {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    for (const [a, b] of points) x.lineTo(a + d, b + d);
    x.stroke();
  }
}

/* A square of SIZE units, q pixels each */
export function tile(paint: (x: Ctx) => void, q = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE * q;
  const x = c.getContext('2d')!;
  x.scale(q, q);
  paint(x);
  return c;
}

/* paint receives the canvas and the key. Drawn the first time it is needed, and again when the window moves to
   a much sharper or coarser screen. */
export function patterns<K extends string>(paint: (x: Ctx, k: K) => void) {
  const drawn: Partial<Record<K, { q: number; pattern: CanvasPattern }>> = {};
  return (k: K) => {
    const q = fineness();
    if (drawn[k]?.q === q) return drawn[k]!.pattern;
    const pattern = g.createPattern(
      tile((x) => paint(x, k), q),
      'repeat',
    )!;
    pattern.setTransform({ a: 1 / q, d: 1 / q });
    drawn[k] = { q, pattern };
    return pattern;
  };
}
