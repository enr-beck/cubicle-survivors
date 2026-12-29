/* Basic shapes that all figures are made of. */
import { TAU, PI, min, max } from '../util.ts';
import { stride, sway, bounce, eyesShut } from './motion.ts';
import type { Ctx, Paint, XY } from './types.ts';

export const INK = '#1f1a24';

/* Light from the top left. Only drawings in lit() get it, such as everything in art.ts. */
let light = false;

export function lit<T extends unknown[]>(
  paint: (...a: T) => void,
): ((...a: T) => void) & { lit?: boolean } {
  const drawing = (...a: T) => {
    const before = light;
    light = true;
    paint(...a);
    light = before;
  };
  drawing.lit = true;
  return drawing;
}

/* Fills a shape. With an outline and in the light it gets a shadow edge at the bottom right and
   a light edge at the top left, as wide as suits its size. frame: left, top, width and height,
   across it the light fades into shadow, so that the shape looks rounded instead of flat. */
function shape(
  c: Ctx,
  path: Path2D,
  size: number,
  f: string,
  line: boolean,
  frame?: [number, number, number, number],
) {
  if (f) {
    c.fillStyle = f;
    c.fill(path);
  }
  if (light && f && line && f !== INK && f !== 'transparent') {
    /* Half of the outline lies on the edge, hence a bit more there */
    const d = 1.4 + min(5, size * 0.07);
    c.save();
    c.clip(path);
    if (frame && size > 7) {
      const [x, y, w, h] = frame,
        /* on wide shapes the light still comes from above, not from the side */
        lean = min(w * 0.3, (h * h) / w / 4),
        fade = c.createLinearGradient(x + w / 2 - lean, y, x + w / 2 + lean, y + h);
      fade.addColorStop(0, 'rgba(255,255,255,.2)');
      fade.addColorStop(0.42, 'rgba(255,255,255,0)');
      fade.addColorStop(0.5, 'rgba(48,20,84,0)');
      fade.addColorStop(1, 'rgba(48,20,84,.2)');
      c.fillStyle = fade;
      c.fillRect(x, y, w, h);
    }
    for (const [q, col] of [
      [d * 0.8, 'rgba(255,255,255,.38)'],
      [-d, 'rgba(42,22,74,.24)'],
    ] as const) {
      const edge = new Path2D();
      edge.rect(-500, -500, 1000, 1000);
      edge.addPath(path, { a: 1, b: 0, c: 0, d: 1, e: q, f: q });
      c.fillStyle = col;
      c.fill(edge, 'evenodd');
    }
    c.restore();
  }
  if (line) c.stroke(path);
}

export function box(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  f: string,
  line = true,
) {
  const q = new Path2D();
  q.roundRect(x, y, w, h, r);
  shape(c, q, min(w, h), f, line, [x, y, w, h]);
}

export function poly(c: Ctx, p: readonly XY[], f: string, line = true) {
  const q = new Path2D(),
    from = (i: 0 | 1) => min(...p.map((o) => o[i])),
    size = (i: 0 | 1) => max(...p.map((o) => o[i])) - from(i);
  p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
  q.closePath();
  shape(c, q, min(size(0), size(1)), f, line, [from(0), from(1), size(0), size(1)]);
}

export function dot(c: Ctx, x: number, y: number, r: number, f: string, line = false, ry = r) {
  const q = new Path2D();
  q.ellipse(x, y, r, ry, 0, 0, TAU);
  shape(c, q, min(r, ry) * 2, f, line, [x - r, y - ry, r * 2, ry * 2]);
}

/* Fine inner lines such as folds, joints and shine, d is an SVG path */
export const DIM = 'rgba(42,22,74,.34)',
  SHINE = 'rgba(255,255,255,.7)';

export function trace(c: Ctx, d: string, col = DIM, w = 1.4) {
  c.save();
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke(new Path2D(d));
  c.restore();
}

