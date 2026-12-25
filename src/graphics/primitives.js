/* Grundformen, aus denen alle Figuren bestehen. */
import { TAU, PI } from '../util.js';

export const INK = '#1f1a24';

export function box(c, x, y, w, h, r, f, line = true) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = f;
  c.fill();
  if (line) c.stroke();
}

export function poly(c, p, f, line = true) {
  c.beginPath();
  p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
  c.closePath();
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (line) c.stroke();
}

export function dot(c, x, y, r, f, line = false, ry = r) {
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, TAU);
  c.fillStyle = f;
  c.fill();
  if (line) c.stroke();
}

export function line(c, p, w = 3, col = INK) {
  c.save();
  c.lineWidth = w;
  c.strokeStyle = col;
  c.beginPath();
  p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
  c.stroke();
  c.restore();
}

/* Merkt sich beim Zeichnen, wo die Augen sitzen, damit sie bei Stromausfall genau dort leuchten. */
let found = null;

export function findEyes(paint) {
  found = [];
  paint();
  const q = found;
  found = null;
  return q;
}

/* Zeichnet eine Figur q-mal so groß, auch die gemerkten Augen passen dann */
export const scaled = (q, paint) => (c, f) => {
  const n = found?.length;
  c.save();
  c.scale(q, q);
  paint(c, f);
  c.restore();
  for (const o of found?.slice(n) || []) for (const k in o) o[k] *= q;
};

/* Ein Auge: Mitte und Radius, dann Mitte und Radius der Pupille */
export function eye(c, x, y, r, px, py, pr) {
  dot(c, x, y, r, '#fff', true);
  dot(c, px, py, pr, INK);
  found?.push({ x, y, r, px, py, pr });
}

export function eyes(c, x, y, d, r, mad = 1) {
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

export function legs(c, d, f, h = 8, col = INK) {
  line(
    c,
    [
      [-d, -h],
      [-d - f * 3, -1],
    ],
    5,
    col,
  );
  line(
    c,
    [
      [d, -h],
      [d - f * 3, -1],
    ],
    5,
    col,
  );
}
export const curl = (c, f, d) => {
  const q = new Path2D(d);
  c.fillStyle = f;
  c.fill(q);
  c.stroke(q);
};

export function person(o) {
  const w = o.wide || 0;
  /* outfit: aus outfits.js, darf die eigene Kopfbedeckung ersetzen */
  return (c, f, outfit) => {
    outfit?.back?.(c, f);
    if (o.back) o.back(c, f);
    line(
      c,
      [
        [-6, -16],
        [-6 - f * 5, -3],
      ],
      8,
      o.legs,
    );
    line(
      c,
      [
        [6, -16],
        [6 - f * 5, -3],
      ],
      8,
      o.legs,
    );
    line(
      c,
      [
        [-9 - f * 5, -2],
        [-3 - f * 5, -2],
      ],
      5,
    );
    line(
      c,
      [
        [4 - f * 5, -2],
        [10 - f * 5, -2],
      ],
      5,
    );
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
    o.front(c);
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
    o.hair(c);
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
  };
}

export function clip(c, col) {
  for (const [w, s] of [
    [5.5, INK],
    [2.6, col],
  ]) {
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
export const pen = (c) => {
  c.lineWidth = 3;
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
};
