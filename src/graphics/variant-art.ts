/* Drawings of the weapon variants from the workshop and of what they shoot, part of ART in art.ts.
   Each is as large as that of the original weapon, because the run draws both at the same scale.
   Only the headlamp is not, it sits on the forehead. */
import { TAU, PI, sin, cos } from '../util.ts';
import { INK, SHINE, DIM, box, curl, dot, line, poly, trace } from './primitives.ts';
import type { VariantId } from '../types.ts';
import type { Ctx, Figure } from './types.ts';

/* Draws with x, y as the origin, rotated by a */
const at = (c: Ctx, x: number, y: number, a: number, paint: () => void) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  paint();
  c.restore();
};
/* Thick line with an outline, d is an SVG path */
const tube = (c: Ctx, d: string, col: string, w: number) => {
  trace(c, d, INK, w + 5);
  trace(c, d, col, w);
};
/* Handle of a mug, on the right */
const handle = (c: Ctx, x: number, y: number, r: number, col: string) => {
  c.save();
  for (const [w, q] of [
    [9, INK],
    [4, col],
  ] as const) {
    c.lineWidth = w;
    c.strokeStyle = q;
    c.beginPath();
    c.arc(x, y, r, -1.5, 1.5);
    c.stroke();
  }
  c.restore();
};
/* Castors on five legs */
const castors = (c: Ctx, wide: number) => {
  for (const x of [-wide, 0, wide]) {
    line(
      c,
      [
        [0, -17],
        [x, -7],
      ],
      5,
    );
    dot(c, x, -5, 4.5, '#4b4562', true);
    dot(c, x, -5, 1.5, '#c9c4cf');
  }
};
const terracotta = (c: Ctx) => {
  poly(
    c,
    [
      [-14, -22],
      [14, -22],
      [11, -3],
      [-11, -3],
    ],
    '#c96f42',
  );
  box(c, -17, -28, 34, 8, 2, '#dd8553');
  trace(c, 'M-13-25.5H9', 'rgba(255,255,255,.5)', 1.6);
};
const leaf = (c: Ctx, x: number, y: number, a: number, q: number, col: string) =>
  at(c, x, y, a, () => {
    c.scale(q, q);
    curl(c, col, 'M0 5L-3 1L-10 2L-7-4L-9-10L-3-8L0-14L3-8L9-10L7-4L10 2L3 1Z');
    trace(c, 'M0 3V-9M0-2L-5-5M0-2L5-5', 'rgba(220,255,200,.6)', 1.3);
  });
/* Rows of keys, narrower towards the top */
const keys = (c: Ctx, rows: readonly (readonly [number, number])[], gap: number, col: string) => {
  for (const [y, n] of rows)
    for (let i = 0; i < n; i++) dot(c, (i - (n - 1) / 2) * gap, y, 2.7, col);
};

