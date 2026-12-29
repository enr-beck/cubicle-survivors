/* Mementos of defeated bosses for the shelf on the start screen, under the IDs from src/data/looks.ts.
   All are 56 x 56, x from -28 to 28, y from -56 to 0, and stand on y = 0. */
import { INK, box, poly, dot, line, curl, trace, lit } from './primitives.ts';
import type { MementoId } from '../types.ts';
import type { Paint } from './types.ts';

export const MEMENTO_SIZE = 56;

const STEEL = '#c3c9d6';

const DRAWINGS: Record<MementoId, Paint> = {
  /* Last page out of the printer */
  paperball: (c) => {
    poly(
      c,
      [
        [-22, -12],
        [-24, -28],
        [-13, -42],
        [1, -46],
        [16, -40],
        [24, -26],
        [21, -10],
        [10, -1.5],
        [-11, -1.5],
      ],
      '#fbf6e9',
    );
    trace(
      c,
      'M-13-42L-7-28L-24-28M-7-28L4-33L1-46M4-33L16-40M4-33L11-19L24-26M11-19L10-2M11-19L-5-14L-7-28M-5-14L-11-2M-5-14L-22-12',
      'rgba(42,22,74,.5)',
      1.8,
    );
    trace(c, 'M-3-20L5-23M-2-16.5L4-18.5M10-32L17-31M12-28L18-27', '#3d6fd1', 2);
  },
  /* Glass pot of the coffee machine */
  coffeepot: (c) => {
    trace(c, 'M15-34Q28-35 26-21Q24-9 15-10', INK, 9);
    trace(c, 'M15-34Q28-35 26-21Q24-9 15-10', '#4a4358', 4);
    curl(c, '#d5ebf0', 'M-15-42L12-42Q20-28 18-10Q17-2 9-2L-13-2Q-21-2-22-10Q-23-28-15-42Z');
    curl(
      c,
      '#6b4028',
      'M-21.5-22L18.5-22Q19-15 18-10Q17-2 9-2L-13-2Q-21-2-22-10Q-22.5-16-21.5-22Z',
    );
    curl(c, '#4a4358', 'M-19-42L-23-47L-14-50L10-50L14-42Z');
    box(c, -7, -56, 12, 6, 2.5, '#4a4358');
    trace(c, 'M-15-35Q-18-28-18-14', 'rgba(255,255,255,.75)', 3);
  },
  /* Best possible result of the appraisal, framed */
  topmarks: (c) => {
    box(c, -22, -54, 44, 52, 3, '#ffc629');
    box(c, -15, -47, 30, 38, 1.5, '#fbf6e9');
    dot(c, 0, -32, 9.5, '#8ccf8a', true);
    for (const x of [-3.5, 3.5]) dot(c, x, -34, 1.6, INK);
    trace(c, 'M-4.5-29.5Q0-24.5 4.5-29.5', INK, 2);
    for (const x of [-9, 0, 9])
      poly(
        c,
        Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI) / 5 - Math.PI / 2,
            r = i % 2 ? 2 : 4.4;
          return [x + Math.cos(a) * r, -15 + Math.sin(a) * r];
        }),
        '#ff9d2e',
        false,
      );
  },
  /* Pulled for good */
  plug: (c) => {
    const cable = 'M-2-14C-2 3-26 0-24-10C-22-20 8-14 16-6Q20-2 26-3';
    trace(c, cable, INK, 8);
    trace(c, cable, '#6a6f9a', 3.6);
    for (const x of [-9, 5]) box(c, x - 2.5, -55, 5, 16, 2, STEEL);
    curl(c, '#dc3a35', 'M-18-41L14-41L14-31Q13-17-2-17Q-17-17-18-31Z');
    box(c, -7, -19, 10, 7, 2, '#8f1f22');
    trace(c, 'M-10-34L6-34', 'rgba(42,22,74,.4)', 2.4);
  },
  /* The last one from the vending machine, with a dent */
  can: (c) => {
    curl(c, '#3d8fd1', 'M-14-46L14-46L17-41L17-28L13-22L17-16L17-6L13-1.5L-13-1.5L-17-6L-17-41Z');
    curl(c, '#fff', 'M-17-31Q-8-37 0-30Q8-24 14.5-25L13-22L15.5-18Q8-16 0-22Q-9-28-17-21Z');
    box(c, -14, -50, 28, 5, 2.5, STEEL);
    trace(c, 'M-4-52.5Q1-56 7-52.5', INK, 3);
    trace(c, 'M-12-41L-12-34M-12-15L-12-8', 'rgba(255,255,255,.7)', 2.6);
  },
  /* Capsule of the pneumatic tube with a letter in it */
  capsule: (c) => {
    box(c, -13, -46, 26, 38, 3, '#d5ebf0');
    box(c, -7, -42, 14, 31, 3, '#fbf6e9');
    trace(c, 'M-3-37L3-37M-3-33L3-33', 'rgba(42,22,74,.45)', 1.8);
    dot(c, 0, -24, 4, '#dc3a35', true);
    for (const y of [-53, -10]) {
      box(c, -17, y, 34, 8.5, 3, '#e08a2e');
      trace(c, `M-12 ${y + 4.2}L12 ${y + 4.2}`, 'rgba(42,22,74,.35)', 1.8);
    }
    trace(c, 'M-10-41L-10-16', 'rgba(255,255,255,.9)', 2.2);
  },
  /* Handwheel of the rolling shelf on a small base */
  handwheel: (c) => {
    box(c, -4, -14, 8, 12, 1, '#7d8496');
    box(c, -17, -7, 34, 5.5, 2, '#a4683a');
    trace(c, 'M0-32m-19 0a19 19 0 1 0 38 0a19 19 0 1 0-38 0', INK, 9.5);
    trace(c, 'M0-32m-19 0a19 19 0 1 0 38 0a19 19 0 1 0-38 0', '#4f9a6b', 4.5);
    for (const [x, y] of [
      [0, -50],
      [-15.5, -23],
      [15.5, -23],
    ] as const) {
      line(
        c,
        [
          [0, -32],
          [x, y],
        ],
        7,
      );
      line(
        c,
        [
          [0, -32],
          [x, y],
        ],
        2.8,
        '#4f9a6b',
      );
    }
    dot(c, 0, -32, 5.5, STEEL, true);
    dot(c, 15, -45, 5, '#dc3a35', true);
  },
  /* Open since the consent has been withdrawn */
  padlock: (c) => {
    trace(c, 'M-10-28L-10-40Q-10-51 1-51Q12-51 12-42', INK, 10);
    trace(c, 'M-10-28L-10-40Q-10-51 1-51Q12-51 12-42', STEEL, 4.6);
    box(c, -20, -31, 40, 29.5, 6, '#ffc629');
    dot(c, 0, -19, 4.6, INK);
    poly(
      c,
      [
        [-2, -18],
        [2, -18],
        [3.5, -8],
        [-3.5, -8],
      ],
      INK,
      false,
    );
    trace(c, 'M-14-25L-14-9', 'rgba(255,255,255,.65)', 2.6);
  },
  /* What the paper shredder left */
  shreds: (c) => {
    curl(
      c,
      '#d5ebf0',
      'M-15-46L15-46Q21-42 21-35L21-7Q21-1.5 15-1.5L-15-1.5Q-21-1.5-21-7L-21-35Q-21-42-15-46Z',
    );
    for (const [d, color] of [
      ['M-15-7Q-10-22-14-31M-5-6Q-12-17-3-29M6-6Q-1-18 7-33M15-7Q9-17 15-29', '#fff'],
      ['M-10-6Q-3-14-9-27M1-6Q7-16 1-31M11-6Q16-16 10-26', '#fbdf9a'],
      ['M-16-14Q-4-20 4-13Q10-9 16-16', '#ff9dae'],
    ] as const) {
      trace(c, d, INK, 5.6);
      trace(c, d, color, 3);
    }
    box(c, -17, -54, 34, 8.5, 3, '#a4683a');
    trace(c, 'M-17-37L-17-11', 'rgba(255,255,255,.9)', 2.4);
  },
  /* What the management consultants sold */
  flipchart: (c) => {
    for (const [a, b] of [
      [-9, -20],
      [9, 20],
      [0, 0],
    ] as const)
      line(
        c,
        [
          [a, -16],
          [b, -2],
        ],
        4.5,
      );
    box(c, -22, -51, 44, 36, 2, '#fff');
    box(c, -24, -55, 48, 7, 2.5, '#4a4358');
    for (const [x, h, color] of [
      [-16, 7, '#3d8fd1'],
      [-7, 12, '#ffc629'],
      [2, 18, '#4f9a6b'],
    ] as const)
      box(c, x, -19 - h, 7, h, 0.5, color, false);
    trace(c, 'M-17-32L-4-37L15-43M8-44.5L15.5-43L12-36.5', '#d93833', 3);
    trace(c, 'M14-21L14-30', 'rgba(42,22,74,.25)', 3);
  },
  /* Change from the pay station */
  coinstack: (c) => {
    for (const [x, n, top] of [
      [-13, 4, 0],
      [13, 2, 0],
      [1, 6, 1],
    ] as const) {
      const w = 13;
      for (let i = 0; i < n; i++) {
        const y = -8.5 - i * 6.5 + top;
        box(c, x - w, y, w * 2, 7, 3, i % 2 ? '#ffd94a' : '#ffb52e');
      }
      const y = -8 - (n - 1) * 6.5 + top;
      dot(c, x, y, w, '#ffe27a', true, 4.6);
      dot(c, x, y, w * 0.55, '#ffc629', false, 2.2);
    }
  },
  /* Hook of the tow truck as a trophy */
  towhook: (c) => {
    box(c, -21, -9, 42, 7.5, 2.5, '#a4683a');
    box(c, -9, -5.5, 18, 2, 1, '#ffd94a', false);
    const hook = 'M3-46L3-35Q16-31 15-20Q13-10 1-10Q-12-10-13-21';
    trace(c, hook, INK, 13);
    trace(c, hook, '#aab1c2', 7);
    trace(c, 'M2-43L2-33.5M7-31Q13-28 12-20', 'rgba(255,255,255,.55)', 2);
    poly(
      c,
      [
        [-19, -20],
        [-13, -30],
        [-7, -20],
      ],
      '#aab1c2',
    );
    box(c, -5, -53, 16, 12, 3, '#ffc629');
    dot(c, 3, -47, 2.4, INK);
  },
};

/* in the same light as the figures */
export const PAINT_MEMENTO: Record<string, Paint> = Object.fromEntries(
  Object.entries(DRAWINGS).map(([k, paint]) => [k, lit(paint)]),
);