export function line(c: Ctx, p: readonly XY[], w = 3, col = INK) {
  c.save();
  c.lineWidth = w;
  c.strokeStyle = col;
  c.beginPath();
  p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
  c.stroke();
  /* Arms and legs shine on the side facing the light */
  if (light && w >= 5 && col !== INK) {
    c.translate(-w * 0.22, -w * 0.08);
    c.lineWidth = w * 0.24;
    c.strokeStyle = 'rgba(255,255,255,.17)';
    c.stroke();
  }
  c.restore();
}

/* Remembers where the eyes are while drawing, so that they glow exactly there during a power cut. */
interface Eye extends Record<'x' | 'y' | 'r' | 'px' | 'py' | 'pr', number> {
  shut?: boolean;
}
let found: Eye[] | null = null;

export function findEyes(paint: () => void) {
  found = [];
  paint();
  const q = found;
  found = null;
  return q;
}

/* Draws a figure q times as large, the remembered eyes then fit too */
export const scaled =
  (q: number, paint: Paint): Paint =>
  (c, f) => {
    const n = found?.length;
    c.save();
    c.scale(q, q);
    paint(c, f);
    c.restore();
    for (const o of found?.slice(n) || []) for (const k in o) o[k as 'x'] *= q;
  };

/* Moves part of a figure, including the remembered eyes */
export function moved(c: Ctx, dx: number, dy: number, paint: () => void) {
  const n = found?.length;
  c.save();
  c.translate(dx, dy);
  paint();
  c.restore();
  for (const o of found?.slice(n) || []) {
    o.x += dx;
    o.px += dx;
    o.y += dy;
    o.py += dy;
  }
}

/* Swings something hanging from the point x, y, such as a bag or long hair */
export function hanging(c: Ctx, x: number, y: number, angle: number, paint: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.translate(-x, -y);
  paint();
  c.restore();
}

/* One eye: centre and radius, then centre and radius of the pupil */
export function eye(c: Ctx, x: number, y: number, r: number, px: number, py: number, pr: number) {
  if (eyesShut()) {
    const w = r * 0.9;
    trace(c, `M${x - w} ${y}q${w} ${r * 0.8} ${w * 2} 0`, INK, max(2.4, r * 0.32));
    found?.push({ x, y, r, px, py, pr, shut: true });
    return;
  }
  dot(c, x, y, r, '#fff', true);
  dot(c, px, py, pr, INK);
  if (light) dot(c, px - pr * 0.35, py - pr * 0.4, pr * 0.36, '#fff');
  found?.push({ x, y, r, px, py, pr });
}

export function eyes(c: Ctx, x: number, y: number, d: number, r: number, mad = 1) {
  for (const s of [-1, 1]) {
    eye(c, x + s * d, y, r, x + s * d * 0.8, y + r * 0.15, r * 0.45);
    if (mad)
      line(
        c,
        [
          [x + s * (d + r), y - r * 1.5],
          [x + s * (d - r * 0.9), y - r * 0.55],
        ],
        3,
      );
  }
}

export function legs(c: Ctx, d: number, f: number, h = 8, col = INK) {
  for (const s of [-1, 1]) {
    const [x, y] = stride(s, f, 3, h * 0.35);
    line(
      c,
      [
        [s * d, -h],
        [s * d + x, -1 + y],
      ],
      5,
      col,
    );
  }
}
export const curl = (c: Ctx, f: string, d: string) => {
  /* Size unknown, 20 suits hair, caps and bags */
  shape(c, new Path2D(d), 20, f, true);
};

/* back: bag that swings, tail: hair hanging behind the head, stiff: hair stays put, for beards and masks
   bald: bald head, the shine is then on the skin instead of the hair, detail: fine lines on the clothes */