const VARIANTS: Record<VariantId, Figure> = {
  /* All metal, with a long lever */
  heavyduty: [
    60,
    44,
    (c) => {
      box(c, -28, -9, 56, 7, 2, '#4b4562');
      box(c, -26, -22, 13, 14, 2, '#8c98a6');
      box(c, 14, -12, 11, 4, 1, '#dfe5f0');
      tube(c, 'M-19-24Q-16-37 0-37H19', '#5b8bd0', 5);
      box(c, 6, -42, 21, 9, 4, '#dc3a35');
      box(c, -25, -26, 51, 11, 3, '#5b8bd0');
      trace(c, 'M-21-23H18', 'rgba(255,255,255,.6)', 1.8);
      dot(c, -19, -20.5, 2.6, '#dfe5f0', true);
      trace(c, 'M-6-19H18', 'rgba(16,40,74,.5)', 1.6);
      trace(c, 'M10-39.5H22', '#ffb0a8', 1.6);
    },
  ],
  /* Held in the fist like pliers */
  plier: [
    60,
    44,
    (c) => {
      tube(c, 'M8-15Q-8-8-27-5', '#3f9a58', 5);
      box(c, 1, -17, 27, 6, 2, '#8c98a6');
      tube(c, 'M8-28Q-8-38-26-27', '#5fb573', 6);
      curl(c, '#c7d0dc', 'M-2-33L22-33Q29-32 28-25L27-20L-1-21Z');
      trace(c, 'M3-30H20', '#fff', 1.8);
      trace(c, 'M-9-24q3 3 0 6t0 6', INK, 2.2);
      dot(c, 4, -22, 3.6, '#5b6488', true);
      trace(c, 'M-22-28.5Q-10-34-3-31', 'rgba(255,255,255,.55)', 1.6);
      trace(c, 'M21-10v5h5v-5', '#c7d0dc', 2);
    },
  ],
  espresso: [
    44,
    44,
    (c) => {
      dot(c, 0, -7, 20, '#fbf6e9', true, 5);
      dot(c, 0, -8, 12, 'rgba(42,22,74,.2)', false, 2.6);
      handle(c, 10, -21, 5, '#fbf6e9');
      curl(c, '#fbf6e9', 'M-13-31H13Q13-10 5-9H-5Q-13-10-13-31Z');
      dot(c, 0, -31, 13, '#4a2815', true, 4.6);
      dot(c, 0, -31, 9, '#c98a4a', false, 2.7);
      trace(c, 'M-12-24.5Q0-20.5 12-24.5', '#b9825a', 3);
      trace(c, 'M-8.5-25Q-8-17-5-13', '#fff', 2.2);
    },
  ],
  jumbo: [
    44,
    44,
    (c) => {
      handle(c, 13, -21, 7, '#5b9bd0');
      box(c, -20, -38, 33, 35, 6, '#7fb8e8');
      dot(c, -3.5, -37, 15.5, '#6b3d22', true, 5);
      trace(c, 'M-13-37Q-8-40-1-39.5', 'rgba(255,226,190,.75)', 1.8);
      curl(c, '#dc3a35', 'M-3.5-9Q-13-16-12-22Q-9-27-3.5-22Q2-27 5-22Q6-16-3.5-9Z');
      trace(c, 'M-16.5-29V-10', 'rgba(255,255,255,.7)', 2.6);
      trace(c, 'M-8.5-20.5q1.5-2.5 3-1', '#ffd9d4', 1.8);
    },
  ],
  /* Ticket punch, it punches stars */
  singlehole: [
    60,
    48,
    (c) => {
      tube(c, 'M6-20Q-8-13-26-10', '#c7d0dc', 4.5);
      tube(c, 'M6-32Q-8-42-26-37', '#ff8a3c', 6);
      trace(c, 'M-15-33q5 4 0 8t0 9', INK, 2.4);
      curl(c, '#ff8a3c', 'M-1-37H19Q27-37 27-30V-26H-1Z');
      curl(c, '#c7d0dc', 'M-1-22H26V-15H-1Q-4-18-1-22Z');
      box(c, 16, -27, 7, 6, 1, '#4b4562');
      dot(c, 4, -26, 4, '#ffd94a', true);
      trace(c, 'M3-34H18', 'rgba(255,255,255,.65)', 1.8);
      trace(c, 'M-22-38.5Q-11-41-4-37.5', 'rgba(255,255,255,.55)', 1.6);
      for (const [x, y, q, col] of [
        [19, -6, 5, '#ffd94a'],
        [7, -4, 3.6, '#ff9dae'],
      ] as const) {
        star(c, x, y, q);
        c.fillStyle = col;
        c.stroke();
        c.fill();
      }
    },
  ],
  /* Party popper */
  confetti: [
    60,
    48,
    (c) => {
      at(c, -23, -4, 0.85, () => {
        poly(
          c,
          [
            [-3, 0],
            [3, 0],
            [14, -34],
            [-14, -34],
          ],
          '#e58ac0',
        );
        for (const y of [-8, -20])
          poly(
            c,
            [
              [y * 0.33 - 1.5, y],
              [-y * 0.33 + 1.5, y],
              [-y * 0.33 + 3, y - 5],
              [y * 0.33 - 3, y - 5],
            ],
            '#ffd94a',
            false,
          );
        dot(c, 0, -34, 14, '#8a3f6c', true, 4.5);
      });
      tube(c, 'M8-32q-4-6 2-8t1-7', '#6fd0ff', 1.6);
      tube(c, 'M13-21q7 3 7-3t8-2', '#b9e64c', 1.6);
      for (const [x, y, a, col] of [
        [-4, -42, 0.4, '#ffd94a'],
        [20, -41, 0.9, '#ff9dae'],
        [25, -32, -0.4, '#9fe0d0'],
        [18, -9, 0.3, '#ffd94a'],
        [27, -13, 1, '#ff8a3c'],
      ] as const)
        at(c, x, y, a, () => box(c, -3.5, -2.5, 7, 5, 0.5, col));
    },
  ],
  /* Shot glass next to a small, almost black puddle */
  ristretto: [
    60,
    48,
    (c) => {
      dot(c, 10, -10, 18, '#2a130a', true, 7);
      dot(c, 10, -10, 13, '#5a2412', false, 4.4);
      trace(c, 'M2-12Q9-15 18-12', '#e08a3c', 2);
      at(c, 1, -14, -1.2, () => {
        poly(
          c,
          [
            [-8, -26],
            [8, -26],
            [6, 0],
            [-6, 0],
          ],
          '#dff3ff',
        );
        poly(
          c,
          [
            [-1, -23],
            [6.5, -23],
            [5, -3],
            [-1, -3],
          ],
          '#3a1a0c',
          false,
        );
        box(c, -1, -23, 7.5, 4, 0, '#d9924a', false);
        trace(c, 'M-4.5-22L-3.5-4', '#fff', 2);
      });
      tube(c, 'M10-24q-4-4 0-8t0-8', '#ff8a3c', 2);
      tube(c, 'M20-23q-3-3 0-6t0-6', '#ffd94a', 2);
    },
  ],
  /* Glass pot, tipped over a wide pale puddle */
  filter: [
    60,
    48,
    (c) => {
      dot(c, 1, -10, 28, '#7a4a22', true, 9);
      dot(c, 3, -10, 21, '#a86f3a', false, 6);
      trace(c, 'M12-6Q21-7 24-10', 'rgba(255,240,210,.7)', 2);
      at(c, -8, -16, 0.95, () => {
        tube(c, 'M-12-20Q-23-18-19-4L-13-2', '#4b4562', 3);
        curl(c, '#dff3ff', 'M-8-24H8Q9-19 14-12Q17 3 9 5H-9Q-17 3-14-12Q-9-19-8-24Z');
        curl(c, '#6b3d22', 'M-13-5L14-13Q17 2 9 4H-9Q-14 3-13-5Z');
        box(c, -10, -28, 20, 6, 2, '#4b4562');
        trace(c, 'M-10-9Q-8-14-5-18', '#fff', 2.4);
      });
    },
  ],
  /* Round seat without a back */
  stool: [
    62,
    72,
    (c) => {
      castors(c, 19);
      line(
        c,
        [
          [0, -50],
          [0, -16],
        ],
        9,
      );
      line(
        c,
        [
          [0, -50],
          [0, -16],
        ],
        4,
        '#c9c4cf',
      );
      trace(c, 'M-15-27A15 5 0 0 0 15-27A15 5 0 0 0-15-27', INK, 6);
      trace(c, 'M-15-27A15 5 0 0 0 15-27A15 5 0 0 0-15-27', '#c9c4cf', 2.4);
      curl(c, '#3f8f55', 'M-25-56V-50Q-24-42 0-42Q24-42 25-50V-56Z');
      dot(c, 0, -57, 25, '#5fb573', true, 9);
      trace(c, 'M-17-59Q-9-63.5 2-63', 'rgba(255,255,255,.7)', 2.4);
      dot(c, 0, -57, 2.4, '#3f8f55', false, 1.4);
    },
  ],
  /* Armchair with ears */
  wing: [
    62,
    72,
    (c) => {
      for (const s of [-1, 1])
        poly(
          c,
          [
            [s * 15, -10],
            [s * 23, -10],
            [s * 22, -1],
            [s * 18, -1],
          ],
          '#8a5a34',
        );
      curl(c, '#8a54b4', 'M-22-30V-61Q-21-71 0-71Q21-71 22-61V-30Z');
      for (const [x, y] of [
        [-7, -58],
        [7, -58],
        [0, -50],
        [-7, -42],
        [7, -42],
      ] as const)
        dot(c, x, y, 1.9, '#5c3380');
      trace(c, 'M-7-58L7-42M7-58L-7-42', 'rgba(60,24,92,.35)', 1.3);
      for (const s of [-1, 1])
        curl(c, '#a06ac8', `M${s * 16}-68Q${s * 30}-66 ${s * 29}-48L${s * 21}-34L${s * 16}-36Z`);
      box(c, -19, -31, 38, 13, 5, '#b98ada');
      box(c, -25, -19, 50, 11, 3, '#8a54b4');
      for (const s of [-1, 1]) box(c, s * 23 - 7, -36, 14, 27, 6, '#a06ac8');
      trace(c, 'M-13-28H8', 'rgba(255,255,255,.55)', 2);
      trace(c, 'M-26-31v11M20-31v11', 'rgba(255,255,255,.4)', 2);
    },
  ],
  /* Red envelope in a hurry */
  urgent: [
    60,
    50,
    (c) => {
      for (const [x, y] of [
        [-28, -35],
        [-24, -25],
        [-28, -15],
      ] as const)
        tube(c, `M${x} ${y}h8`, '#ffd94a', 2);
      at(c, 4, -24, -0.12, () => {
        box(c, -18, -14, 38, 27, 3, '#e0604a');
        line(
          c,
          [
            [-18, -13],
            [1, 3],
            [20, -13],
          ],
          3,
        );
        trace(c, 'M-13-11.6H15', 'rgba(255,220,210,.7)', 1.6);
        trace(c, 'M-17 12L-5 0M19 12L7 0', 'rgba(90,16,10,.45)', 1.6);
      });
      dot(c, 21, -39, 9, '#ffd94a', true);
      trace(c, 'M21-44v6', INK, 3.4);
      dot(c, 21, -34.4, 1.9, INK);
    },
  ],
  /* Folded newspaper */
  newsletter: [
    60,
    50,
    (c) => {
      at(c, 0, -24, 0.08, () => {
        box(c, -21, -20, 46, 41, 2, '#cbd3dd');
        box(c, -25, -22, 45, 41, 2, '#fbf6e9');
        box(c, -21, -18, 37, 9, 1, '#5b8bd0', false);
        trace(c, 'M-17-13.5h29', '#fff', 3);
        box(c, -21, -5, 16, 13, 1, '#9fc4ea');
        dot(c, -9, -1, 2, '#ffd94a');
        trace(c, 'M-20 7L-15 1L-11 5L-8 3L-6 7', '#3f8f4f', 2);
        trace(c, 'M0-4H15M0 0.5H15M0 5H12', 'rgba(42,22,74,.65)', 2);
        trace(c, 'M-21 13H15', 'rgba(42,22,74,.45)', 2);
      });
    },
  ],
  /* Telescopic stick for the blackboard */
  pointer: [
    62,
    46,
    (c) => {
      at(c, -24, -7, -0.56, () => {
        box(c, 34, -1.5, 18, 3, 1, '#dfe5f0');
        box(c, 20, -2.5, 16, 5, 1, '#c7d0dc');
        box(c, 6, -3.5, 16, 7, 1.5, '#dfe5f0');
        box(c, -5, -5, 15, 10, 4, '#8a5a34');
        trace(c, 'M-1-2H6', 'rgba(255,255,255,.5)', 1.8);
        dot(c, 54, 0, 4.6, '#dc3a35', true);
        dot(c, 52.6, -1.4, 1.4, '#ffb0a8');
      });
      trace(c, 'M10-40l3 4M29-20l-5-2', '#d9a04a', 2.6);
    },
  ],
  /* Levelling laser on its tripod, throws a green cross */
  crossline: [
    62,
    46,
    (c) => {
      for (const [w, col] of [
        [7, INK],
        [3.6, '#4fe07a'],
      ] as const)
        trace(c, 'M17-43V-7M3-25H30', col, w);
      trace(c, 'M17-41V-9M6-25H29', '#eafff0', 1.2);
      for (const x of [-26, -14, -3])
        line(
          c,
          [
            [-14, -16],
            [x, -3],
          ],
          4,
        );
      box(c, -28, -38, 28, 23, 5, '#4b4562');
      box(c, -28, -38, 28, 7, 3, '#ffb02e');
      box(c, -8, -30, 8, 10, 2, '#8ff0a8');
      dot(c, -20, -24, 3.2, '#b9e64c', true);
      trace(c, 'M-24-35.5H-10', 'rgba(255,255,255,.7)', 1.6);
    },
  ],
  /* Flat rubber ring of a preserving jar, with its tab */
  canning: [
    46,
    40,
    (c) => {
      at(c, 0, -20, -0.35, () => {
        box(c, 14, -5, 9, 10, 3, '#e8623c');
        for (const [w, col] of [
          [14, INK],
          [9, '#e8623c'],
        ] as const) {
          c.lineWidth = w;
          c.strokeStyle = col;
          c.beginPath();
          c.ellipse(-1, 0, 14, 10.5, 0, 0, TAU);
          c.stroke();
        }
        c.lineWidth = 1.6;
        c.strokeStyle = 'rgba(110,26,8,.6)';
        c.beginPath();
        c.ellipse(-1, 0, 14, 10.5, 0, 0, TAU);
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.lineWidth = 1.8;
        c.beginPath();
        c.ellipse(-1, 0, 16.5, 13, 0, 3.3, 5);
        c.stroke();
      });
    },
  ],
  /* Scrunchie: gathered fabric */
  hairtie: [
    46,
    40,
    (c) => {
      const n = 11,
        spots = Array.from({ length: n }, (_, i) => {
          const a = (i / n) * TAU;
          return [cos(a) * 14, -20 + sin(a) * 10.5, a] as const;
        });
      for (const [x, y] of spots) dot(c, x, y, 7.4, INK);
      for (const [x, y] of spots) dot(c, x, y, 5, '#a06ac8');
      for (const [x, y, a] of spots) {
        trace(
          c,
          `M${x - cos(a) * 3.5} ${y - sin(a) * 3.5}L${x + cos(a) * 4} ${y + sin(a) * 4}`,
          'rgba(60,24,92,.55)',
          1.4,
        );
        dot(c, x + cos(a + 0.5) * 3, y + sin(a + 0.5) * 3, 1.1, '#f0d8ff');
      }
    },
  ],
  cactus: [
    64,
    84,
    (c) => {
      tube(c, 'M-9-44H-20Q-24-44-24-49V-57', '#4c9a50', 8);
      tube(c, 'M9-38H20Q24-38 24-43V-62', '#4c9a50', 8);
      box(c, -12, -76, 24, 54, 12, '#5cae5a');
      trace(c, 'M-4.5-72V-29M4.5-72V-29', 'rgba(20,70,30,.45)', 1.8);
      trace(c, 'M-8.5-68V-34', 'rgba(255,255,255,.45)', 2);
      /* Spines, in groups */
      for (const [x, y] of [
        [0, -66],
        [-8, -56],
        [8, -54],
        [0, -46],
        [-8, -36],
        [8, -36],
        [-24, -54],
        [24, -58],
        [24, -46],
      ] as const)
        trace(c, `M${x} ${y}l-4-3M${x} ${y}l4-3M${x} ${y}v-4.5`, '#fff6c4', 1.5);
      trace(
        c,
        'M-12-66l-5-2M-12-52l-5 2M12-68l5-2M12-46l5-1M-29-52l-4-2M29-56l3-3M29-46l3 1',
        INK,
        1.8,
      );
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - PI / 2;
        dot(c, cos(a) * 4.6, -78 + sin(a) * 3.4, 3.4, '#ff7ab8', true);
      }
      dot(c, 0, -78, 2.8, '#ffd94a');
      terracotta(c);
    },
  ],
  /* Climbs up a stake and hangs down over the pot */
  ivy: [
    64,
    84,
    (c) => {
      box(c, -2.5, -80, 5, 56, 2, '#a86f42');
      tube(c, 'M0-26Q-12-36 0-44T0-62T0-78', '#3f8f4f', 2);
      terracotta(c);
      tube(c, 'M-8-29Q-24-34-25-16V-8', '#3f8f4f', 2);
      tube(c, 'M8-29Q24-36 26-20V-12', '#3f8f4f', 2);
      for (const [x, y, a, q, col] of [
        [-15, -33, -0.8, 0.9, '#3f8f4f'],
        [15, -34, 0.8, 0.9, '#3f8f4f'],
        [-25, -19, 3.6, 0.8, '#5cae5a'],
        [26, -22, 2.7, 0.8, '#5cae5a'],
        [-24, -7, 3, 0.65, '#7cc46a'],
        [26, -9, 3.3, 0.65, '#7cc46a'],
        [-10, -44, -1.1, 1, '#5cae5a'],
        [11, -50, 1.1, 1.05, '#4c9a50'],
        [-9, -61, -0.9, 0.95, '#4c9a50'],
        [9, -67, 0.9, 0.85, '#5cae5a'],
        [-1, -74, -0.1, 0.8, '#7cc46a'],
      ] as const)
        leaf(c, x, y, a, q, col);
    },
  ],
  /* Long barrel with a telescopic sight */
  precision: [
    64,
    44,
    (c) => {
      curl(c, '#4b4562', 'M-18-22L-8-22L-12-3L-23-3Z');
      poly(
        c,
        [
          [-30, -31],
          [-18, -30],
          [-18, -20],
          [-30, -15],
        ],
        '#2a6796',
      );
      box(c, 8, -29, 20, 6, 2, '#c7d0dc');
      box(c, 25, -31, 6, 10, 2, '#ff8a3c');
      box(c, -20, -32, 30, 13, 4, '#5b8bd0');
      box(c, -10, -36, 4, 6, 0, '#4b4562');
      box(c, 4, -36, 4, 6, 0, '#4b4562');
      box(c, -16, -43, 28, 8, 3, '#4b4562');
      box(c, 10, -44, 6, 10, 2, '#6fd0ff');
      dot(c, -2, -39, 2.2, '#dc3a35');
      trace(c, 'M-16-29H4', 'rgba(255,255,255,.6)', 1.8);
      trace(c, 'M-15-22.5H6', 'rgba(16,40,74,.5)', 1.5);
      trace(c, 'M11-27.5H22', '#fff', 1.4);
      trace(c, 'M-4-18q-1 7 5 6t4-6', INK, 2.4);
    },
  ],
  /* Chubby, with a hopper full of balls */
  bouncy: [
    64,
    44,
    (c) => {
      curl(c, '#ffd94a', 'M-20-20L-7-20L-10-3L-24-3Z');
      dot(c, -6, -34, 11, '#dff3ff', true, 9);
      for (const [x, y, col] of [
        [-11, -35, '#ff8a3c'],
        [-3, -37, '#6fd0ff'],
        [-5, -31, '#b9e64c'],
        [1, -32, '#ff7ab8'],
      ] as const)
        dot(c, x, y, 3.4, col);
      box(c, -28, -28, 38, 14, 7, '#e58ac0');
      box(c, 8, -31, 13, 20, 6, '#a06ac8');
      dot(c, 24, -21, 7, '#ff8a3c', true);
      dot(c, 22, -23.5, 2, '#ffe0c2');
      trace(c, 'M-22-24.5H3', 'rgba(255,255,255,.7)', 2);
      for (const x of [-20, -13, -6]) dot(c, x, -19, 1.8, '#8a3f6c');
    },
  ],
  /* Ribbed aluminium */
  hardshell: [
    52,
    44,
    (c) => {
      tube(c, 'M-9-34V-40H9V-34', '#4b4562', 4);
      box(c, -24, -34, 48, 30, 5, '#a9b8cc');
      for (const x of [-15, -7.5, 0, 7.5, 15]) {
        trace(c, `M${x}-31V-7`, 'rgba(42,40,84,.4)', 2.2);
        trace(c, `M${x + 1.8}-31V-7`, 'rgba(255,255,255,.6)', 1.4);
      }
      for (const [x, y] of [
        [-24, -34],
        [15, -34],
        [-24, -13],
        [15, -13],
      ] as const)
        box(c, x, y, 9, 9, 2.5, '#5b8bd0');
      box(c, -6, -24, 12, 10, 2, '#4b4562');
      trace(c, 'M-3-19H3', '#ffd94a', 2.4);
    },
  ],
  /* Soft, with a shoulder strap and the laptop peeking out */
  laptop: [
    52,
    44,
    (c) => {
      tube(c, 'M-19-26Q-16-42 0-42T19-26', '#5d5668', 2.6);
      box(c, -16, -37, 32, 16, 2, '#dfe5f0');
      box(c, -13, -34.5, 26, 10, 1, '#6fd0ff', false);
      curl(c, '#6b7084', 'M-22-29H22L23-8Q23-4 18-4H-18Q-23-4-23-8Z');
      curl(c, '#8a8fa0', 'M-22-29H22L20-17Q0-12-20-17Z');
      trace(c, 'M-18-26H17', 'rgba(255,255,255,.55)', 1.6);
      box(c, -4, -19, 8, 8, 2, '#ffb02e');
      trace(c, 'M-19-8H19', 'rgba(20,16,40,.45)', 1.6);
    },
  ],
  flipchart: [
    52,
    50,
    (c) => {
      for (const s of [-1, 1]) tube(c, `M${s * 12}-12L${s * 17}-4`, '#8c8494', 2);
      box(c, -22, -47, 44, 5, 2, '#4b4562');
      box(c, -20, -44, 40, 35, 1, '#cbd3dd');
      curl(c, '#fff', 'M-20-44H18V-14L9-11H-20Z');
      poly(
        c,
        [
          [18, -18],
          [9, -18],
          [9, -11],
        ],
        '#6fb0e8',
      );
      for (const [x, h, col] of [
        [-15, 7, '#6fb0e8'],
        [-7, 12, '#5fb573'],
        [1, 18, '#dc3a35'],
      ] as const)
        box(c, x, -17 - h, 5, h, 0, col, false);
      trace(c, 'M-16-16H7', INK, 2);
      trace(c, 'M-15-31L-6-36L2-39.5L12-41', '#ff8a3c', 2.2);
    },
  ],
  /* Narrow page markers on their card */
  flags: [
    52,
    50,
    (c) => {
      box(c, -23, -46, 19, 42, 2, '#fbf6e9');
      trace(c, 'M-19-41h11', 'rgba(42,22,74,.5)', 2);
      for (const [y, col, dark] of [
        [-37, '#ff7ab8', '#c94a88'],
        [-28, '#ffd94a', '#d9a92a'],
        [-19, '#6fd0ff', '#3d8ac4'],
        [-10, '#b9e64c', '#7da82a'],
      ] as const) {
        curl(c, col, `M-19 ${y - 3.5}H17L23 ${y}L17 ${y + 3.5}H-19Z`);
        box(c, -18, y - 2.5, 12, 5, 0, 'rgba(255,255,255,.6)', false);
        trace(c, `M10 ${y - 2.5}v5`, dark, 1.6);
      }
    },
  ],
  /* Battery fan with a grip */
  handheld: [
    56,
    62,
    (c) => {
      box(c, -6, -24, 12, 22, 5, '#fff');
      box(c, -6, -10, 12, 8, 4, '#e58ac0');
      dot(c, 0, -17, 2.4, '#5fb573');
      dot(c, 0, -40, 19, '#ffe3f1', true);
      for (let i = 0; i < 4; i++)
        at(c, 0, -40, (i / 4) * TAU + 0.4, () =>
          curl(c, '#e58ac0', 'M0 0Q-8-5-5-13Q1-17 5-12Q5-5 0 0Z'),
        );
      trace(c, 'M-19-40H19M0-59V-21', 'rgba(42,22,74,.3)', 1.6);
      dot(c, 0, -40, 4.6, '#ffd94a', true);
      trace(c, 'M-14-49A17 17 0 0 1-3-56', '#fff', 2.4);
    },
  ],
  /* Drum fan on wheels */
  windmachine: [
    56,
    62,
    (c) => {
      trace(c, 'M-22-8L-14-20M22-8L14-20M-24-9H24', INK, 6);
      trace(c, 'M-22-8L-14-20M22-8L14-20M-24-9H24', '#8c98a6', 2.4);
      for (const x of [-20, 20]) {
        dot(c, x, -7, 5.5, '#4b4562', true);
        dot(c, x, -7, 1.8, '#c9c4cf');
      }
      dot(c, 0, -36, 25, '#ffb02e', true);
      dot(c, 0, -36, 19, '#3a3550', true);
      for (let i = 0; i < 6; i++)
        at(c, 0, -36, (i / 6) * TAU, () => curl(c, '#c7d0dc', 'M0 0L-5-15Q0-18 5-16Z'));
      c.save();
      c.strokeStyle = 'rgba(31,26,36,.75)';
      c.lineWidth = 1.8;
      for (const r of [8, 13.5]) {
        c.beginPath();
        c.arc(0, -36, r, 0, TAU);
        c.stroke();
      }
      c.restore();
      dot(c, 0, -36, 4.8, '#dc3a35', true);
      trace(c, 'M-19-46A22 22 0 0 1-6-57', 'rgba(255,255,255,.8)', 2.6);
    },
  ],
  /* Fluffy, just hatched */
  ducklings: [
    44,
    42,
    (c) => {
      for (const x of [-4, 4]) tube(c, `M${x}-7V-2h4`, '#ff8a3c', 1.8);
      curl(c, '#ffe88f', 'M-17-17L-21-20Q-14-22-9-20Q2-23 11-17Q14-5 1-4Q-14-4-17-17Z');
      curl(c, '#f5c94a', 'M-9-14Q-2-18 4-13Q1-8-3-8Q-8-9-9-14Z');
      tube(c, 'M2-36q-5-3-3-5M4-37q0-4 3-4', '#ffe88f', 1.2);
      dot(c, 5, -26, 12, '#ffe88f', true);
      poly(
        c,
        [
          [12, -30],
          [22, -25.5],
          [12, -21],
        ],
        '#ff8a3c',
      );
      dot(c, 7, -29, 2.8, INK);
      dot(c, 6, -30, 1, '#fff');
      dot(c, 3, -22.5, 2.6, 'rgba(255,122,110,.5)', false, 1.8);
      trace(c, 'M-2-31Q0-35 4-35.5', '#fff', 2);
      trace(c, 'M-13-9l2 2M-8-7l2 2M6-9l2-2', 'rgba(170,110,10,.5)', 1.4);
    },
  ],
  /* Inflatable, for the pool */
  giantduck: [
    44,
    42,
    (c) => {
      curl(c, '#ffc42e', 'M-17-16L-22-25Q-14-24-10-19Z');
      box(c, -21, -18, 42, 16, 8, '#ffc42e');
      trace(c, 'M-18-10Q0-6 18-10', 'rgba(150,84,0,.55)', 1.6);
      trace(c, 'M-10-17.5q-1 3 0 7M8-17.5q1 3 0 7', 'rgba(150,84,0,.4)', 1.4);
      curl(c, '#ffd94a', 'M-3-15Q-4-26-5-31Q-3-41 6-41Q16-41 16-31Q16-25 12-15Z');
      poly(
        c,
        [
          [14, -33],
          [22, -31],
          [21, -26],
          [13, -26],
        ],
        '#dc3a35',
      );
      dot(c, 7.5, -33, 4.4, '#fff', true);
      dot(c, 8.7, -33, 2, INK);
      dot(c, -14, -14, 2.4, '#fff', true);
      trace(c, 'M-1-32Q0-37 5-38', '#fff', 2.4);
      trace(c, 'M11-15H16', 'rgba(255,255,255,.8)', 2);
    },
  ],
  fineliner: [
    56,
    58,
    (c) => {
      trace(c, 'M-24-5Q-12-13-3-5T22-7', '#3d8ac4', 2.4);
      at(c, -8, -11, 0.62, () => {
        box(c, -1, -11, 2, 10, 0, '#c7d0dc');
        poly(
          c,
          [
            [-4, -19],
            [4, -19],
            [2, -9],
            [-2, -9],
          ],
          '#c7d0dc',
        );
        box(c, -4.5, -49, 9, 31, 2, '#fbf6e9');
        box(c, -4.5, -27, 9, 5, 0, '#3d8ac4');
        box(c, -5, -54, 10, 9, 2, '#3d8ac4');
        trace(c, 'M-1.5-43v13', 'rgba(42,22,74,.4)', 1.6);
        trace(c, 'M5-51v11', INK, 2.4);
      });
    },
  ],
  broadbrush: [
    56,
    58,
    (c) => {
      curl(c, '#e0604a', 'M-27-13Q-12-19 2-14T25-15L23-3Q10-6-2-3T-25-3Z');
      trace(c, 'M-20-10Q-10-13-1-9.5T16-10', 'rgba(255,220,210,.6)', 2);
      at(c, -5, -14, 0.5, () => {
        curl(c, '#e8c88a', 'M-14-21H14L12-2Q6-5 2 0Q-4-5-12-1Z');
        curl(c, '#e0604a', 'M-13-10H13L12-2Q6-5 2 0Q-4-5-12-1Z');
        trace(c, 'M-7-19v8M-1-19v9M6-19v8', 'rgba(110,70,20,.5)', 1.5);
        box(c, -15, -28, 30, 9, 1, '#c7d0dc');
        curl(c, '#3d8ac4', 'M-10-28Q-4-32-4-40V-47Q0-51 4-47V-40Q4-32 10-28Z');
        trace(c, 'M-11-25.5H8', '#fff', 1.6);
        dot(c, 0, -44, 1.6, INK);
      });
    },
  ],
  broom: [
    46,
    66,
    (c) => {
      box(c, -2.5, -65, 5, 42, 2.5, '#a86f42');
      box(c, -3, -65, 6, 7, 2.5, '#dc3a35');
      curl(c, '#e8b85a', 'M-9-24H9Q13-14 21-3Q10 0 0-1Q-10 0-21-3Q-13-14-9-24Z');
      trace(c, 'M-6-15Q-9-8-14-4M-3-15L-6-3M0-15V-3M3-15L6-3M6-15Q9-8 14-4', '#a8701e', 1.7);
      trace(c, 'M-11-16Q0-12 11-16', '#dc3a35', 2.6);
      box(c, -9, -28, 18, 7, 3, '#c98a3a');
    },
  ],
  duster: [
    46,
    66,
    (c) => {
      box(c, -2.5, -65, 5, 34, 2.5, '#8a5a34');
      trace(c, 'M0-65Q6-68 6-62T0-60', INK, 1.8);
      for (const [x, y, r, col] of [
        [-9, -26, 8, '#8a54b4'],
        [9, -26, 8, '#8a54b4'],
        [-12, -15, 9, '#a06ac8'],
        [12, -15, 9, '#a06ac8'],
        [-7, -8, 7, '#ff9dd0'],
        [7, -8, 7, '#ff9dd0'],
        [0, -24, 9, '#b98ada'],
        [0, -12, 10, '#c9a2ff'],
      ] as const)
        dot(c, x, y, r, col, true);
      trace(
        c,
        'M0-27V-8M0-20l-4 4M0-20l4 4M0-14l-4 4M0-14l4 4M-14-20q-2 5 1 8M14-20q2 5-1 8',
        'rgba(60,24,92,.5)',
        1.5,
      );
      box(c, -4.5, -36, 9, 6, 2, '#ffd94a');
    },
  ],
  /* Hangs on its strap */
  cowbell: [
    56,
    46,
    (c) => {
      tube(c, 'M-13-32Q-15-43 0-43T13-32', '#dc3a35', 5);
      dot(c, 0, -5, 5, '#4b4562', true);
      curl(c, '#c98a4a', 'M-13-35H13L22-9Q22-6 18-6H-18Q-22-6-22-9Z');
      trace(c, 'M-17-13H17', 'rgba(90,44,10,.5)', 2);
      trace(c, 'M-10-31L-15-16', 'rgba(255,240,200,.85)', 3);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - PI / 2;
        dot(c, 2 + cos(a) * 4, -22 + sin(a) * 4, 2.6, '#fff');
      }
      dot(c, 2, -22, 2.2, '#ffd94a');
      box(c, -13, -38, 26, 5, 2, '#9a6230');
    },
  ],
  /* Chrome dome with a thumb lever, on a piece of the handlebar */
  bikebell: [
    56,
    46,
    (c) => {
      tube(c, 'M-24-7H24', '#4b4562', 6);
      box(c, -9, -14, 18, 12, 2, '#8c98a6');
      tube(c, 'M13-15Q24-17 25-26', '#c7d0dc', 3);
      dot(c, 25, -28, 4, '#dc3a35', true);
      curl(c, '#dfe9f4', 'M-19-14Q-20-39 0-39Q20-39 19-14Q0-9-19-14Z');
      trace(c, 'M-18-18.5Q0-13.5 18-18.5', '#6fb0e8', 3);
      trace(c, 'M-13-22Q-12-32-4-34.5', '#fff', 3.6);
      trace(c, 'M11-31Q14-27 14.5-22', 'rgba(42,60,110,.4)', 3);
      dot(c, 0, -39, 2.8, '#8c98a6', true);
    },
  ],
  /* Needle upwards like the syringe */
  insulinpen: [
    30,
    66,
    (c) => {
      line(
        c,
        [
          [0, -62],
          [0, -53],
        ],
        3.6,
      );
      line(
        c,
        [
          [0, -61],
          [0, -53],
        ],
        1.4,
        '#dfe5f0',
      );
      poly(
        c,
        [
          [-3, -55],
          [3, -55],
          [5, -48],
          [-5, -48],
        ],
        '#fff',
      );
      box(c, -5.5, -49, 11, 17, 2, '#dff3ff');
      box(c, -2.5, -46, 5, 12, 1, '#ffb02e', false);
      box(c, -6.5, -33, 13, 22, 3, '#5b8bd0');
      box(c, -3, -27, 6, 8, 1, '#fff');
      trace(c, 'M0-25v4', INK, 1.6);
      box(c, -6, -13, 12, 5, 1, '#dfe5f0');
      box(c, -5, -8, 10, 6, 2, '#ffb02e');
      trace(c, 'M-4-30v14', 'rgba(255,255,255,.65)', 1.6);
    },
  ],
  /* Metal and glass, with rings for the fingers */
  horsesyringe: [
    30,
    66,
    (c) => {
      line(
        c,
        [
          [0, -64],
          [0, -50],
        ],
        6,
      );
      line(
        c,
        [
          [0, -63],
          [0, -50],
        ],
        2.8,
        '#dfe5f0',
      );
      box(c, -3, -18, 6, 12, 1, '#c7d0dc');
      box(c, -10, -46, 20, 27, 2, '#dff3ff');
      box(c, -7.5, -37, 15, 17, 1, '#e0604a', false);
      trace(c, 'M2-41h6M4-36h4M2-31h6M4-26h4', 'rgba(42,22,74,.65)', 1.5);
      trace(c, 'M-6.5-42V-23', '#fff', 2.2);
      box(c, -11, -51, 22, 7, 2, '#d9a04a');
      box(c, -11, -22, 22, 6, 2, '#d9a04a');
      for (const s of [-1, 1]) {
        dot(c, s * 11.5, -15, 3.4, 'transparent', true);
        trace(c, `M${s * 11.5 - 3.4}-15a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0`, '#d9a04a', 1.4);
      }
      box(c, -9, -7, 18, 5, 2, '#d9a04a');
    },
  ],
  /* Band around the forehead, the lamp is in front */
  headlamp: [
    52,
    40,
    (c) => {
      trace(c, 'M-22-20A22 9 0 0 1 22-20', INK, 9);
      trace(c, 'M-22-20A22 9 0 0 1 22-20', '#3f8f55', 5);
      trace(c, 'M-22-20A22 9 0 0 0 22-20', INK, 11);
      trace(c, 'M-22-20A22 9 0 0 0 22-20', '#5fb573', 7);
      trace(c, 'M-20-17Q-15-13.5-11-12.7M12-13Q17-14 20-17', '#dfffe0', 1.6);
      box(c, -11, -23, 22, 19, 5, '#4b4562');
      dot(c, 0, -13.5, 7.4, '#fff3b0', true);
      dot(c, 0, -13.5, 3.4, '#fff');
      for (const [x, y, u, w] of [
        [-13, -27, -17, -33],
        [0, -28, 0, -36],
        [13, -27, 17, -33],
      ] as const)
        tube(c, `M${x} ${y}L${u} ${w}`, '#ffd94a', 2.2);
    },
  ],
  /* Long metal tube like that of a night guard, shines upwards */
  longtorch: [
    44,
    66,
    (c) => {
      tube(c, 'M0-59V-63M-7-58L-9-62M7-58L9-62', '#ffd94a', 1.6);
      box(c, -4.5, -45, 9, 43, 3, '#3a3550');
      poly(
        c,
        [
          [-8, -54],
          [8, -54],
          [4.5, -42],
          [-4.5, -42],
        ],
        '#d0584a',
      );
      dot(c, 0, -54, 8, '#fff3b0', true, 3.2);
      box(c, -4.5, -36, 9, 4, 0, '#d0584a');
      box(c, -4.5, -8, 9, 6, 2, '#d0584a');
      box(c, -2, -30, 4, 5, 1.5, '#ffd94a', false);
      trace(c, 'M-3-22h6M-3-18.5h6M-3-15h6M-3-11.5h6', 'rgba(255,255,255,.35)', 1.4);
      trace(c, 'M-2.5-41V-37', SHINE, 1.6);
    },
  ],
  /* Flat, in its open case with the handle */
  portable: [
    64,
    56,
    (c) => {
      box(c, -13, -53, 26, 28, 1, '#fff');
      trace(c, 'M-8-47h16M-8-42h11M-8-37h14', 'rgba(42,22,74,.5)', 1.8);
      box(c, -24, -35, 48, 7, 3, '#dfe5f0');
      box(c, -28, -34, 5, 5, 2, '#dc3a35');
      box(c, 23, -34, 5, 5, 2, '#dc3a35');
      tube(c, 'M-8-5Q-8 0-3 0H3Q8 0 8-5', '#8a5a34', 2.2);
      curl(c, '#7fd0a0', 'M-21-29H21L26-8Q26-4 22-4H-22Q-26-4-26-8Z');
      trace(c, 'M-17-26H12', '#eafff0', 2);
      curl(c, '#fbf6e9', 'M-18-23H18L22-8H-22Z');
      keys(
        c,
        [
          [-19.5, 5],
          [-15, 6],
          [-10.7, 5],
        ],
        6.6,
        '#3f8f55',
      );
    },
  ],
  /* Electric, the type is on a ball */
  golfball: [
    64,
    56,
    (c) => {
      box(c, -17, -55, 34, 24, 1, '#fff');
      trace(c, 'M-12-50h24M-12-45.5h17', 'rgba(42,22,74,.5)', 1.8);
      curl(c, '#d0584a', 'M-29-35Q-29-39-25-39H25Q29-39 29-35L31-6Q31-2 27-2H-27Q-31-2-31-6Z');
      box(c, -22, -35, 44, 12, 4, '#2a2440');
      trace(c, 'M-19-26H19', '#8c98a6', 2);
      dot(c, 3, -31, 7, '#dfe5f0', true);
      for (const [x, y] of [
        [0, -33],
        [4, -34],
        [1, -29],
        [5, -30],
      ] as const)
        dot(c, x, y, 1.1, '#5b6488');
      trace(c, 'M-25-36H-8', 'rgba(255,255,255,.6)', 1.8);
      curl(c, '#fbf6e9', 'M-23-20H23L26-6H-26Z');
      keys(
        c,
        [
          [-16.5, 6],
          [-12.6, 7],
          [-8.7, 6],
        ],
        6.6,
        '#4b4562',
      );
    },
  ],
};

