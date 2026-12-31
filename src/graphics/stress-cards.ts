/* Small pictures of the stress levels for their cards in the HR office, one per level with what is new there.
   240 × 100, the figures stand at about y = 92. The background comes from the card. */
import { PI, TAU } from '../util.ts';
import { STRESS } from '../data/days.ts';
import { ART } from './art.ts';
import { INK, box, curl, dot, line, pen, poly, trace } from './primitives.ts';
import type { StressId } from '../types.ts';
import type { Ctx, Paint } from './types.ts';

const WIDTH = 240,
  HEIGHT = 100,
  /* pixels per unit, enough for a wide card on a sharp screen */
  SHARP = 3,
  FLOOR = 92;

/* A drawing from art.ts with its feet at x, y and the given height */
function stand(c: Ctx, k: string, x: number, high: number, y = FLOOR, turn = 0) {
  const [w, h, paint] = ART[k]!,
    q = high / h;
  c.save();
  c.translate(x, y);
  c.scale(q, q);
  if (turn) {
    /* around the middle */
    c.translate(0, -h / 2);
    c.rotate(turn);
    c.translate(0, h / 2);
  } else {
    c.fillStyle = 'rgba(12,26,36,.25)';
    c.beginPath();
    c.ellipse(0, 0, w * 0.42, w * 0.1, 0, 0, TAU);
    c.fill();
  }
  paint(c, 0);
  c.restore();
}

const arrowDown = (c: Ctx, x: number, y: number, q: number) =>
  poly(
    c,
    (
      [
        [-7, -22],
        [7, -22],
        [7, 0],
        [15, 0],
        [0, 16],
        [-15, 0],
        [-7, 0],
      ] as const
    ).map(([a, b]) => [x + a * q, y + b * q] as const),
    '#dc3a35',
  );

/* Rays around something that shines or bangs */
function rays(c: Ctx, x: number, y: number, from: number, to: number, n: number, color: string) {
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n - PI / 2;
    line(
      c,
      [
        [x + Math.cos(a) * from, y + Math.sin(a) * from],
        [x + Math.cos(a) * to, y + Math.sin(a) * to],
      ],
      4,
      color,
    );
  }
}

/* Dismissal letter with a red seal */
function dismissal(c: Ctx, x: number, y: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  box(c, -14, -9, 28, 18, 2, '#fff');
  trace(c, 'M-13-8L0 2L13-8', INK, 2);
  dot(c, 0, 2, 3.6, '#dc3a35');
  c.restore();
}

function flame(c: Ctx, x: number, y: number, q: number) {
  c.save();
  c.translate(x, y);
  for (const [s, color] of [
    [q, '#dc3a35'],
    [q * 0.72, '#ff8a3c'],
    [q * 0.42, '#ffd94a'],
  ] as const) {
    c.save();
    c.scale(s, s);
    curl(
      c,
      color,
      'M-11 0C-22-12-12-22-8-32C-5-26-3-25-1-24C-2-33 1-40 6-46C6-34 19-24 14-8L10 0Z',
    );
    c.restore();
  }
  c.restore();
}

const sweat = (c: Ctx, x: number, y: number) =>
  curl(c, '#8fd8ff', `M${x} ${y}q5 7 0 10q-6-2 0-10Z`);