export interface Person {
  shirt: string;
  dim: string;
  skin: string;
  legs: string;
  wide?: number;
  /* rings under the eyes, in this colour */
  bags?: string;
  stiff?: boolean;
  bald?: boolean;
  back?: Paint;
  tail?: Paint;
  front: (c: Ctx) => void;
  detail?: (c: Ctx) => void;
  hair: (c: Ctx) => void;
  hat?: (c: Ctx) => void;
  top?: (c: Ctx) => void;
}
export function person(o: Person): Paint {
  const w = o.wide || 0;
  /* outfit: from outfits.ts, may replace the character's own headgear */
  return (c, f, outfit) => {
    outfit?.back?.(c, f);
    if (o.back) hanging(c, -12, -37, sway() * 0.09, () => o.back!(c, f));
    const head = (paint: () => void) => moved(c, 0, bounce() * 0.7, paint),
      /* Hair moves a bit more than the head it sits on */
      hair = (paint: () => void) => moved(c, sway() * -0.5, bounce() * 0.6, paint);
    if (o.tail) head(() => hanging(c, 0, -62, sway() * 0.07, () => o.tail!(c, f)));
    for (const s of [-1, 1]) {
      const [x, y] = stride(s, f, 5, 4);
      line(
        c,
        [
          [s * 6, -16],
          [s * 6 + x, -3 + y],
        ],
        8,
        o.legs,
      );
    }
    for (const s of [-1, 1]) {
      const [x, y] = stride(s, f, 5, 4);
      line(
        c,
        [
          [s * 6.5 - 3 + x, -2 + y],
          [s * 6.5 + 3 + x, -2 + y],
        ],
        5,
      );
    }
    line(
      c,
      [
        [-13 - w, -30],
        [-17 - w, -19 - f * 3],
      ],
      9,
    );
    line(
      c,
      [
        [-13 - w, -30],
        [-17 - w, -19 - f * 3],
      ],
      5,
      o.shirt,
    );
    box(c, -13 - w, -37, 26 + w * 2, 23, 7, o.shirt);
    box(c, 5 + w, -36, 7, 21, 3, o.dim, false);
    line(
      c,
      [
        [13 + w, -30],
        [18 + w, -21 + f * 3],
      ],
      9,
    );
    line(
      c,
      [
        [13 + w, -30],
        [18 + w, -21 + f * 3],
      ],
      5,
      o.shirt,
    );
    if (light) {
      /* Folds in the fabric */
      trace(c, `M${-10 - w}-20l4-2M${-10 - w}-24l3-1M${9 + w}-19l-4-3`);
    }
    o.front(c);
    o.detail?.(c);
    /* Shadow of the head */
    if (light) box(c, -11.5 - w, -37, 23 + w * 2, 4.5, 2, 'rgba(42,22,74,.24)', false);
    head(() => {
      box(c, -15, -63, 30, 27, 11, o.skin);
      if (o.bags)
        line(
          c,
          [
            [-1, -39],
            [6, -39],
          ],
          2,
        );
      else {
        c.save();
        c.lineWidth = 2;
        c.beginPath();
        c.arc(2, -42, 4, 0.4, PI - 0.4);
        c.stroke();
        c.restore();
      }
      if (light && !o.bags)
        for (const x of [-10, 11]) dot(c, x, -42.5, 2.8, 'rgba(226,84,76,.28)', false, 1.8);
      if (o.stiff) o.hair(c);
      else hair(() => o.hair(c));
      if (light)
        trace(
          c,
          o.bald ? 'M-9-56Q-7-60-2-60.5' : 'M-11-59Q-8-65-2-66M2-66.4L3.5-66.4',
          'rgba(255,255,255,.4)',
          2.4,
        );
      if (!outfit?.hat) o.hat?.(c);
      for (const x of [-4, 8]) {
        eye(c, x, -48, 4.6, x + 1, -47.5, 2);
        if (o.bags)
          line(
            c,
            [
              [x - 4, -41.5],
              [x + 3, -41.5],
            ],
            2,
            o.bags,
          );
      }
      if (o.top) o.top(c);
      outfit?.top?.(c, f);
    });
  };
}

export function clip(c: Ctx, col: string) {
  for (const [w, s] of [
    [5.5, INK],
    [2.6, col],
  ] as const) {
    c.save();
    c.lineWidth = w;
    c.strokeStyle = s;
    c.beginPath();
    c.moveTo(-1, -16);
    c.lineTo(-1, -9);
    c.arc(1.5, -8, 2.5, PI, 0, true);
    c.lineTo(4, -18);
    c.arc(0, -18, 4, 0, PI, true);
    c.lineTo(-4, -7);
    c.stroke();
    c.restore();
  }
}
export const pen = (c: Ctx) => {
  c.lineWidth = 3;
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
};