/* What the variants shoot. A name here is a shot in VARIANTS in src/data/weapons.ts, all point upwards. */
const staple = (col: string, w: number, h: number, bold: number): Figure => [
  20,
  20,
  (c) => {
    const d = `M${-w} ${h / 2 - 10}V${-h / 2 - 10}H${w}V${h / 2 - 10}`;
    trace(c, d, INK, bold + 3);
    trace(c, d, col, bold);
    if (bold > 3) trace(c, `M${-w} ${-h / 2 - 11}H${w}`, 'rgba(255,255,255,.8)', 1.2);
  },
];
const SHOTS: Record<string, Figure> = {
  heavystaple: staple('#8fb4e8', 6.5, 8, 4.4),
  lightstaple: staple('#ffb070', 6, 5, 2.6),
  /* thin, with a suction cup */
  slimdart: [
    14,
    28,
    (c) => {
      for (const s of [-1, 1])
        poly(
          c,
          [
            [s * 2, -9],
            [s * 6, -3],
            [s * 2, -3],
          ],
          '#ffd94a',
        );
      box(c, -3, -22, 6, 20, 1.5, '#8fc0ff');
      trace(c, 'M-.8-18V-6', 'rgba(255,255,255,.75)', 1.3);
      curl(c, '#ff5a50', 'M-6.5-21Q-5-27 0-27T6.5-21Z');
    },
  ],
  /* with a ball as its head */
  balldart: [
    14,
    28,
    (c) => {
      box(c, -3, -14, 6, 12, 2, '#ffd94a');
      dot(c, 0, -19, 7, '#ff7ab8', true);
      trace(c, 'M-6-17Q0-14 6-17', '#fff', 1.8);
      dot(c, -2.4, -22, 1.7, '#ffe3f1');
    },
  ],
  flipsheet: [
    26,
    26,
    (c) => {
      curl(c, '#fff', 'M-11-24H11V-8L5-2H-11Z');
      box(c, -10, -23, 20, 3.5, 0, '#4b4562', false);
      poly(
        c,
        [
          [11, -8],
          [5, -8],
          [5, -2],
        ],
        '#6fb0e8',
      );
      trace(c, 'M-7-7V-10M-2-7V-13M3-7V-16', '#dc3a35', 3);
    },
  ],
  pageflag: [
    26,
    26,
    (c) => {
      curl(c, '#ffb052', 'M-7-25H7V-8L0-1L-7-8Z');
      box(c, -5.5, -23.5, 11, 8, 0, 'rgba(255,255,255,.7)', false);
      trace(c, 'M-4-11H4', DIM, 1.4);
    },
  ],
};

/* Path of a star with five points */
export function star(c: Ctx, x: number, y: number, r: number, turn = 0) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = turn - PI / 2 + (i / 10) * TAU,
      q = i % 2 ? r * 0.5 : r;
    c.lineTo(x + cos(a) * q, y + sin(a) * q);
  }
  c.closePath();
}

export const VARIANT_ART: Record<string, Figure> = { ...VARIANTS, ...SHOTS };