export const STRESS_CARDS: Record<StressId | 'none', Paint> = {
  /* The office cat sleeps next to a hot drink */
  none: (c) => {
    stand(c, 'plant', 50, 72);
    stand(c, 'sittingcat', 120, 56);
    stand(c, 'mug', 186, 38);
    trace(c, 'M180 47q-6-7 0-14t0-14M192 47q-6-7 0-14t0-14', 'rgba(255,255,255,.9)', 3.5);
  },
  /* The machine is off, the last drops run out of the mug */
  coffee: (c) => {
    stand(c, 'coffeemaker', 78, 82);
    curl(c, '#6b3f24', 'M182 90C176 84 196 82 210 85C226 86 228 94 212 95C200 97 186 96 182 90Z');
    stand(c, 'mug', 168, 38, 95, PI / 2);
    dot(c, 118, 22, 13, '#dc3a35', true);
    line(
      c,
      [
        [112, 16],
        [124, 28],
      ],
      4,
      '#fff',
    );
    line(
      c,
      [
        [124, 16],
        [112, 28],
      ],
      4,
      '#fff',
    );
  },
  /* It all comes down on the smallest one */
  pressure: (c) => {
    for (const [x, y, q] of [
      [58, 42, 1.3],
      [120, 18, 0.8],
      [182, 42, 1.3],
    ] as const)
      arrowDown(c, x, y, q);
    stand(c, 'intern', 120, 56);
    sweat(c, 90, 46);
    sweat(c, 151, 50);
  },
  /* Tipped over, with a loose castor */
  chair: (c) => {
    trace(c, 'M70 34q-14 14-8 32M56 40q-8 11-4 22', INK, 3);
    stand(c, 'rollchair', 112, 74, FLOOR, -0.42);
    stand(c, 'nut', 170, 16);
    stand(c, 'plier', 202, 34, 90, 0.5);
  },
  double: (c) => {
    stand(c, 'printer', 70, 78);
    stand(c, 'meeting', 172, 74);
  },
  /* Piles left and right of the calendar */
  crunch: (c) => {
    const colors = ['#fff', '#e0705c', '#fff', '#5a8bd0', '#ffd94a', '#fff'];
    for (const [x, n] of [
      [48, 7],
      [192, 8],
    ] as const)
      for (let i = 0; i < n; i++)
        box(c, x - 27 + Math.sin(i * 2.4 + x) * 5, 82 - i * 10, 54, 10, 2, colors[(i + n) % 6]!);
    stand(c, 'cal', 120, 66);
  },
  /* Golden rim and a rosette */
  overachiever: (c) => {
    rays(c, 120, 50, 48, 58, 14, '#ffc629');
    dot(c, 120, 50, 43, '#ffc629', true);
    dot(c, 120, 50, 36, '#fff3b0');
    stand(c, 'binder', 120, 58, 80);
    stand(c, 'rosette', 156, 36, 96);
  },
  /* The beach is locked */
  vacation: (c) => {
    dot(c, 196, 24, 13, '#ffd94a', true);
    curl(c, '#f1d79a', 'M20 94Q62 66 124 82T222 94Z');
    line(
      c,
      [
        [78, 82],
        [84, 60],
        [80, 36],
      ],
      7,
      '#a86a3c',
    );
    for (const d of [
      'M80 36Q60 18 42 38Q60 32 80 36Z',
      'M80 36Q100 14 120 36Q100 30 80 36Z',
      'M80 36Q58 34 52 58Q66 42 80 36Z',
      'M80 36Q104 36 108 58Q96 42 80 36Z',
    ])
      curl(c, '#58b35c', d);
    stand(c, 'padlock', 164, 52);
  },
  /* Letters in every direction */
  warning: (c) => {
    for (const [x, y, turn] of [
      [30, 74, -0.3],
      [40, 28, 0.35],
      [78, 54, 0.1],
      [162, 54, -0.1],
      [200, 28, -0.35],
      [210, 74, 0.3],
    ] as const)
      dismissal(c, x, y, turn);
    stand(c, 'manager', 120, 80);
  },
  /* The desk is on fire */
  burnout: (c) => {
    flame(c, 78, 60, 1);
    flame(c, 162, 60, 1.05);
    flame(c, 120, 54, 1.1);
    stand(c, 'desk', 120, 62);
    flame(c, 58, 94, 0.75);
    flame(c, 184, 94, 0.8);
  },
  /* Everyone at once */
  hectic: (c) => {
    for (const [k, x, high, y] of [
      ['cal', 62, 46, 58],
      ['binder', 120, 50, 56],
      ['phone', 178, 44, 58],
      ['mail', 30, 34, 78],
      ['report', 208, 40, 80],
      ['note', 88, 38, 90],
      ['mail', 128, 34, 94],
      ['note', 166, 38, 92],
    ] as const)
      stand(c, k, x, high, y);
  },
};

const pictures: Partial<Record<StressId | 'none', string>> = {};
/* level: 0 for no stress */
export function stressCard(level: number) {
  const k = level ? STRESS[level - 1]!.k : 'none';
  if (pictures[k]) return pictures[k];
  const canvas = document.createElement('canvas'),
    c = canvas.getContext('2d')!;
  canvas.width = WIDTH * SHARP;
  canvas.height = HEIGHT * SHARP;
  c.scale(SHARP, SHARP);
  pen(c);
  STRESS_CARDS[k](c, 0);
  return (pictures[k] = canvas.toDataURL());
}
