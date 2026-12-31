/* All figures and objects as [width, height, drawing function]. Origin at the feet, drawn upwards. */
import { TAU, PI, sin, cos } from '../util.ts';
import {
  INK,
  box,
  poly,
  dot,
  line,
  eye,
  eyes,
  legs,
  curl,
  person,
  scaled,
  moved,
  hanging,
  clip,
  lit,
  trace,
  DIM,
  SHINE,
} from './primitives.ts';
import { bounce, stride } from './motion.ts';
import { VARIANT_ART } from './variant-art.ts';
import type { Ctx, Figure, Paint, XY } from './types.ts';

/* Coloured area without an outline, d is an SVG path */
function plain(c: Ctx, f: string, d: string) {
  c.fillStyle = f;
  c.fill(new Path2D(d));
}

/* Tray with a plate, as carried by the guests in the queue */
const servingTray = (c: Ctx) => {
  box(c, -17, -25, 34, 7, 3, '#5b8fb0');
  dot(c, -4, -27, 9, '#fff', true, 4);
  dot(c, -5, -28, 4.5, '#a9c653', false, 1.6);
  trace(c, 'M-13-20.5l22 0', 'rgba(255,255,255,.4)', 1.4);
  box(c, 7, -35, 7, 11, 2, '#ffd94a');
};

/* Head of the office cat with its tie, the chin is at x, y + 9 */
const catHead = (c: Ctx, x: number, y: number, fur: string) => {
  for (const s of [-1, 1])
    poly(
      c,
      [
        [x + s * 10, y - 3],
        [x + s * 9, y - 15],
        [x + s * 2, y - 8],
      ],
      fur,
    );
  poly(
    c,
    [
      [x - 1, y + 7],
      [x + 4, y + 7],
      [x + 5, y + 15],
      [x + 1.5, y + 18],
      [x - 2, y + 15],
    ],
    '#dc3a35',
  );
  dot(c, x, y, 12, fur, true, 9.5);
  trace(c, `M${x - 2} ${y - 9}v4M${x + 2} ${y - 9}v4`, '#5d5668', 2);
  dot(c, x + 2, y + 4, 5, '#fff', false, 3.6);
  for (const s of [-1, 1]) eye(c, x + 2 + s * 5, y - 1, 3.4, x + 2.6 + s * 5, y - 0.8, 1.7);
  dot(c, x + 2, y + 2.6, 1.6, '#ff9dae');
  trace(c, `M${x + 2} ${y + 4}q-1.5 2.4-3 1M${x + 2} ${y + 4}q1.5 2.4 3 1`, INK, 1.3);
};

/* Rubber duck, swimming to the right */
const rubberDuck = (c: Ctx, color: string, dark: string) => {
  curl(c, color, 'M-19-19Q-20-26-15-25Q-10-19-3-20L14-19Q20-17 18-9Q15-2 2-2L-6-2Q-18-3-19-19Z');
  curl(c, dark, 'M-9-14Q-2-18 6-14Q4-7-3-7Q-9-8-9-14Z');
  poly(
    c,
    [
      [13, -29],
      [23, -27],
      [21, -22],
      [13, -23],
    ],
    '#ff8a3c',
  );
  dot(c, 5, -28, 11, color, true);
  dot(c, 8.5, -31, 2.3, INK);
  dot(c, 7.8, -31.8, 0.8, '#fff');
};

/* Oil lantern, hanging from the point x, y */
const oilLantern = (c: Ctx, x: number, y: number) => {
  c.save();
  c.lineWidth = 2.4;
  c.beginPath();
  c.arc(x, y + 5, 6, PI, 0);
  c.stroke();
  c.restore();
  box(c, x - 6, y + 4, 12, 5, 2, '#8a5a30');
  box(c, x - 7.5, y + 8, 15, 16, 4, '#ffe08a');
  curl(
    c,
    '#ff9a3c',
    `M${x - 3.5} ${y + 21}Q${x - 5} ${y + 16} ${x} ${y + 10}Q${x + 5} ${y + 16} ${x + 3.5} ${y + 21}Z`,
  );
  box(c, x - 9, y + 23, 18, 5, 2, '#8a5a30');
};

/* Car from the side, driving to the right. color and dark: paint, long: pixels it is longer than the small ones */
const wheel = (c: Ctx, x: number, f: number) => {
  dot(c, x, -13, 13.5, INK);
  dot(c, x, -13, 7.5, '#c7d0dc', true);
  c.save();
  c.translate(x, -13);
  c.rotate(f * 0.8);
  trace(c, 'M-5.5 0H5.5M0-5.5V5.5', '#5b6488', 2);
  c.restore();
};
const sideCar =
  (color: string, dark: string): Paint =>
  (c, f) => {
    const y = f * 0.8;
    curl(
      c,
      color,
      `M-72 ${-14 + y}V${-34 + y}Q-72 ${-41 + y}-62 ${-42 + y}L-46 ${-44 + y}L-30 ${-63 + y}Q-27 ${-67 + y}-20 ${-67 + y}H14Q20 ${-67 + y} 25 ${-62 + y}L42 ${-44 + y}L62 ${-39 + y}Q73 ${-36 + y} 73 ${-26 + y}V${-14 + y}Z`,
    );
    /* windows */
    poly(
      c,
      [
        [-37, -44 + y],
        [-24, -60 + y],
        [-6, -60 + y],
        [-6, -44 + y],
      ],
      '#bfe3f2',
    );
    poly(
      c,
      [
        [0, -44 + y],
        [0, -60 + y],
        [15, -60 + y],
        [32, -44 + y],
      ],
      '#bfe3f2',
    );
    trace(c, `M-26 ${-50 + y}l7-7M10 ${-49 + y}l7-7`, SHINE, 2.4);
    box(c, -72, -22 + y, 145, 8, 3, dark);
    trace(c, `M-3 ${-42 + y}V${-23 + y}M8 ${-36 + y}h8M-30 ${-36 + y}h8`, INK, 2);
    box(c, 63, -35 + y, 10, 9, 3, '#fff3b0');
    box(c, -73, -36 + y, 7, 10, 2, '#dc3a35');
    for (const x of [-44, 44]) wheel(c, x, f);
  };
/* The boss's company car, long, black and with a flag. broken: what is left of it after the fight */
const limousine =
  (broken: boolean): Paint =>
  (c, f) => {
    const y = broken ? 5 : f * 1.2;
    if (broken)
      /* open bonnet */
      curl(c, '#3a3550', 'M46-60L92-104Q98-108 100-100L62-56Z');
    else {
      line(
        c,
        [
          [84, -52 + y],
          [84, -86 + y],
        ],
        4,
      );
      curl(
        c,
        '#dc3a35',
        `M84 ${-86 + y}Q74 ${-92 + y} 66 ${-85 + y}Q58 ${-79 + y} 52 ${-84 + y}V${-70 + y}Q60 ${-65 + y} 67 ${-71 + y}Q75 ${-77 + y} 84 ${-71 + y}Z`,
      );
    }
    curl(
      c,
      '#3a3550',
      `M-104 ${-18 + y}V${-44 + y}Q-104 ${-54 + y}-92 ${-55 + y}L-68 ${-58 + y}L-50 ${-88 + y}Q-46 ${-94 + y}-38 ${-94 + y}H24Q32 ${-94 + y} 37 ${-88 + y}L58 ${-58 + y}L92 ${-52 + y}Q105 ${-49 + y} 105 ${-36 + y}V${-18 + y}Z`,
    );
    poly(
      c,
      [
        [-56, -58 + y],
        [-42, -85 + y],
        [-14, -85 + y],
        [-14, -58 + y],
      ],
      '#28324a',
    );
    poly(
      c,
      [
        [-4, -58 + y],
        [-4, -85 + y],
        [25, -85 + y],
        [46, -58 + y],
      ],
      broken ? '#28324a' : '#bfe3f2',
    );
    if (!broken) {
      /* the boss at the wheel */
      c.save();
      c.beginPath();
      c.rect(-2, -84 + y, 45, 25);
      c.clip();
      box(c, 0, -70 + y, 24, 20, 6, '#443d63');
      c.restore();
      box(c, 1, -84 + y, 23, 22, 8, '#eeb08c');
      trace(c, `M1 ${-72 + y}Q-1 ${-79 + y} 4 ${-80 + y}`, '#8c8494', 4);
      eye(c, 11, -74 + y, 4, 12.4, -73.6 + y, 1.9);
      eye(c, 20, -74 + y, 4, 21.4, -73.6 + y, 1.9);
      trace(c, `M7 ${-80.5 + y}l7 2.5M24 ${-80.5 + y}l-6 2.5M12 ${-66 + y}q4-2.5 8 0`, INK, 2.4);
      line(
        c,
        [
          [33, -58 + y],
          [28, -68 + y],
        ],
        4,
      );
    }
    trace(c, `M-48 ${-66 + y}l12-14`, 'rgba(255,255,255,.35)', 4);
    box(c, -104, -30 + y, 209, 11, 4, '#c7d0dc');
    trace(
      c,
      `M-9 ${-57 + y}V${-31 + y}M2 ${-48 + y}h11M-46 ${-48 + y}h11`,
      'rgba(255,255,255,.5)',
      2.4,
    );
    box(c, 92, -48 + y, 13, 12, 4, broken ? '#8c8494' : '#fff3b0');
    box(c, -105, -48 + y, 8, 13, 2, '#dc3a35');
    /* number plate */
    box(c, 60, -24 + y, 34, 11, 2, '#fff');
    trace(c, `M66 ${-18.5 + y}h5M74 ${-18.5 + y}h5M82 ${-18.5 + y}h6`, INK, 3);
    for (const x of [-64, 62]) {
      c.save();
      c.translate(x, 0);
      if (broken && x > 0) {
        c.rotate(0.12);
        c.scale(1.1, 0.8);
      }
      c.scale(1.28, 1.28);
      wheel(c, 0, broken ? 0 : f);
      c.restore();
    }
  };
/* Parked car seen from the front */
const frontCar =
  (color: string, dark: string): Paint =>
  (c) => {
    for (const x of [-31, 31]) box(c, x - 8, -14, 16, 13, 3, INK);
    curl(c, dark, 'M-29-50L-23-76Q-21-82-14-82H14Q21-82 23-76L29-50Z');
    poly(
      c,
      [
        [-24, -51],
        [-18, -75],
        [18, -75],
        [24, -51],
      ],
      '#bfe3f2',
    );
    trace(c, 'M-14-56l12-15M-4-56l8-10', SHINE, 2.6);
    for (const s of [-1, 1]) box(c, s * 36 - 5, -56, 10, 8, 3, color);
    curl(c, color, 'M-42-10V-36Q-42-52-28-53H28Q42-52 42-36V-10Z');
    trace(c, 'M-24-46Q0-50 24-46', 'rgba(255,255,255,.55)', 2.4);
    for (const s of [-1, 1]) dot(c, s * 29, -34, 7.5, '#fff3b0', true);
    box(c, -17, -39, 34, 9, 3, dark);
    box(c, -42, -21, 84, 11, 4, '#c7d0dc');
    box(c, -14, -21, 28, 10, 2, '#fff');
    trace(c, 'M-9-16h4M-2-16h4M5-16h4', INK, 2.6);
  };

/* Spines of the files on a shelf: x from the left, height, width, colour */
const SPINES = ['#c9966a', '#8fa8bd', '#b9665a', '#d8c8a0', '#8a9a72', '#9a7f9c'];

/* Sticky note with a curled corner. The gummed edge is on top. */
const stickyNote = (color: string, dark: string): Figure => [
  26,
  26,
  (c) => {
    curl(c, color, 'M-9-21L9-21L9-9L3-3L-9-3Z');
    box(c, -8, -20, 16, 3.5, 0, dark, false);
    poly(
      c,
      [
        [9, -9],
        [3, -9],
        [3, -3],
      ],
      '#fff',
    );
    trace(c, 'M-5-13.5l9 0M-5-9.5l5 0', 'rgba(42,22,74,.55)', 1.8);
    trace(c, 'M-7-15.8H7', 'rgba(255,255,255,.55)', 1.2);
    trace(c, 'M8-9.5L3.5-9.5V-4.5', 'rgba(42,22,74,.35)', 1.2);
  },
];

/* Guard dog, facing right. mood: 'angry', 'tired' or 'bone' */
const guardDog =
  (mood: string): Paint =>
  (c, f) => {
    const angry = mood === 'angry',
      head = mood === 'tired' ? 9 : 0,
      leg = (x: number, s: number, col: string) => {
        const [u, w] = stride(s, f, 9, 7);
        line(
          c,
          [
            [x, -34],
            [x + u, -6 + w],
          ],
          17,
        );
        line(
          c,
          [
            [x, -34],
            [x + u, -6 + w],
          ],
          11,
          col,
        );
        box(c, x + u - 7, -11 + w, 19, 10, 5, col);
      };
    leg(-32, 1, '#a86f42');
    leg(27, -1, '#a86f42');
    /* tail up when angry or happy, down when out of breath */
    curl(
      c,
      '#4b3a35',
      mood === 'tired'
        ? 'M-46-62Q-68-58-70-30Q-62-22-58-32Q-56-46-42-50Z'
        : `M-46-62Q-${66 + f * 3}-74-${70 + f * 5}-104Q-${60 + f * 5}-110-${56 + f * 3}-96Q-52-78-38-72Z`,
    );
    box(c, -54, -76, 104, 46, 22, '#c98a52');
    /* dark saddle */
    curl(c, '#4b3a35', 'M-50-62Q-46-77-22-78L22-78Q38-76 34-62Q18-52 0-57Q-24-50-50-62Z');
    leg(-42, -1, '#c98a52');
    leg(36, 1, '#c98a52');
    c.save();
    c.translate(0, head);
    /* ears */
    poly(
      c,
      [
        [24, -104],
        [22, -138],
        [44, -118],
      ],
      '#4b3a35',
    );
    poly(
      c,
      [
        [50, -118],
        [62, -140],
        [68, -108],
      ],
      '#4b3a35',
    );
    /* collar with a badge */
    box(c, 20, -82, 42, 15, 7, '#3d6fd0');
    dot(c, 50, -67, 7, '#ffd94a', true);
    box(c, 20, -122, 54, 46, 20, '#c98a52');
    /* muzzle */
    if (mood !== 'bone') {
      curl(
        c,
        '#6b1f2e',
        angry ? 'M50-92L88-90Q86-72 62-74Q50-76 50-92Z' : 'M50-90L86-90Q82-74 62-75Q50-78 50-90Z',
      );
      if (angry)
        for (const x of [58, 68, 78])
          poly(
            c,
            [
              [x, -91],
              [x + 8, -91],
              [x + 4, -82],
            ],
            '#fff',
            false,
          );
      else curl(c, '#ff9dae', `M62-84Q76-88 80-78L${80 + f}-58Q74-50 67-58Z`);
    }
    box(c, 48, -106, 46, 20, 9, '#4b3a35');
    dot(c, 90, -103, 7, INK);
    dot(c, 88, -105, 2, '#fff');
    if (mood === 'bone') {
      for (const x of [54, 96]) for (const y of [-89, -80]) dot(c, x, y, 6.5, '#fbf6e9', true);
      box(c, 54, -89, 42, 9, 3, '#fbf6e9');
      box(c, 55, -88, 40, 7, 2, '#fbf6e9', false);
    }
    c.restore();
    eye(c, 42, -106 + head, 7.5, 44, -105 + head, 3.6);
    eye(c, 60, -107 + head, 7.5, 62, -106 + head, 3.6);
    if (angry)
      for (const p of [
        [
          [32, -120],
          [47, -112],
        ],
        [
          [69, -121],
          [56, -113],
        ],
      ] as const)
        line(c, p, 4.5);
  };

/* Desk: top, back panel and drawer unit */
const desktop = (c: Ctx) => {
  box(c, -70, -52, 140, 50, 4, '#8e5a38');
  trace(c, 'M-64-20Q-40-24-14-20T26-19M-64-12Q-30-9 0-13T28-11');
  box(c, 28, -29, 38, 26, 3, '#a86d45');
  for (const y of [-24, -12]) trace(c, `M42 ${y}l10 0`, INK, 3);
  trace(c, 'M31-16.5L63-16.5', INK, 1.8);
  box(c, -70, -70, 140, 40, 5, '#d79a63');
  trace(
    c,
    'M-62-36Q-30-40 0-36T62-37M20-64Q40-67 62-63M-64-52Q-50-54-40-51',
    'rgba(122,66,30,.4)',
    1.6,
  );
  /* Cable grommet */
  dot(c, 60, -63, 3, '#7b4527', false, 2);
};
/* Screen with windows and reflection, w is the width */
const monitor = (c: Ctx, x: number, w: number, screen = '#8fd3cf') => {
  const dark = screen === '#28324a',
    X = x + 6,
    W = w - 12;
  box(c, x + w / 2 - 14, -66, 28, 8, 3, '#4b4562');
  box(c, x, -112, w, 46, 5, '#4b4562');
  box(c, X, -106, W, 33, 2, screen, false);
  if (dark)
    trace(c, `M${X + 4}-100l12 0M${X + 8}-94l18 0M${X + 8}-88l10 0M${X + 4}-82l20 0`, '#8ff0a8', 2);
  else {
    box(c, X + 4, -102, W * 0.55, 19, 1.5, '#fff', false);
    box(c, X + 4, -102, W * 0.55, 5, 1.5, '#3d6fd1', false);
    trace(c, `M${X + 7}-93l${W * 0.36} 0M${X + 7}-88l${W * 0.24} 0`, '#8c98a6', 1.6);
    box(c, X + W * 0.6, -94, W * 0.3, 16, 1.5, '#ffd94a', false);
  }
  poly(
    c,
    [
      [X + W * 0.62, -106],
      [X + W * 0.8, -106],
      [X + W * 0.5, -73],
      [X + W * 0.32, -73],
    ],
    'rgba(255,255,255,.2)',
    false,
  );
  dot(c, x + w - 6, -69.5, 1.3, '#8ff0a8');
  /* Note at the edge */
  box(c, x - 3, -78, 9, 9, 1, '#ffd94a', false);
};
const keyboard = (c: Ctx, x: number) => {
  box(c, x, -53, 40, 12, 3, '#efe9da');
  trace(
    c,
    `M${x + 5}-49.5l30 0M${x + 5}-45.5l5 0M${x + 13}-45.5l14 0M${x + 30}-45.5l5 0`,
    undefined,
    2,
  );
  dot(c, x + 48, -46, 4, '#efe9da', true, 5);
};
const papers = (c: Ctx) => {
  poly(
    c,
    [
      [-64, -58],
      [-46, -62],
      [-41, -42],
      [-60, -38],
    ],
    '#e2e9f2',
  );
  poly(
    c,
    [
      [-60, -60],
      [-42, -63],
      [-38, -44],
      [-57, -41],
    ],
    '#fff',
  );
  trace(c, 'M-55-56l11-2M-54-52l11-2M-53-48l7-1', '#8c8494');
};
const mugOnDesk = (c: Ctx, x: number, col = '#dc3a35', y = -46) => {
  trace(c, `M${x + 13} ${y - 10}q7 0 6 4t-6 4`, INK, 3);
  box(c, x, y - 14, 13, 14, 3, col);
  dot(c, x + 6.5, y - 13, 4.5, '#6b3d22', false, 1.6);
};

/* The names of the drawings also come from the data as plain strings, tests/check.ts looks whether each one exists. */
export const ART: Record<string, Figure> = {
  hero: [
    60,
    74,
    person({
      shirt: '#fff',
      dim: '#d5dcec',
      legs: '#3a3550',
      skin: '#f3c19b',
      bags: '#b9809a',
      front: (c) =>
        poly(
          c,
          [
            [-3, -37],
            [4, -37],
            [2, -33],
            [5, -21],
            [1, -17],
            [-3, -21],
            [-1, -33],
          ],
          '#dc3a35',
        ),
      detail: (c) => {
        trace(c, 'M-7-36l3 4M8-36l-3 4');
        trace(c, 'M-1-31l3 1.5M-2-26l4 2', 'rgba(255,255,255,.55)');
        box(c, 6, -31, 5, 5, 1, '#c3cbe0', false);
        trace(c, 'M8-34L8-29', '#3d6fd1', 1.6);
      },
      hair: (c) =>
        curl(c, '#5a3825', 'M-17-50Q-19-70-3-68Q2-74 8-68Q19-66 16-51Q10-59 3-58Q-8-57-17-50Z'),
    }),
  ],
  intern: [
    60,
    74,
    person({
      shirt: '#8fd9c4',
      dim: '#62b8a1',
      legs: '#35588a',
      skin: '#c98a5f',
      tail: (c, f) =>
        curl(c, '#d5542b', `M-12-60Q-30-${62 + f * 3}-28-${40 + f * 3}Q-22-38-19-44Q-20-52-10-52Z`),
      front: (c) => {
        line(
          c,
          [
            [-6, -37],
            [0, -26],
            [6, -37],
          ],
          2.5,
          '#dc3a35',
        );
        box(c, -5, -28, 10, 9, 2, '#fff');
      },
      detail: (c) => {
        trace(c, 'M-3-25.5l6 0M-3-22.5l4 0', '#8c8494');
      },
      hair: (c) => curl(c, '#d5542b', 'M-17-48Q-20-70 0-70Q20-70 16-49Q13-58 7-60Q-2-52-17-48Z'),
    }),
  ],
  janitor: [
    64,
    76,
    person({
      shirt: '#3d72b8',
      dim: '#2c5691',
      legs: '#2c5691',
      skin: '#eeb08c',
      wide: 3,
      front: (c) => {
        box(c, -9, -31, 18, 17, 3, '#2c5691');
        line(
          c,
          [
            [-9, -30],
            [-12, -37],
          ],
          4,
          '#2c5691',
        );
        line(
          c,
          [
            [9, -30],
            [12, -37],
          ],
          4,
          '#2c5691',
        );
        dot(c, 0, -24, 2.5, '#ffd94a');
      },
      bald: true,
      detail: (c) => {
        trace(c, 'M-6-20l12 0M-7-29l14 0', 'rgba(255,255,255,.35)');
        trace(c, 'M11-22l0 5M9-17l4 0', '#c9c4cf', 2);
      },
      stiff: true,
      hair: (c) => {
        curl(c, '#c9c4cf', 'M-10-43Q1-50 13-43Q12-34 2-37Q-8-34-10-43Z');
      },
      hat: (c) => {
        curl(c, '#dc3a35', 'M-17-54Q-17-73 1-73Q18-73 17-54Z');
        box(c, 2, -58, 23, 6, 3, '#a82a2a');
      },
    }),
  ],
  it: [
    60,
    74,
    person({
      shirt: '#6a4c93',
      dim: '#523876',
      legs: '#2d2a3a',
      skin: '#f0c9a4',
      tail: (c) => curl(c, '#28202f', 'M-17-58Q-24-36-18-28L17-28Q23-38 17-58Z'),
      front: (c) => {
        line(
          c,
          [
            [-4, -36],
            [-4, -28],
          ],
          2.5,
          '#fff',
        );
        line(
          c,
          [
            [5, -36],
            [5, -28],
          ],
          2.5,
          '#fff',
        );
        line(
          c,
          [
            [-7, -20],
            [-3, -23],
            [1, -20],
            [-3, -17],
          ],
          2,
          '#8ff0a8',
        );
      },
      detail: (c) => {
        trace(c, 'M-10-18L10-18M7-25l3 0');
      },
      hair: (c) => {
        curl(c, '#28202f', 'M-17-46Q-21-70 0-70Q20-70 17-46L13-56L-13-56Z');
        c.save();
        c.lineWidth = 5;
        c.beginPath();
        c.arc(0, -52, 18, PI * 1.12, PI * 1.88);
        c.stroke();
        c.lineWidth = 2;
        c.strokeStyle = '#8ff0a8';
        c.stroke();
        c.restore();
        box(c, -21, -55, 8, 13, 3, '#8ff0a8');
      },
      top: (c) => {
        for (const x of [-4, 8]) {
          c.beginPath();
          c.roundRect(x - 6, -53, 12, 10, 3);
          c.stroke();
        }
      },
    }),
  ],
  accountant: [
    60,
    76,
    person({
      shirt: '#a8405a',
      dim: '#832f46',
      legs: '#4a3f55',
      skin: '#f3cdb0',
      tail: (c) => dot(c, -3, -71, 7, '#8c6a4f', true),
      front: (c) => {
        poly(
          c,
          [
            [-6, -37],
            [6, -37],
            [0, -29],
          ],
          '#fff',
        );
        box(c, -8, -28, 15, 13, 2, '#28202f');
        box(c, -5, -26, 9, 3, 1, '#8ff0a8', false);
        for (const x of [-4, 0, 4]) dot(c, x - 0.5, -19, 1.3, '#fff');
      },
      detail: (c) => {
        trace(c, 'M-9-33l-2 6M9-33l2 6');
        trace(c, 'M-4-24.8l4 0', SHINE, 1);
      },
      hair: (c) => curl(c, '#8c6a4f', 'M-17-48Q-20-70 0-70Q20-70 17-48Q14-59 4-61Q-8-60-17-48Z'),
      top: (c) => {
        for (const x of [-4, 8]) {
          c.beginPath();
          c.ellipse(x, -48, 6.5, 6, 0, 0, TAU);
          c.stroke();
        }
        line(
          c,
          [
            [-19, -60],
            [-8, -55],
          ],
          6,
        );
        line(
          c,
          [
            [-18, -59.5],
            [-9, -55.5],
          ],
          3,
          '#ffd94a',
        );
      },
    }),
  ],
  barista: [
    64,
    76,
    person({
      shirt: '#f4ead2',
      dim: '#d8c9a6',
      legs: '#3a3550',
      skin: '#a9704a',
      front: (c) => {
        box(c, -9, -33, 18, 19, 3, '#3f7d4e');
        line(
          c,
          [
            [-8, -32],
            [-9, -37],
          ],
          3.5,
          '#3f7d4e',
        );
        line(
          c,
          [
            [8, -32],
            [9, -37],
          ],
          3.5,
          '#3f7d4e',
        );
        poly(
          c,
          [
            [16, -29],
            [28, -29],
            [26, -16],
            [18, -16],
          ],
          '#fff',
        );
        box(c, 15, -32, 14, 4, 2, '#8a4f2c');
      },
      bald: true,
      detail: (c) => {
        trace(c, 'M-5-22l10 0l0 5M-5-22l0 5');
        trace(c, 'M18-26l1 7', 'rgba(143,199,234,.9)', 1.8);
        dot(c, 0, -28, 2.2, '#f4ead2');
      },
      stiff: true,
      hair: (c) => {
        curl(c, '#3a2620', 'M-16-46Q-15-33 1-33Q17-33 16-46Q11-41 2-43Q-9-41-16-46Z');
        line(
          c,
          [
            [-2, -38],
            [6, -38],
          ],
          2.5,
          '#fff',
        );
      },
      hat: (c) => {
        curl(c, '#d9822b', 'M-17-55Q-19-75 0-75Q19-75 17-55Z');
        box(c, -18, -60, 36, 7, 3, '#b5641a');
      },
    }),
  ],
  lead: [
    62,
    74,
    person({
      shirt: '#2f4a78',
      dim: '#223759',
      legs: '#223759',
      skin: '#eeb08c',
      wide: 1,
      front: (c) => {
        poly(
          c,
          [
            [-7, -37],
            [7, -37],
            [0, -20],
          ],
          '#fff',
        );
        poly(
          c,
          [
            [-2, -36],
            [2, -36],
            [3, -26],
            [0, -21],
            [-3, -26],
          ],
          '#2f9e5b',
        );
        line(
          c,
          [
            [18, -21],
            [26, -26],
          ],
          6,
        );
        line(
          c,
          [
            [19, -21.5],
            [25, -25.5],
          ],
          2.5,
          '#c9c4cf',
        );
        dot(c, 28, -27, 3, '#ff4a3d');
      },
      detail: (c) => {
        trace(c, 'M-8-36L-1-20M8-36L1-20', 'rgba(255,255,255,.3)', 1.6);
        trace(c, 'M20-23l4-2.6', SHINE, 1);
      },
      hair: (c) => curl(c, '#77707f', 'M-17-47Q-21-69-2-70Q17-72 17-57Q6-64-7-60Q-12-57-12-49Z'),
      top: (c) => {
        for (const [a, b] of [
          [-9, -1],
          [4, 12],
        ] as const)
          line(
            c,
            [
              [a, -55],
              [b, -56],
            ],
            3,
            '#5c5664',
          );
      },
    }),
  ],
  apprentice: [
    60,
    74,
    person({
      shirt: '#f08a3c',
      dim: '#cc6a22',
      legs: '#4b6a9b',
      skin: '#f6d0ae',
      back: (c) => box(c, -22, -39, 18, 24, 6, '#3f7d8c'),
      front: (c) => {
        line(
          c,
          [
            [-8, -36],
            [-8, -20],
          ],
          4,
          '#3f7d8c',
        );
        curl(c, '#cc6a22', 'M-6-24L6-24L8-15L-8-15Z');
        for (const x of [-2, 3])
          line(
            c,
            [
              [x, -36],
              [x, -29],
            ],
            2,
            '#fff',
          );
      },
      detail: (c) => {
        trace(c, 'M-2-24l0 4l8 0');
      },
      hair: (c) => {
        curl(c, '#e0a63a', 'M-16-50Q-16-60 0-60Q16-60 16-50Q10-57 5-53Q1-58-3-53Q-9-58-16-50Z');
      },
      hat: (c) => {
        box(c, -26, -60, 16, 6, 3, '#1f7a6d');
        curl(c, '#2fa392', 'M-17-56Q-18-73 1-73Q18-73 17-56Q0-61-17-56Z');
      },
      top: (c) => {
        for (const [x, y] of [
          [-11, -42],
          [-8, -40],
          [12, -41],
        ] as const)
          dot(c, x, y, 1.1, '#c98a5f');
      },
    }),
  ],
  gardener: [
    66,
    76,
    person({
      shirt: '#e9788f',
      dim: '#c65a72',
      legs: '#4d8a4a',
      skin: '#8f5a3c',
      tail: (c, f) =>
        curl(c, '#2b1c1a', `M-12-58Q-24-56-22-${36 + f * 2}Q-20-28-16-32Q-12-40-10-50Z`),
      front: (c) => {
        box(c, -9, -31, 18, 17, 3, '#4d8a4a');
        line(
          c,
          [
            [-8, -30],
            [-10, -37],
          ],
          4,
          '#4d8a4a',
        );
        line(
          c,
          [
            [8, -30],
            [10, -37],
          ],
          4,
          '#4d8a4a',
        );
        curl(c, '#a8e07a', 'M0-18Q-7-20-6-27Q0-26 0-18Q1-26 7-27Q7-20 0-18Z');
      },
      detail: (c) => {
        trace(c, 'M-7-29l14 0', 'rgba(255,255,255,.35)');
        trace(c, 'M0-19Q3-22 5-25M0-19Q-2-22-4-24', '#4d8a4a', 1.2);
      },
      hair: (c) => {
        curl(c, '#2b1c1a', 'M-17-47Q-18-62 0-62Q18-62 17-47Q12-56 3-57Q-8-56-17-47Z');
      },
      hat: (c) => {
        curl(c, '#f0cf6a', 'M-12-59Q-12-75 1-75Q14-75 14-59Z');
        dot(c, 1, -58, 26, '#f0cf6a', true, 5);
        line(
          c,
          [
            [-11, -63],
            [13, -63],
          ],
          4,
          '#dc3a35',
        );
      },
    }),
  ],
  note: [
    42,
    42,
    (c, f) => {
      legs(c, 6, f);
      poly(
        c,
        [
          [-14, -34],
          [14, -36],
          [15, -14],
          [8, -7],
          [-13, -7],
        ],
        '#ffd94a',
      );
      poly(
        c,
        [
          [15, -14],
          [8, -7],
          [7, -14],
        ],
        '#d9a92a',
      );
      /* Adhesive strip and scribbles */
      trace(c, 'M-11-32.5L11-34', 'rgba(255,255,255,.45)', 3);
      trace(c, 'M-10-17l4 0M-10-10.5l8 0l3-.5M9-29l3 0');
      eyes(c, 0, -24, 6, 4.4);
      line(
        c,
        [
          [-4, -13],
          [0, -15],
          [4, -13],
        ],
        2.5,
      );
    },
  ],
  mail: [
    64,
    48,
    (c, f) => {
      const w = f * 9;
      for (const s of [-1, 1])
        poly(
          c,
          [
            [s * 15, -22],
            [s * 28, -32 - w],
            [s * 27, -22 - w * 0.4],
            [s * 24, -18],
          ],
          '#cfe3f7',
        );
      box(c, -18, -34, 36, 25, 3, '#fff');
      poly(
        c,
        [
          [-18, -33],
          [18, -33],
          [0, -17],
        ],
        '#e2e9f2',
      );
      /* Folds and stamp */
      trace(c, 'M-16-11L-6-19M16-11L6-19M-24-27l-5-3M24-27l5-3');
      box(c, -15, -16, 5, 5, 0.5, '#8fc7ea', false);
      eyes(c, 0, -24, 7, 4.6);
      dot(c, 16, -34, 6, '#dc3a35', true);
      trace(c, 'M14-36.5l1.5-1', SHINE, 2);
    },
  ],
  binder: [
    54,
    68,
    (c, f) => {
      legs(c, 8, f, 10);
      box(c, -17, -60, 34, 52, 3, '#ef7f3a');
      box(c, 8, -58, 7, 48, 2, '#c25a20', false);
      box(c, -11, -56, 20, 15, 2, '#fff');
      line(
        c,
        [
          [-7, -51],
          [5, -51],
        ],
        2,
        '#8c8494',
      );
      line(
        c,
        [
          [-7, -46],
          [2, -46],
        ],
        2,
        '#8c8494',
      );
      /* Spine fold, rivets and finger hole */
      trace(c, 'M-13-39L-13-12M4.5-40L4.5-10');
      for (const y of [-54, -12]) dot(c, 11.5, y, 1.4, '#ffd9b8');
      eyes(c, -1, -33, 7, 5);
      dot(c, -1, -18, 6, INK);
      dot(c, -1, -18, 3, '#ef7f3a');
      trace(c, 'M-4.5-20Q-3.5-22.5-1-22.6', SHINE, 1.6);
    },
  ],
  phone: [
    62,
    56,
    (c, f) => {
      legs(c, 9, f);
      poly(
        c,
        [
          [-14, -34],
          [14, -34],
          [21, -8],
          [-21, -8],
        ],
        '#e8dcc0',
      );
      poly(
        c,
        [
          [9, -34],
          [14, -34],
          [21, -8],
          [13, -8],
        ],
        '#c9b78f',
        false,
      );
      dot(c, 0, -19, 9, '#fff', true);
      trace(c, 'M-15-12L6-12M-16-10L8-10');
      eyes(c, 0, -20, 4, 3, 0);
      line(
        c,
        [
          [-13, -28],
          [-4, -25],
        ],
        3,
      );
      line(
        c,
        [
          [13, -28],
          [4, -25],
        ],
        3,
      );
      c.save();
      c.translate(0, -40);
      c.rotate(f * 0.14);
      box(c, -22, -5, 44, 9, 4, '#dc3a35');
      box(c, -24, -7, 13, 16, 5, '#dc3a35');
      box(c, 11, -7, 13, 16, 5, '#dc3a35');
      trace(c, 'M-20-4.5L-15-4.5M15-4.5L20-4.5M-8-2.8L6-2.8', 'rgba(255,255,255,.6)', 2);
      trace(c, 'M-20 5l5 0M-20 2.5l5 0M15 5l5 0M15 2.5l5 0');
      c.restore();
    },
  ],
  cal: [
    62,
    66,
    (c, f) => {
      legs(c, 9, f, 10);
      box(c, -21, -54, 42, 46, 4, '#fff');
      box(c, -21, -54, 42, 14, 4, '#dc3a35');
      for (const x of [-11, 11]) box(c, x - 2.5, -60, 5, 11, 2, '#b9b3c4');
      /* Stack of pages, boxes and light edge of the rings */
      trace(
        c,
        'M-18-10.5L18-10.5M-18-12.8L-14-12.8M14-12.8L18-12.8M-17-37l3 0M-17-34l3 0M14-37l3 0M14-34l3 0M-17-24l2 0M15-24l2 0',
      );
      trace(c, 'M-4-49l8 0', 'rgba(255,255,255,.75)', 2.2);
      trace(c, 'M-12-58L-12-53M10-58L10-53', SHINE, 1.3);
      eyes(c, 0, -31, 8, 5.2);
      c.beginPath();
      c.moveTo(-12, -20);
      c.lineTo(12, -20);
      c.lineTo(8, -12);
      c.lineTo(4, -17);
      c.lineTo(0, -12);
      c.lineTo(-4, -17);
      c.lineTo(-8, -12);
      c.closePath();
      c.fillStyle = INK;
      c.fill();
    },
  ],
  mini: [
    36,
    38,
    (c, f) => {
      legs(c, 5, f, 6);
      box(c, -11, -28, 22, 23, 3, '#fff');
      box(c, -11, -28, 22, 8, 3, '#dc3a35');
      trace(c, 'M-8-7L8-7');
      trace(c, 'M-5-24.5l7 0', 'rgba(255,255,255,.7)', 1.6);
      eyes(c, 0, -14, 5, 3.4);
    },
  ],
  xls: [
    52,
    62,
    (c, f) => {
      legs(c, 8, f, 9);
      box(c, -19, -53, 38, 45, 3, '#fff');
      box(c, -19, -53, 38, 11, 3, '#2f9e5b');
      box(c, -19, -43, 9, 34, 0, '#bfe5bd', false);
      for (const y of [-33, -24, -16])
        line(
          c,
          [
            [-18, y],
            [18, y],
          ],
          1.5,
          '#9db8a5',
        );
      for (const x of [-10, 4])
        line(
          c,
          [
            [x, -42],
            [x, -9],
          ],
          1.5,
          '#9db8a5',
        );
      /* Column headers, row numbers and a selected cell */
      trace(c, 'M-13-47.5l5 0M-2-47.5l5 0M9-47.5l5 0', 'rgba(255,255,255,.8)', 2);
      trace(c, 'M-16-38l3 0M-16-28.5l3 0M-16-20l3 0M-16-12.5l3 0M7-12.5l7 0', '#5e8f6c', 1.6);
      box(c, 5, -23.5, 12, 7, 0, 'rgba(47,158,91,.22)', false);
      eyes(c, 0, -31, 8, 5);
      line(
        c,
        [
          [-7, -15],
          [-3, -19],
          [1, -15],
          [5, -19],
          [9, -15],
        ],
        2.5,
      );
    },
  ],
  consultant: [
    62,
    76,
    person({
      shirt: '#8c8494',
      dim: '#6d6377',
      legs: '#6d6377',
      skin: '#b9cfae',
      bags: '#8ba381',
      front: (c) => {
        poly(
          c,
          [
            [-5, -37],
            [5, -37],
            [0, -26],
          ],
          '#fff',
        );
        line(
          c,
          [
            [0, -35],
            [0, -27],
          ],
          3,
          '#2f9e5b',
        );
        box(c, 9, -31, 16, 20, 2, '#28202f');
        line(
          c,
          [
            [12, -16],
            [16, -21],
            [18, -19],
            [22, -26],
          ],
          2,
          '#8ff0a8',
        );
      },
      detail: (c) => {
        trace(c, 'M-6-36L0-22M5-36L1-24', 'rgba(255,255,255,.35)', 1.6);
        trace(c, 'M11-28L15-28M11-25l2 0', 'rgba(255,255,255,.55)', 1.4);
      },
      hair: (c) => curl(c, '#c9a24a', 'M-16-51Q-18-71 2-71Q19-70 16-54Q4-63-16-51Z'),
      top: (c) => {
        box(c, -11, -53, 11, 8, 2, INK);
        box(c, 3, -53, 11, 8, 2, INK);
        line(
          c,
          [
            [0, -50],
            [4, -50],
          ],
          2.5,
        );
      },
    }),
  ],
  chatterbox: [
    62,
    76,
    person({
      shirt: '#c4693a',
      dim: '#a3522a',
      legs: '#5b4a3a',
      skin: '#b9cfae',
      wide: 3,
      bald: true,
      front: (c) => {
        line(
          c,
          [
            [-9, -30],
            [9, -30],
          ],
          3,
          '#ffd94a',
        );
        line(
          c,
          [
            [-9, -24],
            [9, -24],
          ],
          3,
          '#ffd94a',
        );
        box(c, 15, -27, 11, 11, 2, '#fff');
      },
      detail: (c) => {
        trace(c, 'M17-24l0 5', '#8fc7ea', 1.8);
        trace(c, 'M18-31q2-2 0-4M22-31q2-2 0-4', 'rgba(255,255,255,.7)', 1.6);
      },
      stiff: true,
      hair: (c) => {
        curl(c, '#8a5a34', 'M-17-50Q-20-62-13-63Q-11-52-10-52Z');
        curl(c, '#8a5a34', 'M17-50Q20-62 13-63Q12-52 11-52Z');
      },
      top: (c) => {
        dot(c, 3, -41, 6.5, '#7b1f2c', true, 5);
        line(
          c,
          [
            [-1, -44],
            [7, -44],
          ],
          2.5,
          '#fff',
        );
      },
    }),
  ],
  sneezer: [
    62,
    76,
    person({
      shirt: '#6fa3c7',
      dim: '#4f82a6',
      legs: '#3f4a63',
      skin: '#b9cfae',
      bags: '#c98f8f',
      front: (c) => {
        /* thick scarf and tissue */
        box(c, -13, -39, 27, 8, 4, '#dc3a35');
        box(c, -10, -34, 8, 15, 2, '#dc3a35');
        poly(
          c,
          [
            [12, -29],
            [25, -32],
            [27, -19],
            [19, -22],
            [13, -17],
          ],
          '#fff',
        );
      },
      detail: (c) => {
        trace(
          c,
          'M-9-37l0 4M-4-37l0 4M2-37l0 4M8-37l0 4M-8-24l4 0M-8-28l4 0M-8-20l4 0',
          'rgba(255,255,255,.4)',
          1.6,
        );
        trace(c, 'M17-28l4 5M22-28l1 4');
      },
      hair: (c) => {
        curl(c, '#a8552f', 'M-17-40Q-23-68 0-69Q22-68 17-52Q7-61-6-59Q-14-55-13-41Z');
        dot(c, -9, -70, 6, '#a8552f', true);
      },
      top: (c) => dot(c, 4, -41, 3.6, '#e2574c'),
    }),
  ],
  micromanager: [
    66,
    78,
    person({
      shirt: '#7a4b8c',
      dim: '#5f376f',
      legs: '#2f2a45',
      skin: '#b9cfae',
      front: (c) => {
        poly(
          c,
          [
            [-6, -37],
            [6, -37],
            [0, -27],
          ],
          '#fff',
        );
        /* Clipboard with a checklist */
        box(c, 10, -34, 18, 23, 2, '#b98a4e');
        box(c, 13, -30, 12, 16, 0, '#fff', false);
        for (const y of [-26, -21, -17])
          line(
            c,
            [
              [15, y],
              [22, y],
            ],
            1.8,
            '#5cae5a',
          );
      },
      detail: (c) => {
        trace(c, 'M-7-36L0-25M7-36L1-26', 'rgba(255,255,255,.3)', 1.6);
        box(c, 16, -36, 6, 4, 1, '#c9c4cf', false);
      },
      hair: (c) => {
        curl(c, '#3b2b3a', 'M-17-46Q-21-69 0-70Q20-69 16-51Q9-62-2-60Q-13-58-13-46Z');
        dot(c, 0, -71, 5.5, '#3b2b3a', true);
      },
      top: (c) => {
        /* strict glasses */
        c.save();
        c.lineWidth = 2.5;
        c.strokeStyle = '#dc3a35';
        for (const x of [-4, 8]) {
          c.beginPath();
          c.arc(x, -48, 6, 0, TAU);
          c.stroke();
        }
        c.restore();
        line(
          c,
          [
            [-11, -57],
            [0, -54],
          ],
          2.5,
        );
        line(
          c,
          [
            [15, -57],
            [5, -54],
          ],
          2.5,
        );
      },
    }),
  ],
  thief: [
    76,
    82,
    person({
      shirt: '#fbf6e9',
      dim: '#d8cfba',
      legs: '#3a3450',
      skin: '#b9cfae',
      back: (c) => {
        for (const [x, r] of [
          [-25, -0.5],
          [-18, 0.3],
        ] as const) {
          c.save();
          c.translate(x, -36);
          c.rotate(r);
          clip(c, '#6fd0ff');
          c.restore();
        }
        curl(c, '#b98a4e', 'M-14-41Q-22-46-28-41Q-38-28-32-17Q-20-10-12-17Z');
        line(
          c,
          [
            [-28, -39],
            [-15, -39],
          ],
          3.5,
          '#dc3a35',
        );
      },
      front: (c) => {
        for (const y of [-32, -25, -18]) box(c, -12, y, 24, 3.5, 0, '#3a3450', false);
      },
      detail: (c) => {
        trace(c, 'M-28-31Q-24-26-26-20M-20-33Q-17-27-19-20');
        trace(c, 'M-29-35L-30-28', 'rgba(255,255,255,.5)', 2);
      },
      stiff: true,
      hair: (c) => {
        curl(c, '#3a3450', 'M-16-54Q-17-73 0-73Q17-73 16-54Z');
        box(c, -17, -57, 34, 5, 2, '#dc3a35');
        box(c, -15, -53, 30, 11, 2, INK, false);
      },
    }),
  ],
  copier: [
    66,
    66,
    (c, f) => {
      legs(c, 14, f, 9);
      /* Paper tray with finished copies */
      poly(
        c,
        [
          [22, -24],
          [32, -28],
          [32, -22],
          [22, -17],
        ],
        '#fff',
      );
      box(c, -23, -47, 46, 39, 4, '#cfd6de');
      box(c, 13, -45, 8, 35, 2, '#a9b3bf', false);
      box(c, -18, -18, 28, 7, 2, '#8c98a6');
      /* open lid with the light underneath */
      box(c, -25, -52, 50, 7, 2, '#8ff0a8');
      c.save();
      c.translate(-24, -53);
      c.rotate(-0.12 - f * 0.03);
      box(c, 0, -7, 50, 7, 3, '#5b6488');
      trace(c, 'M4-4.5L30-4.5', 'rgba(255,255,255,.4)', 1.6);
      c.restore();
      dot(c, 17, -40, 2.2, '#dc3a35');
      dot(c, 17, -33, 2.2, '#5cae5a');
      /* Vents, keys and paper edge */
      trace(c, 'M15-27l5 0M15-24l5 0M15-21l5 0M-15-14.5L7-14.5M24-23l6-3');
      trace(c, 'M-22-49.5L6-49.5', SHINE, 2);
      trace(c, 'M-20-43L-20-14', 'rgba(255,255,255,.45)', 2);
      eyes(c, -4, -32, 8, 5);
      line(
        c,
        [
          [-9, -22],
          [1, -22],
        ],
        2.5,
      );
    },
  ],
  /* Canteen: counterparts of the enemies from the office */
  pea: [
    42,
    42,
    (c, f) => {
      legs(c, 6, f);
      dot(c, 0, -21, 14.5, '#7cc04b', true);
      dot(c, -6, -29, 3.2, '#b5e48a');
      line(
        c,
        [
          [1, -35],
          [3, -40],
          [8, -40],
        ],
        3,
        '#3f7a2c',
      );
      /* Shine, seam and speckles */
      trace(c, 'M-10-25Q-9-31-3-33', 'rgba(255,255,255,0.6)', 2.2);
      trace(c, 'M9-12Q13-18 12-24', 'rgba(30,70,20,.4)');
      for (const [x, y] of [
        [-9, -14],
        [8, -30],
        [4, -9.5],
      ] as const)
        dot(c, x, y, 1.1, '#5d9a34');
      eyes(c, 0, -23, 6, 4.4);
      line(
        c,
        [
          [-4, -12],
          [0, -14],
          [4, -12],
        ],
        2.5,
      );
    },
  ],
  fly: [
    68,
    50,
    (c, f) => {
      const w = f * 9;
      for (const s of [-1, 1]) {
        c.save();
        c.translate(s * 11, -29);
        c.rotate(s * (-0.45 - w * 0.05));
        dot(c, s * 9, 0, 13, '#d5ecf5', true, 7);
        trace(
          c,
          `M${s * 1} 0L${s * 18}-2M${s * 6}-1L${s * 14} 4M${s * 6}-1L${s * 14}-5`,
          'rgba(61,110,140,.5)',
          1.2,
        );
        c.restore();
        for (const x of [5, 11])
          line(
            c,
            [
              [s * x, -13],
              [s * (x + 3), -5],
            ],
            2.5,
          );
      }
      dot(c, 0, -20, 14, '#4d5670', true, 11);
      line(
        c,
        [
          [-6, -12],
          [6, -12],
        ],
        2.5,
        '#8893b3',
      );
      trace(c, 'M-9-17L9-17M-8-14.5L8-14.5', 'rgba(143,199,234,.4)', 1.4);
      for (const s of [-1, 1]) {
        dot(c, s * 8, -27, 7.5, '#dc3a35', true);
        trace(c, `M${s * 8 - 5}-30.5l2.5-2`, SHINE, 1.8);
        eye(c, s * 7.5, -26, 4.4, s * 6.5, -25.5, 2);
        line(
          c,
          [
            [s * 15, -35],
            [s * 4, -31],
          ],
          3,
        );
      }
    },
  ],
  tureen: [
    60,
    64,
    (c, f) => {
      legs(c, 9, f, 9);
      for (const s of [-1, 1]) dot(c, s * 21, -29, 5, '#d9d2e2', true, 6);
      curl(c, '#fbf6e9', 'M-21-38L21-38Q22-9 8-8L-8-8Q-22-9-21-38Z');
      line(
        c,
        [
          [-17, -16],
          [17, -16],
        ],
        3,
        '#5b8fb0',
      );
      /* Soup runs over the rim */
      curl(
        c,
        '#8fae3c',
        'M-20-38L20-38Q19-29 14-33Q10-22 6-32Q-1-28-6-33Q-13-24-14-33Q-19-30-20-38Z',
      );
      c.save();
      c.translate(0, -39 - Math.abs(f) * 3);
      c.rotate(f * 0.08);
      curl(c, '#fbf6e9', 'M-23 0Q-20-15 0-15Q20-15 23 0Z');
      trace(c, 'M-17-3Q-15-10-6-12', 'rgba(255,255,255,0.95)', 2);
      trace(c, 'M-19-3L19-3', '#5b8fb0', 1.8);
      dot(c, 0, -17, 4, '#5b8fb0', true);
      c.restore();
      /* Glaze, scattered flowers and herbs */
      trace(c, 'M-16-30L-13-17', 'rgba(255,255,255,0.9)', 2.4);
      trace(c, 'M-14-12L14-12', 'rgba(91,143,176,.6)');
      for (const [x, y] of [
        [-10, -35],
        [2, -34.5],
        [11, -35.5],
      ] as const)
        dot(c, x, y, 1.2, '#ff8a3c');
      eyes(c, 0, -24, 8, 4.8);
    },
  ],
  microwave: [
    64,
    56,
    (c, f) => {
      legs(c, 13, f, 9);
      box(c, -25, -44, 50, 36, 5, '#dfe4ea');
      box(c, -21, -40, 32, 28, 4, '#ffcf6b');
      /* Reflection in the window, clock and buttons */
      trace(c, 'M-17-23L-8-37M-14-19L-9-27', 'rgba(255,255,255,0.55)', 2.6);
      trace(c, 'M16-37l1.5 0M19.5-37l1 0', '#2f8f6b', 1.6);
      trace(c, 'M-21-10l28 0M-22-42l24 0', 'rgba(255,255,255,0.8)', 1.4);
      for (const y of [-29, -23]) dot(c, 14.5, y, 1.2, '#8c98a6');
      eyes(c, -5, -28, 7, 4.6);
      line(
        c,
        [
          [-10, -17],
          [0, -17],
        ],
        2.5,
      );
      box(c, 14, -40, 8, 6, 1, '#8ff0a8', false);
      for (const y of [-29, -23]) dot(c, 18, y, 2, '#5b6488');
      dot(c, 18, -15, 3.4, '#dc3a35', true);
    },
  ],
  gateau: [
    64,
    70,
    (c, f) => {
      legs(c, 9, f, 10);
      box(c, -23, -40, 46, 32, 5, '#d79a63');
      box(c, -23, -20, 46, 5, 0, '#fff', false);
      box(c, -23, -40, 46, 32, 5, 'transparent');
      curl(
        c,
        '#ff9dae',
        'M-24-37Q-25-49-16-49L16-49Q25-49 24-37Q20-29 15-37Q10-31 5-37Q0-30-5-37Q-10-31-15-37Q-20-29-24-37Z',
      );
      for (const x of [-14, 0, 14]) dot(c, x, -52, 5, '#dc3a35', true);
      /* Crumb, sprinkles and shine on icing and cherries */
      trace(
        c,
        'M-19-11l3 0M-12-12.5l2 0M10-11.5l3 0M17-12.5l2 0M-20-25l2 0M18-25l2 0',
        'rgba(110,60,24,.6)',
        1.8,
      );
      trace(c, 'M-18-45L-6-45', 'rgba(255,255,255,0.75)', 2.4);
      trace(c, 'M-9-41l2 1M8-45l2-1M16-42l1 2', '#5b8fb0', 1.8);
      trace(c, 'M3-44l2 1M-18-41l1 2M12-41l-2 1', '#fff6c0', 1.8);
      trace(c, 'M-16-54l1-1M-2-54l1-1M12-54l1-1', SHINE, 1.8);
      eyes(c, 0, -28, 8, 5);
      curl(c, INK, 'M-11-17L11-17L7-10L3.5-14L0-10L-3.5-14L-7-10Z');
    },
  ],
  slice: [
    36,
    40,
    (c, f) => {
      legs(c, 5, f, 6);
      poly(
        c,
        [
          [-12, -24],
          [12, -28],
          [12, -6],
          [-12, -6],
        ],
        '#d79a63',
      );
      line(
        c,
        [
          [-10, -11],
          [10, -11],
        ],
        3,
        '#fff',
      );
      poly(
        c,
        [
          [-13, -23],
          [12, -32],
          [13, -24],
          [-12, -18],
        ],
        '#ff9dae',
      );
      dot(c, 5, -33, 3.6, '#dc3a35', true);
      trace(c, 'M-9-8l2 0M-2-8l2 0M6-8l2 0', 'rgba(110,60,24,.6)', 1.6);
      trace(c, 'M-8-22L3-26', 'rgba(255,255,255,0.6)', 1.8);
      eyes(c, 1, -16, 5, 3.4, 0);
    },
  ],
  menu: [
    54,
    64,
    (c, f) => {
      legs(c, 8, f, 9);
      box(c, -20, -54, 40, 46, 3, '#9a6238');
      box(c, -16, -50, 32, 38, 1, '#2f4a40');
      line(
        c,
        [
          [-8, -45],
          [8, -45],
        ],
        2.5,
        '#ffd94a',
      );
      /* Wood grain, hooks and chalk */
      trace(c, 'M-18-40l0 14M18-36l0 14M-10-10l14 0', 'rgba(70,36,14,.5)');
      trace(c, 'M-13-13L10-13M9-28L13-26', 'rgba(255,255,255,0.18)', 3);
      trace(c, 'M-12-41l3 0M9-41l3 0', '#ff9dae', 1.8);
      eyes(c, 0, -34, 8, 5);
      for (const [y, w] of [
        [-24, 9],
        [-19, 5],
      ] as const) {
        line(
          c,
          [
            [-12, y],
            [-12 + w, y],
          ],
          2,
          '#fff',
        );
        line(
          c,
          [
            [8, y],
            [12, y],
          ],
          2,
          '#ffd94a',
        );
      }
      line(
        c,
        [
          [-5, -16],
          [0, -18],
          [5, -16],
        ],
        2.5,
        '#fff',
      );
    },
  ],
  cutlery: [
    80,
    82,
    person({
      shirt: '#fbf6e9',
      dim: '#d8cfba',
      legs: '#5b6488',
      skin: '#e0b48f',
      back: (c) => {
        /* Fork and spoon stick out of the bag */
        line(
          c,
          [
            [-27, -36],
            [-31, -58],
          ],
          6,
        );
        line(
          c,
          [
            [-27, -36],
            [-31, -58],
          ],
          2.6,
          '#d5dce5',
        );
        for (const x of [-36, -32, -28])
          line(
            c,
            [
              [x, -66],
              [x + 1.5, -57],
            ],
            3.2,
            '#8c98a6',
          );
        line(
          c,
          [
            [-20, -36],
            [-20, -56],
          ],
          6,
        );
        line(
          c,
          [
            [-20, -36],
            [-20, -56],
          ],
          2.6,
          '#d5dce5',
        );
        dot(c, -20, -60, 4.5, '#d5dce5', true, 6);
        curl(c, '#5b8fb0', 'M-14-41Q-22-46-28-41Q-38-28-32-17Q-20-10-12-17Z');
        line(
          c,
          [
            [-28, -39],
            [-15, -39],
          ],
          3.5,
          '#ffd94a',
        );
      },
      front: (c) => {
        for (const y of [-32, -25, -18]) box(c, -12, y, 24, 3.5, 0, '#5b8fb0', false);
      },
      detail: (c) => {
        trace(c, 'M-28-31Q-24-26-26-20M-20-33Q-17-27-19-20');
        trace(c, 'M-29-35L-30-28', 'rgba(255,255,255,0.5)', 2);
        trace(c, 'M-32-56l-1-4M-21.5-62l0-2', SHINE, 1.4);
      },
      stiff: true,
      hair: (c) => {
        curl(c, '#5b8fb0', 'M-16-54Q-17-73 0-73Q17-73 16-54Z');
        box(c, -17, -57, 34, 5, 2, '#ffd94a');
        box(c, -15, -53, 30, 11, 2, INK, false);
      },
    }),
  ],
  waffle: [
    78,
    68,
    (c, f) => {
      legs(c, 13, f, 9);
      box(c, -24, -31, 48, 23, 8, '#5b6488');
      line(
        c,
        [
          [24, -24],
          [31, -24],
        ],
        7,
      );
      /* Drops of batter, dial and shine */
      dot(c, -16, -29, 2, '#e9b257', false, 3);
      dot(c, 14, -28.5, 1.8, '#e9b257', false, 4);
      trace(c, 'M-19-27L-19-15', 'rgba(255,255,255,0.35)', 2.2);
      dot(c, 18, -13, 2.4, '#dc3a35');
      eyes(c, 0, -21, 9, 5);
      line(
        c,
        [
          [-5, -12],
          [5, -12],
        ],
        2.5,
      );
      box(c, -21, -38, 42, 8, 3, '#e9b257');
      for (const x of [-12, -4, 4, 12])
        line(
          c,
          [
            [x, -36],
            [x, -32],
          ],
          2,
          '#a9702a',
        );
      /* open lid with waffle pattern */
      c.save();
      c.translate(-23, -39);
      c.rotate(-0.16 - f * 0.03);
      box(c, 0, -15, 47, 14, 6, '#7a84ac');
      box(c, 5, -5, 37, 5, 1, '#3a3450', false);
      trace(c, 'M7-11.5L28-11.5', 'rgba(255,255,255,0.4)', 1.8);
      trace(c, 'M10-4.5l0 3.6M17-4.5l0 3.6M24-4.5l0 3.6M31-4.5l0 3.6', '#7a6a90', 1.6);
      dot(c, 38, -9, 2.4, '#ff5a4d');
      c.restore();
    },
  ],
  printer: [
    150,
    140,
    (c, f) => {
      legs(c, 34, f, 14);
      poly(
        c,
        [
          [-30, -94],
          [26, -98],
          [32, -126],
          [-24, -124],
        ],
        '#fff',
      );
      line(
        c,
        [
          [-18, -114],
          [20, -117],
        ],
        3,
        '#8c8494',
      );
      line(
        c,
        [
          [-20, -106],
          [12, -108],
        ],
        3,
        '#8c8494',
      );
      box(c, -58, -96, 116, 84, 10, '#d9d4c8');
      box(c, 30, -93, 25, 78, 8, '#b4ad9e', false);
      box(c, -50, -90, 38, 15, 4, '#3e7f55');
      line(
        c,
        [
          [-44, -82],
          [-20, -82],
        ],
        3,
        '#c9f5a8',
      );
      dot(c, 42, -82, 6, '#dc3a35', true);
      /* Vents, buttons, screws, joints and shine */
      trace(
        c,
        'M34-66l16 0M34-61l16 0M34-56l16 0M34-51l16 0M34-46l16 0M-54-70L-24-70M-54-18L26-18',
        undefined,
        2,
      );
      trace(c, 'M-52-87L-52-26M-48-93.5L10-93.5', 'rgba(255,255,255,.55)', 3);
      trace(c, 'M-46-85.5l12 0', SHINE, 2);
      for (const [x, col] of [
        [-6, '#5cae5a'],
        [6, '#ffd94a'],
        [18, '#8c98a6'],
      ] as const)
        box(c, x - 4, -86, 8, 7, 2, col);
      for (const [x, y] of [
        [-52, -90],
        [-52, -19],
        [50, -21],
        [50, -72],
      ] as const)
        dot(c, x, y, 1.8, '#8c8494');
      trace(c, 'M39.5-84.5l2-1.5', SHINE, 2.4);
      eyes(c, 0, -58, 18, 11);
      box(c, -42, -39, 84, 17, 4, INK);
      poly(
        c,
        [
          [-34, -31],
          [34, -31],
          [38 + f * 3, -8],
          [20, -12],
          [4, -6],
          [-14, -12],
          [-38, -7],
        ],
        '#fff',
      );
      /* Lines on the crumpled printout */
      trace(c, 'M-26-26L22-26M-28-20.5L10-20.5M-20-16L-8-22M20-16L27-24', undefined, 2);
    },
  ],
  meeting: [
    220,
    140,
    (c, f) => {
      for (const x of [-74, 74]) {
        box(c, x - 15, -104, 30, 46, 9, '#4b4562');
        const far = stride(-Math.sign(x), f, 4, 5);
        trace(c, `M${x - 8}-94l16 0M${x - 8}-88l16 0`, 'rgba(255,255,255,.2)', 2);
        line(
          c,
          [
            [x, -30],
            [x + far[0], -3 + far[1]],
          ],
          7,
        );
      }
      box(c, -96, -66, 192, 46, 20, '#a0623a');
      box(c, -90, -32, 180, 12, 8, '#7b4527', false);
      /* Wood grain and shine of the tabletop */
      trace(
        c,
        'M-84-54Q-70-58-58-52M-86-46Q-74-49-62-44M62-52Q74-58 86-52M58-42Q72-47 88-43M-78-37Q-60-40-44-37M46-37Q60-40 76-37',
        undefined,
        2,
      );
      trace(c, 'M-78-62L-20-62M-12-62L-2-62', 'rgba(255,255,255,.45)', 3);
      for (const s of [-1, 1]) {
        const [x, y] = stride(s, f, 4, 5);
        line(
          c,
          [
            [s * 50, -20],
            [s * 54 + x, -2 + y],
          ],
          8,
        );
      }
      (
        [
          [-62, -78, 9],
          [-30, -86, 11],
          [4, -80, 9],
          [36, -88, 12],
          [68, -78, 8],
        ] as const
      ).forEach((q) => {
        line(
          c,
          [
            [q[0], q[1]],
            [q[0], -58],
          ],
          5,
        );
        eye(c, q[0], q[1], q[2], q[0] + f * 2, q[1] + 2, q[2] * 0.45);
      });
      c.beginPath();
      c.moveTo(-54, -52);
      c.lineTo(54, -52);
      c.quadraticCurveTo(0, -14, -54, -52);
      c.fillStyle = INK;
      c.fill();
      for (let i = -3; i < 4; i++)
        poly(
          c,
          [
            [i * 14 - 6, -52],
            [i * 14 + 6, -52],
            [i * 14, -43],
          ],
          '#fff',
          false,
        );
    },
  ],
  update: [
    180,
    156,
    (c, f) => {
      for (const x of [-44, -16, 16, 44]) {
        c.save();
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(x, -26);
        c.quadraticCurveTo(x + f * 8, -14, x - f * 5, -4);
        c.stroke();
        c.restore();
      }
      box(c, -76, -140, 152, 116, 8, '#e9eef7');
      box(c, -76, -140, 152, 24, 8, '#3d6fd1');
      box(c, -73, -122, 146, 8, 0, '#3d6fd1', false);
      line(
        c,
        [
          [-76, -114],
          [76, -114],
        ],
        3,
      );
      line(
        c,
        [
          [-66, -128],
          [-14, -128],
        ],
        4,
        '#fff',
      );
      for (const [x, q] of [
        [36, '#cbd3dd'],
        [56, '#8c8494'],
      ] as const)
        box(c, x - 7, -135, 14, 14, 2, q);
      line(
        c,
        [
          [52, -132],
          [60, -124],
        ],
        2,
        '#cbd3dd',
      );
      line(
        c,
        [
          [60, -132],
          [52, -124],
        ],
        2,
        '#cbd3dd',
      );
      /* Frame, notice and light edge */
      trace(
        c,
        'M-68-107l26 0M-68-100l16 0M44-107l24 0M54-100l14 0M-68-70l14 0M54-70l14 0',
        '#a9b6cc',
        3,
      );
      trace(c, 'M-70-134l44 0', 'rgba(255,255,255,0.45)', 2);
      trace(c, 'M-71-108L-71-32', 'rgba(255,255,255,0.8)', 3);
      eyes(c, 0, -86, 22, 13);
      box(c, -60, -60, 120, 22, 5, INK);
      trace(c, 'M-54-34l28 0M-20-34l10 0M16-34l38 0', '#a9b6cc', 3);
      trace(c, 'M-55-55.5l110 0', 'rgba(255,255,255,0.18)', 2);
    },
  ],
  cabinet: [
    130,
    166,
    (c, f) => {
      for (const s of [-1, 1]) {
        /* loose cables as arms */
        for (const [w, q] of [
          [9, INK],
          [4.5, s < 0 ? '#dc3a35' : '#ffd94a'],
        ] as const) {
          c.save();
          c.lineWidth = w;
          c.strokeStyle = q;
          c.beginPath();
          c.moveTo(s * 44, -92);
          c.quadraticCurveTo(s * 62, -76, s * 54, -48 + s * f * 5);
          c.stroke();
          c.restore();
        }
      }
      legs(c, 28, f, 14);
      box(c, -46, -158, 92, 146, 7, '#474d6b');
      box(c, 30, -155, 14, 140, 5, '#363b56', false);
      box(c, -38, -150, 68, 128, 4, '#1d2033');
      for (const y of [-145, -132, -54, -41])
        box(c, -33, y, 58, 9, 2, y === -132 || y === -41 ? '#565d80' : '#363b56', false);
      for (let i = 0; i < 4; i++) {
        dot(c, -27 + i * 8, -140.5, 2.4, i % 2 ? '#8ff0a8' : '#ffd94a');
        dot(c, -27 + i * 8, -36.5, 2.4, i % 2 === (f > 0 ? 1 : 0) ? '#8ff0a8' : '#dc3a35');
      }
      /* Slots, screws, door handle and stickers */
      trace(
        c,
        'M34-90l7 0M34-84l7 0M34-78l7 0M34-72l7 0M34-66l7 0M34-60l7 0',
        'rgba(255,255,255,0.28)',
        2.2,
      );
      trace(
        c,
        'M6-140.5l14 0M-28-127.5l30 0M8-127.5l12 0M-28-49.5l24 0M6-49.5l14 0M6-36.5l14 0',
        'rgba(255,255,255,0.3)',
        2,
      );
      trace(c, 'M-42-150L-42-24', 'rgba(255,255,255,0.3)', 3);
      for (const y of [-152, -18]) dot(c, 37, y, 1.8, '#8087a8');
      box(c, 33, -52, 8, 22, 2, '#8087a8');
      trace(c, 'M-32-32l10 0M-18-32l8 0', '#6fd0ff', 2);
      eyes(c, -4, -102, 16, 11);
      poly(
        c,
        [
          [-28, -76],
          [-16, -68],
          [-8, -76],
          [0, -68],
          [8, -76],
          [20, -68],
          [20, -60],
          [-28, -60],
        ],
        '#dc3a35',
      );
      /* Smoke and lightning on the roof */
      poly(
        c,
        [
          [36, -132],
          [48, -132],
          [43, -120],
          [52, -120],
          [36, -100],
          [40, -114],
          [32, -114],
        ],
        '#ffd94a',
      );
    },
  ],
  hacker: [
    120,
    146,
    (c, f) => {
      for (const s of [-1, 1]) {
        const [x, y] = stride(s, f, 5, 6);
        line(
          c,
          [
            [s * 13, -32],
            [s * 15 + x, -6 + y],
          ],
          17,
        );
        line(
          c,
          [
            [s * 13, -32],
            [s * 15 + x, -6 + y],
          ],
          11,
          '#35588a',
        );
        line(
          c,
          [
            [s * 15 + x - 8, -4 + y],
            [s * 15 + x + 8, -4 + y],
          ],
          8,
        );
      }
      curl(c, '#5b4a80', 'M-34-88Q-46-40-32-24L32-24Q46-40 34-88Z');
      /* Front pocket and folds */
      trace(
        c,
        'M-22-40Q-24-34-22-28M22-40Q24-34 22-28M-30-70Q-34-60-33-50M30-70Q34-60 33-50',
        'rgba(20,10,44,.45)',
        2.4,
      );
      /* Hood, with only a dark face with eyes inside */
      curl(c, '#5b4a80', 'M-36-86Q-46-140 0-142Q46-140 36-86Q0-70-36-86Z');
      curl(c, '#17151f', 'M-25-90Q-31-128 0-129Q31-128 25-90Q0-79-25-90Z');
      trace(c, 'M-30-100Q-32-128-10-135M-31-88L-31-92', 'rgba(255,255,255,0.32)', 3.4);
      trace(c, 'M29-92Q35-124 12-136', 'rgba(20,10,44,.4)', 2.4);
      eyes(c, 0, -105, 11, 8);
      c.save();
      c.lineWidth = 2.5;
      c.strokeStyle = '#8ff0a8';
      c.beginPath();
      c.moveTo(-8, -91);
      c.quadraticCurveTo(2, -85, 10, -93);
      c.stroke();
      c.restore();
      for (const s of [-1, 1]) {
        line(
          c,
          [
            [s * 34, -76],
            [s * 42, -52],
            [s * 26, -40 + s * f * 2],
          ],
          17,
        );
        line(
          c,
          [
            [s * 34, -76],
            [s * 42, -52],
            [s * 26, -40 + s * f * 2],
          ],
          11,
          '#6d5a96',
        );
      }
      /* Laptop, the lid faces forwards */
      box(c, -27, -64, 54, 33, 4, '#cbd3dd');
      box(c, -33, -33, 66, 7, 3, '#8c8494');
      line(
        c,
        [
          [-9, -54],
          [-1, -48],
          [-9, -42],
        ],
        3.5,
        '#2f9e5b',
      );
      line(
        c,
        [
          [2, -41],
          [11, -41],
        ],
        3.5,
        '#2f9e5b',
      );
      /* Drawstrings, stickers and keys */
      trace(c, 'M-10-76L-12-66M10-76L12-66', '#e6def5', 2.4);
      dot(c, 18, -56, 4.5, '#dc3a35');
      box(c, 14, -48, 8, 5, 1, '#ffd94a', false);
      trace(c, 'M-28-29.5l56 0', 'rgba(255,255,255,0.45)', 2);
      trace(c, 'M-22-61l30 0', SHINE, 2);
    },
  ],
  bit: [
    30,
    28,
    (c) => {
      box(c, -12, -24, 24, 20, 4, '#17151f');
      c.save();
      c.lineWidth = 3;
      c.strokeStyle = '#8ff0a8';
      c.beginPath();
      c.ellipse(-5, -14, 3, 5, 0, 0, TAU);
      c.moveTo(3, -17);
      c.lineTo(6, -19);
      c.lineTo(6, -9);
      c.stroke();
      c.restore();
      trace(c, 'M-9-21H6', 'rgba(143,240,168,.45)', 1.4);
    },
  ],
  report: [
    58,
    70,
    (c, f) => {
      legs(c, 9, f, 10);
      /* thick stack of paper, bound with a spiral */
      for (const [x, y] of [
        [4, -57],
        [2, -59],
      ] as const)
        box(c, -20 + x, y, 40, 49, 2, '#dfe6ee');
      box(c, -20, -62, 40, 52, 3, '#fff');
      box(c, -20, -62, 40, 11, 3, '#8fb4d8');
      line(
        c,
        [
          [-9, -56.5],
          [13, -56.5],
        ],
        2.6,
        '#fff',
      );
      for (let y = -56; y < -12; y += 8) {
        dot(c, -15, y, 1.8, INK);
        trace(c, `M-15 ${y}q-10 -4-8 1`, '#5b6488', 2);
      }
      for (const [y, w] of [
        [-23, 21],
        [-18, 14],
      ] as const)
        line(
          c,
          [
            [-7, y],
            [-7 + w, y],
          ],
          2,
          '#a8a2b0',
        );
      /* Coffee ring */
      c.save();
      c.strokeStyle = 'rgba(155,95,50,.5)';
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(11, -18, 6, 0.4, 5.6);
      c.stroke();
      c.restore();
      eyes(c, 3, -38, 7.5, 5.5, 0);
      trace(c, 'M-1-28.5q4-3 8 0', INK, 2.2);
    },
  ],
  racer: [
    76,
    84,
    (c, f) => {
      const racer = person({
        shirt: '#f0c14a',
        dim: '#d19f2c',
        legs: '#4b5672',
        skin: '#b9cfae',
        front: (c) => {
          dot(c, -1, -26, 6.5, '#fff', true);
          line(
            c,
            [
              [-1, -29],
              [-1, -23],
            ],
            2.6,
          );
        },
        hair: (c) => curl(c, '#dc3a35', 'M-17-49Q-20-71 1-71Q21-71 17-53L-16-54Z'),
        top: (c) => {
          /* Helmet with a stripe and strap */
          box(c, -4, -71, 7, 15, 2, '#fff', false);
          line(
            c,
            [
              [-15, -46],
              [-9, -38],
            ],
            2.4,
          );
        },
      });
      dot(c, 0, -5, 4.5, '#fbf6e9', true);
      for (const x of [-18, 18]) {
        line(
          c,
          [
            [0, -14],
            [x, -7],
          ],
          5,
        );
        dot(c, x, -5, 4.5, '#fbf6e9', true);
      }
      box(c, -27, -56, 10, 34, 5, '#3d8ac4');
      moved(c, 0, -8, () => racer(c, f));
      box(c, -21, -26, 40, 11, 5, '#3d8ac4');
      box(c, -17, -19, 32, 3.5, 2, '#2b6796', false);
    },
  ],
  auditor: [
    62,
    76,
    person({
      shirt: '#6b6659',
      dim: '#545045',
      legs: '#3f3b35',
      skin: '#b9cfae',
      bags: '#8ba381',
      front: (c) => {
        poly(
          c,
          [
            [-5, -37],
            [5, -37],
            [0, -26],
          ],
          '#fff',
        );
        line(
          c,
          [
            [0, -35],
            [0, -24],
          ],
          3.4,
          '#7b1f2c',
        );
      },
      detail: (c) => trace(c, 'M-6-36L-1-23M6-36L2-24M-9-20h5', 'rgba(255,255,255,.35)', 1.6),
      stiff: true,
      hair: (c) => {
        curl(c, '#8d8790', 'M-17-47Q-20-66-6-67Q-13-60-12-49Z');
        curl(c, '#8d8790', 'M17-47Q20-66 6-67Q13-60 12-51Z');
      },
      top: (c) => {
        /* narrow reading glasses and a green eyeshade */
        c.save();
        c.lineWidth = 2.4;
        c.strokeStyle = '#c9a24a';
        for (const x of [-9, 3]) c.strokeRect(x, -50, 10, 6);
        c.restore();
        curl(c, '#2f9e5b', 'M-16-56Q2-64 19-55Q21-52 17-52Q2-58-14-52Z');
      },
    }),
  ],
  council: [
    64,
    78,
    person({
      shirt: '#dc3a35',
      dim: '#b52a2a',
      legs: '#3f4a63',
      skin: '#b9cfae',
      wide: 2,
      front: (c) => {
        /* Rulebook under the arm and a badge */
        box(c, 11, -34, 15, 19, 2, '#3d6fd0');
        box(c, 14, -31, 9, 5, 1, '#fff', false);
        dot(c, -7, -29, 4, '#ffd94a', true);
      },
      detail: (c) => trace(c, 'M0-36L0-16M-9-20h5', 'rgba(255,255,255,.35)', 1.6),
      hair: (c) => curl(c, '#5b4a3a', 'M-17-48Q-21-70 0-71Q21-70 16-50Q12-61 0-60Q-12-61-17-48Z'),
      top: (c) => curl(c, '#5b4a3a', 'M-8-42Q2-47 12-42Q11-36 2-37Q-7-36-8-42Z'),
    }),
  ],
  birthday: [
    66,
    94,
    person({
      shirt: '#e889b0',
      dim: '#c96a93',
      legs: '#4b5672',
      skin: '#b9cfae',
      front: (c) => {
        /* Plate with a piece of cake */
        dot(c, 20, -20, 10, '#fff', true, 3.6);
        poly(
          c,
          [
            [13, -22],
            [27, -22],
            [25, -31],
            [15, -31],
          ],
          '#e0a35c',
        );
        box(c, 14, -34, 12, 5, 2, '#ff9dae');
      },
      detail: (c) => {
        for (const [x, y, q] of [
          [-7, -30, '#ffd94a'],
          [-2, -22, '#6fd0ff'],
          [4, -31, '#fff'],
          [-8, -19, '#fff'],
        ] as const)
          dot(c, x, y, 1.7, q);
      },
      hair: (c) => {
        curl(c, '#c9843a', 'M-17-42Q-23-69 0-70Q23-69 17-44Q15-58 2-59Q-13-60-12-43Z');
      },
      top: (c) => {
        poly(
          c,
          [
            [-9, -66],
            [9, -67],
            [2, -87],
          ],
          '#6fd0ff',
        );
        trace(c, 'M-6-70L7-73M-3-77L5-79', '#fff', 2.4);
        dot(c, 2, -87, 3.6, '#ffd94a', true);
      },
    }),
  ],
  sysadmin: [
    64,
    78,
    person({
      shirt: '#2f3a52',
      dim: '#222b3f',
      legs: '#5b6488',
      skin: '#b9cfae',
      bags: '#8ba381',
      front: (c) => {
        /* Roll of barrier tape */
        dot(c, 20, -24, 9, '#ffd94a', true);
        dot(c, 20, -24, 3.4, INK);
        trace(c, 'M14-30l4 4M26-18l-4-4M26-30l-3 3M14-18l3-3', INK, 2.4);
        box(c, -8, -32, 12, 8, 2, '#1d2433', false);
        trace(c, 'M-6-28l2 1.6M-2-26l4 0', '#8ff0a8', 1.6);
      },
      hair: (c) => {
        curl(c, '#4b3a35', 'M-18-34Q-24-69 0-70Q23-69 18-36Q13-44 14-56Q2-61-11-57Q-12-44-18-34Z');
      },
      top: (c) => {
        curl(c, '#4b3a35', 'M-9-42Q2-46 13-42Q13-31 2-30Q-8-31-9-42Z');
        line(
          c,
          [
            [-1, -39],
            [6, -39],
          ],
          2,
          '#fff',
        );
      },
    }),
  ],
  queuejumper: [
    64,
    78,
    person({
      shirt: '#5cae5a',
      dim: '#458f45',
      legs: '#5b4a3a',
      skin: '#b9cfae',
      wide: 3,
      front: (c) => {
        /* holds the empty tray in front like a ram */
        box(c, 13, -36, 9, 25, 3, '#5b8fb0');
        dot(c, -6, -27, 3, '#a9c653');
      },
      detail: (c) => trace(c, 'M17.5-33l0 18', 'rgba(255,255,255,.5)', 1.6),
      hair: (c) =>
        curl(c, '#2b2430', 'M-17-51Q-19-69-6-69L-2-74L3-69L9-73L11-67Q19-64 16-54Q2-61-17-51Z'),
      top: (c) => {
        for (const s of [
          [
            [-10, -56],
            [0, -52],
          ],
          [
            [14, -56],
            [5, -52],
          ],
        ] as const)
          line(c, s, 3);
      },
    }),
  ],
  fileshield: [
    56,
    46,
    (c) => {
      for (const [x, y, q, d] of [
        [-25, 0, '#3d6fd0', '#2f56a8'],
        [-8, -3, '#5cae5a', '#458f45'],
        [9, 0, '#dc3a35', '#b52a2a'],
      ] as const) {
        box(c, x, -39 + y, 16, 37, 2, q);
        box(c, x + 11, -37 + y, 4, 33, 1, d, false);
        box(c, x + 3, -34 + y, 7, 11, 1, '#fff', false);
        dot(c, x + 7, -11 + y, 3, INK);
      }
    },
  ],
  cakeplate: [
    46,
    38,
    (c) => {
      dot(c, 0, -7, 19, '#fff', true, 6);
      poly(
        c,
        [
          [-13, -10],
          [14, -10],
          [12, -23],
          [-11, -23],
        ],
        '#e0a35c',
      );
      box(c, -13, -28, 27, 8, 3, '#ff9dae');
      trace(c, 'M-11-16.5h23', '#fbf6e9', 3);
      dot(c, 1, -31, 3.6, '#dc3a35', true);
    },
  ],
  /* Sign of everyone who is covered by the works council */
  paragraph: [
    24,
    26,
    (c) => {
      curl(c, '#6fd0ff', 'M-9-23Q0-20 9-23Q11-8 0-2Q-11-8-9-23Z');
      trace(
        c,
        'M3-17.5Q0-20-2.5-17.5Q-3-15 0-14Q4-12.5 3-10.5Q0-9-2-11M2.5-9.5Q3-6-.5-6Q-2.5-6-3-7.5',
        INK,
        2,
      );
    },
  ],
  error: [
    46,
    46,
    (c, f) => {
      legs(c, 7, f, 8);
      box(c, -17, -38, 34, 31, 3, '#fff');
      box(c, -17, -38, 34, 10, 3, '#dc3a35');
      line(
        c,
        [
          [8, -36],
          [13, -31],
        ],
        2,
        '#fff',
      );
      line(
        c,
        [
          [13, -36],
          [8, -31],
        ],
        2,
        '#fff',
      );
      /* Title, lines of text and shine */
      trace(c, 'M-13-33.5l12 0', 'rgba(255,255,255,0.75)', 2);
      trace(c, 'M-13-26l5 0M9-26l4 0M-13-9.5l3 0M10-9.5l3 0');
      eyes(c, 0, -20, 7, 4.4);
      line(
        c,
        [
          [-5, -11],
          [5, -11],
        ],
        2.5,
      );
    },
  ],
  /* Data packet: box of zeros and ones with wings */
  packet: [
    64,
    48,
    (c, f) => {
      const w = f * 9;
      for (const s of [-1, 1])
        poly(
          c,
          [
            [s * 15, -22],
            [s * 28, -32 - w],
            [s * 27, -22 - w * 0.4],
            [s * 24, -18],
          ],
          '#8fe3ff',
        );
      poly(
        c,
        [
          [-16, -31],
          [-10, -40],
          [20, -40],
          [15, -31],
        ],
        '#a8c4ff',
      );
      poly(
        c,
        [
          [15, -31],
          [20, -40],
          [20, -16],
          [15, -8],
        ],
        '#2c4f9e',
      );
      box(c, -16, -31, 31, 23, 2, '#4f7fe0');
      /* Tape, edges and shine */
      trace(c, 'M-5-31L1-40M2-31L8-40', '#7fa4f5', 2.2);
      trace(c, 'M17.5-33L17.5-14', 'rgba(255,255,255,0.35)', 1.6);
      trace(c, 'M-13-28l4 0', SHINE, 2);
      trace(c, 'M-24-27l-4-3M24-27l4-3');
      eyes(c, -1, -23, 7, 4.4);
      /* 1 0 1 */
      for (const x of [-9, 8])
        line(
          c,
          [
            [x, -15.5],
            [x, -11.5],
          ],
          2.2,
          '#fff',
        );
      c.save();
      c.lineWidth = 2;
      c.strokeStyle = '#fff';
      c.beginPath();
      c.ellipse(-0.5, -13.5, 2.4, 2.2, 0, 0, TAU);
      c.stroke();
      c.restore();
    },
  ],
  /* Hard drive: platter and actuator arm are exposed */
  drive: [
    54,
    68,
    (c, f) => {
      legs(c, 9, f, 10);
      box(c, -20, -62, 40, 54, 5, '#aab4c4');
      box(c, 13, -59, 5, 48, 2, '#8290a5', false);
      dot(c, -1, -42, 15, '#e8eef6', true);
      dot(c, -1, -42, 10.5, '#cfd9e6');
      for (const x of [-16, 16]) for (const y of [-58, -12]) dot(c, x, y, 1.6, INK);
      /* Tracks of the platter, light reflection and label */
      dot(c, -1, -42, 3.4, '#8290a5');
      trace(c, 'M-11-47Q-8-53-2-53.5M8-36Q5-31 0-30.6', SHINE, 2.2);
      trace(c, 'M-16-26l4 0M-16-28.5l6 0', undefined, 1.2);
      eyes(c, -1, -43, 7, 5);
      box(c, -14, -22, 26, 10, 2, '#2f8f6b');
      for (const x of [-9, -2, 5]) box(c, x, -19.5, 4, 5, 1, '#ffd94a', false);
      line(
        c,
        [
          [14, -25],
          [5 + f * 2, -33],
        ],
        4,
      );
      trace(c, 'M-12-13.8l18 0', 'rgba(255,255,255,0.45)', 1.2);
    },
  ],
  router: [
    62,
    56,
    (c, f) => {
      legs(c, 10, f);
      for (const s of [-1, 1]) {
        const x = s * (20 + f * s * 1.5);
        line(
          c,
          [
            [s * 14, -27],
            [x, -48],
          ],
          7,
        );
        line(
          c,
          [
            [s * 14, -27],
            [x, -48],
          ],
          2.5,
          '#5b6488',
        );
        dot(c, x, -49, 3.6, '#dc3a35', true);
      }
      box(c, -23, -31, 46, 23, 6, '#3b4260');
      box(c, -19, -14, 38, 4, 1, '#262b42', false);
      for (let i = 0; i < 4; i++)
        dot(c, -12 + i * 8, -12, 1.8, i % 2 === (f > 0 ? 1 : 0) ? '#8ff0a8' : '#ffd94a');
      /* Vents and light edge */
      trace(c, 'M-18-28l10 0M8-28l10 0M-19-25l5 0M14-25l5 0', 'rgba(255,255,255,0.28)', 1.6);
      eyes(c, 0, -22, 8, 5);
      /* Radio waves */
      c.save();
      for (const [w, q] of [
        [6, INK],
        [3, '#6fd0ff'],
      ] as const) {
        c.lineWidth = w;
        c.strokeStyle = q;
        for (const r of [6, 13]) {
          c.beginPath();
          c.arc(0, -36, r, PI * 1.25, PI * 1.75);
          c.stroke();
        }
      }
      c.restore();
    },
  ],
  /* Pop-up window with an ad, the next one already behind it */
  ad: [
    66,
    66,
    (c, f) => {
      legs(c, 9, f, 10);
      box(c, -17, -61, 44, 40, 3, '#ffd94a');
      box(c, -17, -61, 44, 9, 3, '#3d6fd1');
      box(c, -25, -53, 46, 45, 3, '#fff');
      box(c, -25, -53, 46, 12, 3, '#3d6fd1');
      box(c, 10, -51, 8, 8, 1, '#dc3a35', false);
      for (const s of [-1, 1])
        line(
          c,
          [
            [14 - s * 2, -49],
            [14 + s * 2, -45],
          ],
          1.8,
          '#fff',
        );
      /* Ad behind it, address bar and little stars */
      trace(c, 'M22-48l3 0M23-40l2 0M23-34l2 0M23-28l2 0', '#d9822b', 2);
      trace(c, 'M-21-48.5l14 0M-21-45l8 0', 'rgba(255,255,255,0.7)', 1.8);
      trace(c, 'M-20-37l3 0M12-37l4 0M-20-24l2 0M14-24l3 0');
      eyes(c, -2, -31, 8, 5.2);
      /* the button you had better not press */
      box(c, -16, -20, 28, 8, 3, '#5cae5a');
      line(
        c,
        [
          [-9, -16],
          [5, -16],
        ],
        2,
        '#fff',
      );
      trace(c, 'M-13-18.6l10 0', 'rgba(255,255,255,0.5)', 1.3);
    },
  ],
  miniad: [
    36,
    38,
    (c, f) => {
      legs(c, 5, f, 6);
      box(c, -12, -28, 24, 22, 2, '#ffd94a');
      box(c, -12, -28, 24, 8, 2, '#3d6fd1');
      box(c, 5, -26, 4, 4, 0, '#dc3a35', false);
      trace(c, 'M-8.5-24l8 0', 'rgba(255,255,255,0.75)', 1.6);
      trace(c, 'M-8-8l4 0M4-8l4 0', '#d9822b');
      eyes(c, 0, -14, 5, 3.4);
    },
  ],
  /* Log file: terminal full of lines */
  log: [
    52,
    62,
    (c, f) => {
      legs(c, 8, f, 9);
      box(c, -19, -53, 38, 45, 3, '#1d2433');
      box(c, -19, -53, 38, 8, 3, '#8c98a6');
      for (const [x, q] of [
        [-14, '#dc3a35'],
        [-9, '#ffd94a'],
        [-4, '#5cae5a'],
      ] as const)
        dot(c, x, -49, 1.7, q);
      for (const [y, a, q] of [
        [-41, 9, '#8ff0a8'],
        [-22, 13, '#8ff0a8'],
        [-17.5, 4, '#ff9dae'],
        [-13, 10, '#8ff0a8'],
      ] as const)
        line(
          c,
          [
            [-14, y],
            [a, y],
          ],
          2,
          q,
        );
      /* Line numbers, scroll bar and reflection */
      trace(c, 'M15.5-42l0 30', 'rgba(255,255,255,0.16)', 2);
      trace(c, 'M15.5-40l0 9', 'rgba(255,255,255,0.5)', 2);
      trace(c, 'M-5-50.5l18 0', 'rgba(255,255,255,0.4)', 1.3);
      trace(c, 'M12-41l2 0M0-17.5l6 0', '#6fd0ff', 1.8);
      eyes(c, 0, -31, 8, 5);
    },
  ],
  /* Data octopus: holds paper clips in its arms */
  octopus: [
    76,
    76,
    (c, f) => {
      for (const s of [-1, 1])
        for (const [w, q] of [
          [10, INK],
          [5.5, '#8a5cc0'],
        ] as const) {
          c.save();
          c.lineWidth = w;
          c.strokeStyle = q;
          c.beginPath();
          c.moveTo(s * 5, -20);
          c.quadraticCurveTo(s * 7, -6, s * (13 + f * s * 2), -5);
          c.moveTo(s * 12, -22);
          c.quadraticCurveTo(s * 16, -9, s * (26 - f * s * 2), -9);
          c.moveTo(s * 14, -28);
          c.quadraticCurveTo(s * 29, -20, s * 29, -34 + f * s * 2);
          c.stroke();
          c.restore();
        }
      for (const [s, q] of [
        [-1, '#6fd0ff'],
        [1, '#ffd94a'],
      ] as const) {
        c.save();
        c.translate(s * 29, -32 + f * s * 2);
        clip(c, q);
        c.restore();
      }
      curl(c, '#a274d8', 'M-20-24Q-28-68 0-69Q28-68 20-24Q0-14-20-24Z');
      dot(c, 11, -57, 3, '#c9a5f0');
      dot(c, 4, -62, 2, '#c9a5f0');
      /* Suckers, belly and shine */
      for (const s of [-1, 1])
        for (const [x, y] of [
          [9, -8],
          [21, -11],
          [27, -24],
        ] as const)
          dot(c, s * x, y, 1.3, '#d9bdf7');
      trace(c, 'M-16-50Q-15-61-6-64', 'rgba(255,255,255,0.5)', 3);
      trace(c, 'M-14-27Q0-19 14-27', 'rgba(42,22,74,.28)', 2);
      for (const x of [-13, 13]) dot(c, x, -33, 3, 'rgba(255,120,160,.45)', false, 2);
      eyes(c, 0, -41, 8, 5.6);
      line(
        c,
        [
          [-5, -28],
          [0, -26],
          [6, -30],
        ],
        2.5,
      );
    },
  ],
  /* Backup drive: tape cassette behind a flap, the backup comes out at the top */
  backup: [
    66,
    66,
    (c, f) => {
      legs(c, 14, f, 9);
      box(c, -10, -60 - f, 26, 16, 2, '#f1a33c');
      box(c, -5, -57 - f, 16, 5, 1, '#fff', false);
      box(c, -26, -50, 52, 42, 4, '#4d5a78');
      box(c, 17, -48, 7, 38, 2, '#36405a', false);
      box(c, -17, -50, 36, 5, 1, INK, false);
      box(c, -20, -21, 32, 9, 4, '#1d2433');
      for (const x of [-13, 5]) {
        dot(c, x, -16.5, 3.4, '#e8eef6');
        dot(c, x + f * 0.8, -16.5, 1.3, INK);
      }
      dot(c, 20.5, -42, 2.2, '#8ff0a8');
      dot(c, 20.5, -35, 2.2, '#8ff0a8');
      /* Slots, screws and label of the cassette */
      trace(c, 'M18.5-28l4 0M18.5-24l4 0M18.5-20l4 0M18.5-16l4 0', 'rgba(255,255,255,0.3)', 1.6);
      trace(c, 'M-22-45L-22-13', 'rgba(255,255,255,0.3)', 2);
      trace(c, `M-3 ${-55 - f}l9 0`, '#8c8494');
      for (const y of [-46, -12]) dot(c, -22.5, y, 1.3, '#1d2433');
      eyes(c, -4, -34, 8, 5);
    },
  ],
  /* Virus mail: envelope lying down with a virus peeking out */
  virus: [
    64,
    52,
    (c, f) => {
      poly(
        c,
        [
          [-22, -24],
          [0, -40],
          [22, -24],
        ],
        '#a99fc4',
      );
      for (let i = 0; i < 7; i++) {
        const a = PI + (i / 6) * PI,
          x = cos(a) * (18 + f),
          y = -24 + sin(a) * (18 + f);
        line(
          c,
          [
            [0, -24],
            [x, y],
          ],
          3.5,
        );
        dot(c, x, y, 3, '#6d8a2a', true);
      }
      dot(c, 0, -24, 13.5, '#a6d63a', true);
      for (const [x, y, r] of [
        [-8, -32, 2],
        [7, -34, 1.6],
        [1, -35, 1.2],
      ] as const)
        dot(c, x, y, r, '#d3f07c');
      eyes(c, 0, -26, 5.5, 4.2);
      poly(
        c,
        [
          [-22, -24],
          [0, -11],
          [22, -24],
          [22, -2],
          [-22, -2],
        ],
        '#e6def5',
      );
      line(
        c,
        [
          [-21, -3],
          [-5, -13],
        ],
        2.5,
      );
      line(
        c,
        [
          [21, -3],
          [5, -13],
        ],
        2.5,
      );
      trace(c, 'M-18-7l5-4M18-7l-5-4M-16-23L-2-15', 'rgba(42,22,74,.22)');
      dot(c, 0, -9, 4.5, '#dc3a35', true);
      trace(c, 'M-1.5-10.5l1-.8', SHINE, 1.6);
    },
  ],
  rack: [
    306,
    92,
    (c) => {
      box(c, -150, -82, 300, 80, 4, '#2b2f45');
      box(c, -150, -82, 300, 28, 4, '#474d6b');
      /* Roof fans, edges and nameplates */
      for (const x of [-118, 0, 118]) {
        dot(c, x, -68, 13, '#363b56', false, 8);
        trace(
          c,
          `M${x - 9}-71l18 0M${x - 11}-68l22 0M${x - 9}-65l18 0`,
          'rgba(255,255,255,.16)',
          1.6,
        );
      }
      trace(c, 'M-144-78.5L144-78.5', 'rgba(255,255,255,0.3)', 2);
      for (let i = 0; i < 5; i++) {
        const x = -146 + i * 59;
        box(c, x, -52, 55, 46, 2, '#363b56');
        for (let j = 0; j < 4; j++) {
          box(c, x + 4, -49 + j * 10.5, 47, 8, 1, j % 3 === 1 ? '#565d80' : '#1d2033', false);
          line(
            c,
            [
              [x + 8, -45 + j * 10.5],
              [x + 26, -45 + j * 10.5],
            ],
            1.5,
            '#8087a8',
          );
        }
      }
      for (let i = 0; i < 5; i++) {
        const x = -146 + i * 59;
        /* Handles and stickers */
        trace(c, `M${x + 47}-44l0 6M${x + 47}-23l0 6`, '#8087a8', 2);
        box(
          c,
          x + 32,
          -47.5 + (i % 3) * 10.5,
          10,
          4,
          1,
          ['#ffd94a', '#8fc7ea', '#ff9dae'][i % 3]!,
          false,
        );
      }
      for (let i = 0; i < 4; i++) {
        c.save();
        c.lineWidth = 3;
        c.strokeStyle = ['#dc3a35', '#ffd94a', '#3d8ac4', '#5cae5a'][i]!;
        c.beginPath();
        c.moveTo(-120 + i * 70, -78);
        c.quadraticCurveTo(-90 + i * 70, -60, -60 + i * 70, -76);
        c.stroke();
        c.restore();
      }
    },
  ],
  manager: [
    150,
    176,
    (c, f) => {
      for (const s of [-1, 1]) {
        const [x, y] = stride(s, f, 7, 7);
        line(
          c,
          [
            [s * 16, -36],
            [s * 18 + x, -6 + y],
          ],
          20,
          '#2c2740',
        );
        line(
          c,
          [
            [s * 20 - 8 + x, -4 + y],
            [s * 20 + 8 + x, -4 + y],
          ],
          10,
        );
      }
      line(
        c,
        [
          [-38, -88],
          [-52, -54 - f * 5],
        ],
        24,
      );
      line(
        c,
        [
          [-38, -88],
          [-52, -54 - f * 5],
        ],
        18,
        '#443d63',
      );
      dot(c, -53, -48 - f * 5, 9, '#eeb08c', true);
      c.beginPath();
      c.moveTo(-40, -98);
      c.quadraticCurveTo(-54, -34, -30, -28);
      c.lineTo(30, -28);
      c.quadraticCurveTo(54, -34, 40, -98);
      c.closePath();
      c.fillStyle = '#443d63';
      c.fill();
      c.stroke();
      /* Pinstripes, pockets and buttons */
      trace(
        c,
        'M-34-92Q-42-50-32-32M-25-94L-21-32M25-94L21-32M34-92Q42-50 32-32M-10-60L-9-32M10-60L9-32',
        'rgba(255,255,255,.13)',
        1.8,
      );
      trace(c, 'M-33-48l14 2M33-48l-14 2M0-48L0-30', 'rgba(15,8,34,.6)', 2.2);
      dot(c, 4, -43, 2.2, '#ffd94a');
      dot(c, 4, -35, 2.2, '#ffd94a');
      poly(
        c,
        [
          [-18, -99],
          [18, -99],
          [0, -50],
        ],
        '#fff',
      );
      poly(
        c,
        [
          [-5, -98],
          [5, -98],
          [3, -90],
          [7, -64],
          [0, -54],
          [-7, -64],
          [-3, -90],
        ],
        '#ffd94a',
      );
      /* Lapels, pocket square and tie pattern */
      for (const s of [-1, 1])
        poly(
          c,
          [
            [s * 18, -99],
            [s * 27, -88],
            [s * 20, -84],
            [s * 22, -79],
            [s * 2, -50],
          ],
          '#574f7c',
        );
      poly(
        c,
        [
          [21, -75],
          [25, -81],
          [28, -76],
          [32, -79],
          [31, -72],
          [21, -71],
        ],
        '#dc3a35',
      );
      trace(c, 'M-4-86L4-82M-5-77L5-72M-6-68L5-62', '#c98f1f', 2.2);
      line(
        c,
        [
          [38, -88],
          [54, -56 + f * 5],
        ],
        24,
      );
      line(
        c,
        [
          [38, -88],
          [54, -56 + f * 5],
        ],
        18,
        '#443d63',
      );
      dot(c, 55, -50 + f * 5, 9, '#eeb08c', true);
      box(c, 36, -42 + f * 5, 40, 28, 4, '#8a4f2c');
      line(
        c,
        [
          [36, -29 + f * 5],
          [76, -29 + f * 5],
        ],
        3,
      );
      /* Seams, lock and shine on the briefcase */
      trace(
        c,
        `M40 ${-38.5 + f * 5}L72 ${-38.5 + f * 5}M40 ${-17.5 + f * 5}L72 ${-17.5 + f * 5}`,
        'rgba(255,255,255,.3)',
        1.8,
      );
      box(c, 51, -33 + f * 5, 10, 8, 2, '#ffd94a');
      box(c, -29, -154, 58, 58, 22, '#eeb08c');
      for (const s of [-1, 1]) {
        box(c, s * 28 - 6, -136, 12, 20, 5, '#8c8494');
      }
      /* Wrinkles, cheeks and shine on the bald head */
      trace(
        c,
        'M-10-146Q0-149 10-146M-7-142Q0-144 7-142M-20-119q3 2 6 1M20-119q-3 2-6 1',
        undefined,
        1.8,
      );
      trace(c, 'M-20-140Q-17-149-8-150M-3-150.6l3 0', SHINE, 3.4);
      for (const x of [-20, 20]) dot(c, x, -115, 5, 'rgba(226,84,76,.3)', false, 3.4);
      eyes(c, 0, -130, 12, 8);
      c.beginPath();
      c.moveTo(-17, -112);
      c.quadraticCurveTo(0, -103, 17, -112);
      c.quadraticCurveTo(0, -95, -17, -112);
      c.fillStyle = '#fff';
      c.fill();
      c.stroke();
      dot(c, 0, -119, 5, '#d98d6a', true);
    },
  ],
  queue: [
    112,
    136,
    scaled(
      1.7,
      person({
        shirt: '#e9b04a',
        dim: '#c98f2e',
        legs: '#3a3550',
        skin: '#e5a97f',
        wide: 5,
        bags: '#b9809a',
        front: servingTray,
        detail: (c) => {
          trace(c, 'M-10-36L-10-28M8-36L8-28', 'rgba(255,255,255,0.4)', 1.6);
        },
        hair: (c) => curl(c, '#2b2430', 'M-17-48Q-21-72 0-71Q21-72 16-48Q14-58 4-58Q-8-56-17-48Z'),
      }),
    ),
  ],
  guest: [
    64,
    76,
    person({
      shirt: '#7a9fd4',
      dim: '#5b80b8',
      legs: '#3a3550',
      skin: '#f3c19b',
      front: servingTray,
      detail: (c) => {
        trace(c, 'M-6-36L-1-31L4-36', 'rgba(255,255,255,0.6)', 2);
      },
      hair: (c) => curl(c, '#c9822e', 'M-17-50Q-20-71 0-70Q20-70 16-50Q10-58 0-57Q-10-57-17-50Z'),
    }),
  ],
  guest2: [
    64,
    78,
    person({
      shirt: '#c96f8e',
      dim: '#a75473',
      legs: '#35588a',
      skin: '#a9704a',
      front: servingTray,
      detail: (c) => {
        trace(c, 'M-7-34Q0-28 6-34', '#ffd94a', 1.8);
      },
      hair: (c) => {
        dot(c, 0, -69, 7, '#2b2430', true);
        curl(c, '#2b2430', 'M-17-48Q-20-69 0-68Q20-69 16-48Q12-58 0-59Q-12-58-17-48Z');
      },
    }),
  ],
  guest3: [
    64,
    76,
    person({
      shirt: '#6fae7d',
      dim: '#4f8f5f',
      legs: '#4a3a30',
      skin: '#eeb08c',
      front: servingTray,
      detail: (c) => {
        trace(c, 'M0-36L0-27', 'rgba(255,255,255,0.5)', 1.6);
        for (const y of [-33, -29]) dot(c, 3, y, 1, '#fff');
      },
      hair: (c) =>
        curl(
          c,
          '#b9b2a4',
          'M-17-46Q-21-60-15-62Q-8-66 0-65Q10-66 15-61Q20-58 16-46Q13-55 6-58Q-8-59-17-46Z',
        ),
    }),
  ],
  /* Espresso machine: beans on top, spout as a nose, the drip tray with a cup as its mouth */
  coffeemaker: [
    160,
    160,
    (c, f) => {
      legs(c, 34, f, 14);
      /* steam wand on the side */
      for (const [w, col] of [
        [11, INK],
        [6, '#c7d0dc'],
      ] as const)
        line(
          c,
          [
            [50, -84],
            [66, -80],
            [70 + f * 2, -44],
          ],
          w,
          col,
        );
      box(c, 64 + f * 2, -48, 12, 12, 4, INK);
      /* hopper with beans */
      poly(
        c,
        [
          [-34, -150],
          [34, -150],
          [25, -120],
          [-25, -120],
        ],
        '#dff0f5',
      );
      poly(
        c,
        [
          [-28, -138],
          [28, -138],
          [23, -122],
          [-23, -122],
        ],
        '#6b3d22',
        false,
      );
      for (const [x, y] of [
        [-20, -137],
        [-8, -140],
        [5, -138],
        [18, -140],
        [-13, -129],
        [2, -129],
        [14, -130],
      ] as const) {
        dot(c, x, y + f, 5.5, '#8a4f2c', false, 4);
        trace(c, `M${x - 3} ${y + f}q3 -2 6 0`, '#3d2013', 1.4);
      }
      trace(c, 'M-28-146L-21-124', 'rgba(255,255,255,.85)', 3);
      box(c, -38, -156, 76, 9, 4, '#4b4562');
      /* body */
      box(c, -56, -122, 112, 110, 12, '#c0392f');
      box(c, 34, -118, 19, 102, 8, '#8f2a26', false);
      box(c, -56, -122, 112, 24, 9, '#c7d0dc');
      box(c, -20, -117, 40, 14, 3, '#2b1a14');
      trace(c, 'M-14-110l7 0M-3-110l7 0M8-110l7 0', '#ffb35c', 2.6);
      for (const [x, q] of [
        [-44, '#5cae5a'],
        [-31, '#ffd94a'],
      ] as const)
        dot(c, x, -110, 4.5, q, true);
      /* pressure gauge in the red */
      dot(c, 40, -110, 8, '#fff', true);
      trace(c, `M40-110l${4 + f} -4`, '#dc3a35', 2.4);
      trace(c, 'M-50-92L-50-32', 'rgba(255,255,255,.5)', 4);
      eyes(c, 0, -82, 20, 11);
      /* brew group with two spouts */
      box(c, -18, -64, 36, 11, 4, '#8c9bb0');
      box(c, -13, -54, 7, 8, 2, '#5b6488');
      box(c, 6, -54, 7, 8, 2, '#5b6488');
      /* opening with cup */
      box(c, -40, -47, 80, 32, 6, '#2b1a14');
      trace(c, 'M-9.5-46L-9.5-33M9.5-46L9.5-33', '#a8662f', 3.4);
      dot(c, 17, -27, 6, '#fff', true);
      dot(c, 17, -27, 2.4, INK);
      box(c, -16, -36, 32, 20, 6, '#fff');
      dot(c, 0, -32.5, 12, '#7a4526', false, 2.6);
      box(c, -50, -18, 100, 10 + f, 4, '#a3aebd');
      trace(c, 'M-38-13l12 0M-18-13l12 0M4-13l12 0M24-13l12 0', '#4b4562', 2);
      for (const [x, y] of [
        [-49, -26],
        [47, -26],
      ] as const)
        dot(c, x, y, 2, '#7c1f1c');
      /* splashes, it badly needs descaling */
      trace(c, 'M-47-54q4 5 1 11M46-60q-4 6 0 12', '#6b3d22', 3);
    },
  ],
  dishwasher: [
    150,
    146,
    (c, f) => {
      legs(c, 36, f, 14);
      box(c, -56, -122, 112, 112, 9, '#c7d0dc');
      box(c, 30, -119, 23, 106, 7, '#a3aebd', false);
      box(c, -56, -122, 112, 24, 8, '#8c9bb0');
      for (const [x, q] of [
        [-42, '#dc3a35'],
        [-28, '#ffd94a'],
        [-14, '#5cae5a'],
      ] as const)
        dot(c, x, -110, 4.5, q, true);
      box(c, 8, -116, 38, 12, 3, '#1f3a44');
      /* Display, screws, vents and shine */
      trace(c, 'M12-110l8 0M24-110l5 0M33-110l8 0', '#8ff0a8', 2.6);
      trace(c, 'M34-88l14 0M34-82l14 0M34-76l14 0M34-70l14 0', 'rgba(42,50,80,.4)', 2.2);
      trace(c, 'M-50-92L-50-60', 'rgba(255,255,255,0.7)', 4);
      trace(c, 'M-50-118.5l70 0', 'rgba(255,255,255,0.4)', 2);
      for (const y of [-92, -18]) dot(c, 47, y, 2, '#7c8797');
      eyes(c, 0, -76, 19, 11);
      /* open flap as a mouth with plates as teeth */
      box(c, -44, -56, 88, 34, 6, '#1f3a44');
      for (let i = 0; i < 5; i++) dot(c, -32 + i * 16, -49, 6.5, '#fff', true, 8);
      for (let i = 0; i < 4; i++) dot(c, -24 + i * 16, -28, 6.5, '#b8e8e2', true, 6);
      poly(
        c,
        [
          [-46, -24],
          [46, -24],
          [54, -8 + f * 2],
          [-54, -8 + f * 2],
        ],
        '#a3aebd',
      );
      for (const x of [-22, 4, 26]) dot(c, x, -128 - f * 3 * (x > 0 ? 1 : -1), 6, '#fff', true);
      /* Drops and shiny foam */
      trace(c, 'M-24-130l1.5-1M2-130l1.5-1M24-130l1.5-1', '#8fc7ea', 2);
      trace(c, 'M-38-20L38-20', 'rgba(255,255,255,0.4)', 2);
      for (const [x, y] of [
        [-36, -14],
        [30, -15],
      ] as const)
        dot(c, x, y, 2, '#d5f0fa', false, 3);
    },
  ],
  plate: [
    30,
    30,
    (c) => {
      dot(c, 0, -14, 13, '#fff', true);
      dot(c, 0, -14, 8, '#dfe8f0');
      dot(c, 3, -11, 3, '#a9c653');
      trace(c, 'M-9-18A10.5 10.5 0 0 1-3-23.5', 'rgba(140,160,186,.8)', 1.5);
      dot(c, 2, -12, 1, '#eaf6c4');
    },
  ],
  cook: [
    170,
    190,
    (c, f) => {
      for (const s of [-1, 1]) {
        const [x, y] = stride(s, f, 7, 7);
        line(
          c,
          [
            [s * 17, -36],
            [s * 18 + x, -8 + y],
          ],
          22,
          '#8c9bb0',
        );
        box(c, s * 18 + x - 13, -11 + y, 26, 11, 5, '#fff');
      }
      /* left arm, hand on hip */
      for (const [w, q] of [
        [25, INK],
        [19, '#fff'],
      ] as const)
        line(
          c,
          [
            [-44, -92],
            [-66, -68],
            [-46, -52],
          ],
          w,
          q,
        );
      /* Smock and apron */
      c.beginPath();
      c.moveTo(-42, -102);
      c.quadraticCurveTo(-64, -40, -40, -28);
      c.lineTo(40, -28);
      c.quadraticCurveTo(64, -40, 42, -102);
      c.closePath();
      c.fillStyle = '#fff';
      c.fill();
      c.stroke();
      box(c, -31, -76, 62, 52, 9, '#dc3a35');
      box(c, -14, -56, 28, 16, 4, '#b52c2a');
      dot(c, -20, -34, 5, '#a9c653');
      dot(c, 21, -66, 4, '#a9c653');
      for (const s of [-1, 1])
        line(
          c,
          [
            [s * 20, -76],
            [s * 27, -100],
          ],
          6,
          '#dc3a35',
        );
      /* Buttons, pocket, seams and folds */
      trace(c, 'M-27-71L27-71M-27-29L27-29M-12-52L12-52', 'rgba(255,255,255,0.35)', 1.8);
      trace(c, 'M-46-52Q-49-42-44-34M46-52Q49-42 44-34M-39-90Q-43-80-44-70M39-90Q43-80 44-70');
      for (const s of [-1, 1]) for (const y of [-92, -83]) dot(c, s * 7, y, 2.4, '#8c9bb0');
      trace(c, 'M4-58l0-9M8-58l0-9M6-58l0-5', '#c7d0dc', 2);
      /* right arm with a ladle */
      line(
        c,
        [
          [66, -70 + f * 5],
          [66, -152 + f * 5],
        ],
        9,
      );
      line(
        c,
        [
          [66, -70 + f * 5],
          [66, -152 + f * 5],
        ],
        4,
        '#c7d0dc',
      );
      c.beginPath();
      c.arc(66, -160 + f * 5, 16, 0, PI);
      c.closePath();
      c.fillStyle = '#c7d0dc';
      c.fill();
      c.stroke();
      dot(c, 66, -160 + f * 5, 16, '#a9c653', true, 5);
      for (const [w, q] of [
        [25, INK],
        [19, '#fff'],
      ] as const)
        line(
          c,
          [
            [44, -92],
            [64, -84 + f * 5],
          ],
          w,
          q,
        );
      dot(c, 66, -86 + f * 5, 10, '#f0b795', true);
      /* Head with a bun under the cap */
      box(c, -31, -152, 62, 56, 23, '#f0b795');
      for (const s of [-1, 1]) dot(c, s * 20, -112, 6, '#ea8f7c');
      trace(c, 'M-24-138Q-23-144-18-146', 'rgba(255,255,255,0.55)', 3);
      eyes(c, 0, -130, 12, 8);
      line(
        c,
        [
          [-11, -107],
          [0, -111],
          [11, -107],
        ],
        3.5,
      );
      curl(
        c,
        '#8c8494',
        'M-32-132Q-38-152-24-156L24-156Q38-152 32-132Q24-146 0-146Q-24-146-32-132Z',
      );
      curl(
        c,
        '#fff',
        'M-28-152Q-46-166-32-178Q-24-190-8-182Q4-192 16-182Q34-188 36-172Q42-160 28-152Z',
      );
      box(c, -30, -157, 60, 11, 4, '#e6ebf2');
      /* Folds of the cap */
      trace(c, 'M-16-160Q-18-168-22-174M0-160Q0-168-2-176M16-160Q18-168 22-174', undefined, 2);
      trace(c, 'M-26-154L8-154', 'rgba(255,255,255,0.95)', 2);
      trace(c, `M54 ${-150 + f * 5}Q56 ${-146 + f * 5} 60 ${-145 + f * 5}`, SHINE, 2.4);
      for (const [x, y] of [
        [60, -161],
        [70, -159],
      ] as const)
        dot(c, x, y + f * 5, 1.8, '#ff8a3c');
    },
  ],
  /* Executive floor: business card with a monogram */
  card: [
    50,
    44,
    (c, f) => {
      legs(c, 8, f);
      box(c, -20, -34, 40, 26, 3, '#fbf6e9');
      box(c, -20, -34, 40, 6, 2, '#8f2f3a', false);
      trace(c, 'M-20-28L20-28', '#ffd94a', 1.8);
      box(c, -20, -34, 40, 26, 3, 'transparent');
      dot(c, 14, -14, 3.6, '#ffd94a', true);
      trace(c, 'M-16-12l9 0M-16-15.5l5 0', '#a79fae', 1.6);
      eyes(c, 0, -22, 6.5, 4.4);
      line(
        c,
        [
          [-3, -12.5],
          [1, -14.5],
          [6, -12.5],
        ],
        2.5,
      );
    },
  ],
  /* Paper plane folded from a share certificate */
  share: [
    72,
    50,
    (c, f) => {
      const w = f * 3;
      for (const s of [-1, 1])
        poly(
          c,
          [
            [0, -40],
            [s * 31, -22 - w],
            [s * 9, -14],
          ],
          s < 0 ? '#e9f5dc' : '#cfe6b8',
        );
      for (const s of [-1, 1]) {
        trace(c, `M${s * 8}-31L${s * 24}${-22 - w}`, '#5cae5a', 1.8);
        trace(c, `M${s * 14}-19L${s * 22}${-20 - w}`, 'rgba(47,107,79,.55)', 1.5);
      }
      poly(
        c,
        [
          [0, -42],
          [11, -16],
          [0, -4],
          [-11, -16],
        ],
        '#fff',
      );
      trace(c, 'M0-13L0-6', '#8c8494', 1.6);
      dot(c, 0, -34, 2.6, '#ffd94a');
      eyes(c, 0, -22, 5.5, 4.4);
      trace(c, 'M-3-13.5q3-2.5 6 0', INK, 2);
    },
  ],
  safe: [
    64,
    62,
    (c, f) => {
      legs(c, 13, f, 9);
      box(c, -24, -52, 48, 45, 5, '#5b6488');
      box(c, -19, -47, 38, 35, 3, '#7e89ad');
      for (const y of [-41, -20]) box(c, -26, y, 6, 8, 2, '#c7d0dc');
      trace(c, 'M-16-44L-2-44', SHINE, 2);
      for (const [x, y] of [
        [-15, -16],
        [15, -16],
        [15, -43],
      ] as const)
        dot(c, x, y, 1.5, '#454d6e');
      eyes(c, 0, -34, 8, 5.2);
      /* wheel lock as a mouth */
      dot(c, 0, -20, 6.5, '#ffd94a', true);
      c.save();
      c.translate(0, -20);
      c.rotate(f * 0.7);
      trace(c, 'M-4.5 0L4.5 0M0-4.5L0 4.5', INK, 2);
      c.restore();
    },
  ],
  /* Conference phone on eight legs */
  spider: [
    92,
    54,
    (c, f) => {
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const x = s * (21 + i * 5),
            lift = f * (i % 2 ? 3 : -3) * s;
          line(
            c,
            [
              [s * (6 + i * 2), -20],
              [x, -34 + i * 5 + lift],
              [x + s * 5, -4 - (i === 0 ? 3 : 0) + lift * 0.6],
            ],
            3.4,
          );
        }
      poly(
        c,
        [
          [-9, -42],
          [9, -42],
          [23, -14],
          [15, -8],
          [-15, -8],
          [-23, -14],
        ],
        '#4b4562',
      );
      for (const [x, y] of [
        [-13, -13],
        [13, -13],
      ] as const)
        for (const u of [-3, 0, 3]) dot(c, x + u, y, 1.1, '#a79fae');
      box(c, -7, -39, 14, 6, 1.5, '#8ff0a8');
      trace(c, 'M-4-36l5 0', '#235140', 1.6);
      eyes(c, 0, -25, 7.5, 5);
      line(
        c,
        [
          [-5, -13],
          [0, -15],
          [5, -13],
        ],
        2.5,
        '#ff8d80',
      );
    },
  ],
  orgchart: [
    66,
    72,
    (c, f) => {
      legs(c, 13, f, 9);
      trace(c, 'M0-42L0-28M-19-14L-19-28L19-28L19-14', INK, 4);
      for (const [x, q] of [
        [-19, '#6fd0ff'],
        [19, '#8ff0a8'],
      ] as const) {
        box(c, x - 11, -24, 22, 16, 3, q);
        trace(c, `M${x - 6}-18l12 0M${x - 6}-14l7 0`, 'rgba(31,26,36,.5)', 1.8);
      }
      box(c, -19, -63, 38, 27, 4, '#ffd94a');
      trace(c, 'M-14-59L6-59', SHINE, 2);
      eyes(c, 0, -52, 7.5, 5);
      line(
        c,
        [
          [-5, -41],
          [0, -43],
          [5, -41],
        ],
        2.5,
      );
      box(c, -8, -25, 16, 12, 2, '#ff9dae');
    },
  ],
  orgbox: [
    34,
    34,
    (c, f) => {
      legs(c, 5, f, 6);
      trace(c, 'M0-23L0-30', INK, 3.4);
      box(c, -12, -24, 24, 18, 3, '#6fd0ff');
      trace(c, 'M-8-20.5L2-20.5', SHINE, 1.8);
      eyes(c, 0, -15, 5, 3.6, 0);
    },
  ],
  /* Presentation on a flip-up screen */
  slides: [
    62,
    66,
    (c, f) => {
      for (const s of [-1, 1])
        line(
          c,
          [
            [s * 6, -18],
            [s * 13 + f * s * 3, -2],
          ],
          4,
        );
      box(c, -24, -54, 48, 40, 3, '#fff');
      box(c, -24, -54, 48, 9, 2, '#e0843c', false);
      box(c, -24, -54, 48, 40, 3, 'transparent');
      box(c, -27, -59, 54, 7, 3, '#5b6488');
      trace(c, 'M-20-49.5L-4-49.5', '#fff', 2.4);
      eyes(c, 0, -37, 8, 5);
      for (const [y, w] of [
        [-25, 13],
        [-19.5, 8],
      ] as const) {
        dot(c, -17, y, 1.9, '#e0843c');
        trace(c, `M-13 ${y}l${w} 0`, '#8c8494', 2);
      }
      box(c, 5, -23, 4, 6, 0, '#5cae5a', false);
      box(c, 10.5, -27, 4, 10, 0, '#3d6fd0', false);
      box(c, 16, -25, 4, 8, 0, '#dc3a35', false);
    },
  ],
  piggybank: [
    76,
    62,
    (c, f) => {
      for (const [w, q] of [
        [12, INK],
        [7, '#e0788c'],
      ] as const)
        for (const [x, l] of [
          [-15, f],
          [-3, -f],
          [6, f],
          [18, -f],
        ] as const)
          line(
            c,
            [
              [x, -14],
              [x + l * 4, -6],
            ],
            w,
            q,
          );
      trace(c, `M-25-29q-7-1-5-7t5 1`, INK, 3);
      dot(c, 0, -28, 25, '#ff9dae', true, 19);
      for (const x of [4, 20])
        poly(
          c,
          [
            [x - 5, -43],
            [x + 1, -53],
            [x + 6, -41],
          ],
          '#e0788c',
        );
      trace(c, 'M-17-39Q-9-45-2-45', SHINE, 3);
      /* slot with a stolen paper clip */
      trace(c, 'M-14-46L-3-47', INK, 3.6);
      trace(c, 'M-10-47l0-9q2.5-3 5 0l0 8', '#3d8ac4', 2);
      dot(c, 24, -24, 6.5, '#e0788c', true, 7.5);
      for (const x of [22, 26]) dot(c, x, -24, 1.4, INK);
      eyes(c, 10, -32, 7, 4.8);
      trace(c, 'M8-19q6 4 11 1', INK, 2.4);
    },
  ],
  /* Signature machine: an arm with a fountain pen signs everything */
  autopen: [
    72,
    82,
    (c, f) => {
      legs(c, 14, f, 9);
      box(c, -26, -46, 52, 38, 5, '#7a4a3a');
      box(c, 15, -43, 9, 32, 3, '#5f3629', false);
      box(c, -26, -46, 52, 7, 3, '#ffd94a');
      trace(c, 'M-21-34L-21-14', 'rgba(255,255,255,.35)', 2.4);
      eyes(c, -3, -30, 8, 5.4);
      /* signed sheet comes out of the mouth */
      box(c, -17, -21, 28, 5, 2, INK);
      poly(
        c,
        [
          [-14, -19],
          [8, -19],
          [10 + f, -5],
          [-13 + f, -5],
        ],
        '#fff',
      );
      trace(c, 'M-10-10q3-6 5 0t5-1 5 0', '#3d6fd0', 1.8);
      line(
        c,
        [
          [18, -46],
          [22, -66 + f * 2],
          [3, -70 + f * 3],
        ],
        6,
      );
      line(
        c,
        [
          [18, -46],
          [22, -66 + f * 2],
          [3, -70 + f * 3],
        ],
        2.6,
        '#c7d0dc',
      );
      dot(c, 22, -66 + f * 2, 3.4, '#ffd94a', true);
      c.save();
      c.translate(3, -70 + f * 3);
      c.rotate(0.35);
      box(c, -4, -9, 8, 18, 3, '#28324a');
      poly(
        c,
        [
          [-3, 9],
          [3, 9],
          [0, 16],
        ],
        '#ffd94a',
      );
      c.restore();
    },
  ],
  /* what the presentation bursts into */
  bulletpoint: [
    30,
    20,
    (c) => {
      box(c, -13, -15, 26, 11, 3, '#fff');
      dot(c, -7.5, -9.5, 2.8, '#e0843c');
      trace(c, 'M-2-9.5l10 0', '#5b6488', 2.6);
    },
  ],
  /* Paper shredder: slot with teeth on top, strips behind the window of its bin */
  shredder: [
    150,
    160,
    (c, f) => {
      legs(c, 34, f, 14);
      /* the last document goes in */
      poly(
        c,
        [
          [-26, -104],
          [-30, -150 + f * 2],
          [24, -154 + f * 2],
          [28, -104],
        ],
        '#fff',
      );
      trace(
        c,
        `M-20 ${-140 + f * 2}L14 ${-143 + f * 2}M-20 ${-131 + f * 2}L16 ${-134 + f * 2}M-19 ${-122 + f * 2}L4 ${-124 + f * 2}`,
        '#8c8494',
        2.4,
      );
      box(c, -48, -76, 96, 66, 8, '#5b6488');
      box(c, 28, -72, 17, 58, 6, '#454d6e', false);
      /* window with shredded paper */
      box(c, -34, -44, 58, 28, 5, '#28324a');
      for (let i = 0; i < 9; i++)
        trace(
          c,
          `M${-30 + i * 6.2}-18q${i % 2 ? 5 : -4}-7 1-12t${i % 3 ? -1 : 3}-9`,
          ['#fff', '#ffd94a', '#ff9dae', '#dfe6ee'][i % 4],
          3.4,
        );
      trace(c, 'M-30-40l14 0', 'rgba(255,255,255,.4)', 2.4);
      /* head with the slot */
      box(c, -60, -112, 120, 44, 12, '#c7d0dc');
      box(c, 36, -109, 21, 38, 9, '#a3aebd', false);
      box(c, -42, -112, 80, 11, 4, INK);
      for (let i = 0; i < 7; i++)
        poly(
          c,
          [
            [-39 + i * 11, -101],
            [-31 + i * 11, -101],
            [-35 + i * 11, -110],
          ],
          '#fff',
          false,
        );
      trace(c, 'M-52-104L-52-80', 'rgba(255,255,255,.7)', 3.4);
      dot(c, 48, -94, 4.5, '#dc3a35', true);
      dot(c, 48, -82, 4.5, '#5cae5a', true);
      eyes(c, -2, -86, 18, 11);
    },
  ],
  strip: [
    34,
    20,
    (c) => {
      for (const [w, q] of [
        [8, INK],
        [4.4, '#fff'],
      ] as const)
        trace(c, 'M-12-7q6-8 12-2t12-2', q, w);
      trace(c, 'M-7-9l3-1M3-7l3 0', '#8c8494', 1.4);
    },
  ],
  /* Supervisory board: two gentlemen in a golf cart that drives to the right */
  golfcart: [
    190,
    170,
    (c, f) => {
      const lift = f * 1.5,
        wheel = (x: number) => {
          dot(c, x, -16, 16, INK);
          dot(c, x, -16, 8, '#c7d0dc', true);
          c.save();
          c.translate(x, -16);
          c.rotate(f * 0.8);
          trace(c, 'M-6 0L6 0M0-6L0 6', '#5b6488', 2.2);
          c.restore();
        };
      /* bag with clubs on the back */
      for (const [x, y] of [
        [-74, -112],
        [-66, -120],
        [-58, -113],
      ] as const) {
        line(
          c,
          [
            [-64, -60 + lift],
            [x, y + lift],
          ],
          5,
        );
        line(
          c,
          [
            [-64, -60 + lift],
            [x, y + lift],
          ],
          2,
          '#c7d0dc',
        );
        box(c, x - 7, y - 5 + lift, 13, 8, 3, '#8c9bb0');
      }
      box(c, -78, -84 + lift, 27, 56, 7, '#dc3a35');
      box(c, -78, -66 + lift, 27, 8, 2, '#ffd94a');
      /* posts and roof */
      for (const x of [-44, 40])
        line(
          c,
          [
            [x, -50 + lift],
            [x + (x > 0 ? -6 : 0), -146 + lift],
          ],
          6,
        );
      /* the gentlemen: the one in front drives */
      for (const [x, skin, suit, hair] of [
        [-20, '#d99a72', '#3a3550', '#8c8494'],
        [18, '#f0b795', '#2f4f7a', '#fff'],
      ] as const) {
        box(c, x - 18, -78 + lift, 34, 38, 10, suit);
        poly(
          c,
          [
            [x - 7, -78 + lift],
            [x + 7, -78 + lift],
            [x, -58 + lift],
          ],
          '#fff',
        );
        line(
          c,
          [
            [x, -74 + lift],
            [x, -63 + lift],
          ],
          3.4,
          '#dc3a35',
        );
        box(c, x - 16, -115 + lift, 33, 36, 12, skin);
        for (const s of [-1, 1]) box(c, x + s * 16 - 3, -104 + lift, 7, 15, 3, hair);
        eyes(c, x + 2, -99 + lift, 7, 5);
        trace(c, `M${x - 5}-85q7-5 14 0`, INK, 2.2);
        /* moustache */
        poly(
          c,
          [
            [x - 9, -87 + lift],
            [x + 2, -92 + lift],
            [x + 13, -87 + lift],
            [x + 2, -86 + lift],
          ],
          hair,
        );
      }
      box(c, -58, -156 + lift, 112, 14, 6, '#2f6b4f');
      trace(c, `M-50 ${-152 + lift}L38 ${-152 + lift}`, 'rgba(255,255,255,.45)', 2.6);
      /* body, bonnet with a golden badge, steering wheel */
      poly(
        c,
        [
          [-60, -50 + lift],
          [34, -50 + lift],
          [42, -58 + lift],
          [76, -48 + lift],
          [82, -20 + lift],
          [-60, -20 + lift],
        ],
        '#fff',
      );
      box(c, -58, -32 + lift, 138, 8, 3, '#2f6b4f', false);
      trace(c, `M46 ${-53 + lift}L72 ${-45 + lift}`, 'rgba(163,174,189,.9)', 2.4);
      dot(c, 74, -38 + lift, 5.5, '#ffd94a', true);
      line(
        c,
        [
          [40, -56 + lift],
          [32, -74 + lift],
        ],
        4,
      );
      trace(c, `M24 ${-72 + lift}L40 ${-79 + lift}`, INK, 5);
      wheel(-38);
      wheel(50);
    },
  ],
  ball: [
    24,
    24,
    (c) => {
      dot(c, 0, -12, 8.5, '#fff', true);
      for (const [x, y] of [
        [-3, -14],
        [1, -16],
        [3, -11],
        [-1, -9],
        [-5, -10],
      ] as const)
        dot(c, x, y, 1.1, '#a3aebd');
    },
  ],
  /* Postage stamp with perforated edge */
  stamp: [
    48,
    46,
    (c, f) => {
      legs(c, 8, f);
      const edge: XY[] = [];
      for (let i = 0; i < 6; i++) edge.push([-18 + i * 6, -40], [-15 + i * 6, -37.5]);
      for (let i = 0; i < 5; i++) edge.push([18, -40 + i * 6], [15.5, -37 + i * 6]);
      for (let i = 0; i < 6; i++) edge.push([18 - i * 6, -9], [15 - i * 6, -11.5]);
      for (let i = 0; i < 5; i++) edge.push([-18, -10 - i * 6], [-15.5, -13 - i * 6]);
      poly(c, edge, '#fbf6e9');
      box(c, -12, -34, 24, 19, 1, '#dc3a35', false);
      trace(c, 'M4-31l5 0M6.500-33l0 4', '#fff', 1.8);
      eyes(c, 0, -26, 6, 4.4);
      trace(c, 'M-4-17.5q4-2.5 8 0', INK, 2.2);
    },
  ],
  /* Airmail letter with wings and a striped edge */
  airmail: [
    76,
    48,
    (c, f) => {
      const w = f * 4;
      for (const s of [-1, 1])
        curl(
          c,
          '#dff3ff',
          `M${s * 14}-26Q${s * 26} ${-46 - w} ${s * 35} ${-38 - w}Q${s * 33} ${-30 - w} ${s * 29} ${-28 - w}Q${s * 28}-20 ${s * 14}-17Z`,
        );
      box(c, -21, -37, 42, 28, 2, '#fff');
      c.save();
      c.beginPath();
      c.roundRect(-20, -36, 40, 26, 1);
      c.clip();
      for (let i = 0; i < 9; i++)
        for (const y of [-38, -13])
          poly(
            c,
            [
              [-24 + i * 6, y],
              [-20 + i * 6, y],
              [-23 + i * 6, y + 5],
              [-27 + i * 6, y + 5],
            ],
            i % 2 ? '#dc3a35' : '#3d6fd0',
            false,
          );
      c.restore();
      box(c, 12, -31, 6, 7, 1, '#ffd94a', false);
      eyes(c, -1, -24, 6.5, 4.6);
      trace(c, 'M-5-15q4-2.5 8 0', INK, 2.2);
    },
  ],
  /* Parcel tied up with string */
  crate: [
    66,
    64,
    (c, f) => {
      legs(c, 13, f, 9);
      box(c, -25, -52, 50, 45, 3, '#d9a066');
      box(c, 15, -49, 8, 40, 1, '#b57f4a', false);
      box(c, -25, -52, 50, 8, 2, '#f0d5a0');
      trace(c, 'M0-52L0-44M-25-15L25-15', '#dc3a35', 3);
      trace(c, 'M0-53q-11-11-10-2t10 2q11-11 10-2t-10 2', '#dc3a35', 3);
      eyes(c, 0, -34, 8, 5.4);
      trace(c, 'M-6-22q6-4 12 0', INK, 2.8);
      box(c, 9, -26, 12, 9, 1, '#fff');
      trace(c, 'M11.500-23l7 0M11.500-20.500l5 0', '#5b6488', 1.4);
    },
  ],
  /* Brass doorbell with a name plate, the button is its nose */
  doorbell: [
    56,
    62,
    (c, f) => {
      legs(c, 9, f, 8);
      box(c, -17, -50, 34, 43, 7, '#c9862e');
      box(c, -12, -45, 24, 33, 4, '#e8b04a', false);
      for (const [x, y] of [
        [-13, -46],
        [13, -46],
        [-13, -11],
        [13, -11],
      ] as const)
        dot(c, x, y, 1.5, '#7a4a1a');
      eyes(c, 0, -36, 7, 4.8);
      dot(c, 0, -23, 6.5, '#fff', true);
      dot(c, 0, -23, 3.6, '#ffd94a');
      box(c, -10, -15, 20, 5, 1, '#fff');
      trace(c, 'M-7-12.5l11 0', '#5b6488', 1.5);
      for (const s of [-1, 1])
        trace(
          c,
          `M${s * (21 + f)}-44q${s * 4} 6 0 12M${s * (25 + f)}-48q${s * 6} 10 0 20`,
          '#ffd94a',
          2.4,
        );
    },
  ],
  /* Mailbag, letters stick out at the top */
  mailbag: [
    68,
    74,
    (c, f) => {
      legs(c, 12, f, 8);
      for (const [x, a, q] of [
        [-9, -0.3, '#fff'],
        [9, 0.25, '#ffe6a6'],
        [0, -0.02, '#dff3ff'],
      ] as const) {
        c.save();
        c.translate(x, -54 + f * (x ? 1 : -1));
        c.rotate(a);
        box(c, -9, -12, 18, 16, 1, q);
        trace(c, 'M-8-11L0-4L8-11', '#8c8494', 1.6);
        c.restore();
      }
      curl(c, '#3d6fd0', 'M-16-50Q-29-34-27-17Q-25-6 0-6Q25-6 27-17Q29-34 16-50Q0-46-16-50Z');
      trace(c, 'M-22-26Q-24-16-19-11M21-30Q23-22 21-14', 'rgba(20,20,60,.35)', 2.2);
      box(c, -18, -54, 36, 8, 4, '#2f4f8f');
      trace(c, 'M12-47q9 3 7 11', '#ffd94a', 2.6);
      eyes(c, 0, -33, 8, 5.4);
      trace(c, 'M-6-20q6-4 12 0', INK, 2.8);
    },
  ],
  letter: [
    36,
    34,
    (c, f) => {
      legs(c, 5, f, 6);
      box(c, -13, -25, 26, 19, 2, '#fff');
      trace(c, 'M-12-24L0-15.500L12-24', '#8c8494', 1.8);
      eyes(c, 0, -17, 5, 3.6, 0);
      dot(c, 0, -9.5, 2.6, '#dc3a35');
    },
  ],
  /* Customs form on a clipboard */
  customs: [
    58,
    68,
    (c, f) => {
      legs(c, 10, f, 8);
      box(c, -22, -56, 44, 49, 4, '#2f6b4f');
      box(c, -18, -51, 36, 41, 1, '#e4f3dc');
      box(c, -9, -61, 18, 9, 3, '#c7d0dc');
      eyes(c, 0, -40, 7.5, 5);
      trace(c, 'M-5-30q5-3.500 10 0', INK, 2.6);
      for (const [x, w] of [
        [-14, 2.4],
        [-10.5, 1.2],
        [-7.5, 2.8],
        [-3.5, 1.2],
        [-0.5, 2],
        [3, 1.2],
      ] as const)
        box(c, x, -24, w, 10, 0, INK, false);
      dot(c, 12, -18, 5, 'rgba(220,58,53,.85)');
      trace(c, 'M9.5-18l2 2 3-4', '#fff', 1.6);
    },
  ],
  /* what the customs form bursts into */
  barcode: [
    32,
    22,
    (c) => {
      box(c, -14, -17, 28, 13, 2, '#fff');
      for (const [x, w] of [
        [-10.5, 2.4],
        [-6.5, 1.2],
        [-3.5, 2.8],
        [1, 1.2],
        [4, 2.4],
        [8.5, 1.4],
      ] as const)
        box(c, x, -15, w, 9, 0, INK, false);
    },
  ],
  /* Carrier pigeon on foot, facing right, with a satchel for its loot */
  pigeon: [
    76,
    66,
    (c, f) => {
      for (const s of [-1, 1]) {
        const [x, y] = stride(s, f, 4, 4);
        trace(c, `M${s * 5 - 2}-14L${s * 5 - 2 + x} ${-3 + y}l6 1`, '#e8823a', 3.4);
      }
      poly(
        c,
        [
          [-16, -28],
          [-34, -30],
          [-32, -20],
          [-14, -16],
        ],
        '#7e8aa0',
      );
      dot(c, -3, -24, 19, '#a3aebd', true, 14);
      curl(c, '#7e8aa0', 'M-19-28Q-4-38 7-26Q2-14-10-15Q-20-18-19-28Z');
      trace(c, 'M-12-18q8 1 13-6M-15-23q9 2 15-5', '#5b6488', 1.8);
      /* neck with a green shimmer */
      curl(c, '#5fae8c', 'M4-32Q5-46 14-48L22-38Q20-24 10-19Q3-24 4-32Z');
      dot(c, 15, -47, 11.5, '#a3aebd', true);
      poly(
        c,
        [
          [24, -48],
          [35, -43],
          [24, -40],
        ],
        '#ffb03a',
      );
      eyes(c, 15, -49, 5.5, 4.4);
      box(c, 7, -60, 17, 5, 2, '#2f4f8f');
      trace(c, 'M23-55.500l7 0', INK, 3);
      trace(c, 'M5-34L-8-17', '#8a4f2c', 3);
      box(c, -14, -21, 14, 11, 2, '#c4693a');
      trace(c, 'M-10-21l0-6q2.5-3 5 0l0 5', '#3d8ac4', 2);
    },
  ],
  /* Franking machine: a stamp on a lever comes down on the letter */
  franker: [
    76,
    82,
    (c, f) => {
      legs(c, 15, f, 9);
      box(c, -28, -44, 56, 36, 6, '#5b6488');
      box(c, 17, -41, 9, 30, 4, '#454d6e', false);
      box(c, -28, -48, 56, 9, 4, '#c7d0dc');
      box(c, -23, -36, 14, 7, 1, '#8ff0a8');
      trace(c, 'M-20-32.5l7 0', '#235140', 1.8);
      eyes(c, 6, -30, 8, 5.4);
      /* letter coming out */
      box(c, -20, -20, 34, 5, 2, INK);
      poly(
        c,
        [
          [-17, -18],
          [11, -18],
          [13 + f, -5],
          [-16 + f, -5],
        ],
        '#fff',
      );
      dot(c, 5, -11.5, 4, 'rgba(220,58,53,.8)');
      trace(c, 'M-13-12h9M-13-8.500h6', '#8c8494', 1.6);
      /* lever with the stamp */
      line(
        c,
        [
          [22, -46],
          [22, -70 + f * 2],
          [-3, -70 + f * 3],
        ],
        7,
      );
      line(
        c,
        [
          [22, -46],
          [22, -70 + f * 2],
          [-3, -70 + f * 3],
        ],
        3,
        '#c7d0dc',
      );
      dot(c, -3, -74 + f * 3, 6, '#dc3a35', true);
      box(c, -7, -69 + f * 3, 8, 10, 1, '#8a4f2c');
      box(c, -13, -60 + f * 3, 20, 7, 2, '#dc3a35');
    },
  ],
  /* Pneumatic tube: bent brass pipe with a window, a capsule rattles behind it */
  tube: [
    140,
    172,
    (c, f) => {
      /* plate it stands on, pushed up from the floor */
      dot(c, 0, -10, 54, '#5b6488', true, 14);
      dot(c, 0, -13, 42, '#28213a', true, 9);
      box(c, -32, -112, 64, 100, 6, '#a3aebd');
      box(c, 16, -108, 14, 94, 4, '#7e8aa0', false);
      for (const y of [-30, -72]) {
        box(c, -38, y, 76, 13, 5, '#c9862e');
        for (const x of [-30, 30]) dot(c, x, y + 6.5, 2.4, '#ffe2a0');
      }
      /* window with a capsule */
      box(c, -17, -59, 34, 29, 8, '#bfe9fb');
      c.save();
      c.beginPath();
      c.roundRect(-16, -58, 32, 27, 7);
      c.clip();
      box(c, -9, -54 + f * 4, 18, 26, 6, '#dc3a35');
      box(c, -9, -44 + f * 4, 18, 6, 0, '#ffd94a', false);
      c.restore();
      trace(c, 'M-11-53L-11-40', SHINE, 3);
      /* hatch at the side */
      box(c, 32, -58, 14, 26, 4, '#dc3a35');
      dot(c, 42, -45, 2.6, '#ffd94a');
      /* mouth of the pipe on top, blowing */
      box(c, -46, -132, 92, 58, 22, '#c7d0dc');
      box(c, 28, -124, 14, 42, 7, '#a3aebd', false);
      dot(c, 0, -133, 38, '#c9862e', true, 14);
      dot(c, 0, -135, 29, '#28213a', true, 9);
      box(c, -9, -158 + f * 3, 18, 25, 7, '#3d6fd0');
      box(c, -9, -148 + f * 3, 18, 5, 0, '#ffd94a', false);
      trace(c, 'M-26-131Q0-121 26-131', '#28213a', 3);
      eyes(c, 0, -101, 18, 12);
      trace(c, 'M-14-81Q0-89 14-81', INK, 4);
    },
  ],
  capsule: [
    34,
    26,
    (c) => {
      box(c, -14, -20, 28, 14, 7, '#bfe9fb');
      box(c, -14, -20, 9, 14, 5, '#dc3a35');
      box(c, 5, -20, 9, 14, 5, '#dc3a35');
      trace(c, 'M-4-16h7M-4-12h5', '#5b6488', 1.8);
      trace(c, 'M-10-17.5H10', 'rgba(255,255,255,.75)', 1.6);
    },
  ],
  /* Guard dog, then out of breath and finally happy with its bone */
  dog: [220, 170, guardDog('angry')],
  tireddog: [220, 170, guardDog('tired')],
  bonedog: [220, 170, guardDog('bone')],
  /* Index card with a tab, a red line and a punched hole */
  indexcard: [
    50,
    46,
    (c, f) => {
      legs(c, 8, f);
      box(c, 3, -43, 13, 9, 2, '#8fb4d8');
      box(c, -20, -38, 40, 29, 2, '#fbf6e9');
      trace(c, 'M-18-32H18', '#dc3a35', 2);
      trace(c, 'M-14-16.5h7M9-16.5h5', 'rgba(60,90,140,.45)', 1.6);
      eyes(c, 0, -24, 6.5, 4.6);
      trace(c, 'M-4-15q4-2.5 8 0', INK, 2.2);
      dot(c, 0, -11.5, 1.4, INK);
    },
  ],
  /* Bat, the wings beat */
  bat: [
    84,
    52,
    (c, f) => {
      const w = f * 6;
      for (const s of [-1, 1]) {
        curl(
          c,
          '#5a4568',
          `M${s * 9}-30Q${s * 22} ${-46 - w} ${s * 38} ${-37 - w}Q${s * 37} ${-26 - w} ${s * 33} ${-17 - w * 0.6}Q${s * 28}-24 ${s * 24} ${-14 - w * 0.4}Q${s * 18}-21 ${s * 8}-13Z`,
        );
        trace(
          c,
          `M${s * 12}-27Q${s * 24} ${-38 - w * 0.8} ${s * 36} ${-36 - w}M${s * 14}-26L${s * 24} ${-16 - w * 0.4}`,
          'rgba(20,10,34,.4)',
          1.8,
        );
        poly(
          c,
          [
            [s * 3, -36],
            [s * 12, -49],
            [s * 13, -32],
          ],
          '#7a5f8a',
        );
      }
      dot(c, 0, -26, 14.5, '#7a5f8a', true);
      dot(c, 0, -18, 6.5, '#a98bb5', false);
      eyes(c, 0, -28, 6.5, 4.8);
      /* fangs */
      for (const x of [-3.5, 3.5])
        poly(
          c,
          [
            [x - 2, -18],
            [x + 2, -18],
            [x, -13],
          ],
          '#fff',
          false,
        );
      trace(c, 'M-6-18H6', INK, 2.2);
    },
  ],
  /* Archive box with a lid, a handle hole as a mouth and a label */
  archivebox: [
    70,
    66,
    (c, f) => {
      legs(c, 13, f, 9);
      box(c, -25, -44, 50, 37, 2, '#c9966a');
      box(c, 16, -41, 8, 32, 1, '#a87648', false);
      box(c, -29, -55, 58, 14, 3, '#dcae80');
      trace(c, 'M-24-51.5H14', 'rgba(255,255,255,.5)', 2);
      eyes(c, 0, -32, 8, 5.4);
      box(c, -9, -21, 18, 6, 3, '#28213a');
      box(c, -21, -15, 14, 6, 1, '#fff');
      trace(c, 'M-18.5-12h8', '#dc3a35', 1.5);
    },
  ],
  /* Microfilm reader: a screen under a hood with a reel at the side */
  microfilm: [
    70,
    72,
    (c, f) => {
      legs(c, 11, f, 8);
      box(c, -22, -22, 44, 14, 3, '#66707d');
      poly(
        c,
        [
          [-24, -58],
          [24, -58],
          [20, -21],
          [-20, -21],
        ],
        '#8c98a6',
      );
      box(c, -27, -63, 54, 10, 4, '#aeb8c4');
      box(c, -17, -50, 34, 25, 3, '#bff0dc');
      box(c, -17, -50, 34, 5, 2, 'rgba(20,50,60,.25)', false);
      eyes(c, 0, -39, 7.5, 5);
      trace(c, 'M-5-29.5q5-3 10 0', INK, 2.4);
      for (const x of [-27, 27]) {
        dot(c, x, -33, 6.5, '#28213a');
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * TAU + f * 0.5;
          dot(c, x + cos(a) * 3.2, -33 + sin(a) * 3.2, 1.4, '#c7d0dc', false);
        }
      }
      dot(c, 14, -15, 2.4, '#ff8a3c');
    },
  ],
  /* Bundle of files tied up with string */
  bundle: [
    70,
    70,
    (c, f) => {
      legs(c, 12, f, 8);
      for (const [y, x, w, q] of [
        [-17, -25, 50, '#8fb4d8'],
        [-27, -23, 48, '#fbf6e9'],
        [-37, -26, 50, '#d9b98a'],
        [-47, -23, 47, '#c9705c'],
        [-56, -21, 43, '#fbf6e9'],
      ] as const)
        box(c, x, y, w, 10, 2, q);
      trace(c, 'M16-55V-8', '#7a4a1a', 3);
      trace(c, 'M16-57q-10-9-9-2t9 2q10-9 9-2t-9 2', '#7a4a1a', 2.6);
      eyes(c, -3, -36, 8, 5.4);
      trace(c, 'M-9-22q6-4 12 0', INK, 2.8);
    },
  ],
  /* Loose sheet from the bundle */
  leaf: [
    34,
    36,
    (c, f) => {
      legs(c, 5, f, 6);
      curl(c, '#fbf6e9', 'M-11-29L6-29L12-23L12-6L-11-6Z');
      poly(
        c,
        [
          [6, -29],
          [12, -23],
          [6, -23],
        ],
        '#d9b98a',
      );
      eyes(c, 0, -17, 5, 3.6, 0);
      trace(c, 'M-6-9.5H7', '#8c8494', 1.6);
    },
  ],
  /* Inventory list on endless paper with a hook at the top */
  inventory: [
    60,
    74,
    (c, f) => {
      legs(c, 10, f, 8);
      box(c, -21, -60, 42, 53, 2, '#fbf6e9');
      for (let i = 0; i < 6; i++)
        box(c, -20, -54 + i * 8, 40, 4, 0, i % 2 ? '#dfe9d2' : '#eef3e4', false);
      for (const x of [-17.5, 17.5])
        for (let i = 0; i < 6; i++) dot(c, x, -53 + i * 8, 1.3, '#8c8494');
      box(c, -13, -66, 26, 9, 3, '#7d8794');
      dot(c, 0, -62, 2, '#28213a');
      eyes(c, 0, -42, 7.5, 5);
      trace(c, 'M-5-32q5-3.5 10 0', INK, 2.6);
      /* ticked off, one is missing */
      for (const [x, d, q] of [
        [-9, 'l2 2 4-5', '#3f8f4f'],
        [2, 'l2 2 4-5', '#3f8f4f'],
      ] as const)
        trace(c, `M${x}-22${d}`, q, 2.4);
      trace(c, 'M-9-15l5 5m0-5l-5 5M2-12.5h9', '#dc3a35', 2.2);
    },
  ],
  /* Shelf mark, what the inventory list bursts into */
  shelfmark: [
    32,
    26,
    (c) => {
      box(c, -13, -21, 26, 17, 3, '#fff');
      box(c, -13, -21, 26, 5, 2, '#3d8a7a', false);
      trace(c, 'M-8-8.5l3-6 3 6M-7-10.5h4M2-14.5v6h5', INK, 1.8);
    },
  ],
  /* Archive mouse, facing right, with a sack made of a file */
  mouse: [
    84,
    56,
    (c, f) => {
      for (const s of [-1, 1]) {
        const [x, y] = stride(s, f, 5, 3);
        trace(c, `M${s * 8}-10L${s * 8 + x} ${-3 + y}l6 0`, '#e8a0a0', 3.6);
      }
      trace(c, `M-20-15Q-34-12-33 ${-24 - f * 3}Q-32 ${-34 - f * 3}-38-34`, INK, 6);
      trace(c, `M-20-15Q-34-12-33 ${-24 - f * 3}Q-32 ${-34 - f * 3}-38-34`, '#e8a0a0', 3);
      curl(c, '#9a938c', 'M-22-10Q-26-34-2-34Q22-32 24-10Q2-4-22-10Z');
      dot(c, 11, -39, 9, '#9a938c', true);
      dot(c, 11, -39, 5, '#e8a0a0', false);
      curl(c, '#aaa39b', 'M6-34Q18-42 28-30Q38-22 36-19Q28-12 14-14Q2-20 6-34Z');
      dot(c, 23, -41, 8, '#aaa39b', true);
      dot(c, 23, -41, 4.4, '#e8a0a0', false);
      eyes(c, 20, -27, 5.5, 4.4);
      dot(c, 36, -20, 2.8, '#e2544c');
      trace(c, 'M29-17l9 3M29-19l10-1', 'rgba(42,22,74,.6)', 1.2);
      /* loot on its back */
      box(c, -19, -43, 20, 15, 2, '#d9b98a');
      box(c, -19, -46, 9, 5, 1, '#d9b98a');
      trace(c, 'M-10-43l0-6q2.5-3 5 0l0 5', '#3d8ac4', 2);
      trace(c, 'M-15-28L-10-14', '#7a4a1a', 2.6);
    },
  ],
  /* Fax machine with a receiver on top, a copy comes out */
  fax: [
    82,
    74,
    (c, f) => {
      legs(c, 15, f, 9);
      poly(
        c,
        [
          [-14, -62 - f],
          [16, -62 - f],
          [18, -40],
          [-16, -40],
        ],
        '#fff',
      );
      trace(c, `M-9 ${-57 - f}h19M-10 ${-52 - f}h13`, '#8c8494', 1.8);
      box(c, -30, -44, 60, 36, 6, '#d8d2c4');
      box(c, 19, -41, 9, 30, 4, '#b7b0a2', false);
      box(c, -19, -46, 40, 5, 2, '#28213a');
      eyes(c, 5, -30, 8, 5.4);
      trace(c, 'M0-18q5-3.5 10 0', INK, 2.6);
      /* receiver */
      box(c, -29, -42, 10, 30, 5, '#5b6488');
      for (const y of [-42, -20]) box(c, -32, y, 14, 9, 3, '#454d6e');
      for (const x of [18, 23]) for (const y of [-19, -14]) dot(c, x, y, 1.6, '#fff', false);
      dot(c, 21, -36, 2.6, '#5cae5a');
    },
  ],
  /* Parking ticket in its plastic sleeve */
  ticket: [
    50,
    48,
    (c, f) => {
      legs(c, 8, f);
      box(c, -19, -43, 38, 34, 2, '#fff');
      box(c, -19, -43, 38, 9, 2, '#3d6f9e');
      trace(c, 'M-12-38.5h11M5-38.5h7', '#fff', 2.2);
      eyes(c, 0, -26, 6.5, 4.8);
      trace(c, 'M-4-16.5q4-2.5 8 0', INK, 2.2);
      trace(c, 'M-14-12.5h6M8-12.5h6', '#dc3a35', 2);
    },
  ],
  /* Exhaust cloud, flies and puffs */
  exhaust: [
    82,
    58,
    (c, f) => {
      const w = f * 2;
      for (const [x, y, r, q] of [
        [-29, -20 + w, 7, '#6f6a7c'],
        [28, -37 - w, 6, '#6f6a7c'],
        [-17, -23, 13, '#7d7889'],
        [18, -23, 13 + w * 0.4, '#7d7889'],
        [-7, -35 - w * 0.4, 13, '#8c8796'],
        [9, -34, 12, '#8c8796'],
      ] as const)
        dot(c, x, y, r, q, true);
      dot(c, 0, -25, 16, '#8c8796', false);
      for (const [x, y] of [
        [-9, -40],
        [9, -39],
      ] as const)
        dot(c, x, y, 4, 'rgba(255,255,255,.3)', false);
      eyes(c, 0, -28, 7.5, 5.2);
      trace(c, 'M-5-16q5-4 10 0', INK, 2.6);
    },
  ],
  /* Jerrycan with a handle and spout */
  jerrycan: [
    72,
    72,
    (c, f) => {
      legs(c, 13, f, 9);
      line(
        c,
        [
          [17, -52],
          [27, -62],
        ],
        11,
      );
      line(
        c,
        [
          [17, -52],
          [27, -62],
        ],
        5.5,
        '#ffd94a',
      );
      box(c, -17, -62, 24, 13, 4, '#a82a2a');
      box(c, -11, -57, 12, 6, 2, '#28213a');
      curl(c, '#dc3a35', 'M-25-46Q-25-53-18-53H14L25-43V-12Q25-7 20-7H-20Q-25-7-25-12Z');
      trace(c, 'M-18-46V-15', 'rgba(255,255,255,.45)', 2.4);
      trace(c, 'M-13-13L13-13', '#a82a2a', 2.6);
      eyes(c, 0, -34, 8, 5.4);
      trace(c, 'M-6-21q6-4 12 0', INK, 2.8);
    },
  ],
  /* Car alarm: a flashing light on a siren horn */
  caralarm: [
    72,
    72,
    (c, f) => {
      legs(c, 11, f, 8);
      for (const s of [-1, 1]) trace(c, `M${s * 27}-${36 + f * 2}q${s * 5} 7 0 14`, '#ff8a3c', 3);
      box(c, -22, -42, 44, 34, 6, '#4b4562');
      box(c, -14, -61, 28, 20, 9, f > 0 ? '#ffd94a' : '#ff8a3c');
      box(c, -18, -45, 36, 6, 2, '#c7d0dc');
      trace(c, 'M-7-55v7', 'rgba(255,255,255,.75)', 3);
      eyes(c, 0, -30, 8, 5.4);
      dot(c, 0, -16, 5.5, '#17131d', false);
      dot(c, 0, -15, 2.6, '#dc3a35', false);
    },
  ],
  /* Stack of three tyres */
  tyrestack: [
    72,
    72,
    (c, f) => {
      legs(c, 12, f, 8);
      for (const [x, y] of [
        [1, -23],
        [-2, -39],
        [2, -55],
      ] as const) {
        box(c, x - 26, y, 52, 16, 8, '#4a4458');
        for (let i = 0; i < 6; i++)
          trace(c, `M${x - 19 + i * 7.6} ${y + 11}l2.5 3`, 'rgba(12,8,20,.7)', 2.4);
        trace(c, `M${x - 18} ${y + 4.5}h16`, 'rgba(255,255,255,.35)', 2);
      }
      box(c, -10, -59, 24, 5, 2, '#17131d', false);
      eyes(c, 0, -34, 9, 6);
      trace(c, 'M-6-18q6-4 12 0', '#fff', 2.8);
    },
  ],
  /* Single tyre with its rim as a face */
  tyre: [
    36,
    38,
    (c, f) => {
      legs(c, 5, f, 6);
      dot(c, 0, -19, 14, '#4a4458', true);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + f * 0.3;
        trace(
          c,
          `M${cos(a) * 11} ${-19 + sin(a) * 11}L${cos(a) * 13.5} ${-19 + sin(a) * 13.5}`,
          'rgba(12,8,20,.8)',
          2.2,
        );
      }
      dot(c, 0, -19, 9, '#c7d0dc', false);
      eyes(c, 0, -20, 4.4, 3.4, 0);
      trace(c, 'M-2.5-14h5', INK, 1.8);
    },
  ],
  /* Satnav with a map, sure of itself and wrong */
  satnav: [
    70,
    72,
    (c, f) => {
      legs(c, 11, f, 8);
      box(c, -28, -56, 56, 47, 7, '#28213a');
      box(c, -23, -51, 46, 37, 3, '#a9d99a');
      c.save();
      c.beginPath();
      c.rect(-22, -50, 44, 35);
      c.clip();
      trace(c, 'M-26-22H2V-54M2-30H26', '#fff', 9);
      trace(c, 'M-26-22H2V-54', '#3d8ac4', 4);
      c.restore();
      eyes(c, 0, -36, 8.5, 5.8);
      trace(c, 'M-5-22q5-3.5 10 0', INK, 2.8);
      poly(
        c,
        [
          [15, -26],
          [21, -16],
          [15, -19],
          [9, -16],
        ],
        '#dc3a35',
      );
      box(c, -6, -62, 12, 7, 3, '#5b6488');
    },
  ],
  /* Turn arrow, what the satnav bursts into */
  turnarrow: [
    34,
    30,
    (c) => {
      box(c, -14, -25, 28, 22, 5, '#3d6fd0');
      trace(c, 'M-6-7V-14Q-6-17-3-17H5M1-21.5L6-17L1-12.5', '#fff', 3);
    },
  ],
  /* Marten, facing right, with a cable it has bitten through */
  marten: [
    88,
    52,
    (c, f) => {
      for (const [s, x] of [
        [-1, -14],
        [1, 10],
      ] as const) {
        const [u, v] = stride(s, f, 5, 3);
        line(
          c,
          [
            [x, -14],
            [x + u, -4 + v],
          ],
          8,
          '#5c3d28',
        );
      }
      curl(
        c,
        '#5c3d28',
        `M-18-24Q-30-20-36 ${-34 - f * 3}Q-42 ${-46 - f * 3}-33 ${-44 - f * 3}Q-24 ${-42 - f * 2}-14-30Z`,
      );
      curl(c, '#7a5236', 'M-24-14Q-28-32-8-31Q8-33 18-28Q24-16 14-11Q-8-7-24-14Z');
      curl(c, '#fff3d6', 'M10-27Q20-26 20-16Q12-9 7-14Z');
      for (const x of [9, 24]) {
        dot(c, x, -41, 5.5, '#7a5236', true);
        dot(c, x, -40.5, 2.6, '#e8b9a0', false);
      }
      curl(c, '#7a5236', 'M4-32Q6-43 18-42Q30-41 37-29Q38-24 32-22Q12-17 4-32Z');
      eyes(c, 19, -33, 5.6, 4.4);
      dot(c, 36.5, -28, 2.6, INK);
      /* cable in its mouth */
      trace(c, 'M26-22Q34-18 30-10Q27-5 35-4', INK, 6);
      trace(c, 'M26-22Q34-18 30-10Q27-5 35-4', '#dc3a35', 3);
      trace(c, 'M35-4l4-3M35-4l5 0M35-4l4 3', '#ffc93c', 1.6);
    },
  ],
  /* Charging station with cable and plug */
  charger: [
    76,
    80,
    (c, f) => {
      legs(c, 11, f, 8);
      box(c, -20, -66, 40, 58, 7, '#e8edf2');
      box(c, 11, -62, 8, 50, 3, '#c3ccd6', false);
      box(c, -20, -66, 40, 10, 5, '#3d8a6a');
      box(c, -14, -52, 27, 21, 3, '#28324a');
      eyes(c, -0.5, -41, 6.8, 4.9);
      trace(c, 'M-5-26q5-3.5 10 0', INK, 2.6);
      poly(
        c,
        [
          [1, -22],
          [-6, -14],
          [-1, -14],
          [-3, -9],
          [5, -17],
          [0, -17],
        ],
        '#8ccf8a',
        false,
      );
      const y = -34 + f * 2;
      trace(c, `M19-20Q34-10 32 ${y + 8}`, INK, 6);
      trace(c, `M19-20Q34-10 32 ${y + 8}`, '#5b6488', 3);
      box(c, 26, y - 4, 12, 14, 3, '#3d8a6a');
      for (const x of [28.5, 33.5]) box(c, x, y - 10, 2.4, 6, 0, '#c7d0dc', false);
    },
  ],
  /* Rolling shelf: a mobile shelf on rails, the hand wheel turns while it moves */
  rollshelf: [
    150,
    176,
    (c, f) => {
      box(c, -62, -9, 124, 7, 2, '#5b6488');
      for (const x of [-40, 40]) dot(c, x, -9, 8, '#28213a');
      box(c, -54, -158, 108, 146, 5, '#7d8794');
      box(c, -54, -158, 108, 15, 5, '#a9b3c0');
      box(c, 41, -143, 12, 129, 2, '#66707d', false);
      /* files on two boards, below and above the face */
      for (const [y, h] of [
        [-139, 34],
        [-46, 30],
      ] as const) {
        box(c, -46, y, 86, h, 2, '#2f3442');
        for (let i = 0, x = -43; x < 30; i++) {
          const w = 8 + ((i * 5 + h) % 6),
            top = 5 + ((i * 7 + h) % 8);
          if (x + w < 39) {
            box(c, x, y + top, w, h - top - 1, 1, SPINES[(i * 5 + h) % 6]!, false);
            box(c, x + 2, y + top + 4, w - 4, 7, 0.5, '#fbf6e9', false);
          }
          x += w + 1.4;
        }
      }
      trace(c, 'M-48-151H34', 'rgba(255,255,255,.5)', 2.4);
      eyes(c, -4, -86, 18, 13);
      /* gap between two boards as a mouth */
      box(c, -30, -65, 52, 13, 4, '#17131d');
      for (const x of [-22, -9, 4]) box(c, x, -65, 9, 6, 1, '#fbf6e9', false);
      /* hand wheel at the side */
      c.save();
      c.translate(56, -80);
      c.rotate(f * 0.5);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        line(
          c,
          [
            [0, 0],
            [cos(a) * 13, sin(a) * 15],
          ],
          5,
        );
      }
      c.lineWidth = 9;
      c.beginPath();
      c.ellipse(0, 0, 14, 17, 0, 0, TAU);
      c.stroke();
      c.lineWidth = 4.4;
      c.strokeStyle = '#dc3a35';
      c.stroke();
      c.restore();
      dot(c, 56, -80, 4.5, '#ffd94a');
    },
  ],
  /* File that the rolling shelf throws */
  file: [
    34,
    30,
    (c) => {
      box(c, -13, -26, 26, 22, 2, '#c9966a');
      box(c, -13, -26, 6, 22, 1, '#a87648', false);
      box(c, -4, -22, 13, 7, 1, '#fbf6e9', false);
      trace(c, 'M-2-18.5H7', '#dc3a35', 2);
    },
  ],
  /* Data protection officer: grey suit with a padlock, a redacted form and a thick black marker */
  privacy: [
    140,
    152,
    scaled(
      1.8,
      person({
        shirt: '#3b4a6b',
        dim: '#2d3a57',
        legs: '#28213a',
        skin: '#d9a57c',
        wide: 1,
        bags: '#b98462',
        front: (c) => {
          poly(
            c,
            [
              [-6, -37],
              [6, -37],
              [0, -26],
            ],
            '#fff',
          );
          /* form with black lines */
          box(c, -30, -35, 19, 24, 1, '#fff');
          for (const [y, w] of [
            [-31, 12],
            [-26.5, 8],
            [-22, 13],
            [-17.5, 10],
          ] as const)
            box(c, -27, y, w, 2.8, 0, '#17131d', false);
          /* padlock on the lapel */
          c.save();
          c.lineWidth = 2;
          c.strokeStyle = '#ffd94a';
          c.beginPath();
          c.arc(8, -27, 2.6, PI, 0);
          c.stroke();
          c.restore();
          box(c, 4.5, -27, 7, 6, 1, '#ffd94a', false);
          /* marker */
          c.save();
          c.translate(21, -22);
          c.rotate(0.35);
          box(c, -3.5, -14, 7, 19, 2, '#17131d');
          box(c, -2, -18, 4, 5, 1, '#5b6488');
          box(c, -3.5, -3, 7, 3, 0, '#dc3a35', false);
          c.restore();
        },
        detail: (c) => trace(c, 'M-7-36L0-24M7-36L1-25', 'rgba(255,255,255,.3)', 1.6),
        hair: (c) => {
          curl(c, '#8a8794', 'M-17-44Q-22-69 0-70Q21-69 17-44Q15-58 6-61Q-8-62-13-52Z');
          dot(c, 0, -73, 6.5, '#8a8794', true);
          line(
            c,
            [
              [-9, -78],
              [9, -69],
            ],
            2.6,
            '#dc3a35',
          );
        },
        top: (c) => {
          /* square glasses and strict brows */
          c.save();
          c.lineWidth = 2.4;
          c.strokeStyle = '#17131d';
          for (const x of [-4, 8]) c.strokeRect(x - 5.5, -53, 11, 10);
          c.restore();
          trace(c, 'M-11-58L0-55M15-58L5-55', INK, 2.6);
        },
      }),
    ),
  ],
  /* Forgotten archivist: long beard, cardigan with patches, card index under the arm, lantern in the hand */
  archivist: [
    146,
    146,
    scaled(
      1.85,
      person({
        shirt: '#7d6a4c',
        dim: '#64533a',
        legs: '#4b4250',
        skin: '#e6c3a4',
        wide: 2,
        stiff: true,
        bald: true,
        front: (c) => {
          /* card index with cards sticking out */
          for (const [x, col] of [
            [-27, '#fbf6e9'],
            [-21, '#ffe2a8'],
            [-15, '#fbf6e9'],
          ] as const)
            box(c, x, -34, 9, 9, 1, col);
          box(c, -29, -28, 27, 14, 2, '#9a6a44');
          box(c, -20, -24, 9, 5, 1, '#ffd94a', false);
          box(c, 1, -19, 7, 4, 1, '#64533a', false);
          oilLantern(c, 21, -23);
        },
        hair: (c) => {
          /* wreath of hair and a beard down to the belt */
          for (const s of [-1, 1])
            curl(
              c,
              '#dcdce0',
              `M${s * 12}-58Q${s * 24}-58 ${s * 20}-46Q${s * 20}-38 ${s * 13}-40Z`,
            );
          curl(
            c,
            '#ecebea',
            'M-15-47Q-12-41-3-42Q2-46 8-42Q14-42 15-47Q19-32 9-20Q4-12 0-9Q-5-13-9-20Q-19-32-15-47Z',
          );
          trace(c, 'M-8-33Q-6-23-1-15M8-33Q6-24 2-17M1-34L0-22', 'rgba(80,80,110,.4)', 1.5);
          trace(c, 'M-2-37.5Q2-35.5 6-37.5', INK, 1.8);
        },
        top: (c) => {
          /* reading glasses and bushy brows */
          for (const x of [-4, 8]) {
            c.save();
            c.lineWidth = 1.9;
            c.strokeStyle = '#8a5a30';
            c.beginPath();
            c.arc(x, -48, 6.2, 0, TAU);
            c.stroke();
            c.restore();
          }
          trace(c, 'M-9-57L0-54.5M13-57L4-54.5', '#ecebea', 4);
        },
      }),
    ),
  ],
  /* False lantern in the dark */
  lantern: [28, 34, (c) => oilLantern(c, 0, -31)],
  /* Index card that has to be returned */
  overdue: [
    34,
    28,
    (c) => {
      box(c, -14, -24, 28, 20, 2, '#fbf6e9');
      box(c, -14, -24, 28, 5.5, 1, '#dc3a35', false);
      trace(c, 'M-10-14.5H6M-10-10H9', 'rgba(42,22,74,.55)', 1.8);
    },
  ],
  /* Low metal shelf full of files */
  shelf: [
    228,
    78,
    (c) => {
      box(c, -110, -70, 220, 67, 3, '#5d6672');
      box(c, -110, -70, 220, 20, 3, '#939daa');
      /* boxes and stacks on top */
      for (const [x, w, h, col] of [
        [-94, 40, 13, '#c9966a'],
        [-22, 30, 9, '#fbf6e9'],
        [42, 46, 14, '#b98458'],
      ] as const) {
        box(c, x, -57 - h, w, h, 2, col);
        box(c, x + w * 0.35, -54 - h, w * 0.3, 5, 1, '#fff', false);
      }
      for (let i = 0; i < 3; i++) {
        const x = -105 + i * 72;
        box(c, x, -48, 66, 41, 2, '#2f3442');
        for (let j = 0, u = x + 3; u < x + 60; j++) {
          const w = 6 + ((i * 5 + j * 3) % 5),
            h = 26 + ((i * 3 + j * 7) % 9);
          if ((i * 3 + j) % 9 !== 6 && u + w < x + 64) {
            box(c, u, -8 - h, w, h, 1, SPINES[(i * 2 + j * 5) % 6]!, false);
            box(c, u + 1.5, -4 - h, w - 3, 6, 0.5, '#fbf6e9', false);
          }
          u += w + 1.2;
        }
      }
      trace(c, 'M-105-67.5H105', 'rgba(255,255,255,.45)', 2);
    },
  ],
  /* Card index cabinet with small drawers */
  cardcabinet: [
    92,
    92,
    (c) => {
      for (const x of [-32, 32]) box(c, x - 5, -12, 10, 10, 2, '#4d2a1c');
      box(c, -40, -78, 80, 68, 4, '#9a6a44');
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          const open = i === 2 && j === 1,
            x = -36 + i * 18.4,
            y = -73 + j * 15;
          if (open) box(c, x + 1, y - 5, 14, 9, 1, '#fbf6e9');
          box(c, x, y + (open ? 2 : 0), 16.6, 12.5, 1.5, open ? '#cf9a68' : '#b98458');
          box(c, x + 4, y + 3 + (open ? 2 : 0), 8.6, 4, 0.5, '#fbf6e9', false);
          dot(c, x + 8.3, y + 9.5 + (open ? 2 : 0), 1.3, '#ffd94a');
        }
      trace(c, 'M-36-76H34', 'rgba(255,226,180,.6)', 2);
    },
  ],
  /* Table in the reading room with a green lamp and an open file */
  readingtable: [
    166,
    118,
    (c) => {
      for (const x of [-60, 60]) box(c, x - 6, -40, 12, 37, 3, '#5b3a28');
      box(c, -76, -46, 152, 12, 4, '#6b4630');
      box(c, -76, -74, 152, 32, 6, '#a3764e');
      line(
        c,
        [
          [-42, -70],
          [-42, -96],
        ],
        5,
      );
      box(c, -54, -73, 24, 6, 3, '#ffd94a');
      curl(c, '#3f8a5c', 'M-64-92Q-62-108-42-108Q-22-108-20-92Z');
      poly(
        c,
        [
          [2, -84],
          [30, -80],
          [30, -58],
          [2, -62],
        ],
        '#fbf6e9',
      );
      poly(
        c,
        [
          [58, -84],
          [30, -80],
          [30, -58],
          [58, -62],
        ],
        '#fff',
      );
      trace(c, 'M7-77l17 2M7-71l17 2M36-75l17-2M36-69l12-1.4', 'rgba(42,22,74,.5)', 1.8);
    },
  ],
  stepstool: [
    44,
    46,
    (c) => {
      box(c, -17, -20, 34, 17, 3, '#b5503f');
      box(c, -12, -37, 24, 19, 3, '#cf6a55');
      box(c, -12, -38, 24, 7, 3, '#4b4562');
      box(c, -17, -21, 34, 6, 3, '#4b4562');
    },
  ],
  /* Parcel sorting machine: rolls on crawler tracks, swallows parcels behind rubber strips, warning light on top */
  sorter: [
    176,
    184,
    (c, f) => {
      /* chute with a parcel sliding in */
      poly(
        c,
        [
          [44, -128],
          [84, -160],
          [84, -138],
          [56, -108],
        ],
        '#8c9bb0',
      );
      c.save();
      c.translate(66 - f * 2, -146 + f * 2);
      c.rotate(-0.65);
      box(c, -13, -12, 26, 20, 2, '#d9a066');
      box(c, -3, -12, 6, 20, 0, '#f0d5a0', false);
      c.restore();
      /* tracks */
      for (const x of [-46, 46]) {
        box(c, x - 34, -26, 68, 24, 12, '#4b4562');
        for (const i of [-1, 0, 1]) dot(c, x + i * 19, -14, 7, '#a3aebd', true);
        trace(
          c,
          `M${x - 24 + f * 3}-26v4M${x - 8 + f * 3}-26v4M${x + 8 + f * 3}-26v4M${x + 22 + f * 3}-26v4`,
          '#a3aebd',
          2.4,
        );
      }
      box(c, -68, -128, 136, 106, 12, '#e8a33a');
      box(c, 46, -124, 20, 98, 9, '#c98527', false);
      /* mouth with rubber strips, teeth of the roller below */
      box(c, -46, -76, 88, 42, 6, '#28213a');
      for (let i = 0; i < 6; i++)
        box(
          c,
          -43 + i * 14 + f * (i % 2 ? 1.5 : -1.5),
          -75,
          12,
          23 + (i % 3) * 4,
          2,
          i % 2 ? '#5b6488' : '#4b5474',
        );
      /* tongue made of a belt */
      box(c, -52, -40, 100, 16, 7, '#565b70');
      trace(
        c,
        `M${-40 + f * 3}-37l6 5-6 5M${-18 + f * 3}-37l6 5-6 5M${4 + f * 3}-37l6 5-6 5M${26 + f * 3}-37l6 5-6 5`,
        '#ffd94a',
        2.6,
      );
      /* warning stripes */
      c.save();
      c.beginPath();
      c.roundRect(-66, -126, 132, 11, 5);
      c.clip();
      c.fillStyle = '#28213a';
      for (let i = 0; i < 8; i++) {
        c.beginPath();
        c.moveTo(-66 + i * 18, -114);
        c.lineTo(-57 + i * 18, -127);
        c.lineTo(-48 + i * 18, -127);
        c.lineTo(-57 + i * 18, -114);
        c.fill();
      }
      c.restore();
      trace(c, 'M-60-108L-60-60', SHINE, 3.2);
      for (const y of [-106, -92]) dot(c, 56, y, 4.5, y < -100 ? '#dc3a35' : '#5cae5a', true);
      /* scanner on top */
      box(c, -12, -144, 28, 18, 4, '#5b6488');
      dot(c, 2, -146, 10, '#dc3a35', true);
      dot(c, -1, -150, 2.8, '#fff');
      eyes(c, -4, -95, 20, 13);
    },
  ],
  /* Parcel on the belts and in the air */
  express: [
    40,
    38,
    (c) => {
      box(c, -15, -31, 30, 26, 3, '#d9a066');
      box(c, -3.5, -31, 7, 26, 0, '#f0d5a0', false);
      box(c, 5, -15, 8, 7, 1, '#fff', false);
      trace(c, 'M-11-27l5 0', 'rgba(255,255,255,.6)', 2);
    },
  ],
  /* Parcel with a glass on its label */
  fragile: [
    72,
    66,
    (c) => {
      box(c, -29, -54, 58, 50, 4, '#c98a52');
      box(c, -29, -42, 58, 9, 0, '#dc3a35', false);
      box(c, -14, -34, 28, 26, 3, '#fff');
      poly(
        c,
        [
          [-6, -30],
          [6, -30],
          [4, -21],
          [-4, -21],
        ],
        '#6fd0ff',
        false,
      );
      trace(c, 'M-6-30L-4-21L4-21L6-30M0-21v7M-5-13h10M1-30l-2 4 3 2', '#dc3a35', 2.2);
      trace(c, 'M-24-49L-8-49', SHINE, 2.4);
    },
  ],
  shard: [
    26,
    26,
    (c) =>
      poly(
        c,
        [
          [-9, -8],
          [1, -23],
          [10, -11],
          [2, -4],
        ],
        '#b8e8f2',
      ),
  ],
  /* Shelf with pigeonholes full of letters */
  pigeonholes: [
    188,
    132,
    (c) => {
      for (const x of [-78, 78]) box(c, x - 6, -14, 12, 12, 2, '#4d2a1c');
      box(c, -88, -124, 176, 114, 6, '#8a5f3e');
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 3; j++) {
          const x = -81 + i * 27.6,
            y = -117 + j * 34;
          box(c, x, y, 24, 29, 2, '#4a3328');
          const n = (i * 5 + j * 7) % 4;
          for (let q = 0; q < n; q++)
            box(
              c,
              x + 3 + q * 6,
              y + 7 + ((q + i) % 2) * 4,
              5,
              21 - ((q + i) % 2) * 4,
              1,
              ['#fff', '#ffe2a8', '#b8d8f2', '#ff9dae'][(i + q + j) % 4]!,
              false,
            );
        }
      trace(c, 'M-82-121L78-121', 'rgba(255,226,180,.6)', 2.2);
    },
  ],
  /* Pile of parcels */
  parcels: [
    84,
    104,
    (c) => {
      box(c, -32, -42, 38, 40, 3, '#c98a52');
      box(c, -17, -42, 8, 40, 0, '#f0d5a0', false);
      box(c, 4, -34, 29, 32, 3, '#b57f4a');
      box(c, 10, -20, 13, 10, 1, '#fff', false);
      box(c, -22, -76, 42, 34, 3, '#d9a066');
      box(c, -22, -63, 42, 7, 0, '#8fb4d8', false);
      box(c, -10, -98, 24, 22, 3, '#c98a52');
      trace(c, 'M2-98L2-76M-10-87L14-87', '#dc3a35', 2.6);
      trace(c, 'M-28-38l8 0M-18-72l12 0', 'rgba(255,255,255,.55)', 2);
    },
  ],
  /* Mail trolley with a sack */
  mailcart: [
    86,
    88,
    (c) => {
      for (const x of [-22, 22]) dot(c, x, -7, 7, '#4b4562', true);
      line(
        c,
        [
          [30, -20],
          [36, -74],
        ],
        6,
      );
      line(
        c,
        [
          [30, -20],
          [36, -74],
        ],
        3,
        '#a3aebd',
      );
      curl(c, '#e4d6b8', 'M-28-44Q-34-70-14-68L16-70Q32-68 26-44Z');
      for (const [x, y, q] of [
        [-14, -72, '#fff'],
        [4, -76, '#b8d8f2'],
      ] as const)
        box(c, x, y, 17, 14, 1, q);
      box(c, -32, -48, 64, 34, 5, '#3f6fa8');
      trace(c, 'M-26-42L20-42', 'rgba(255,255,255,.5)', 2.4);
      box(c, -11, -37, 22, 15, 2, '#ffd94a');
      trace(c, 'M-10-36L0-28L10-36', INK, 1.8);
    },
  ],
  /* Table for packing: roll of paper, scales, tape */
  packingtable: [
    166,
    102,
    (c) => {
      for (const x of [-60, 60]) box(c, x - 6, -40, 12, 37, 3, '#5b6488');
      box(c, -76, -46, 152, 12, 4, '#6f7a96');
      box(c, -76, -74, 152, 32, 6, '#b9a184');
      box(c, -68, -96, 44, 22, 10, '#d9a066');
      dot(c, -28, -85, 9, '#f0d5a0', true, 11);
      dot(c, -28, -85, 3, INK);
      box(c, -10, -88, 34, 24, 4, '#5b6488');
      box(c, -14, -92, 42, 7, 3, '#c7d0dc');
      box(c, 0, -80, 16, 9, 2, '#8ff0a8');
      box(c, 40, -86, 28, 22, 2, '#c98a52');
      box(c, 50, -86, 7, 22, 0, '#f0d5a0', false);
      trace(c, 'M-70-70L30-70', 'rgba(255,240,210,.6)', 2.2);
    },
  ],
  /* Chairwoman: white trouser suit, necklace, tablet showing the share price */
  ceo: [
    124,
    146,
    scaled(
      1.85,
      person({
        shirt: '#f4efe4',
        dim: '#d3cab8',
        legs: '#cfc6b4',
        skin: '#e8b48e',
        wide: 3,
        tail: (c) => curl(c, '#c9ccd6', 'M-17-52Q-23-38-17-33L17-33Q23-38 17-52Z'),
        front: (c) => {
          poly(
            c,
            [
              [-7, -37],
              [7, -37],
              [0, -22],
            ],
            '#2c2740',
          );
          for (const [x, y] of [
            [-6, -34.5],
            [-3, -32.5],
            [0, -31.8],
            [3, -32.5],
            [6, -34.5],
          ] as const)
            dot(c, x, y, 1.6, '#ffd94a');
          box(c, 14, -31, 16, 13, 2, '#28324a');
          trace(c, 'M17-22l3-4 3 2 4-5', '#8ff0a8', 1.8);
        },
        detail: (c) => {
          trace(c, 'M-9-36L-2-20M9-36L2-20', undefined, 1.4);
          dot(c, 0, -17.5, 1.3, '#ffd94a');
          trace(c, 'M-13-28l5 0');
        },
        hair: (c) => curl(c, '#e3e5ec', 'M-18-44Q-23-73 0-73Q23-73 18-44Q15-55 7-60Q-8-58-18-44Z'),
        top: (c) => {
          trace(c, 'M-8-66Q-13-60-14-53M8-67Q13-62 14.5-55', '#a9aebd', 1.5);
          line(
            c,
            [
              [-2, -41],
              [6, -41],
            ],
            2.4,
            '#b5322f',
          );
          for (const x of [-15.5, 15.5]) dot(c, x, -42, 1.8, '#ffd94a');
        },
      }),
    ),
  ],
  /* Finance: dark green suit, balding, huge red pencil */
  cfo: [
    124,
    146,
    scaled(
      1.85,
      person({
        shirt: '#2f6b4f',
        dim: '#235140',
        legs: '#24483a',
        skin: '#d99a72',
        wide: 5,
        bald: true,
        front: (c) => {
          poly(
            c,
            [
              [-7, -37],
              [7, -37],
              [0, -20],
            ],
            '#fff',
          );
          poly(
            c,
            [
              [-2, -36],
              [2, -36],
              [3, -26],
              [0, -21],
              [-3, -26],
            ],
            '#ffd94a',
          );
          /* Red pencil, pointing down */
          poly(
            c,
            [
              [21, -52],
              [28, -52],
              [28, -17],
              [24.5, -9],
              [21, -17],
            ],
            '#dc3a35',
          );
          box(c, 21, -55, 7, 6, 1.5, '#ffd94a');
          poly(
            c,
            [
              [22, -17],
              [27, -17],
              [24.5, -9],
            ],
            '#f3d5ae',
            false,
          );
          dot(c, 23, -25, 4, '#d99a72', true);
        },
        detail: (c) => {
          trace(c, 'M-8-36L-1-20M8-36L1-20', 'rgba(255,255,255,.3)', 1.6);
          trace(c, 'M-15-24Q-9-20-3-22', '#ffd94a', 1.5);
          trace(c, 'M23-47L23-29', 'rgba(255,255,255,.55)', 1.4);
        },
        hair: (c) => {
          curl(c, '#5c5664', 'M-17-44Q-20-55-14-56L-12-46Z');
          curl(c, '#5c5664', 'M17-44Q20-55 14-56L12-46Z');
        },
        top: (c) => curl(c, '#5c5664', 'M-5-41.5Q2-45.5 9-41.5Q2-39.5-5-41.5Z'),
      }),
    ),
  ],
  /* Human resources: purple suit, bun and glasses, a stack of notices under her arm */
  chro: [
    124,
    150,
    scaled(
      1.85,
      person({
        shirt: '#7a55b0',
        dim: '#5f4090',
        legs: '#3a3550',
        skin: '#8f5f45',
        wide: 2,
        tail: (c) => dot(c, 0, -71, 7.5, '#3a2430', true),
        front: (c) => {
          poly(
            c,
            [
              [-6, -37],
              [6, -37],
              [0, -25],
            ],
            '#ffe3df',
          );
          poly(
            c,
            [
              [8, -33],
              [25, -36],
              [28, -20],
              [11, -17],
            ],
            '#d9c8f0',
          );
          poly(
            c,
            [
              [6, -31],
              [23, -34],
              [26, -18],
              [9, -15],
            ],
            '#fff',
          );
          line(
            c,
            [
              [11, -26],
              [20, -27.6],
            ],
            2,
            '#dc3a35',
          );
          line(
            c,
            [
              [12, -21],
              [21, -22.6],
            ],
            1.8,
            '#8c8494',
          );
        },
        detail: (c) => {
          trace(c, 'M-8-36L-1-23', 'rgba(255,255,255,.35)', 1.6);
          dot(c, -9, -28, 2.2, '#ffd94a');
        },
        hair: (c) => curl(c, '#4a2f3c', 'M-17-47Q-22-70 0-70Q22-70 17-47Q14-58 2-61Q-12-58-17-47Z'),
        top: (c) => {
          for (const x of [-4, 8]) {
            c.save();
            c.lineWidth = 2;
            c.strokeStyle = '#ffd94a';
            c.beginPath();
            c.arc(x, -48, 6, 0, TAU);
            c.stroke();
            c.restore();
          }
          trace(c, 'M-10-49l-5-1M14-49l3-1', '#ffd94a', 1.8);
        },
      }),
    ),
  ],
  coin: [
    26,
    26,
    (c) => {
      dot(c, 0, -13, 9, '#ffd94a', true);
      c.save();
      c.lineWidth = 1.8;
      c.strokeStyle = '#a8751a';
      c.beginPath();
      c.arc(0, -13, 5.5, 0, TAU);
      c.stroke();
      c.restore();
      dot(c, -3.5, -16.5, 1.7, '#fff');
      trace(c, 'M0-16v6M-2-15h3.5M-1.5-10.5H2', '#a8751a', 1.4);
    },
  ],
  /* Notice of dismissal in an envelope */
  notice: [
    32,
    24,
    (c) => {
      box(c, -13, -20, 26, 17, 2, '#e6d8fa');
      line(
        c,
        [
          [-12, -19],
          [0, -10],
          [12, -19],
        ],
        2.2,
      );
      dot(c, 0, -9, 3, '#dc3a35');
    },
  ],
  /* Dark wooden conference table with chairs */
  longtable: [
    184,
    112,
    (c) => {
      for (const x of [-56, 0, 56]) {
        box(c, x - 15, -106, 30, 32, 8, '#4a2f3c');
        trace(c, `M${x - 7}-101L${x - 7}-82M${x + 7}-101L${x + 7}-82`, 'rgba(255,255,255,.16)');
      }
      box(c, -58, -34, 24, 31, 4, '#4d2a1c');
      box(c, 34, -34, 24, 31, 4, '#4d2a1c');
      box(c, -86, -44, 172, 14, 5, '#5b3222');
      box(c, -86, -82, 172, 42, 12, '#7f4a2f');
      trace(
        c,
        'M-76-70Q-40-74-8-70T70-72M-78-60Q-30-56 6-60T78-58M-70-49Q-34-52 4-49T66-50',
        'rgba(60,26,14,.4)',
      );
      trace(c, 'M-80-76L74-76', 'rgba(255,226,180,.55)', 2.2);
      trace(c, 'M-78-37L78-37', '#e0b04a', 2);
      /* Papers, water and a microphone in the middle */
      for (const x of [-60, 34]) {
        poly(
          c,
          [
            [x, -66],
            [x + 19, -68],
            [x + 21, -50],
            [x + 2, -48],
          ],
          '#fff',
        );
        trace(c, `M${x + 5}-62l10-1M${x + 5.5}-57l11-1M${x + 6}-53l7-.7`, '#8c8494');
        box(c, x + 25, -66, 8, 12, 2, '#b8e8f2');
      }
      dot(c, -6, -52, 8, '#4b4562', true, 4);
      line(
        c,
        [
          [-6, -53],
          [2, -68],
        ],
        3,
      );
      dot(c, 3, -70, 3.4, '#8c8494', true);
    },
  ],
  armchair: [
    72,
    70,
    (c) => {
      for (const x of [-20, 20]) box(c, x - 3, -9, 6, 8, 2, '#d9a93f');
      box(c, -24, -62, 48, 44, 12, '#6b3d2c');
      for (const [x, y] of [
        [-11, -50],
        [0, -46],
        [11, -50],
        [-6, -39],
        [6, -39],
      ] as const)
        dot(c, x, y, 1.8, '#3f2018');
      trace(c, 'M-15-57Q0-61 13-57', 'rgba(255,220,190,.5)', 2.2);
      box(c, -21, -30, 42, 22, 7, '#855039');
      for (const s of [-1, 1]) box(c, s * 25 - 7, -38, 14, 31, 7, '#744231');
    },
  ],
  /* Marble column with a golden base */
  column: [
    64,
    164,
    (c) => {
      box(c, -25, -20, 50, 18, 4, '#d9a93f');
      box(c, -17, -142, 34, 124, 3, '#e4ddd3');
      trace(c, 'M-9-138L-9-22M0-138L0-22M9-138L9-22', 'rgba(90,74,100,.28)', 2.4);
      trace(c, 'M-13-120Q-4-104-10-88T-2-58M8-74Q14-60 6-44', 'rgba(110,100,130,.35)', 1.4);
      box(c, -25, -158, 50, 18, 4, '#d9a93f');
      trace(c, 'M-20-152L14-152M-20-14L14-14', SHINE, 2);
    },
  ],
  /* Cars that drive through the car park, cars in the parking bays and one parked along the lane */
  car: [152, 72, sideCar('#d9604c', '#a83f35')],
  car2: [152, 72, sideCar('#5b9fc4', '#3b7599')],
  car3: [152, 72, sideCar('#e3bf52', '#b18a2c')],
  convoycar: [152, 72, sideCar('#3a3550', '#1f1a2c')],
  longcar: [152, 72, sideCar('#8fae8a', '#64835f')],
  parkedcar: [92, 86, frontCar('#a8b2c4', '#7c879c')],
  parkedcar2: [92, 86, frontCar('#6fa58c', '#4a7a64')],
  parkedcar3: [92, 86, frontCar('#b98ab0', '#8a6184')],
  /* Pay station: ticket machine with a small roof, the slot is its mouth */
  paystation: [
    140,
    176,
    (c, f) => {
      box(c, -46, -12, 92, 10, 2, '#5b6488');
      box(c, -42, -138, 84, 130, 6, '#ffd94a');
      box(c, 28, -132, 11, 122, 2, '#d9a52c', false);
      /* roof with the blue sign */
      curl(c, '#3d6f9e', 'M-52-136L-44-168Q-43-172-38-172H38Q43-172 44-168L52-136Z');
      /* a coin instead of a letter, the figure is mirrored when it turns */
      dot(c, 0, -154, 10, '#ffc93c', true);
      box(c, -2, -160, 4, 12, 1, '#fff3b0', false);
      box(c, -34, -128, 60, 44, 4, '#28324a');
      eyes(c, -4, -106, 14, 11);
      /* buttons and coin slot */
      for (const [x, q] of [
        [-28, '#dc3a35'],
        [-15, '#5cae5a'],
      ] as const)
        dot(c, x, -72, 5, q, true);
      box(c, 2, -80, 24, 15, 2, '#c7d0dc');
      trace(c, 'M14-77V-68', INK, 3.4);
      /* ticket hanging out of the mouth */
      box(c, -33, -58, 58, 18, 4, '#17131d');
      for (const x of [-26, -13, 0, 13]) box(c, x, -58, 9, 6, 1, '#fff', false);
      c.save();
      c.translate(-3, -45);
      c.rotate(f * 0.1);
      box(c, -12, 0, 24, 26, 1, '#fff');
      trace(c, 'M-7 8H7M-7 14H3M-7 20H6', '#8c8494', 2);
      c.restore();
      trace(c, 'M-36-130V-20', 'rgba(255,255,255,.7)', 3);
    },
  ],
  /* Ticket that the pay station spits */
  stub: [
    34,
    26,
    (c) => {
      box(c, -14, -21, 28, 17, 2, '#fff');
      box(c, -14, -21, 9, 17, 1, '#3d6f9e', false);
      trace(c, 'M-1-16H10M-1-12H7M-1-8H10', '#8c8494', 2);
    },
  ],
  /* Parking attendant: peaked cap, moustache, bright vest, ticket pad and whistle */
  attendant: [
    140,
    156,
    scaled(
      1.8,
      person({
        shirt: '#3d6f9e',
        dim: '#2d5478',
        legs: '#28213a',
        skin: '#eeb08c',
        wide: 3,
        bags: '#c98a68',
        front: (c) => {
          /* vest with reflecting stripes */
          poly(
            c,
            [
              [-14, -36],
              [-5, -37],
              [0, -24],
              [5, -37],
              [14, -36],
              [15, -12],
              [-15, -12],
            ],
            '#d8f04a',
          );
          box(c, -14.5, -22, 29, 4, 0, '#f4f7fa', false);
          trace(c, 'M0-24V-12', INK, 1.6);
          /* pad with a ticket */
          c.save();
          c.translate(-23, -23);
          c.rotate(-0.2);
          box(c, -8, -11, 16, 20, 1, '#fff');
          box(c, -8, -11, 16, 5, 1, '#dc3a35', false);
          trace(c, 'M-5-2H5M-5 2H3M-5 6H4', '#8c8494', 1.6);
          c.restore();
          /* whistle on a cord */
          trace(c, 'M-5-36Q4-24 9-29', '#dc3a35', 1.8);
          dot(c, 10, -28, 3.2, '#c7d0dc', true, 1.8);
        },
        hair: (c) =>
          curl(c, '#6d4a34', 'M-18-46Q-22-66 0-68Q22-66 18-46Q16-56 8-60H-8Q-16-56-18-46Z'),
        top: (c) => {
          trace(c, 'M-4-40.5Q-1-42.5 2-41Q5-42.5 8-40.5', '#6d4a34', 4.4);
          curl(c, '#28436b', 'M-19-62Q-24-78-10-79Q0-83 11-79Q24-78 19-62Z');
          box(c, -18, -67, 36, 6, 1, '#d8f04a');
          trace(c, 'M-15-59Q2-56 20-59', '#17131d', 4.6);
          dot(c, 0, -72.5, 3.4, '#ffd94a');
        },
      }),
    ),
  ],
  /* Wheel clamp */
  clamp: [
    52,
    44,
    (c) => {
      box(c, -22, -14, 44, 11, 4, '#ffd94a');
      curl(c, '#ffd94a', 'M-22-12V-30Q-21-38-12-37L-10-28Q-13-28-13-24V-12Z');
      curl(c, '#ffd94a', 'M22-12V-30Q21-38 12-37L10-28Q13-28 13-24V-12Z');
      dot(c, 0, -14, 9, '#dc3a35', true);
      dot(c, 0, -14, 3, '#fff');
    },
  ],
  /* Tow truck with a crane and a light on the roof */
  towtruck: [
    200,
    116,
    (c, f) => {
      const y = f * 1.1;
      /* crane with its hook */
      line(
        c,
        [
          [-22, -40 + y],
          [-78, -88 + y],
        ],
        12,
      );
      line(
        c,
        [
          [-22, -40 + y],
          [-78, -88 + y],
        ],
        6,
        '#ff9a3c',
      );
      trace(c, `M-78 ${-86 + y}V${-58 + y}q0 8 8 7`, INK, 3.4);
      curl(
        c,
        '#ff9a3c',
        `M-90 ${-16 + y}V${-40 + y}H8V${-78 + y}Q9 ${-84 + y} 16 ${-84 + y}H44Q51 ${-84 + y} 55 ${-77 + y}L70 ${-50 + y}L86 ${-46 + y}Q93 ${-44 + y} 93 ${-36 + y}V${-16 + y}Z`,
      );
      poly(
        c,
        [
          [18, -52 + y],
          [18, -75 + y],
          [43, -75 + y],
          [57, -52 + y],
        ],
        '#bfe3f2',
      );
      box(c, 20, -96 + y, 20, 12, 4, f > 0 ? '#ffd94a' : '#fff3b0');
      box(c, -90, -28 + y, 183, 8, 2, '#28213a');
      for (const x of [-76, -52, -28]) box(c, x, -28 + y, 12, 8, 0, '#fff', false);
      box(c, 83, -42 + y, 10, 10, 3, '#fff3b0');
      box(c, -91, -40 + y, 7, 10, 2, '#dc3a35');
      for (const x of [-56, 58]) wheel(c, x, f);
    },
  ],
  companycar: [214, 110, limousine(false)],
  wreck: [214, 116, limousine(true)],
  /* Concrete pillar with a bumper in warning colours */
  pillar: [
    52,
    158,
    (c) => {
      box(c, -19, -152, 38, 150, 3, '#b9bcc2');
      box(c, -19, -106, 38, 26, 1, '#3d8a6a');
      trace(c, 'M-8-100V-86M-8-93H-2M-2-100V-86M5-98L9-101V-86', '#fff', 3.4);
      box(c, -21, -38, 42, 34, 2, '#ffd94a');
      c.save();
      c.beginPath();
      c.rect(-19.5, -36.5, 39, 31);
      c.clip();
      for (const x of [-26, -8, 10])
        poly(
          c,
          [
            [x, -4],
            [x + 9, -4],
            [x + 27, -39],
            [x + 18, -39],
          ],
          INK,
          false,
        );
      c.restore();
      trace(c, 'M-15-148V-112M-13-70L-9-58L-13-48', 'rgba(255,255,255,.45)', 2);
    },
  ],
  cones: [
    62,
    48,
    (c) => {
      for (const [x, y] of [
        [12, -6],
        [-13, 0],
      ] as const) {
        box(c, x - 14, y - 7, 28, 6, 2, '#c4532c');
        poly(
          c,
          [
            [x - 9, y - 7],
            [x - 3, y - 38],
            [x + 3, y - 38],
            [x + 9, y - 7],
          ],
          '#ff8a3c',
        );
        poly(
          c,
          [
            [x - 6.6, y - 17],
            [x - 4.8, y - 27],
            [x + 4.8, y - 27],
            [x + 6.6, y - 17],
          ],
          '#fff',
          false,
        );
      }
    },
  ],
  /* Palm in a golden pot */
  goldplant: [
    124,
    124,
    (c) => {
      line(
        c,
        [
          [0, -32],
          [2, -78],
        ],
        8,
      );
      line(
        c,
        [
          [0, -32],
          [2, -78],
        ],
        4,
        '#a86d45',
      );
      for (const a of [-1.75, 1.75, -1.1, 1.1, -0.45, 0.45]) {
        c.save();
        c.translate(2, -76);
        c.rotate(a);
        curl(c, a < 0 ? '#5cae5a' : '#3f8f4f', 'M0 2Q-13-18-3-42Q12-22 0 2Z');
        trace(c, 'M0-3Q-3-20-3-36', 'rgba(20,60,36,.45)');
        c.restore();
      }
      dot(c, 0, -35, 17, '#5a3825', true, 4.5);
      poly(
        c,
        [
          [-20, -35],
          [20, -35],
          [14, -2],
          [-14, -2],
        ],
        '#e0b04a',
      );
      trace(c, 'M-18-28L18-28M-16-9L15-9', 'rgba(90,50,10,.45)', 2);
      trace(c, 'M-12-23L-10-12', SHINE, 2.6);
    },
  ],
  table: [
    176,
    100,
    (c) => {
      for (const x of [-56, 0, 56]) {
        box(c, x - 3, -90, 6, 12, 2, '#6d5a4a');
        dot(c, x, -91, 14, '#dc3a35', true, 6);
      }
      box(c, -76, -38, 10, 36, 3, '#6d5a4a');
      box(c, 66, -38, 10, 36, 3, '#6d5a4a');
      box(c, -84, -44, 168, 14, 4, '#c9bfa8');
      box(c, -84, -80, 168, 42, 7, '#fbf6e9');
      for (const [x, y, q] of [
        [-54, -60, '#a9c653'],
        [4, -58, '#e9b04a'],
      ] as const) {
        box(c, x - 23, y - 14, 46, 28, 4, '#5b8fb0');
        dot(c, x - 5, y, 12, '#fff', true, 9);
        dot(c, x - 5, y, 7.5, q, false, 5);
        box(c, x + 11, y - 9, 8, 11, 2, '#b8e8e2');
      }
      trace(c, 'M-78-75L78-75', 'rgba(255,255,255,0.95)', 2);
      trace(c, 'M-20-42l28 0M30-41l30 0M-76-43l24 0', 'rgba(120,96,60,.35)', 1.8);
      /* Cutlery, napkins and crumbs */
      trace(c, 'M-38-50l0-14M-34-50l0-14M20-48l0-14M24-48l0-14', '#dfe6ee', 1.8);
      poly(
        c,
        [
          [34, -62],
          [44, -65],
          [46, -55],
          [36, -52],
        ],
        '#fff',
      );
      for (const [x, y] of [
        [-24, -48],
        [38, -47],
        [44, -45],
        [-76, -62],
      ] as const)
        dot(c, x, y, 1.1, '#c08a4e');
      trace(c, 'M-65-65Q-63-68-59-68M-7-63Q-5-66-1-66', '#b9cad6', 1.4);
      box(c, 50, -70, 9, 15, 3, '#fff');
      box(c, 62, -68, 9, 15, 3, '#4b4562');
      for (const x of [-56, 0, 56]) dot(c, x, -14, 14, '#dc3a35', true, 6);
      dot(c, 54.5, -67, 0.9, INK);
      dot(c, 66.5, -65, 0.9, '#fff');
      trace(
        c,
        'M-64-17l8-1M-8-17l8-1M48-17l8-1M-64-94l8-1M-8-94l8-1M48-94l8-1',
        'rgba(255,255,255,0.5)',
        2,
      );
    },
  ],
  traycart: [
    64,
    96,
    (c) => {
      for (const x of [-19, 19]) dot(c, x, -5, 5, '#4b4562', true);
      box(c, -25, -84, 50, 76, 4, '#8c9bb0');
      for (let i = 0; i < 4; i++) {
        box(c, -20, -76 + i * 17, 40, 12, 2, '#4b5568');
        box(c, -18, -70 + i * 17, 36, 5, 2, ['#5b8fb0', '#dc3a35', '#5b8fb0', '#e9b04a'][i]!);
      }
      /* Handles, edge and shine of the wheels */
      trace(c, 'M-22-80L-22-12', 'rgba(255,255,255,0.45)', 2);
      trace(
        c,
        'M-14-66.5l10 0M-14-49.5l10 0M-14-32.5l10 0M-14-15.5l10 0',
        'rgba(255,255,255,0.55)',
        1.4,
      );
      trace(c, 'M-9-81l18 0', INK, 2.4);
    },
  ],
  tray: [
    70,
    52,
    (c) => {
      for (const x of [-20, 20]) dot(c, x, -5, 5, '#4b4562', true);
      box(c, -32, -20, 64, 12, 5, '#3d8ac4');
      c.beginPath();
      c.arc(-9, -30, 15, 0, PI);
      c.closePath();
      c.fillStyle = '#fff';
      c.fill();
      c.stroke();
      dot(c, -9, -30, 15, '#a9c653', true, 5);
      box(c, 13, -40, 12, 20, 3, '#ffd94a');
      box(c, 13, -40, 12, 6, 3, '#fff');
      /* Herbs, reflection and label */
      dot(c, -13, -30, 1.6, '#ff8a3c');
      dot(c, -5, -31, 1.6, '#4f6420');
      trace(c, 'M-19-25Q-17-20-13-18', '#c7d0dc', 1.8);
      trace(c, 'M-27-16l30 0', 'rgba(255,255,255,0.5)', 1.8);
      trace(c, 'M16-28l6 0M16-25l4 0', '#b98a1f', 1.6);
    },
  ],
  ladle: [
    54,
    116,
    (c) => {
      line(
        c,
        [
          [14, -20],
          [18, -108],
        ],
        11,
      );
      line(
        c,
        [
          [14, -20],
          [18, -108],
        ],
        5,
        '#c7d0dc',
      );
      c.beginPath();
      c.arc(0, -24, 21, 0, PI);
      c.closePath();
      c.fillStyle = '#c7d0dc';
      c.fill();
      c.stroke();
      dot(c, 0, -24, 21, '#a9c653', true, 7);
    },
  ],
  dumpling: [
    30,
    30,
    (c) => {
      dot(c, 0, -14, 12, '#f1dca0', true);
      dot(c, -4, -18, 3.5, '#fff6d6');
      dot(c, 4, -12, 2, '#7f9c34');
      dot(c, -3, -9, 1.6, '#7f9c34');
    },
  ],
  /* Three desks of the same size, so that the obstacle matches the picture */
  desk: [
    170,
    124,
    (c) => {
      desktop(c);
      monitor(c, -32, 64);
      keyboard(c, -22);
      papers(c);
      mugOnDesk(c, 42);
    },
  ],
  desk2: [
    170,
    124,
    (c) => {
      desktop(c);
      monitor(c, -56, 54, '#cfe0f5');
      monitor(c, 2, 54, '#28324a');
      keyboard(c, -30);
      /* Rubber duck */
      curl(c, '#ffd94a', 'M46-46Q44-55 51-54Q50-61 56-61Q62-61 61-54Q64-46 56-45Z');
      poly(
        c,
        [
          [61, -57],
          [66, -55],
          [61, -53],
        ],
        '#ff8a3c',
      );
      dot(c, 57.5, -57, 1.2, INK);
      mugOnDesk(c, 24, '#3d8ac4');
    },
  ],
  desk3: [
    170,
    124,
    (c) => {
      desktop(c);
      /* Lamp */
      line(
        c,
        [
          [-52, -62],
          [-60, -84],
          [-44, -100],
        ],
        6,
      );
      line(
        c,
        [
          [-52, -62],
          [-60, -84],
          [-44, -100],
        ],
        2.6,
        '#dc3a35',
      );
      poly(
        c,
        [
          [-50, -106],
          [-40, -108],
          [-28, -92],
          [-46, -88],
        ],
        '#dc3a35',
      );
      dot(c, -52, -60, 9, '#4b4562', true, 4);
      /* Stack of files */
      for (const [i, col] of ['#3f7d8c', '#ef7f3a', '#5cae5a', '#6a4c93'].entries()) {
        box(c, 26 + (i % 2) * 3, -61 - i * 8, 34, 8, 2, col);
        box(c, 31 + (i % 2) * 3, -58.5 - i * 8, 10, 3, 1, '#fff', false);
      }
      /* Laptop */
      box(c, -24, -94, 44, 32, 4, '#a9b3bf');
      box(c, -20, -90, 36, 24, 2, '#8fd3cf', false);
      trace(c, 'M-15-84l14 0M-15-79l22 0M-15-74l18 0', '#fff', 2);
      poly(
        c,
        [
          [-24, -62],
          [20, -62],
          [26, -48],
          [-30, -48],
        ],
        '#cfd6de',
      );
      trace(c, 'M-22-58L18-58M-24-54L20-54', undefined, 2);
      mugOnDesk(c, -48, '#ffd94a', -42);
    },
  ],
  plant: [
    116,
    104,
    (c) => {
      for (const a of [-1.15, -0.6, -0.1, 0.45, 1]) {
        c.save();
        c.translate(0, -34);
        c.rotate(a);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(-15, -30, 0, -60);
        c.quadraticCurveTo(15, -30, 0, 0);
        c.fillStyle = a < 0 ? '#5cae5a' : '#3f8f4f';
        c.fill();
        c.stroke();
        trace(c, 'M0-8L0-50M0-22l-4-5M0-22l4-5M0-34l-4-5M0-34l4-5', 'rgba(20,60,36,.45)');
        c.restore();
      }
      /* Soil and rim of the pot */
      dot(c, 0, -36, 15, '#5a3825', true, 4);
      poly(
        c,
        [
          [-18, -36],
          [18, -36],
          [13, -2],
          [-13, -2],
        ],
        '#fbf6e9',
      );
      poly(
        c,
        [
          [8, -35],
          [17, -35],
          [12, -3],
          [5, -3],
        ],
        '#d5cbb2',
        false,
      );
      trace(c, 'M-16-30L16-30');
      trace(c, 'M-12-25L-10-8', SHINE, 2.4);
    },
  ],
  cooler: [
    60,
    120,
    (c) => {
      box(c, -18, -60, 36, 58, 5, '#fff');
      box(c, 8, -58, 8, 54, 3, '#cbd3dd', false);
      box(c, -10, -48, 18, 16, 3, '#4b4562');
      box(c, -15, -108, 30, 50, 11, '#7cc4ea');
      box(c, -10, -102, 6, 34, 3, '#c3e8f9', false);
      /* Water level, bubbles, taps and cups */
      trace(c, 'M-13-94Q-6-97 0-94T13-94', 'rgba(255,255,255,.75)', 1.8);
      for (const [x, y, r] of [
        [2, -80, 2.4],
        [7, -87, 1.6],
        [4, -70, 1.8],
      ] as const)
        dot(c, x, y, r, 'rgba(255,255,255,.65)');
      box(c, -8, -47, 5, 5, 1, '#3d8ac4', false);
      box(c, 1, -47, 5, 5, 1, '#dc3a35', false);
      poly(
        c,
        [
          [-6, -39],
          [2, -39],
          [0, -33],
          [-4, -33],
        ],
        '#fff',
        false,
      );
      trace(c, 'M-13-24L4-24M-13-20L4-20M-13-16L4-16');
    },
  ],
  mug: [
    44,
    44,
    (c) => {
      c.lineWidth = 7;
      c.beginPath();
      c.arc(12, -20, 7, -1.4, 1.4);
      c.stroke();
      c.lineWidth = 3;
      box(c, -14, -33, 26, 28, 5, '#fff');
      dot(c, -1, -32, 12, '#6b3d22', true, 4.5);
      box(c, -14, -21, 26, 7, 0, '#dc3a35', false);
      trace(c, 'M-10.5-27V-11', 'rgba(255,255,255,.6)', 2.4);
      trace(c, 'M-12-21.5H10M-12-13.5H10', 'rgba(42,22,74,.28)', 1);
      trace(c, 'M-8-32.5Q-4-35 2-34.5', 'rgba(255,226,190,.75)', 1.8);
    },
  ],
  thermo: [
    44,
    56,
    (c) => {
      box(c, -11, -42, 22, 38, 5, '#ffd94a');
      box(c, -8, -52, 16, 12, 4, '#dc3a35');
      box(c, 3, -40, 6, 34, 2, '#d9a92a', false);
      trace(c, 'M-7.5-37V-10', 'rgba(255,255,255,.6)', 2.6);
      trace(c, 'M-10-13H10', INK, 1.8);
      trace(c, 'M-4-51v9M0-51v9M4-51v9', 'rgba(60,8,20,.38)', 1.3);
      trace(c, 'M-4-29l5-5-1.5 6h5l-6 8 1.5-6.5h-5z', '#dc3a35', 1.8);
    },
  ],
  chair: [
    62,
    72,
    (c) => {
      for (const x of [-16, 0, 16]) {
        line(
          c,
          [
            [0, -18],
            [x, -7],
          ],
          5,
        );
        dot(c, x, -5, 4.5, '#4b4562', true);
      }
      line(
        c,
        [
          [0, -30],
          [0, -16],
        ],
        6,
      );
      box(c, -20, -36, 40, 13, 6, '#3d8ac4');
      box(c, -17, -66, 34, 32, 9, '#3d8ac4');
      box(c, 7, -63, 7, 26, 4, '#2a6796', false);
      trace(c, 'M-11-60Q-10-63-5-63H1M-14-32H10', 'rgba(255,255,255,.45)', 2);
      trace(c, 'M-12-40Q0-37 12-40M0-60V-42', 'rgba(16,40,74,.35)', 1.4);
      trace(c, 'M-17-26H17', 'rgba(16,40,74,.4)', 1.3);
      for (const x of [-16, 0, 16]) dot(c, x, -5, 1.5, '#c9c4cf');
    },
  ],
  /* Chair of the dodge roll, from the side and in a different colour than the weapon */
  rollchair: [
    72,
    72,
    (c) => {
      for (const x of [-20, 0, 20]) {
        line(
          c,
          [
            [0, -16],
            [x, -7],
          ],
          5,
        );
        dot(c, x, -5, 4.5, '#fbf6e9', true);
      }
      line(
        c,
        [
          [0, -24],
          [0, -14],
        ],
        7,
      );
      line(
        c,
        [
          [-21, -26],
          [-27, -40],
        ],
        6,
      );
      box(c, -33, -68, 11, 34, 5, '#f07f2e');
      box(c, -24, -32, 48, 12, 6, '#f07f2e');
      box(c, -20, -25, 40, 4, 2, '#c25a17', false);
    },
  ],
  /* The other seats of the dodge roll, from achievements: orange as well */
  rollstool: [
    72,
    72,
    (c) => {
      for (const x of [-20, 0, 20]) {
        line(
          c,
          [
            [0, -14],
            [x, -7],
          ],
          5,
        );
        dot(c, x, -5, 4.5, '#fbf6e9', true);
      }
      line(
        c,
        [
          [0, -28],
          [0, -12],
        ],
        7,
      );
      trace(c, 'M-13-13Q0-9 13-13', '#d8d2e0', 3);
      box(c, -22, -35, 44, 15, 7, '#f07f2e');
      box(c, -18, -25, 36, 4, 2, '#c25a17', false);
      trace(c, 'M-15-31H8', 'rgba(255,255,255,.55)', 2.2);
    },
  ],
  rollexecutive: [
    84,
    92,
    (c) => {
      for (const x of [-23, 0, 23]) {
        line(
          c,
          [
            [0, -17],
            [x, -8],
          ],
          6,
        );
        dot(c, x, -5.5, 5, '#ffd94a', true);
      }
      line(
        c,
        [
          [0, -26],
          [0, -14],
        ],
        8,
      );
      /* high padded back with a headrest */
      box(c, -40, -78, 17, 50, 8, '#e8701f');
      box(c, -41, -90, 19, 17, 8, '#f79044');
      trace(c, 'M-37-60H-27M-37-46H-27', 'rgba(90,30,4,.55)', 1.8);
      for (const y of [-53, -39]) dot(c, -32, y, 1.8, '#ffd94a');
      box(c, -30, -34, 58, 15, 7, '#f07f2e');
      box(c, -25, -24, 48, 4, 2, '#c25a17', false);
      trace(c, 'M-20-30H14', 'rgba(255,255,255,.45)', 2.2);
      /* armrest */
      line(
        c,
        [
          [13, -33],
          [13, -44],
        ],
        5,
      );
      box(c, -14, -50, 34, 8, 4, '#c25a17');
    },
  ],
  rollcart: [
    86,
    76,
    (c) => {
      for (const x of [-20, 20]) dot(c, x, -6, 5.5, '#fbf6e9', true);
      line(
        c,
        [
          [-26, -14],
          [26, -14],
        ],
        5,
        '#c25a17',
      );
      line(
        c,
        [
          [-24, -28],
          [-22, -12],
        ],
        5,
        '#c25a17',
      );
      /* basket, wider at the top */
      poly(
        c,
        [
          [-31, -50],
          [37, -50],
          [28, -24],
          [-25, -24],
        ],
        '#f07f2e',
      );
      trace(c, 'M-28-41H33M-26-33H30', '#fbe3c8', 2.2);
      trace(c, 'M-18-48L-15-26M-5-48L-4-26M8-48L7-26M21-48L18-26', '#fbe3c8', 2.2);
      /* handle behind the back */
      line(
        c,
        [
          [-31, -50],
          [-38, -63],
        ],
        5,
        '#c25a17',
      );
      box(c, -42, -70, 14, 8, 4, '#dc3a35');
    },
  ],
  rollflames: [
    100,
    78,
    (c) => {
      for (const x of [-20, 0, 20]) {
        line(
          c,
          [
            [0, -16],
            [x, -7],
          ],
          5,
        );
        dot(c, x, -5, 4.5, '#dc3a35', true);
      }
      line(
        c,
        [
          [0, -24],
          [0, -14],
        ],
        7,
      );
      /* flames shoot out behind the back */
      curl(
        c,
        '#e8402a',
        'M-22-74Q-34-76-46-70Q-39-66-37-61Q-43-61-49-55Q-41-53-38-47Q-43-46-47-39Q-34-36-22-37Z',
      );
      plain(
        c,
        '#ffd94a',
        'M-22-68Q-32-69-38-67Q-32-62-31-57Q-36-57-40-54Q-33-51-31-45Q-35-44-37-41Q-29-41-22-42Z',
      );
      box(c, -30, -70, 11, 38, 5, '#f07f2e');
      box(c, -25, -34, 50, 14, 6, '#f07f2e');
      /* painted on like on a hot rod */
      plain(c, '#ffd94a', 'M-23-21V-31Q-14-32-6-29Q-10-27-13-27Q-3-28 9-25Q0-23-6-23L2-21Z');
      box(c, -20, -22, 40, 3, 1.5, '#c25a17', false);
    },
  ],
  throne: [
    84,
    102,
    (c) => {
      for (const x of [-22, 0, 22]) {
        line(
          c,
          [
            [0, -22],
            [x, -8],
          ],
          7,
        );
        dot(c, x, -6, 6, '#ffd94a', true);
      }
      line(
        c,
        [
          [0, -40],
          [0, -20],
        ],
        9,
      );
      box(c, -25, -94, 50, 54, 13, '#7b3b2c');
      for (const x of [-10, 10]) for (const y of [-78, -60]) dot(c, x, y, 3, '#ffd94a');
      box(c, -32, -46, 64, 17, 8, '#97503c');
      trace(c, 'M-21-80Q-21-90-11-90H11Q21-90 21-80V-48', '#ffd94a', 1.8);
      trace(c, 'M-10-75L10-63M10-75L-10-63M0-88V-74', 'rgba(30,8,14,.4)', 1.5);
      trace(c, 'M-26-42H14', 'rgba(255,220,200,.45)', 2.2);
      trace(c, 'M-28-33H28', '#ffd94a', 1.6);
    },
  ],
  student: [
    64,
    74,
    person({
      shirt: '#6f7fc9',
      dim: '#5361a8',
      legs: '#4b4562',
      skin: '#e0ac80',
      /* Shoulder bag with strap */
      back: (c) => box(c, -25, -30, 17, 17, 4, '#8a5a34'),
      front: (c) => {
        line(
          c,
          [
            [-11, -18],
            [9, -36],
          ],
          4,
          '#8a5a34',
        );
        box(c, 2, -28, 9, 11, 2, '#fff');
        line(
          c,
          [
            [4, -21],
            [8, -21],
          ],
          2,
          '#ff8a3c',
        );
      },
      detail: (c) => {
        trace(c, 'M4-25l5 0', '#8c8494');
        trace(c, 'M-6-34l-1 4M4-34l0 3', '#e0ac80', 1.4);
      },
      hair: (c) =>
        curl(
          c,
          '#33241f',
          'M-17-48Q-23-60-14-66Q-10-75 0-71Q9-76 14-67Q22-62 16-49Q12-58 6-55Q2-60-3-55Q-10-60-17-48Z',
        ),
      /* Headphones around the neck */
      top: (c) => {
        for (const x of [-14, 14]) box(c, x - 4, -43, 8, 10, 3, '#ff8a3c');
      },
    }),
  ],
  salesrep: [
    66,
    74,
    person({
      shirt: '#3f5f8f',
      dim: '#2f4a73',
      legs: '#2f3a55',
      skin: '#e8b48c',
      /* Sample case in the hand */
      back: (c, f) => {
        box(c, -28, -23 - f * 2, 8, 6, 2, '#2a6f66');
        box(c, -32, -18 - f * 2, 17, 14, 3, '#3fa796');
      },
      front: (c) => {
        poly(
          c,
          [
            [-7, -37],
            [7, -37],
            [0, -23],
          ],
          '#fff',
        );
        poly(
          c,
          [
            [-2, -37],
            [3, -37],
            [3, -27],
            [0, -23],
            [-2, -27],
          ],
          '#ff8a3c',
        );
      },
      /* combed back */
      detail: (c) => {
        trace(c, 'M-8-36L-1-22M8-36L1-22', 'rgba(255,255,255,.28)', 1.6);
        trace(c, 'M0-34l2 1M0-30l2 1', SHINE, 1.2);
        box(c, 6, -30, 5, 3, 0.5, '#fff', false);
      },
      hair: (c) =>
        curl(c, '#8c8494', 'M-17-47Q-22-66-6-70Q12-73 18-60Q18-54 16-50Q14-59 4-61Q-9-61-17-47Z'),
      /* Earpiece, the microphone reaches to the mouth */
      top: (c) => {
        line(
          c,
          [
            [-15, -47],
            [-12, -40],
            [-5, -39],
          ],
          3,
        );
        box(c, -18, -53, 6, 10, 3, '#3fa796');
      },
    }),
  ],
  /* Blonde hair with a side parting, sticky notes on the blazer, clipboard under the arm */
  projectlead: [
    64,
    76,
    person({
      shirt: '#2f8f86',
      dim: '#236d66',
      legs: '#3a3550',
      skin: '#f2c6a6',
      tail: (c) =>
        curl(c, '#e9bd55', 'M-17-58Q-23-44-19-35Q-12-31-8-35L10-35Q16-31 20-36Q22-46 17-58Z'),
      back: (c, f) => {
        c.save();
        c.translate(-21, -18 - f * 2);
        c.rotate(-0.12);
        box(c, -9, -12, 17, 23, 2, '#a86f42');
        box(c, -6.5, -8, 12, 17, 1, '#fff', false);
        box(c, -4, -14.5, 7, 5, 1.5, '#8c8494');
        trace(c, 'M-4-4l7 0M-4 0l7 0M-4 4l4 0', 'rgba(42,22,74,.5)', 1.6);
        c.restore();
      },
      front: (c) => {
        poly(
          c,
          [
            [-7, -37],
            [7, -37],
            [0, -25],
          ],
          '#fff',
        );
        box(c, 3, -26, 9, 9, 1, '#6fd0ff');
        box(c, -10, -22, 8, 8, 1, '#b9e64c');
      },
      detail: (c) => {
        trace(c, 'M-8-36L-1-24M8-36L1-24', 'rgba(255,255,255,.28)', 1.6);
        trace(c, 'M5-23l5 0M5-20.5l3 0M-8-19l4 0', 'rgba(42,22,74,.5)', 1.3);
      },
      hair: (c) =>
        curl(c, '#e9bd55', 'M-17-46Q-22-71 1-71Q22-71 17-46Q17-56 10-59Q-1-59-7-65Q-9-55-17-46Z'),
      /* one note even sticks to the forehead */
      top: (c) => {
        c.save();
        c.translate(-9, -63);
        c.rotate(-0.25);
        box(c, -5, -5, 10, 10, 1, '#ff7ab8');
        c.restore();
      },
    }),
  ],
  /* Black braid, white safety helmet, hi-vis vest over a grey jumper, tool belt */
  technician: [
    64,
    78,
    person({
      shirt: '#5c6b8a',
      dim: '#47546f',
      legs: '#38415c',
      skin: '#b5764c',
      tail: (c, f) =>
        curl(
          c,
          '#2a2030',
          `M-10-54Q-22-52-23-${42 + f}Q-28-34-23-${27 + f}Q-26-20-20-${16 + f}Q-15-20-17-27Q-13-34-16-41L-8-44Z`,
        ),
      front: (c) => {
        box(c, -13, -37, 26, 19, 5, '#d3e64a');
        poly(
          c,
          [
            [-5, -37],
            [7, -37],
            [1, -27],
          ],
          '#5c6b8a',
        );
        box(c, -13, -26, 26, 4.5, 0, '#f4f6fa', false);
        box(c, -14, -18, 28, 6, 2, '#8a5a34');
        box(c, -2, -18.5, 6, 7, 1.5, '#ffd94a');
      },
      detail: (c) => {
        trace(c, 'M1-27L1-19', 'rgba(42,22,74,.55)', 1.8);
        trace(c, 'M9-14l0 5', '#c9c4cf', 3);
        trace(c, 'M-9-14l0 4', '#dc3a35', 3);
        trace(c, 'M-19-39l5 3M-22-31l5 2M-22-23l4 1', 'rgba(255,255,255,.3)', 1.6);
      },
      hair: (c) =>
        curl(c, '#2a2030', 'M-16-46Q-19-62-9-62L10-62Q19-62 16-49Q12-56 1-56Q-10-57-16-46Z'),
      hat: (c) => {
        curl(c, '#f4f6fa', 'M-17-57Q-18-76 1-76Q19-76 18-57Z');
        box(c, -3, -78, 8, 20, 3, '#dfe5f0');
        box(c, -19, -60, 43, 6, 3, '#ffd94a');
      },
    }),
  ],
  /* Dark hoodie with a code bracket, headphones around the neck, messy hair, stubble and tired eyes */
  developer: [
    62,
    76,
    person({
      shirt: '#3d4a6b',
      dim: '#2f3a55',
      legs: '#5b6488',
      skin: '#e8b48c',
      bags: '#a678a0',
      /* hood lying on the back */
      tail: (c) => curl(c, '#2f3a55', 'M-15-42Q-22-38-19-29L19-29Q23-38 16-42Z'),
      front: (c) => {
        box(c, -8, -21, 16, 7, 3, '#2f3a55', false);
        trace(c, 'M-4-37l-1 7M5-37l1 6', '#fff', 1.8);
        trace(c, 'M-4-29l-4 3l4 3M4-29l4 3l-4 3M1.5-30l-3 8', '#ffd94a', 2);
      },
      detail: (c) => trace(c, 'M-8-21q8 3 16 0'),
      hair: (c) => {
        for (const x of [-9, -6, 9, 12]) dot(c, x, -38.5 - (x > 0 ? 1 : 0), 0.7, '#6b4226');
        curl(
          c,
          '#6b4226',
          'M-17-48Q-21-59-15-64L-18-70L-10-67L-8-74L-2-68L4-74L6-68L14-71L13-65Q20-59 17-48L13-56L7-54L2-58L-4-54L-9-58Z',
        );
      },
      /* large headphones, unlike the narrow headset of the IT colleague */
      top: (c) => {
        c.save();
        c.lineWidth = 7;
        c.beginPath();
        c.arc(0, -52, 19, PI * 1.08, PI * 1.92);
        c.stroke();
        c.lineWidth = 3.4;
        c.strokeStyle = '#ffd94a';
        c.stroke();
        c.restore();
        box(c, -23, -55, 8, 15, 4, '#ffd94a');
        box(c, 15, -55, 8, 15, 4, '#ffd94a');
      },
    }),
  ],
  /* Coral bob and beret, striped top under dungarees with a splash of paint, pen behind the ear */
  designer: [
    64,
    84,
    person({
      shirt: '#fff',
      dim: '#dfe5f0',
      legs: '#3b3a55',
      skin: '#8d5a3b',
      tail: (c) =>
        curl(c, '#1f2a3f', 'M-17-58Q-23-44-20-36Q-14-33-8-37L9-37Q15-33 21-37Q23-46 17-58Z'),
      front: (c) => {
        for (const y of [-33, -28, -23]) box(c, -13, y, 26, 2.2, 0, '#3b3a55', false);
        box(c, -9, -29, 18, 15, 3, '#ff7a5c');
        trace(c, 'M-8-29l-2-8M8-29l2-8', INK, 5);
        trace(c, 'M-8-29l-2-8M8-29l2-8', '#ff7a5c', 2.6);
      },
      detail: (c) => {
        dot(c, -4, -20, 2.4, '#6fd0ff');
        dot(c, -1, -17.5, 1.3, '#6fd0ff');
        dot(c, 4, -24, 1.8, '#ffd94a');
      },
      hair: (c) =>
        curl(c, '#1f2a3f', 'M-17-45Q-21-66 0-66Q21-66 18-45L14-54Q4-57-5-55Q-13-54-13-50Z'),
      hat: (c) => {
        trace(c, 'M4-75l2-5', INK, 4);
        curl(c, '#9b6cf0', 'M-20-62Q-22-77 2-76Q22-75 20-62Q0-68-20-62Z');
      },
      top: (c) => {
        hanging(c, 17, -52, 0.5, () => {
          box(c, 15, -66, 5, 20, 2, '#fff');
          poly(
            c,
            [
              [15, -46],
              [20, -46],
              [17.5, -40],
            ],
            '#4b4562',
          );
        });
      },
    }),
  ],
  /* Checked headscarf over grey curls, teal smock with an apron pocket, yellow rubber gloves */
  cleaner: [
    64,
    76,
    person({
      shirt: '#2fa39a',
      dim: '#227a74',
      legs: '#4b4562',
      skin: '#e0a37c',
      front: (c) => {
        box(c, -9, -32, 20, 18, 4, '#f4f6fa');
        box(c, -5, -24, 12, 8, 2, '#dfe5f0', false);
        box(c, -1, -28, 5, 9, 1.5, '#6fd0ff');
        /* gloves */
        dot(c, -17.5, -18, 4.6, '#ffd94a', true);
        dot(c, 18.5, -20, 4.6, '#ffd94a', true);
      },
      detail: (c) => {
        trace(c, 'M-7-32L-9-37M9-32L11-37', '#f4f6fa', 2.6);
        trace(c, 'M-5-20.5h12', 'rgba(42,22,74,.35)', 1.3);
        trace(c, 'M0-26.5h3', 'rgba(255,255,255,.8)', 1.4);
      },
      hair: (c) => {
        curl(c, '#b9b4c0', 'M-16-45Q-21-52-17-60L-8-62Q-12-55-13-48Z');
        curl(c, '#b9b4c0', 'M16-46Q21-52 17-60L10-61Q14-54 14-48Z');
        curl(c, '#b9b4c0', 'M-12-59Q-9-54-4-57Q0-53 4-57Q9-53 14-59L10-64H-8Z');
      },
      hat: (c) => {
        curl(c, '#dc3a35', 'M-17-56Q-19-73 1-74Q20-73 18-56Q1-64-17-56Z');
        curl(c, '#dc3a35', 'M-15-60Q-25-64-24-56Q-22-52-16-56Q-24-50-19-47Q-14-48-14-56Z');
        for (const [x, y] of [
          [-9, -66],
          [-1, -70],
          [8, -67],
          [13, -62],
          [2, -64.5],
        ] as const)
          dot(c, x, y, 1.7, '#fff');
      },
    }),
  ],
  /* Dark red bob, coral jacket with a neck scarf and a name tag, headset */
  receptionist: [
    64,
    76,
    person({
      shirt: '#e0705c',
      dim: '#b95343',
      legs: '#3a3550',
      skin: '#f7d3b8',
      tail: (c) =>
        curl(c, '#7a2f2a', 'M-17-58Q-24-46-20-36Q-14-32-9-36L11-36Q17-32 21-37Q23-47 17-58Z'),
      front: (c) => {
        poly(
          c,
          [
            [-7, -37],
            [8, -37],
            [0.5, -26],
          ],
          '#fff',
        );
        curl(c, '#3d8ac4', 'M-7-37Q1-31 9-37L8-32Q1-28-6-32Z');
        curl(c, '#3d8ac4', 'M4-32L11-24L5-23Z');
        box(c, -11, -28, 8, 5, 1, '#ffd94a');
      },
      detail: (c) => {
        trace(c, 'M0-24L0-15', 'rgba(42,22,74,.5)', 1.6);
        trace(c, 'M-9.5-25.5h5', 'rgba(42,22,74,.6)', 1.2);
        trace(c, 'M-2-33l1.5 1.2M4-33l-1 1.4', '#fff', 1.6);
      },
      hair: (c) =>
        curl(
          c,
          '#7a2f2a',
          'M-17-44Q-23-71 1-71Q23-71 18-44Q15-49 15-56Q8-55 2-60Q-5-55-13-56Q-13-49-17-44Z',
        ),
      /* Headset, the microphone reaches to the mouth */
      top: (c) => {
        line(
          c,
          [
            [16, -46],
            [13, -40],
            [8, -39],
          ],
          3,
        );
        dot(c, 8, -39, 2, INK);
        box(c, 13, -53, 6, 10, 3, '#4b4562');
      },
    }),
  ],
  /* Grey swept-back hair, round glasses, white coat with a stethoscope and a head mirror */
  doctor: [
    64,
    76,
    person({
      shirt: '#f4f6fa',
      dim: '#d5dcea',
      legs: '#3d8ac4',
      skin: '#c98f68',
      front: (c) => {
        poly(
          c,
          [
            [-7, -37],
            [8, -37],
            [0.5, -23],
          ],
          '#6fc7c0',
        );
        box(c, 4, -25, 8, 8, 1.5, '#fff');
        for (const [w, color] of [
          [5, INK],
          [2.4, '#4b4562'],
        ] as const) {
          c.save();
          c.lineWidth = w;
          c.strokeStyle = color;
          c.stroke(new Path2D('M-8-37Q-9-27-4-25M9-37Q10-29 4-27M-4-25Q0-23-3-18'));
          c.restore();
        }
        dot(c, -3, -17.5, 3.4, '#c9c4cf', true);
      },
      detail: (c) => {
        trace(c, 'M.5-23V-15', 'rgba(42,22,74,.5)', 1.6);
        trace(c, 'M8-24v5M5.5-21.5h5', '#dc3a35', 2);
      },
      hair: (c) => {
        curl(
          c,
          '#aab0bd',
          'M-16-46Q-21-53-16-61Q-9-69 3-68Q18-68 18-55Q19-49 15-46Q15-54 11-59Q-2-62-11-57Q-14-52-16-46Z',
        );
      },
      top: (c) => {
        for (const x of [-4.5, 8.5]) {
          c.save();
          c.lineWidth = 2;
          c.beginPath();
          c.arc(x, -48, 6, 0, TAU);
          c.stroke();
          c.restore();
        }
        trace(c, 'M1.5-48.6h1', INK, 2);
        line(
          c,
          [
            [-16, -59],
            [18, -59],
          ],
          4,
        );
        dot(c, 2, -62, 6.5, '#dff3ff', true);
        dot(c, 2, -62, 1.8, INK);
      },
    }),
  ],
  /* Dark blue uniform with a tie and a radio, peaked cap with a golden badge, big moustache */
  guard: [
    68,
    78,
    person({
      wide: 2,
      shirt: '#4a5a9a',
      dim: '#38467c',
      legs: '#2f3554',
      skin: '#eebd98',
      front: (c) => {
        poly(
          c,
          [
            [-6, -37],
            [8, -37],
            [1, -29],
          ],
          '#dfe5f0',
        );
        poly(
          c,
          [
            [-1, -34],
            [3.5, -34],
            [4, -21],
            [1, -18],
            [-2, -21],
          ],
          '#2a2440',
        );
        box(c, -15, -19, 30, 5.5, 2, '#2a2440');
        box(c, -3, -19.5, 7, 6.5, 1.5, '#ffd94a');
        /* radio on the shoulder */
        box(c, -14, -36, 6, 9, 1.5, '#3a3550');
        trace(c, 'M-12-36V-41', INK, 2.6);
        curl(c, '#ffd94a', 'M7-32L13-32L13-27Q10-23 7-27Z');
      },
      detail: (c) => trace(c, 'M-12.5-33h3M-12.5-31h3', '#8ff0a8', 1.2),
      hair: (c) => curl(c, '#6b4a34', 'M-16-46Q-18-57-12-58L14-58Q19-57 17-46L13-50V-55H-12V-50Z'),
      hat: (c) => {
        curl(c, '#4a5a9a', 'M-17-59Q-23-70-14-74Q1-79 16-74Q25-70 19-59Z');
        box(c, -17, -63, 36, 6, 2, '#2a2440');
        curl(c, '#1f1a24', 'M-4-57Q9-61 23-56Q20-52 9-53.5Q1-54-4-57Z');
        curl(c, '#ffd94a', 'M-3-72L7-72L7-66Q2-61-3-66Z');
      },
      top: (c) => {
        curl(c, '#6b4a34', 'M2-43.5Q-3-46-8-41Q-4-38 2-40Q8-38 12-41Q7-46 2-43.5Z');
      },
    }),
  ],
  /* Flat cap, white hair around the ears, glasses on the tip of the nose, bow tie and a knitted cardigan */
  retiree: [
    64,
    76,
    person({
      shirt: '#8a7a4e',
      dim: '#6d5f3b',
      legs: '#6b6470',
      skin: '#f3cdb0',
      bald: true,
      front: (c) => {
        poly(
          c,
          [
            [-7, -37],
            [8, -37],
            [0.5, -20],
          ],
          '#fff',
        );
        poly(
          c,
          [
            [-6, -36],
            [0.5, -33],
            [7, -36],
            [7, -29],
            [0.5, -32],
            [-6, -29],
          ],
          '#a8323a',
        );
        box(c, -12, -22, 7, 6, 1.5, '#6d5f3b');
        box(c, 6.5, -22, 7, 6, 1.5, '#6d5f3b');
      },
      detail: (c) => {
        for (const y of [-18.5, -15.5]) dot(c, 0.5, y, 1.1, '#ffe9b0');
        trace(c, 'M-9-31l2 2l-2 2M10-31l-2 2l2 2', 'rgba(42,22,74,.3)', 1.3);
      },
      hair: (c) => {
        curl(c, '#f4f2ee', 'M-15-46Q-22-47-20-54Q-19-59-14-58L-12-52Z');
        curl(c, '#f4f2ee', 'M16-46Q23-47 21-54Q20-59 15-58L14-52Z');
      },
      hat: (c) => {
        curl(c, '#77808c', 'M-18-57Q-21-71-4-73Q15-75 21-61L21-57Q2-63-18-57Z');
        curl(c, '#5a626e', 'M3-60Q17-65 25-56Q15-55 4-56.5Z');
        trace(c, 'M-12-61l8-9M-4-62l8-9M5-62.5l7-7M-14-66l24 3', 'rgba(255,255,255,.3)', 1.2);
      },
      top: (c) => {
        for (const x of [-4, 8]) {
          c.save();
          c.lineWidth = 1.8;
          c.beginPath();
          c.ellipse(x, -45, 5.2, 3.8, 0, 0, TAU);
          c.stroke();
          c.restore();
        }
        trace(c, 'M1-45.5h2', INK, 1.8);
      },
    }),
  ],
  stapler: [
    60,
    44,
    (c) => {
      box(c, -24, -14, 48, 9, 3, '#4b4562');
      trace(c, 'M-20-11H10', 'rgba(255,255,255,.4)', 1.6);
      box(c, -23, -16, 9, 3, 1, '#c9c4cf', false);
      c.save();
      c.translate(20, -16);
      c.rotate(0.24);
      box(c, -46, -13, 48, 14, 6, '#dc3a35');
      box(c, -40, -10, 24, 4, 2, '#ff8d80', false);
      trace(c, 'M-43-1.5H-4', 'rgba(60,8,14,.45)', 1.5);
      dot(c, -3, -6, 1.9, '#c9c4cf');
      trace(c, 'M-43-10.5h3', '#fff', 1.8);
      c.restore();
    },
  ],
  punch: [
    60,
    48,
    (c) => {
      box(c, -23, -14, 46, 10, 3, '#4b4562');
      box(c, -17, -24, 34, 11, 3, '#8c8494');
      poly(
        c,
        [
          [-19, -24],
          [19, -24],
          [14, -38],
          [-14, -38],
        ],
        '#3d8ac4',
      );
      trace(c, 'M-12-35.5H9', 'rgba(255,255,255,.6)', 1.8);
      trace(c, 'M-15-28H15', 'rgba(16,40,74,.4)', 1.4);
      trace(c, 'M-13-20.5H12', 'rgba(255,255,255,.4)', 1.4);
      trace(c, 'M-19-11.5H15', 'rgba(255,255,255,.32)', 1.4);
      trace(c, 'M-12-8v2M-6-8v2M0-8v2M6-8v2M12-8v2', '#c9c4cf', 1.2);
      for (const q of [
        [-22, -4, '#ffd94a'],
        [-10, -1, '#ff9dae'],
        [14, -2, '#fff'],
        [25, -9, '#9fe0d0'],
      ] as const)
        dot(c, q[0], q[1], 3.4, q[2], true);
    },
  ],
  spill: [
    60,
    48,
    (c) => {
      dot(c, 2, -11, 25, '#6b3d22', true, 9);
      dot(c, 5, -11, 17, '#7d4a2b', false, 5.5);
      trace(c, 'M10-8.5Q17-9 20-11.5', 'rgba(255,226,190,.6)', 1.8);
      trace(c, 'M-17-8Q-10-5 0-4.8', 'rgba(255,226,190,.35)', 1.6);
      c.save();
      c.translate(-4, -14);
      c.rotate(-1.1);
      ART.mug![2](c, 0);
      c.restore();
    },
  ],
  cc: [
    60,
    50,
    (c) => {
      for (const r of [24, 17]) {
        c.save();
        c.lineWidth = 3;
        c.strokeStyle = '#3d8ac4';
        c.beginPath();
        c.arc(0, -23, r, 0, TAU);
        c.stroke();
        c.restore();
      }
      box(c, -15, -33, 30, 21, 3, '#fff');
      line(
        c,
        [
          [-15, -32],
          [0, -20],
          [15, -32],
        ],
        3,
      );
      trace(c, 'M-15-13L-5-23M15-13L5-23', 'rgba(42,22,74,.4)', 1.6);
      trace(c, 'M-11-31.2H11', 'rgba(61,138,196,.6)', 1.6);
      dot(c, 0, -21, 3.4, '#dc3a35');
      dot(c, -1, -22, 1, '#ffb0a8');
    },
  ],
  pills: [
    56,
    52,
    (c) => {
      box(c, -15, -36, 30, 33, 5, '#ef7f3a');
      box(c, -17, -46, 34, 12, 4, '#fff');
      box(c, -10, -28, 20, 15, 2, '#fff');
      line(
        c,
        [
          [-2, -26],
          [-5, -20],
          [4, -21],
          [0, -15],
        ],
        2.5,
      );
    },
  ],
  pin: [
    56,
    54,
    (c) => {
      poly(
        c,
        [
          [-7, -49],
          [7, -49],
          [4, -40],
          [12, -12],
          [0, -3],
          [-12, -12],
          [-4, -40],
        ],
        '#dc3a35',
      );
      box(c, -15, -31, 30, 7, 3, '#ffd94a');
    },
  ],
  shoe: [
    60,
    42,
    (c) => {
      c.beginPath();
      c.moveTo(-21, -32);
      c.lineTo(-6, -32);
      c.quadraticCurveTo(2, -18, 20, -17);
      c.quadraticCurveTo(26, -12, 24, -8);
      c.lineTo(-22, -8);
      c.closePath();
      c.fillStyle = '#3d8ac4';
      c.fill();
      c.stroke();
      box(c, -23, -10, 48, 7, 3, '#fff');
      line(
        c,
        [
          [-5, -27],
          [3, -29],
        ],
        3,
        '#fff',
      );
      line(
        c,
        [
          [0, -21],
          [8, -24],
        ],
        3,
        '#fff',
      );
      trace(c, 'M-20-25H-9', 'rgba(210,236,255,.6)', 2);
      trace(c, 'M-20-14Q-6-16 4-14T22-13', 'rgba(12,40,80,.4)', 1.5);
      trace(c, 'M-20-5.5v2M-12-5.5v2M-4-5.5v2M4-5.5v2M12-5.5v2M20-5.5v2', 'rgba(42,22,74,.4)', 1.3);
    },
  ],
  skin: [
    56,
    54,
    (c) => {
      c.beginPath();
      c.moveTo(0, -50);
      c.quadraticCurveTo(12, -42, 21, -43);
      c.quadraticCurveTo(22, -14, 0, -3);
      c.quadraticCurveTo(-22, -14, -21, -43);
      c.quadraticCurveTo(-12, -42, 0, -50);
      c.fillStyle = '#b58a5e';
      c.fill();
      c.stroke();
      line(
        c,
        [
          [-9, -27],
          [-2, -19],
          [10, -34],
        ],
        5,
        '#fff',
      );
      trace(c, 'M-16-38Q-8-40 0-45', 'rgba(255,234,206,.6)', 2);
      trace(c, 'M16-36V-26Q14-15 2-8', 'rgba(70,36,16,.35)', 2.4);
    },
  ],
  fruit: [
    60,
    50,
    (c) => {
      dot(c, -9, -27, 10, '#dc3a35', true);
      dot(c, 8, -28, 10, '#7fbf4d', true);
      line(
        c,
        [
          [8, -37],
          [11, -43],
        ],
        3,
      );
      poly(
        c,
        [
          [-23, -22],
          [23, -22],
          [17, -4],
          [-17, -4],
        ],
        '#d79a63',
      );
      line(
        c,
        [
          [-19, -14],
          [19, -14],
        ],
        2.5,
        '#8e5a38',
      );
    },
  ],
  magnet: [
    56,
    52,
    (c) => {
      c.save();
      c.lineWidth = 17;
      c.beginPath();
      c.arc(0, -28, 14, PI, 0);
      c.moveTo(-14, -28);
      c.lineTo(-14, -8);
      c.moveTo(14, -28);
      c.lineTo(14, -8);
      c.stroke();
      c.lineWidth = 11;
      c.strokeStyle = '#dc3a35';
      c.stroke();
      c.restore();
      for (const x of [-14, 14]) box(c, x - 5.5, -15, 11, 10, 0, '#fff', false);
      trace(c, 'M-14.5-20V-30Q-13-42-3-45', 'rgba(255,214,208,.75)', 2.4);
      trace(c, 'M14.5-12V-29', 'rgba(96,10,24,.38)', 2.6);
    },
  ],
  bread: [
    52,
    40,
    (c) => {
      box(c, -19, -29, 38, 24, 9, '#d79a63');
      box(c, -16, -21, 32, 5, 2, '#7fbf4d', false);
      box(c, -16, -16, 32, 4, 1, '#ff9dae', false);
    },
  ],
  star: [
    54,
    52,
    (c) => {
      const points = Array.from({ length: 10 }, (_, i): XY => {
        const a = (i * Math.PI) / 5 - Math.PI / 2,
          r = i % 2 ? 10 : 22;
        return [cos(a) * r, sin(a) * r - 24];
      });
      poly(c, points, '#ff8a3c');
    },
  ],
  /* Pinned to the card of a promotion */
  rosette: [
    50,
    62,
    (c) => {
      for (const side of [-1, 1])
        poly(
          c,
          [
            [side * 3, -26],
            [side * 17, -28],
            [side * 20, -2],
            [side * 12, -8],
            [side * 5, 0],
          ],
          '#a3231f',
        );
      const edge = Array.from({ length: 28 }, (_, i): XY => {
        const a = (i * Math.PI) / 14,
          r = i % 2 ? 18 : 22;
        return [cos(a) * r, sin(a) * r - 38];
      });
      poly(c, edge, '#dc3a35');
      dot(c, 0, -38, 12.5, '#fff0b8');
      const star = Array.from({ length: 10 }, (_, i): XY => {
        const a = (i * Math.PI) / 5 - Math.PI / 2,
          r = i % 2 ? 4 : 9;
        return [cos(a) * r, sin(a) * r - 38];
      });
      poly(c, star, '#ffb52e', false);
    },
  ],
  shortcut: [
    56,
    54,
    (c) => {
      box(c, -3, -30, 6, 28, 1, '#a9764a');
      poly(
        c,
        [
          [-22, -46],
          [10, -46],
          [24, -34],
          [10, -22],
          [-22, -22],
        ],
        '#3fae8f',
      );
      line(
        c,
        [
          [-14, -34],
          [8, -34],
        ],
        4,
        '#fff',
      );
    },
  ],
  cookie: [
    50,
    50,
    (c) => {
      dot(c, 0, -23, 20, '#d79a63', true);
      for (const [x, y, r] of [
        [-8, -30, 3.5],
        [6, -33, 2.8],
        [10, -21, 3.5],
        [-2, -20, 3],
        [-11, -17, 2.6],
        [3, -10, 3.2],
      ] as const)
        dot(c, x, y, r, '#5a3524');
    },
  ],
  powerbar: [
    56,
    50,
    (c) => {
      c.save();
      c.translate(0, -24);
      c.rotate(-0.42);
      box(c, 2, -9, 24, 18, 4, '#8a5633');
      for (const [x, y] of [
        [15, -3],
        [20, 3],
        [13, 4],
      ] as const)
        dot(c, x, y, 2.2, '#e9bf6e');
      poly(
        c,
        [
          [-26, -12],
          [8, -12],
          [12, -6],
          [7, 0],
          [12, 6],
          [8, 12],
          [-26, 12],
          [-23, 6],
          [-26, 0],
          [-23, -6],
        ],
        '#8a5bd0',
      );
      poly(
        c,
        [
          [-6, -9],
          [-15, 2],
          [-9, 2],
          [-12, 9],
          [-2, -2],
          [-8, -2],
        ],
        '#ffd94a',
        false,
      );
      c.restore();
    },
  ],
  clover: [
    54,
    56,
    (c) => {
      line(
        c,
        [
          [0, -28],
          [3, -14],
          [9, -4],
        ],
        5,
        '#2c7a3c',
      );
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate(0, -31);
        c.rotate((i * Math.PI) / 2 + Math.PI / 4);
        curl(
          c,
          '#4fae57',
          'M0 0C-16 -8 -15 -22 -7 -22C-3 -22 0 -19 0 -17C0 -19 3 -22 7 -22C15 -22 16 -8 0 0Z',
        );
        trace(c, 'M0 -4L0 -13', '#d3f0c4', 2);
        c.restore();
      }
    },
  ],
  breeze: [
    54,
    56,
    (c) => {
      box(c, -21, -51, 42, 46, 3, '#fbf6e9');
      box(c, -16, -46, 32, 36, 1, '#8fd0f2');
      dot(c, 5, -33, 6, '#fff');
      dot(c, -2, -31, 5, '#fff');
      dot(c, 11, -31, 4.5, '#fff');
      box(c, -24, -8, 48, 6, 2, '#d9cfb8');
      /* one casement stands open */
      poly(
        c,
        [
          [-16, -46],
          [-25, -51],
          [-25, -8],
          [-16, -10],
        ],
        '#fbf6e9',
      );
      for (const y of [-24, -17]) trace(c, `M-10 ${y}q5 -5 10 0t10 0`, '#3d8ac4', 2.4);
    },
  ],
  priority: [
    56,
    52,
    (c) => {
      poly(
        c,
        [
          [-24, -44],
          [-6, -44],
          [-1, -38],
          [24, -38],
          [24, -4],
          [-24, -4],
        ],
        '#a3231f',
      );
      box(c, -19, -41, 38, 22, 1, '#fbf6e9');
      box(c, -24, -32, 48, 28, 3, '#dc3a35');
      box(c, -3, -28, 6, 13, 2, '#fff0b8', false);
      dot(c, 0, -10, 3.4, '#fff0b8');
    },
  ],
  parcel: [
    56,
    52,
    (c) => {
      box(c, -21, -40, 42, 36, 3, '#c98d55');
      box(c, -5, -40, 10, 36, 0, '#fbf6e9', false);
      box(c, -21, -40, 42, 9, 3, '#dda86f');
    },
  ],
  laser: [
    62,
    46,
    (c) => {
      line(
        c,
        [
          [8, -27],
          [28, -38],
        ],
        8,
        '#ff7a6e',
      );
      line(
        c,
        [
          [8, -27],
          [28, -38],
        ],
        3,
        '#fff',
      );
      c.save();
      c.translate(-6, -18);
      c.rotate(-0.5);
      box(c, -19, -6, 34, 12, 4, '#8c8494');
      box(c, 11, -7, 7, 14, 2, '#4b4562');
      box(c, -6, -9, 9, 5, 2, '#dc3a35');
      trace(c, 'M-15-3.2H8', 'rgba(255,255,255,.65)', 1.7);
      trace(c, 'M-15 2.8H8', 'rgba(42,22,74,.4)', 1.7);
      trace(c, 'M-15-5.5V5M-12-5.5V5', INK, 1.2);
      trace(c, 'M14-5V5', '#ff7a6e', 1.6);
      c.restore();
    },
  ],
  beamer: [
    62,
    50,
    (c) => {
      poly(
        c,
        [
          [8, -24],
          [29, -42],
          [29, -8],
        ],
        '#ffeaa0',
        false,
      );
      box(c, -26, -34, 38, 22, 5, '#fff');
      box(c, -26, -19, 38, 7, 3, '#cbd3dd', false);
      dot(c, 9, -24, 7, '#3d8ac4', true);
      line(
        c,
        [
          [-18, -12],
          [-18, -6],
        ],
        4,
      );
      line(
        c,
        [
          [4, -12],
          [4, -6],
        ],
        4,
      );
      trace(c, 'M-21-31H4', '#fff', 1.6);
      trace(c, 'M-22-28v5M-19-28v5M-16-28v5M-13-28v5', 'rgba(42,22,74,.38)', 1.4);
      dot(c, -7, -28, 1.7, '#5cae5a');
      dot(c, 9, -24, 3.6, '#8fd0f5');
      dot(c, 7.2, -26, 1.6, '#fff');
      trace(c, 'M17-26L27-34M17-22L27-15', 'rgba(255,255,255,.7)', 1.4);
    },
  ],
  rubberband: [
    46,
    40,
    (c) => {
      for (const [w, q] of [
        [10, INK],
        [5, '#ff9dae'],
      ] as const) {
        c.save();
        c.lineWidth = w;
        c.strokeStyle = q;
        c.beginPath();
        c.ellipse(0, -20, 17, 11, -0.35, 0, TAU);
        c.stroke();
        c.restore();
      }
      c.save();
      c.lineWidth = 1.5;
      for (const [q, color] of [
        [-1.3, 'rgba(255,255,255,.75)'],
        [1.4, 'rgba(170,50,86,.55)'],
      ] as const) {
        c.strokeStyle = color;
        c.beginPath();
        c.ellipse(0, -20 + q, 17, 11, -0.35, q < 0 ? 2.9 : -0.3, q < 0 ? 5.6 : 2.6);
        c.stroke();
      }
      c.restore();
    },
  ],
  snap: [
    64,
    84,
    (c) => {
      line(
        c,
        [
          [0, -24],
          [-3, -36],
          [2, -48],
        ],
        9,
      );
      line(
        c,
        [
          [0, -24],
          [-3, -36],
          [2, -48],
        ],
        4.5,
        '#5cae5a',
      );
      for (const q of [-1, 1])
        curl(c, '#5cae5a', `M0-28Q${q * 14}-44 ${q * 25}-32Q${q * 14}-24 0-28Z`);
      curl(c, '#dc3a35', 'M-20-58Q-20-81 4-80Q27-79 27-62L2-55Z');
      curl(c, '#a82a2a', 'M-19-56Q-14-42 5-43Q23-45 26-57L2-55Z');
      for (const x of [-10, -1, 8, 17])
        poly(
          c,
          [
            [x - 4, -58],
            [x + 4, -59],
            [x, -50],
          ],
          '#fff',
          false,
        );
      dot(c, -4, -71, 3.5, '#ffd9d4');
      dot(c, 9, -73, 2.6, '#ffd9d4');
      poly(
        c,
        [
          [-16, -26],
          [16, -26],
          [12, -3],
          [-12, -3],
        ],
        '#fbf6e9',
      );
      poly(
        c,
        [
          [7, -25],
          [15, -25],
          [11, -4],
          [4, -4],
        ],
        '#d5cbb2',
        false,
      );
      trace(c, 'M-13-66Q-11-75-2-76.5', 'rgba(255,255,255,.6)', 2.2);
      trace(c, 'M-13-52Q-2-46 12-49', 'rgba(255,170,160,.4)', 1.6);
      for (const q of [-1, 1])
        trace(c, `M${q * 4}-29.5Q${q * 13}-37 ${q * 21}-32.5`, 'rgba(20,70,30,.5)', 1.4);
      trace(c, 'M-14-21.5H13.5', 'rgba(120,92,60,.5)', 1.6);
    },
  ],
  battery: [
    44,
    54,
    (c) => {
      box(c, -5, -50, 10, 7, 2, '#8c8494');
      box(c, -13, -44, 26, 40, 4, '#4b4562');
      box(c, -13, -44, 26, 13, 4, '#ffd94a');
      line(
        c,
        [
          [2, -27],
          [-4, -18],
          [4, -18],
          [-2, -9],
        ],
        3,
        '#fff',
      );
    },
  ],
  clipchain: [
    58,
    50,
    (c) => {
      for (const [x, y, q] of [
        [-15, -2, '#eef3f8'],
        [0, -14, '#6fd0ff'],
        [15, -26, '#ffd94a'],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(0.7);
        clip(c, q);
        c.restore();
      }
    },
  ],
  wateringcan: [
    64,
    52,
    (c) => {
      c.save();
      c.lineWidth = 5;
      c.beginPath();
      c.arc(-12, -29, 13, 2.2, 5.6);
      c.stroke();
      c.restore();
      line(
        c,
        [
          [12, -15],
          [25, -35],
        ],
        8,
      );
      line(
        c,
        [
          [12, -15],
          [25, -35],
        ],
        3.5,
        '#3d8ac4',
      );
      box(c, -15, -33, 29, 29, 5, '#3d8ac4');
      box(c, 5, -31, 7, 25, 3, '#2a6796', false);
      line(
        c,
        [
          [20, -39],
          [29, -32],
        ],
        5,
      );
    },
  ],
  cushion: [
    56,
    46,
    (c) => {
      curl(c, '#ef7f3a', 'M-22-36Q0-42 22-36Q27-21 22-6Q0-1-22-6Q-27-21-22-36Z');
      line(
        c,
        [
          [-9, -26],
          [0, -19],
          [9, -26],
        ],
        3,
        '#fbd0ae',
      );
      line(
        c,
        [
          [-9, -17],
          [0, -10],
          [9, -17],
        ],
        3,
        '#fbd0ae',
      );
      trace(c, 'M-22-36Q0-41 20-36.5', 'rgba(255,232,206,.65)', 2);
      trace(c, 'M-20-10Q0-6 21-10', 'rgba(120,40,8,.4)', 2.2);
    },
  ],
  glasses: [
    60,
    40,
    (c) => {
      line(
        c,
        [
          [-23, -20],
          [-27, -27],
        ],
        4,
      );
      line(
        c,
        [
          [23, -20],
          [27, -27],
        ],
        4,
      );
      line(
        c,
        [
          [-5, -21],
          [5, -21],
        ],
        4,
      );
      for (const x of [-14, 14]) {
        dot(c, x, -18, 10, '#b9e6f5', true);
        line(
          c,
          [
            [x - 4, -17],
            [x + 2, -23],
          ],
          2.5,
          '#fff',
        );
      }
    },
  ],
  mega: [
    60,
    50,
    (c) => {
      line(
        c,
        [
          [-8, -18],
          [-4, -5],
        ],
        9,
      );
      line(
        c,
        [
          [-8, -18],
          [-4, -5],
        ],
        4,
        '#8c8494',
      );
      poly(
        c,
        [
          [-18, -31],
          [12, -44],
          [12, -8],
          [-18, -18],
        ],
        '#dc3a35',
      );
      box(c, -24, -32, 9, 15, 3, '#fff');
      line(
        c,
        [
          [19, -33],
          [25, -37],
        ],
        3,
      );
      line(
        c,
        [
          [20, -25],
          [27, -25],
        ],
        3,
      );
      line(
        c,
        [
          [19, -17],
          [25, -13],
        ],
        3,
      );
    },
  ],
  sicknote: [
    50,
    54,
    (c) => {
      poly(
        c,
        [
          [-17, -50],
          [10, -50],
          [18, -42],
          [18, -4],
          [-17, -4],
        ],
        '#fff',
      );
      box(c, -3, -42, 7, 20, 1, '#dc3a35', false);
      box(c, -9.5, -35.5, 20, 7, 1, '#dc3a35', false);
      line(
        c,
        [
          [-10, -16],
          [11, -16],
        ],
        2.5,
        '#8c8494',
      );
      line(
        c,
        [
          [-10, -10],
          [4, -10],
        ],
        2.5,
        '#8c8494',
      );
    },
  ],
  rulebook: [
    56,
    56,
    (c) => {
      box(c, -18, -50, 36, 44, 4, '#3d6ea5');
      box(c, -13, -11, 31, 7, 2, '#fff');
      box(c, -10, -43, 22, 25, 3, '#ffd94a');
      trace(c, 'M4-37q-2-3-5-1t1 5q5 2 3 5t-5 2M-3-23q2 3 5 1', INK, 2.6);
    },
  ],
  padlock: [
    56,
    56,
    (c) => {
      trace(c, 'M-11-28v-8a11 11 0 0 1 22 0v8', INK, 11);
      trace(c, 'M-11-28v-8a11 11 0 0 1 22 0v8', '#c9ced6', 5);
      box(c, -19, -30, 38, 26, 5, '#ffb52e');
      dot(c, 0, -20, 4, INK, false, 1);
      box(c, -1.5, -19, 3, 9, 1, INK);
    },
  ],
  undo: [
    56,
    56,
    (c) => {
      const way = 'M-8-38H6a13 13 0 0 1 0 26H-10';
      trace(c, way, INK, 13);
      trace(c, way, '#7fd4ff', 7);
      poly(
        c,
        [
          [-24, -38],
          [-7, -52],
          [-7, -24],
        ],
        '#7fd4ff',
      );
    },
  ],
  /* Special abilities of the characters */
  raisedhand: [
    56,
    60,
    (c) => {
      box(c, -11, -18, 22, 14, 3, '#ff9dae');
      for (const [x, y] of [
        [-12, -46],
        [-4.5, -53],
        [3, -52],
        [10.5, -46],
      ] as const)
        box(c, x - 3.5, y, 7.5, 24, 3.7, '#ffd9b8');
      curl(c, '#ffd9b8', 'M-15-34H14V-24Q12-15 0-15Q-12-15-15-24Z');
      curl(c, '#ffd9b8', 'M12-24Q18-36 23-33Q25-26 12-17Z');
    },
  ],
  calculator: [
    56,
    60,
    (c) => {
      box(c, -18, -55, 36, 50, 5, '#f0b98d');
      box(c, -13, -50, 26, 13, 2, '#c8f0b0');
      trace(c, 'M8-47v7M4-47v7', INK, 2.4);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          box(c, -13 + i * 9.5, -33 + j * 8.5, 7, 6, 1.5, i === 2 ? '#dc3a35' : '#fff');
    },
  ],
  restart: [
    56,
    56,
    (c) => {
      const way = 'M12-41A17 17 0 1 1-8-43';
      trace(c, way, INK, 12);
      trace(c, way, '#7ef0a8', 6);
      poly(
        c,
        [
          [-14, -51],
          [4, -47],
          [-8, -34],
        ],
        '#7ef0a8',
      );
    },
  ],
  /* one sheet of paper goes on to two others */
  delegation: [
    60,
    56,
    (c) => {
      dot(c, 0, -43, 8, '#a9cdf0', true);
      trace(c, 'M-6-34L-14-22M6-34L14-22', INK, 9);
      trace(c, 'M-6-34L-14-22M6-34L14-22', '#ffd94a', 4);
      for (const s of [-1, 1]) {
        poly(
          c,
          [
            [s * 8, -21],
            [s * 22, -25],
            [s * 19, -12],
          ],
          '#ffd94a',
        );
        dot(c, s * 18, -10, 7, '#ff8d80', true);
      }
    },
  ],
  chevrons: [
    60,
    50,
    (c) => {
      ['#ffe2b8', '#ffc48a', '#ff8a3c'].forEach((f, i) => {
        const x = -20 + i * 14;
        poly(
          c,
          [
            [x - 5, -42],
            [x + 4, -42],
            [x + 15, -25],
            [x + 4, -8],
            [x - 5, -8],
            [x + 5, -25],
          ],
          f,
        );
      });
    },
  ],
  vine: [
    56,
    60,
    (c) => {
      const stem = 'M-12-4Q14-12 0-26Q-14-38 6-46Q18-50 15-40Q12-34 7-38';
      trace(c, stem, INK, 9);
      trace(c, stem, '#5cae5a', 4.5);
      curl(c, '#8fd06a', 'M5-20Q22-30 24-14Q12-8 5-20Z');
      curl(c, '#8fd06a', 'M-8-32Q-26-36-22-20Q-10-18-8-32Z');
      curl(c, '#8fd06a', 'M-1-44Q-14-58-19-46Q-12-38-1-44Z');
    },
  ],
  caffeine: [
    60,
    60,
    (c) => {
      trace(c, 'M14-32q12-1 11 8t-13 8', INK, 9);
      trace(c, 'M14-32q12-1 11 8t-13 8', '#fff', 4);
      curl(c, '#fff', 'M-20-38H15L11-7Q10-4 6-4H-11Q-15-4-16-7Z');
      poly(
        c,
        [
          [2, -58],
          [-12, -24],
          [-3, -25],
          [-7, -8],
          [9, -33],
          [0, -32],
        ],
        '#ffd94a',
      );
    },
  ],
  bullseye: [
    56,
    56,
    (c) => {
      dot(c, 0, -28, 23, '#dc3a35', true);
      dot(c, 0, -28, 16, '#fff');
      dot(c, 0, -28, 9.5, '#dc3a35');
      dot(c, 0, -28, 3.5, '#fff');
      trace(c, 'M1-29L19-47', INK, 7);
      trace(c, 'M1-29L19-47', '#ffd94a', 3);
      poly(
        c,
        [
          [14, -42],
          [15, -52],
          [25, -57],
          [24, -48],
          [27, -42],
        ],
        '#ffd94a',
      );
    },
  ],
  snowflake: [
    56,
    56,
    (c) => {
      for (const [f, w] of [
        [INK, 9],
        ['#bfeaff', 4.2],
      ] as const)
        for (let i = 0; i < 6; i++) {
          c.save();
          c.translate(0, -28);
          c.rotate((i / 6) * TAU);
          trace(c, 'M0 0V-23M-7-20L0-13L7-20', f, w);
          c.restore();
        }
    },
  ],
  eraser: [
    60,
    50,
    (c) => {
      c.save();
      c.translate(0, -25);
      c.rotate(-0.5);
      box(c, -23, -11, 46, 22, 5, '#ff9dae');
      box(c, -4, -11, 27, 22, 3, '#3d6ea5');
      box(c, 3, -10, 5, 20, 0, '#fff');
      c.restore();
      trace(c, 'M-20-4h13M0-3h7', '#c9b98a', 3);
    },
  ],
  bucket: [
    56,
    60,
    (c) => {
      trace(c, 'M-18-36Q0-66 18-36', INK, 7);
      trace(c, 'M-18-36Q0-66 18-36', '#c9ced6', 3);
      curl(c, '#ffd94a', 'M-20-36H20L15-6Q15-3 11-3H-11Q-15-3-15-6Z');
      dot(c, 0, -36, 20, '#6fc4e8', true, 6);
      for (const [x, y] of [
        [-8, -43],
        [6, -45],
        [0, -52],
      ] as const)
        dot(c, x, y, 4, '#dff6ff', true);
    },
  ],
  doctorsbag: [
    60,
    56,
    (c) => {
      trace(c, 'M-10-40v-6q0-5 5-5H5q5 0 5 5v6', INK, 8);
      trace(c, 'M-10-40v-6q0-5 5-5H5q5 0 5 5v6', '#c98a4a', 3.4);
      curl(c, '#8a5a3c', 'M-19-40H19L25-10Q25-5 20-5H-20Q-25-5-25-10Z');
      box(c, -4, -34, 8, 24, 1, '#fff');
      box(c, -12, -26, 24, 8, 1, '#fff');
      box(c, -2.5, -32, 5, 20, 0, '#dc3a35');
      box(c, -10, -24.5, 20, 5, 0, '#dc3a35');
    },
  ],
  /* a suspicious pair of eyes looks out */
  handbag: [
    56,
    60,
    (c) => {
      trace(c, 'M-12-36Q0-66 12-36', INK, 8);
      trace(c, 'M-12-36Q0-66 12-36', '#eaa6dc', 3.6);
      curl(c, '#c45aa0', 'M-20-37H20L24-9Q24-4 19-4H-19Q-24-4-24-9Z');
      box(c, -16, -31, 32, 13, 5, INK);
      for (const s of [-1, 1]) {
        dot(c, s * 7, -24.5, 4.6, '#fff');
        dot(c, s * 7 + 1.5, -24.5, 2, INK);
      }
      box(c, -5, -13, 10, 5, 2, '#ffd94a');
    },
  ],
  samplecase: [
    60,
    56,
    (c) => {
      box(c, -24, -50, 48, 23, 4, '#6d8fb8');
      box(c, -19, -45, 38, 18, 2, '#dff3ff');
      trace(c, 'M-5-40q0-4 5-4t5 4q0 3-5 5v2', '#dc3a35', 3.6);
      dot(c, 0, -29.5, 2, '#dc3a35');
      box(c, -26, -26, 52, 20, 4, '#b8c6da');
      box(c, -6, -20, 12, 7, 2, '#ffd94a');
    },
  ],
  veto: [
    56,
    56,
    (c) => {
      box(c, -14, -51, 28, 46, 3, '#fff');
      for (const y of [-43, -36, -20, -13])
        line(
          c,
          [
            [-8, y],
            [8, y],
          ],
          2.5,
          '#8c8494',
        );
      for (const [w, color] of [
        [11, INK],
        [6, '#dc3a35'],
      ] as const) {
        line(
          c,
          [
            [-19, -45],
            [19, -11],
          ],
          w,
          color,
        );
        line(
          c,
          [
            [19, -45],
            [-19, -11],
          ],
          w,
          color,
        );
      }
    },
  ],
  thermos: [
    52,
    58,
    (c) => {
      c.save();
      c.lineWidth = 5;
      c.beginPath();
      c.arc(10, -22, 10, -PI / 2, PI / 2);
      c.stroke();
      c.restore();
      box(c, -14, -40, 25, 36, 5, '#3f9c8f');
      box(c, -14, -27, 25, 9, 0, '#9fe0d0');
      box(c, -11, -54, 19, 14, 4, '#8c8494');
    },
  ],
  nametag: [
    64,
    52,
    (c) => {
      box(c, -10, -49, 20, 12, 3, '#8c8494');
      box(c, -28, -41, 56, 36, 5, '#fff');
      box(c, -28, -41, 56, 11, 5, '#dc3a35');
      dot(c, -16, -18, 6, '#ffd94a', true);
      for (const [y, x] of [
        [-22, 20],
        [-14, 12],
      ] as const)
        line(
          c,
          [
            [-4, y],
            [x, y],
          ],
          3,
        );
    },
  ],
  reserved: [
    60,
    54,
    (c) => {
      box(c, -16, -9, 32, 6, 3, '#8c8494');
      box(c, -4, -18, 8, 12, 0, '#8c8494');
      box(c, -27, -50, 54, 34, 5, '#dc3a35');
      const star: XY[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5 - PI / 2,
          r = i % 2 ? 5 : 12;
        star.push([cos(a) * r, -32 + sin(a) * r]);
      }
      poly(c, star, '#ffd94a', false);
    },
  ],
  timeclock: [
    54,
    58,
    (c) => {
      box(c, -22, -54, 44, 50, 6, '#3d8ac4');
      dot(c, 0, -34, 15, '#fff', true);
      line(
        c,
        [
          [0, -43],
          [0, -34],
          [7, -30],
        ],
        3.5,
      );
      box(c, -14, -14, 28, 5, 2, INK, false);
    },
  ],
  certificate: [
    64,
    56,
    (c) => {
      box(c, -28, -51, 56, 38, 3, '#fff');
      for (const [y, x] of [
        [-42, 18],
        [-34, 18],
        [-26, 2],
      ] as const)
        line(
          c,
          [
            [-18, y],
            [x, y],
          ],
          3,
          '#8c8494',
        );
      poly(
        c,
        [
          [9, -20],
          [21, -20],
          [23, -2],
          [15, -7],
          [7, -2],
        ],
        '#dc3a35',
      );
      dot(c, 15, -21, 8, '#ffd94a', true);
    },
  ],
  shield: [
    54,
    60,
    (c) => {
      curl(c, '#3d8ac4', 'M0-56Q12-48 22-48Q24-18 0-4Q-24-18-22-48Q-12-48 0-56Z');
      line(
        c,
        [
          [-10, -30],
          [-2, -21],
          [11, -38],
        ],
        6,
        '#fff',
      );
    },
  ],
  voucher: [
    64,
    46,
    (c) => {
      box(c, -28, -40, 56, 34, 4, '#8ccf8a');
      for (const y of [-34, -26, -18, -10]) dot(c, 12, y, 1.8, INK);
      line(
        c,
        [
          [-14, -33],
          [-14, -13],
        ],
        4,
      );
      line(
        c,
        [
          [-19, -33],
          [-19, -26],
          [-9, -26],
          [-9, -33],
        ],
        3,
      );
      line(
        c,
        [
          [20, -30],
          [20, -16],
        ],
        3,
      );
    },
  ],
  penny: [
    56,
    56,
    (c) => {
      dot(c, 0, -28, 23, '#d9803f', true);
      dot(c, 0, -28, 16.5, '#f0a35e');
      /* four-leaf clover */
      trace(c, 'M1-27Q3-19 7-16', '#2f7a45', 3);
      for (const [x, y] of [
        [-5, -33],
        [5, -33],
        [-5, -24],
        [5, -24],
      ] as const)
        dot(c, x, y, 5, '#4fae63');
      trace(c, 'M-15-41Q-9-47-2-47.5', SHINE, 3);
    },
  ],
  emphasis: [
    58,
    60,
    (c) => {
      box(c, -24, -56, 48, 50, 3, '#fff');
      trace(c, 'M-16-48H16M-16-41H4', '#c7d0dc', 3);
      /* one word in bold, underlined twice */
      trace(c, 'M-15-31H15', INK, 7);
      trace(c, 'M-17-21Q0-25 17-22M-15-14Q2-18 15-15', '#dc3a35', 3.6);
    },
  ],
  rhetoric: [
    64,
    58,
    (c) => {
      curl(
        c,
        '#fff',
        'M-22-54H22Q29-54 29-47V-25Q29-18 22-18H-4L-16-5L-15-18H-22Q-29-18-29-25V-47Q-29-54-22-54Z',
      );
      box(c, -4, -49, 8, 17, 3, '#dc3a35');
      dot(c, 0, -25.5, 4, '#dc3a35', true);
      trace(c, 'M-20-43h8M-20-35h6M12-43h8M14-35h6', '#8c8494', 3);
    },
  ],
  extension: [
    58,
    60,
    (c) => {
      box(c, -25, -50, 46, 44, 4, '#fff');
      box(c, -25, -50, 46, 13, 4, '#3d8ac4');
      for (const x of [-14, 10]) box(c, x - 2.5, -56, 5, 11, 2, '#8c8494');
      for (const y of [-29, -20])
        for (const x of [-17, -8, 1]) box(c, x, y, 5, 5, 1, '#c7d0dc', false);
      /* arrow to a later day */
      dot(c, 14, -14, 12, '#4fae63', true);
      trace(c, 'M8-14H19M14.5-19L19.5-14L14.5-9', '#fff', 3.2);
    },
  ],
  requisition: [
    58,
    58,
    (c) => {
      box(c, -23, -54, 40, 48, 3, '#ffe9a8');
      box(c, -23, -54, 40, 10, 3, '#e6b277');
      trace(c, 'M-16-37H10M-16-29H10M-16-21H0', '#8c8494', 3);
      /* plus for the extra piece */
      dot(c, 14, -15, 12, '#dc3a35', true);
      trace(c, 'M8-15H20M14-21V-9', '#fff', 3.6);
    },
  ],
  elbow: [
    62,
    58,
    (c) => {
      curl(c, '#3d8ac4', 'M-29-54H-11V-32Q-11-24-3-24H12V-6H-10Q-29-6-29-26Z');
      curl(c, '#8a5a30', 'M-24-27Q-15-26-12-13Q-24-12-24-27Z');
      box(c, 9, -25, 7, 20, 2, '#fff');
      box(c, 15, -23, 13, 16, 6, '#ffd9b8');
      trace(c, 'M-4-37L4-45M4-33L15-39M-6-44L-4-54', '#ffd94a', 4);
    },
  ],
  floorplan: [
    64,
    56,
    (c) => {
      box(c, -29, -51, 58, 45, 3, '#d7ecfa');
      trace(c, 'M-22-44H22V-13H-22ZM-4-44V-34M-4-25V-13M-4-28H8M16-28H22', '#3d8ac4', 3);
      curl(c, '#dc3a35', 'M12-18Q3-29 3-34Q3-43 12-43Q21-43 21-34Q21-29 12-18Z');
      dot(c, 12, -34, 3.2, '#fff');
    },
  ],
  quickfolder: [
    60,
    58,
    (c) => {
      box(c, -14, -54, 40, 48, 3, '#dc3a35');
      box(c, -8, -48, 28, 13, 2, '#fff');
      trace(c, 'M-3-43.5H15M-3-39.5H9', '#8c8494', 2.2);
      /* metal strip */
      box(c, -2, -28, 16, 5, 2, '#c7d0dc');
      dot(c, 6, -15, 3, '#7d1d1a');
      trace(c, 'M-28-44H-19M-28-30H-21M-28-16H-19', INK, 3.4);
    },
  ],
  cake: [
    104,
    92,
    (c) => {
      for (const x of [-38, 38])
        line(
          c,
          [
            [x, -24],
            [x, -3],
          ],
          7,
        );
      box(c, -48, -34, 96, 13, 4, '#d79a63');
      box(c, -32, -56, 64, 23, 6, '#ff9dae');
      box(c, -22, -72, 44, 18, 6, '#fff');
      curl(
        c,
        '#fff',
        'M-32-52Q-32-58-26-58L26-58Q32-58 32-52Q28-44 23-51Q17-42 11-51Q5-43-1-51Q-7-42-13-51Q-19-44-24-51Q-29-45-32-52Z',
      );
      for (const x of [-12, 0, 12]) {
        box(c, x - 2.5, -83, 5, 12, 1, '#3d8ac4');
        curl(c, '#ffd94a', `M${x}-92Q${x + 5}-86 ${x}-83Q${x - 5}-86 ${x}-92Z`);
      }
    },
  ],
  money: [
    56,
    42,
    (c) => {
      box(c, -23, -32, 46, 25, 3, '#8ccf8a');
      dot(c, 0, -19.5, 7, '#fff', true);
    },
  ],
  clip1: [20, 26, (c) => clip(c, '#eef3f8')],
  clip2: [20, 26, (c) => clip(c, '#6fd0ff')],
  clip3: [20, 26, (c) => clip(c, '#ffd94a')],
  blaster: [
    64,
    44,
    (c) => {
      curl(c, '#3d8ac4', 'M-22-24L-10-24L-14-3L-26-3Z');
      box(c, -2, -20, 10, 17, 2, '#4b4562');
      box(c, -28, -36, 42, 16, 5, '#3d8ac4');
      box(c, -22, -33, 22, 4, 2, '#8fd0f5', false);
      box(c, 14, -34, 14, 12, 3, '#ff8a3c');
      box(c, -14, -42, 14, 7, 2, '#ffd94a');
      trace(c, 'M-25-23.5H9', 'rgba(12,40,80,.45)', 1.6);
      for (const x of [-18, -13, -8]) trace(c, `M${x}-27.5v3`, 'rgba(12,40,80,.55)', 1.7);
      dot(c, 8, -28, 2, '#ffd94a');
      trace(c, 'M17-31.5H25', '#ffd2a8', 1.7);
      trace(c, 'M-20-18l-2 9M-16-18l-2 9', 'rgba(12,40,80,.4)', 1.4);
      trace(c, 'M1-16h4M1-12h4M1-8h4', '#6fd0ff', 1.8);
    },
  ],
  minigun: [
    72,
    52,
    (c) => {
      curl(c, '#4b4562', 'M-28-22L-16-22L-18-3L-30-3Z');
      dot(c, -4, -14, 11, '#ffd94a', true);
      dot(c, -4, -14, 4, INK);
      box(c, -32, -42, 30, 22, 6, '#3d8ac4');
      box(c, -26, -38, 18, 4, 2, '#8fd0f5', false);
      for (const y of [-44, -36, -28]) box(c, -2, y, 32, 8, 3, '#ff8a3c');
      box(c, 10, -46, 7, 28, 2, '#4b4562');
      trace(c, 'M-27-26H-7', 'rgba(12,40,80,.45)', 1.6);
      for (const y of [-42, -34, -26]) trace(c, `M0 ${y}H8M19 ${y}H26`, '#ffd2a8', 1.6);
      for (const y of [-40, -32, -24]) dot(c, 28, y, 1.5, INK);
      for (let i = 0; i < 6; i++)
        dot(c, -4 + cos(i * 1.047) * 7.4, -14 + sin(i * 1.047) * 7.4, 1.5, '#a8751a');
      trace(c, 'M12-44V-20', 'rgba(255,255,255,.35)', 1.5);
    },
  ],
  magazine: [
    44,
    54,
    (c) => {
      box(c, -14, -40, 28, 37, 4, '#4b4562');
      for (const y of [-31, -22, -13]) {
        box(c, -9, y, 12, 6, 2, '#6fd0ff', false);
        box(c, 2, y, 7, 6, 2, '#ff8a3c', false);
      }
      box(c, -10, -47, 13, 7, 2, '#6fd0ff');
      box(c, 2, -47, 9, 7, 3, '#ff8a3c');
    },
  ],
  /* Turquoise, so that it is not confused with the brown briefcases of the boss */
  salescase: [
    52,
    44,
    (c) => {
      box(c, -8, -39, 16, 10, 4, '#2a6f66');
      box(c, -21, -33, 42, 28, 5, '#3fa796');
      box(c, -17, -30, 34, 5, 2, '#8fe0d0', false);
      line(
        c,
        [
          [-21, -20],
          [21, -20],
        ],
        3,
      );
      for (const x of [-11, 11]) box(c, x - 4, -24, 8, 8, 2, '#ffd94a');
      trace(c, 'M-18-16H18M-18-8.5H18', 'rgba(8,50,46,.38)', 1.4);
      trace(c, 'M-18-22.5H-15M-7-22.5H7M15-22.5H18', 'rgba(220,255,246,.5)', 1.4);
      for (const x of [-11, 11]) dot(c, x, -20, 1.1, INK);
      for (const [x, y] of [
        [-18, -30],
        [18, -30],
        [-18, -8],
        [18, -8],
      ] as const)
        dot(c, x, y, 1.4, '#ffd94a');
    },
  ],
  trolley: [
    60,
    76,
    (c) => {
      line(
        c,
        [
          [-9, -50],
          [-9, -70],
          [9, -70],
          [9, -50],
        ],
        5,
      );
      for (const x of [-15, 15]) dot(c, x, -6, 5, '#4b4562', true);
      box(c, -23, -55, 46, 48, 8, '#3fa796');
      for (const x of [-12, 0, 12])
        line(
          c,
          [
            [x, -48],
            [x, -15],
          ],
          3,
          '#2a6f66',
        );
      dot(c, 11, -39, 7, '#ffd94a', true);
      box(c, -17, -26, 14, 9, 2, '#ff8a3c');
      trace(c, 'M-17-51H13', 'rgba(230,255,248,.65)', 2);
      trace(c, 'M8-39l2 2 4-5', '#7a5210', 1.8);
      trace(c, 'M-14-22h8', '#ffe3c8', 1.5);
      for (const x of [-15, 15]) dot(c, x, -6, 1.7, '#c9c4cf');
    },
  ],
  filecart: [
    60,
    56,
    (c) => {
      line(
        c,
        [
          [-24, -48],
          [-18, -44],
          [-18, -12],
        ],
        5,
      );
      for (const [x, h, f] of [
        [-12, 26, '#dc3a35'],
        [-2, 30, '#3d8ac4'],
        [8, 24, '#ffd94a'],
      ] as const) {
        box(c, x, -15 - h, 10, h, 2, f);
        box(c, x + 3, -10 - h, 4, 7, 1, '#fff', false);
      }
      box(c, -20, -17, 42, 7, 3, '#8c8494');
      for (const x of [-13, 15]) dot(c, x, -6, 5, '#4b4562', true);
    },
  ],
  /* Pink, so that nobody takes them for the yellow sticky notes among the enemies */
  /* Materials, see src/data/materials.ts */
  clips: [
    50,
    46,
    (c) => {
      for (const [x, y, a, q] of [
        [-13, -20, -0.45, '#6fd0ff'],
        [13, -20, 0.45, '#ff8d80'],
        [0, -24, 0, '#ffd94a'],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        clip(c, q);
        c.restore();
      }
    },
  ],
  cable: [
    50,
    46,
    (c) => {
      for (const [w, q] of [
        [10, INK],
        [5.5, '#d9763a'],
      ] as const)
        for (const r of [17, 9]) {
          c.save();
          c.lineWidth = w;
          c.strokeStyle = q;
          c.beginPath();
          c.ellipse(0, -21, r + 3, r, 0, 0, TAU);
          c.stroke();
          c.restore();
        }
      trace(c, 'M-15-28Q-9-37 2-37M-8-24Q-4-28 1-28', '#ffd0a0', 2);
      box(c, -4, -43, 9, 13, 2, '#4b4562');
    },
  ],
  steel: [
    54,
    44,
    (c) => {
      for (const [x, y] of [
        [-24, -19],
        [-2, -19],
        [-13, -35],
      ] as const) {
        box(c, x, y, 25, 15, 3, '#b9cad6');
        box(c, x + 4, y + 3.5, 14, 3, 1, '#f4fafd', false);
      }
    },
  ],
  tape: [
    50,
    46,
    (c) => {
      dot(c, 0, -22, 19, '#c98d55', true);
      dot(c, 0, -22, 10, '#fbf6e9', true);
      dot(c, 0, -22, 6, '#6d5140');
      box(c, 0, -10, 24, 8, 1, '#dda86f');
      trace(c, 'M-14-27Q-10-37 0-37', '#f0cb9c', 2.4);
    },
  ],
  wax: [
    46,
    48,
    (c) => {
      box(c, 5, -44, 11, 36, 2, '#dc3a35');
      box(c, 7.5, -41, 2.5, 28, 1, '#ff9a8c', false);
      curl(c, '#c22f35', 'M-20-14Q-22-25-11-27Q-1-31 6-24Q15-18 10-9Q6-1-6-2Q-18-2-20-14Z');
      dot(c, -5, -14, 8, '#e2544e', true);
      trace(c, 'M-8-14.5l2.5 3 4.5-6', '#ffd0c8', 2.4);
    },
  ],
  goldleaf: [
    50,
    46,
    (c) => {
      for (const [x, y, a, q] of [
        [-4, -15, -0.25, '#d9a520'],
        [2, -20, 0.05, '#ffd94a'],
        [5, -26, 0.3, '#ffe88f'],
      ] as const)
        hanging(c, x, y, a, () => box(c, x - 14, y - 12, 28, 24, 1, q));
      trace(c, 'M-2-32l7 2M0-26l12 3', '#fffbe0', 2);
    },
  ],
  oil: [
    46,
    50,
    (c) => {
      box(c, -14, -36, 28, 33, 4, '#4b4562');
      box(c, -8, -45, 11, 9, 2, '#dc3a35');
      box(c, -10, -27, 20, 17, 2, '#ffd94a');
      curl(c, INK, 'M0-25Q6-18 5-15Q4-12 0-12Q-4-12-5-15Q-6-18 0-25Z');
      box(c, 7, -34, 3, 5, 1, '#8b83a8', false);
    },
  ],
  goldstamp: [
    46,
    50,
    (c) => {
      dot(c, 0, -39, 8, '#ffd94a', true);
      box(c, -4, -33, 8, 14, 1, '#e8b830');
      box(c, -15, -20, 30, 11, 3, '#ffd94a');
      box(c, -17, -10, 34, 6, 1, '#dc3a35');
      trace(c, 'M-4-42q2-3 5-2M-11-16.5h13', '#fffbe0', 2.2);
    },
  ],
  stickypad: [
    52,
    50,
    (c) => {
      poly(
        c,
        [
          [-20, -8],
          [18, -4],
          [22, -38],
          [-15, -43],
        ],
        '#c94a88',
      );
      poly(
        c,
        [
          [-21, -14],
          [17, -10],
          [21, -42],
          [-16, -46],
        ],
        '#ff7ab8',
      );
      poly(
        c,
        [
          [17, -10],
          [6, -11],
          [18.4, -21],
        ],
        '#fff',
      );
      line(
        c,
        [
          [-9, -36],
          [11, -34],
        ],
        3.5,
      );
      line(
        c,
        [
          [-10, -27],
          [4, -25.5],
        ],
        3.5,
      );
      trace(c, 'M-20-11L17-7M-19.5-13L17.5-9', 'rgba(110,20,70,.45)', 1.1);
      trace(c, 'M-14-43L18-39.5', 'rgba(255,255,255,.55)', 2);
    },
  ],
  paperchaos: [
    64,
    62,
    (c) => {
      for (const [x, y, a, color] of [
        [-15, -37, -0.5, '#6fd0ff'],
        [15, -41, 0.4, '#b9e64c'],
        [-12, -15, 0.3, '#ffd94a'],
        [16, -16, -0.3, '#6fd0ff'],
        [1, -29, 0.08, '#ff7ab8'],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        box(c, -11, -11, 22, 22, 2, color);
        for (const v of [-4, 3])
          line(
            c,
            [
              [-6, v],
              [v < 0 ? 6 : 2, v],
            ],
            2.6,
          );
        c.restore();
      }
    },
  ],
  highlighter: [
    52,
    54,
    (c) => {
      box(c, -22, -11, 40, 7, 3, '#d8f25a', false);
      c.save();
      c.translate(2, -29);
      c.rotate(0.62);
      poly(
        c,
        [
          [-5, 15],
          [5, 15],
          [5, 21],
          [-5, 25],
        ],
        '#d8f25a',
      );
      box(c, -7, 8, 14, 9, 2, '#4b4562');
      box(c, -9, -22, 18, 31, 4, '#b9e64c');
      box(c, -5, -18, 4, 22, 2, '#efffb0', false);
      box(c, -9, -24, 18, 7, 3, '#4b4562');
      c.restore();
    },
  ],
  fan: [
    56,
    62,
    (c) => {
      box(c, -14, -9, 28, 7, 3, '#4b4562');
      box(c, -3, -20, 6, 13, 1, '#8c8494');
      dot(c, 0, -37, 21, '#dff3ff', true);
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(0, -37);
        c.rotate((i / 3) * TAU + 0.3);
        curl(c, '#3d8ac4', 'M0 0Q-9-6-7-14Q0-19 6-13Q5-5 0 0Z');
        c.restore();
      }
      trace(c, 'M-20-37h7M13-37h7M0-57v5M0-22v5', 'rgba(42,22,74,.5)', 2);
      dot(c, 0, -37, 5, '#dc3a35', true);
      trace(c, 'M-15-48A18 18 0 0 1-3-54.5', '#fff', 2.4);
      c.save();
      c.strokeStyle = 'rgba(42,22,74,.24)';
      c.lineWidth = 1.2;
      for (const r of [9, 14]) {
        c.beginPath();
        c.arc(0, -37, r, 0, TAU);
        c.stroke();
      }
      c.restore();
      dot(c, -1.5, -38.5, 1.5, '#ffb0a8');
      trace(c, 'M-10-7H4', 'rgba(255,255,255,.4)', 1.4);
    },
  ],
  aircon: [
    64,
    56,
    (c) => {
      box(c, -28, -51, 56, 24, 5, '#f4f6fa');
      box(c, -22, -35, 44, 5, 2, '#4b4562');
      box(c, 10, -46, 12, 6, 1.5, '#8ff0a8', false);
      dot(c, -20, -43, 2.5, '#3d8ac4');
      trace(c, 'M-24-47.5H6', '#fff', 1.8);
      trace(c, 'M-24-38.5H8', 'rgba(42,22,74,.25)', 1.3);
      trace(c, 'M12.5-43h6', '#1f6a42', 1.6);
      trace(c, 'M-20-32.5H20', '#8c98a6', 1.2);
      for (const x of [-16, 0, 16])
        for (const [w, color] of [
          [6.5, INK],
          [3, '#6fd0ff'],
        ] as const) {
          c.save();
          c.lineWidth = w;
          c.strokeStyle = color;
          c.stroke(new Path2D(`M${x}-22q-5 5 0 9q4 4 0 8`));
          c.restore();
        }
    },
  ],
  cord: [
    60,
    54,
    (c) => {
      for (const [w, color] of [
        [9, INK],
        [4.5, '#ff8a3c'],
      ] as const) {
        c.save();
        c.lineWidth = w;
        c.strokeStyle = color;
        c.stroke(new Path2D('M-19-38Q-26-52-10-48Q12-42 6-30Q-2-18-14-24Q-24-32-8-36Q14-40 14-22'));
        c.restore();
      }
      box(c, -27, -39, 14, 12, 3, '#4b4562');
      for (const x of [-24, -17])
        line(
          c,
          [
            [x, -27],
            [x, -21],
          ],
          3,
        );
      box(c, -4, -22, 30, 15, 4, '#f4f6fa');
      for (const x of [4, 17]) {
        dot(c, x, -14.5, 4.5, '#c9c4cf');
        for (const y of [-16, -13]) dot(c, x, y, 1.1, INK);
      }
    },
  ],
  /* Companions, see src/game/companion.ts: the office cat with a tie, walking and waiting, and a potted plant on legs */
  officecat: [
    56,
    44,
    (c, f) => {
      const fur = '#8b8494';
      trace(c, `M-17-19Q-27-22-25 ${-34 + f * 2}`, INK, 8);
      trace(c, `M-17-19Q-27-22-25 ${-34 + f * 2}`, fur, 4.6);
      for (const [x, s] of [
        [-12, 1],
        [-6, -1],
        [6, -1],
        [12, 1],
      ] as const) {
        const [dx, dy] = stride(s, f, 4, 3),
          leg = [
            [x, -10],
            [x + dx, -2 + dy],
          ] as const;
        line(c, leg, 7);
        line(c, leg, 3.6, s > 0 ? fur : '#6f687a');
      }
      box(c, -19, -25, 36, 17, 8, fur);
      trace(c, 'M-11-24v6M-5-24.5v7M1-24.5v6', '#5d5668', 2.6);
      catHead(c, 13, -28, fur);
    },
  ],
  sittingcat: [
    56,
    44,
    (c) => {
      const fur = '#8b8494';
      trace(c, 'M-8-4Q-24-1-21-11', INK, 8);
      trace(c, 'M-8-4Q-24-1-21-11', fur, 4.6);
      curl(c, fur, 'M-13-2Q-16-20-3-27H8Q13-16 12-2Z');
      trace(c, 'M-12-13l6 1M-9-19l6 1', '#5d5668', 2.6);
      dot(c, 3, -3, 4.4, '#fff', true, 3);
      dot(c, 11, -3, 4.4, '#fff', true, 3);
      catHead(c, 4, -30, fur);
    },
  ],
  walkingplant: [
    40,
    58,
    (c, f) => {
      legs(c, 6, f, 10, '#7a4a30');
      for (const [a, color] of [
        [-0.75, '#5cae5a'],
        [0.75, '#3f8f4f'],
        [0, '#7cc66a'],
      ] as const)
        hanging(c, 0, -32, a + bounce() * 0.05, () => {
          curl(c, color, 'M0-31Q-9-43 0-55Q9-43 0-31Z');
          trace(c, 'M0-34V-49', 'rgba(20,60,36,.45)');
        });
      poly(
        c,
        [
          [-13, -31],
          [13, -31],
          [10, -8],
          [-10, -8],
        ],
        '#d9794a',
      );
      box(c, -15, -35, 30, 7, 2, '#e58f5e');
      eyes(c, 2, -21, 5, 4, 0);
      trace(c, 'M-1-14Q2-11.5 5-14', INK, 2);
    },
  ],
  /* It floats, its hem waves with the walking cycle */
  officeghost: [
    44,
    58,
    (c, f) => {
      const hem = f * 2;
      curl(
        c,
        '#eef0fb',
        `M-15-12V-36Q-15-53 0-53Q15-53 15-36V-12Q${12 + hem}-5 8-12Q${4 + hem}-3 0-11Q${-4 + hem}-3-8-12Q${-12 + hem}-5-15-12Z`,
      );
      for (const s of [-1, 1]) dot(c, s * 16, -28 - s * f * 2, 4.5, '#eef0fb', true, 3.4);
      trace(c, 'M-10-34Q-11-46-3-48', '#fff', 2.6);
      eyes(c, 3, -37, 6, 4.4, 0);
      dot(c, 3, -29, 2.6, INK, false, 3.2);
      for (const s of [-1, 1]) dot(c, 3 + s * 9, -31, 2.4, 'rgba(255,157,174,.8)', false, 1.6);
      poly(
        c,
        [
          [0.5, -24],
          [5.5, -24],
          [6.5, -15],
          [3, -11],
          [-0.5, -15],
        ],
        '#3d72b8',
      );
    },
  ],
  duck: [44, 42, (c) => rubberDuck(c, '#ffd94a', '#e8b01e')],
  /* the promoted ones wear sunglasses */
  coolduck: [
    44,
    42,
    (c) => {
      rubberDuck(c, '#ffd94a', '#e8b01e');
      box(c, 1, -33.5, 8, 6, 2, INK, false);
      box(c, 11, -33.5, 7, 6, 2, INK, false);
      trace(c, 'M-4-32h20', INK, 2);
      trace(c, 'M3-31.5l3-1.4M13-31.5l2.4-1.4', '#8fc7ea', 1.6);
    },
  ],
  duckswarm: [
    66,
    60,
    (c) => {
      for (const [x, y, q] of [
        [-15, -24, 0.72],
        [15, -26, 0.72],
        [0, -1, 1],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.scale(q, q);
        rubberDuck(c, '#ffd94a', '#e8b01e');
        box(c, 1, -33.5, 8, 6, 2, INK, false);
        box(c, 11, -33.5, 7, 6, 2, INK, false);
        c.restore();
      }
    },
  ],
  pen: [
    56,
    58,
    (c) => {
      trace(c, 'M-22-6Q-10-16-2-6T20-8', INK, 8);
      trace(c, 'M-22-6Q-10-16-2-6T20-8', '#9b6cf0', 4.5);
      hanging(c, -10, -12, 0.62, () => {
        poly(
          c,
          [
            [-16, -20],
            [-4, -20],
            [-10, -9],
          ],
          '#4b4562',
        );
        box(c, -16, -56, 12, 37, 3, '#9b6cf0');
        box(c, -13, -44, 6, 12, 2, '#fff');
        box(c, -16, -60, 12, 7, 3, '#ffd94a');
      });
    },
  ],
  filltool: [
    62,
    60,
    (c) => {
      curl(c, '#ff7ab8', 'M-27-6Q-28-14-14-13Q-8-20-2-13Q14-15 12-6Q0-1-27-6Z');
      hanging(c, 2, -30, 0.55, () => {
        c.save();
        c.lineWidth = 4;
        c.beginPath();
        c.arc(2, -44, 15, PI, 0);
        c.stroke();
        c.restore();
        poly(
          c,
          [
            [-16, -44],
            [20, -44],
            [15, -14],
            [-11, -14],
          ],
          '#9b6cf0',
        );
        box(c, -18, -49, 40, 8, 3, '#ffd94a');
        trace(c, 'M-9-38l3 18', 'rgba(255,255,255,.6)', 3);
      });
      curl(c, '#ff7ab8', 'M-20-34Q-26-22-23-13Q-19-9-16-14Q-17-24-10-32Z');
    },
  ],
  energydrink: [
    46,
    60,
    (c) => {
      curl(c, '#dc3a35', 'M-13-47L-10-52H10L13-47V-9L10-4H-10L-13-9Z');
      curl(c, '#c9d3e0', 'M-13-47L-10-52H10L13-47Z');
      curl(c, '#c9d3e0', 'M-13-9H13L10-4H-10Z');
      /* ring pull */
      dot(c, 3, -54, 5, '#c9d3e0', true, 2.6);
      poly(
        c,
        [
          [5, -43],
          [-9, -26],
          [-1, -26],
          [-5, -13],
          [9, -30],
          [1, -30],
        ],
        '#ffd94a',
        false,
      );
      trace(c, 'M-9.5-42v28', 'rgba(255,255,255,.45)', 2.4);
    },
  ],
  approval: [
    56,
    58,
    (c) => {
      box(c, -20, -52, 36, 46, 2, '#fff');
      box(c, -15, -47, 26, 15, 1, '#6fd0ff', false);
      curl(c, '#ff9f80', 'M-12-33L-5-42L0-37L4-41L9-33Z');
      trace(c, 'M-15-26h16M-15-21h11', 'rgba(42,22,74,.5)', 2.4);
      dot(c, 12, -15, 12, '#5cae5a', true);
      trace(c, 'M6.5-15l4 4.5l7-9', '#fff', 4);
    },
  ],
  mop: [
    46,
    66,
    (c) => {
      box(c, -2.5, -64, 5, 44, 2.5, '#d9a04a');
      box(c, -3, -64, 6, 7, 2.5, '#3d8ac4');
      box(c, -10, -26, 20, 7, 3, '#3d8ac4');
      curl(
        c,
        '#f4f6fa',
        'M-10-20Q-19-12-18-4Q-15 0-12-4Q-9 1-6-3Q-3 1 0-3Q3 1 6-3Q9 1 12-4Q15 0 18-4Q19-12 10-20Z',
      );
      trace(c, 'M-7-18Q-12-11-12-5M-3-18L-6-5M1-18L0-5M5-18L6-5M8-18Q12-11 12-5', DIM, 1.6);
    },
  ],
  /* Disc machine with a handle and a rotating brush */
  polisher: [
    62,
    68,
    (c) => {
      line(
        c,
        [
          [-20, -60],
          [-4, -24],
        ],
        8,
      );
      line(
        c,
        [
          [-20, -60],
          [-4, -24],
        ],
        4,
        '#c9c4cf',
      );
      line(
        c,
        [
          [-27, -58],
          [-14, -63],
        ],
        8,
      );
      box(c, -15, -34, 28, 18, 7, '#ffd94a');
      box(c, 0, -30, 9, 6, 2, '#dc3a35', false);
      box(c, -24, -18, 48, 10, 4, '#3d8ac4');
      curl(c, '#f4f6fa', 'M-22-8L22-8L25-2Q18 1 12-2Q6 1 0-2Q-6 1-12-2Q-18 1-25-2Z');
      trace(c, 'M-19-14.5h20', 'rgba(255,255,255,.6)', 2);
    },
  ],
  bell: [
    56,
    46,
    (c) => {
      box(c, -24, -10, 48, 8, 4, '#4b4562');
      curl(c, '#ffd94a', 'M-20-10Q-20-33 0-33Q20-33 20-10Z');
      trace(c, 'M-14-14Q-14-26-5-28', 'rgba(255,255,255,.85)', 3.4);
      trace(c, 'M12-26Q16-21 16-13', 'rgba(42,22,74,.3)', 3);
      box(c, -2.5, -38, 5, 6, 1, '#8c8494');
      dot(c, 0, -39, 4.5, '#dc3a35', true);
    },
  ],
  gong: [
    64,
    66,
    (c) => {
      for (const x of [-27, 21]) box(c, x, -60, 6, 58, 2, '#8a5a34');
      box(c, -30, -64, 60, 7, 3, '#a86f42');
      box(c, -31, -6, 14, 5, 2, '#8a5a34');
      box(c, 17, -6, 14, 5, 2, '#8a5a34');
      trace(c, 'M-10-57L-9-46M10-57L9-46', INK, 2);
      dot(c, 0, -32, 19, '#e0a030', true);
      dot(c, 0, -32, 13, '#ffd94a');
      dot(c, 0, -32, 5.5, '#e0a030', true);
      trace(c, 'M-11-39Q-7-45 0-45', 'rgba(255,255,255,.85)', 3);
    },
  ],
  wetsign: [
    50,
    62,
    (c) => {
      poly(
        c,
        [
          [8, -56],
          [25, -4],
          [16, -4],
          [2, -52],
        ],
        '#d9a92a',
      );
      curl(c, '#ffd94a', 'M-10-58Q0-62 8-58L18-4L-22-4Z');
      dot(c, 0, -46, 4, INK);
      trace(c, 'M-1-41L-6-31L3-25L9-17M-6-31L-13-24L-15-17M-2-38L7-35M-2-38L-10-39', INK, 3.6);
      trace(c, 'M-15-10h27', '#3d8ac4', 3);
    },
  ],
  /* Card on a lanyard */
  badge: [
    48,
    64,
    (c) => {
      for (const [w, color] of [
        [7, INK],
        [3, '#dc3a35'],
      ] as const) {
        c.save();
        c.lineWidth = w;
        c.strokeStyle = color;
        c.stroke(new Path2D('M-14-60L0-42L14-60'));
        c.restore();
      }
      box(c, -4, -45, 8, 8, 2, '#8c8494');
      box(c, -19, -38, 38, 34, 4, '#fff');
      box(c, -19, -38, 38, 9, 3, '#3d8ac4');
      box(c, -14, -25, 12, 15, 2, '#dff3ff');
      dot(c, -8, -19.5, 3.4, '#e0a37c');
      box(c, -12.5, -15, 9, 5, 2, '#e0705c', false);
      trace(c, 'M3-23h11M3-18h11M3-13h7', 'rgba(42,22,74,.55)', 2);
    },
  ],
  /* The needle points up, that is the way it flies */
  syringe: [
    30,
    66,
    (c) => {
      line(
        c,
        [
          [0, -62],
          [0, -46],
        ],
        4.4,
      );
      line(
        c,
        [
          [0, -61],
          [0, -46],
        ],
        1.8,
        '#dfe5f0',
      );
      box(c, -3, -49, 6, 6, 1.5, '#8c8494');
      box(c, -2.5, -17, 5, 12, 1, '#c9c4cf');
      box(c, -8, -7, 16, 5, 2, '#dc3a35');
      box(c, -8, -44, 16, 27, 3, '#f4f6fa');
      box(c, -5.5, -34, 11, 15, 1.5, '#4fd0a0', false);
      box(c, -10, -20, 20, 4.5, 2, '#dc3a35');
      trace(c, 'M2-40h4M3.5-35h2.5M2-30h4M3.5-25h2.5', 'rgba(42,22,74,.6)', 1.4);
      trace(c, 'M-5-40V-24', 'rgba(255,255,255,.85)', 2);
    },
  ],
  jetinjector: [
    66,
    60,
    (c) => {
      curl(c, '#4b4562', 'M6-26L20-26L16-5Q10-2 5-6Z');
      box(c, -6, -23, 13, 8, 4, '#c9c4cf');
      box(c, -31, -37, 10, 7, 2, '#8c8494');
      box(c, -24, -42, 47, 17, 6, '#f4f6fa');
      box(c, 14, -40, 8, 13, 3, '#dc3a35', false);
      box(c, -10, -57, 14, 18, 4, '#dff3ff');
      box(c, -7.5, -50, 9, 9.5, 2, '#4fd0a0', false);
      box(c, -8, -59, 10, 5, 2, '#dc3a35');
      trace(c, 'M-19-38H8', '#fff', 2.4);
      trace(c, 'M-14-35.5v7M-17.5-32h7', '#dc3a35', 2.6);
    },
  ],
  /* Shines upwards, that is the way it is held during the run */
  flashlight: [
    44,
    66,
    (c) => {
      for (const x of [-14, 0, 14])
        line(
          c,
          [
            [x * 0.9, -51],
            [x * 1.25, -61 + Math.abs(x) * 0.2],
          ],
          3.4,
          '#ffd94a',
        );
      box(c, -6.5, -31, 13, 29, 4, '#3d6fc4');
      poly(
        c,
        [
          [-13, -46],
          [13, -46],
          [6.5, -29],
          [-6.5, -29],
        ],
        '#3d6fc4',
      );
      dot(c, 0, -46, 13, '#fff3b0', true, 4.5);
      box(c, -3, -24, 6, 7, 2, '#dc3a35');
      trace(c, 'M-4-12h8M-4-8h8', DIM, 1.8);
      trace(c, 'M-8.5-41L-4-29V-6', 'rgba(255,255,255,.55)', 1.8);
    },
  ],
  floodlight: [
    68,
    64,
    (c) => {
      line(
        c,
        [
          [0, -38],
          [0, -8],
        ],
        8,
      );
      line(
        c,
        [
          [0, -38],
          [0, -8],
        ],
        4,
        '#8c8494',
      );
      box(c, -16, -9, 32, 7, 3, '#4b4562');
      for (const s of [-1, 1]) {
        c.save();
        c.translate(s * 14, -42);
        c.rotate(s * 0.25);
        box(c, -13, -14, 26, 27, 4, '#ffb02e');
        box(c, -9, -10, 18, 19, 2, '#fff3b0');
        trace(c, 'M0-10v19M-9-.5h18', 'rgba(42,22,74,.35)', 1.6);
        trace(c, 'M-6-7h4', '#fff', 2.6);
        c.restore();
      }
    },
  ],
  firstaid: [
    58,
    52,
    (c) => {
      curl(c, '#8c8494', 'M-11-37V-45Q-11-48-8-48H8Q11-48 11-45V-37H6V-43H-6V-37Z');
      box(c, -25, -38, 50, 34, 5, '#dc3a35');
      box(c, -25, -38, 50, 9, 4, '#f0645c', false);
      dot(c, 0, -20, 12, '#fff', true);
      box(c, -2.8, -28, 5.6, 16, 1, '#3aa05a', false);
      box(c, -8, -22.8, 16, 5.6, 1, '#3aa05a', false);
      box(c, -20, -31, 6, 5, 1.5, '#ffd94a');
      box(c, 14, -31, 6, 5, 1.5, '#ffd94a');
    },
  ],
  camera: [
    62,
    52,
    (c) => {
      box(c, 20, -46, 8, 36, 2, '#8c8494');
      line(
        c,
        [
          [21, -20],
          [4, -28],
        ],
        8,
      );
      line(
        c,
        [
          [21, -20],
          [4, -28],
        ],
        4,
        '#c9c4cf',
      );
      c.save();
      c.translate(-6, -33);
      c.rotate(-0.22);
      box(c, -14, -9, 32, 18, 5, '#f4f6fa');
      box(c, -18, -12, 38, 6, 3, '#3d8ac4');
      box(c, -21, -6.5, 10, 14, 3, '#4b4562');
      dot(c, -17, 0.5, 3.4, '#6fd0ff');
      dot(c, 12, 2, 2.4, '#ff4a40');
      c.restore();
    },
  ],
  typewriter: [
    64,
    56,
    (c) => {
      /* sheet, carriage with its lever and knobs, body and keys */
      box(c, -15, -54, 30, 26, 1, '#fff');
      trace(c, 'M-10-48h20M-10-43h15M-10-38h18', 'rgba(42,22,74,.5)', 1.8);
      line(
        c,
        [
          [-27, -33],
          [-31, -42],
        ],
        4,
      );
      box(c, -27, -37, 54, 9, 4, '#c9c4cf');
      box(c, -31, -36, 5, 7, 2, '#4b4562');
      box(c, 26, -36, 5, 7, 2, '#4b4562');
      curl(c, '#3f8f86', 'M-20-30H20L28-5Q28-2 25-2H-25Q-28-2-28-5Z');
      trace(c, 'M-17-26H12', 'rgba(255,255,255,.55)', 2);
      curl(c, '#2a2440', 'M-18-24H18L24-5H-24Z');
      for (const [y, n] of [
        [-19, 5],
        [-13, 6],
        [-7, 5],
      ] as const)
        for (let i = 0; i < n; i++) dot(c, (i - (n - 1) / 2) * 7.6, y, 3, '#fbf6e9');
    },
  ],
  /* Heavier and electric, with a roll of paper on top and a lamp */
  teleprinter: [
    72,
    66,
    (c) => {
      curl(c, '#fff', 'M-12-46Q-34-52-30-34Q-28-26-33-18L-26-16Q-20-26-22-34Q-22-42-10-40Z');
      dot(c, 4, -50, 13, '#fbf6e9', true);
      dot(c, 4, -50, 5, '#c9a878', true);
      trace(c, 'M4-59.5a9.5 9.5 0 0 1 9 9', DIM, 1.6);
      box(c, -25, -44, 54, 20, 5, '#5a626e');
      box(c, -14, -39, 28, 8, 2, '#2a2440');
      trace(c, 'M-10-35h20', '#8ff0a8', 2.4);
      dot(c, 22, -35, 3.4, '#ff4a40', true);
      curl(c, '#ffb52e', 'M-25-25H29L34-5Q34-2 31-2H-27Q-30-2-30-5Z');
      trace(c, 'M-22-21H20', 'rgba(255,255,255,.6)', 2);
      curl(c, '#2a2440', 'M-23-20H27L31-5H-27Z');
      for (const [y, n] of [
        [-15, 7],
        [-8, 7],
      ] as const)
        for (let i = 0; i < n; i++) dot(c, 2 + (i - (n - 1) / 2) * 7.6, y, 3, '#fbf6e9');
    },
  ],
  /* Small bottle, the brush is in the lid */
  correction: [
    44,
    60,
    (c) => {
      box(c, -7, -57, 14, 19, 4, '#3d8ac4');
      trace(c, 'M-3-53v11M1-53v11M4.5-53v11', 'rgba(16,40,74,.4)', 1.4);
      curl(c, '#fff', 'M-9-39H9Q18-36 18-27V-9Q18-3 12-3H-12Q-18-3-18-9V-27Q-18-36-9-39Z');
      box(c, -18, -27, 36, 15, 0, '#dc3a35');
      trace(c, 'M-11-22h15M-11-17h8', '#fff', 2.6);
      curl(c, '#fff', 'M4-40Q11-41 11-34Q11-30 8.5-30Q6-30 6-34Z');
    },
  ],
  /* The hands run backwards */
  pocketwatch: [
    56,
    64,
    (c) => {
      trace(c, 'M5-58Q20-64 24-50', INK, 6);
      trace(c, 'M5-58Q20-64 24-50', '#ffd94a', 2.6);
      dot(c, 0, -55, 5.5, '#ffd94a', true);
      dot(c, 0, -27, 23, '#ffb52e', true);
      dot(c, 0, -27, 17.5, '#fffaf0', true);
      trace(c, 'M0-42v3M15-27h-3M0-12v-3M-15-27h3', INK, 2);
      trace(c, 'M0-27V-36M0-27L-7-31', INK, 3);
      trace(c, 'M9-20A11.5 11.5 0 0 1-9-20', '#dc3a35', 2.8);
      poly(
        c,
        [
          [-12, -25],
          [-13, -16],
          [-5, -19],
        ],
        '#dc3a35',
        false,
      );
    },
  ],
  pinknote: stickyNote('#ff7ab8', '#c94a88'),
  bluenote: stickyNote('#6fd0ff', '#3d8ac4'),
  greennote: stickyNote('#b9e64c', '#7da82a'),
  /* points upwards */
  dart: [
    14,
    28,
    (c) => {
      box(c, -4, -18, 8, 16, 2, '#6fd0ff');
      box(c, -5, -26, 10, 9, 4, '#ff8a3c');
      trace(c, 'M-2-15V-5', 'rgba(255,255,255,.75)', 1.6);
      trace(c, 'M-2.5-23.5Q-1-25 1-25', '#ffe0c2', 1.6);
      trace(c, 'M-3-17H3', 'rgba(20,60,110,.55)', 1.4);
    },
  ],
  staple: [
    20,
    20,
    (c) => {
      line(
        c,
        [
          [-6, -6],
          [-6, -12],
          [6, -12],
          [6, -6],
        ],
        6,
      );
      line(
        c,
        [
          [-6, -6],
          [-6, -12],
          [6, -12],
          [6, -6],
        ],
        3,
        '#eef3f8',
      );
    },
  ],
  sheet: [
    30,
    34,
    (c) => {
      poly(
        c,
        [
          [-9, -26],
          [7, -28],
          [10, -6],
          [-7, -4],
        ],
        '#ffe3df',
      );
      line(
        c,
        [
          [-4, -19],
          [4, -20],
        ],
        2,
        '#dc3a35',
      );
      line(
        c,
        [
          [-3, -13],
          [5, -14],
        ],
        2,
        '#dc3a35',
      );
      trace(c, 'M-6.5-24.5L5-26', 'rgba(255,255,255,.9)', 1.5);
      trace(c, 'M5-26.5L8-22.5', 'rgba(150,60,60,.4)', 1.4);
    },
  ],
  ring: [
    30,
    30,
    (c) => {
      for (const r of [10, 5]) {
        c.save();
        c.lineWidth = 5;
        c.beginPath();
        c.arc(0, -15, r, 0, TAU);
        c.stroke();
        c.lineWidth = 2.5;
        c.strokeStyle = '#ff7a6e';
        c.stroke();
        c.restore();
      }
      c.save();
      c.lineWidth = 1.3;
      c.strokeStyle = 'rgba(255,255,255,.75)';
      c.beginPath();
      c.arc(0, -15, 10, 3.4, 4.8);
      c.stroke();
      c.restore();
    },
  ],
  popup: [
    34,
    30,
    (c) => {
      box(c, -13, -25, 26, 21, 2, '#fff');
      box(c, -13, -25, 26, 7, 2, '#3d6fd1');
      line(
        c,
        [
          [-7, -12],
          [7, -12],
        ],
        2.5,
        '#8c8494',
      );
      trace(c, 'M7.5-23.2l3 3M10.5-23.2l-3 3', '#fff', 1.4);
      trace(c, 'M-10-21.5H1', 'rgba(255,255,255,.6)', 1.5);
      trace(c, 'M-7-8H2', '#c3bcc9', 1.8);
    },
  ],
  cell: [
    24,
    22,
    (c) => {
      box(c, -9, -17, 18, 12, 2, '#fff');
      box(c, -9, -17, 5, 12, 1, '#2f9e5b', false);
    },
  ],
  logline: [
    28,
    20,
    (c) => {
      box(c, -12, -15, 24, 10, 2, '#1d2433');
      line(
        c,
        [
          [-7, -10],
          [6, -10],
        ],
        2.5,
        '#8ff0a8',
      );
      trace(c, 'M9-10h2', '#ffd94a', 2.4);
      trace(c, 'M-10-13.2H9', 'rgba(255,255,255,.28)', 1.2);
    },
  ],
  price: [
    30,
    22,
    (c) => {
      poly(
        c,
        [
          [-12, -10],
          [-6, -16],
          [12, -16],
          [12, -4],
          [-6, -4],
        ],
        '#ffd94a',
      );
      dot(c, -5, -10, 1.8, INK);
      line(
        c,
        [
          [1, -10],
          [8, -10],
        ],
        2.5,
        '#dc3a35',
      );
    },
  ],
  briefcase: [
    40,
    36,
    (c) => {
      box(c, -5, -31, 10, 8, 2, '#e0a070');
      box(c, -15, -26, 30, 21, 3, '#c4693a');
      line(
        c,
        [
          [-15, -16],
          [15, -16],
        ],
        2.5,
      );
      box(c, -3, -18, 6, 5, 1, '#ffd94a');
      trace(c, 'M-11-23H10', 'rgba(255,226,200,.65)', 1.6);
      trace(c, 'M-12-8.5H12', 'rgba(70,24,12,.45)', 1.3);
      dot(c, 0, -15, 1.1, INK);
    },
  ],
  /* Appraisal of the open-plan office: a clipboard with an evaluation form, a tie and a red pen */
  appraisal: [
    170,
    168,
    (c, f) => {
      legs(c, 24, f, 14);
      const wave = f * 4;
      /* arm with the red pen */
      line(
        c,
        [
          [46, -72],
          [66, -80 + wave],
          [70, -98 + wave],
        ],
        10,
      );
      c.save();
      c.translate(71, -102 + wave);
      c.rotate(0.35);
      box(c, -4, -30, 9, 36, 3, '#dc3a35');
      box(c, -4, -36, 9, 9, 2, '#28213a');
      poly(
        c,
        [
          [-4, 6],
          [5, 6],
          [0.5, 16],
        ],
        '#fbf6e9',
      );
      c.restore();
      /* the other one is on the hip */
      line(
        c,
        [
          [-46, -76],
          [-68, -62],
          [-48, -46],
        ],
        10,
      );
      box(c, -52, -146, 104, 134, 9, '#a9743f');
      box(c, 38, -140, 11, 124, 5, '#875a2e', false);
      box(c, -43, -134, 86, 113, 2, '#fff');
      /* clip */
      box(c, -24, -150, 48, 17, 5, '#c7d0dc');
      dot(c, 0, -152, 9, '#c7d0dc', true);
      dot(c, 0, -152, 3.4, INK);
      trace(c, 'M-18-145L6-145', SHINE, 2.6);
      eyes(c, 0, -106, 18, 12);
      /* friendly smile that never reaches the eyes */
      curl(c, INK, 'M-24-82Q0-77 24-82Q18-62 0-62Q-18-62-24-82Z');
      poly(
        c,
        [
          [-20, -80],
          [20, -80],
          [16, -73],
          [-16, -73],
        ],
        '#fff',
        false,
      );
      trace(c, 'M-10-80V-73M0-79V-73M10-80V-73', INK, 1.6);
      /* two of five stars, that is already generous */
      for (let i = 0; i < 5; i++) {
        const x = -30 + i * 15;
        poly(
          c,
          Array.from({ length: 10 }, (_, j) => {
            const a = (j * PI) / 5 - PI / 2,
              q = j % 2 ? 3.2 : 7;
            return [x + Math.cos(a) * q, -47 + Math.sin(a) * q];
          }),
          i < 2 ? '#ffd94a' : '#e4e0ea',
        );
      }
      trace(c, 'M-35-33L22-33M-35-27L6-27', 'rgba(42,22,74,.4)', 2.4);
      trace(c, 'M14-25q5-7 8-1t8-3', '#dc3a35', 2.6);
      trace(c, 'M-47-134V-30', 'rgba(255,255,255,.4)', 3);
    },
  ],
  /* Star that the appraisal hands out, sharp-edged */
  mark: [
    30,
    30,
    (c) => {
      poly(
        c,
        Array.from({ length: 10 }, (_, i) => {
          const a = (i * PI) / 5 - PI / 2,
            q = i % 2 ? 6 : 13;
          return [Math.cos(a) * q, -15 + Math.sin(a) * q];
        }),
        '#ffd94a',
      );
      trace(c, 'M-3-15H3', '#8a5a10', 2.6);
    },
  ],
  /* Giant moth of the archive with eyespots on its wings */
  moth: [
    230,
    160,
    (c, f) => {
      const w = f * 11;
      for (const s of [-1, 1]) {
        /* hind wing */
        curl(
          c,
          '#b8925c',
          `M${s * 10}-62Q${s * 52} ${-62 - w * 0.4} ${s * 74} ${-42 - w * 0.6}Q${s * 76} ${-18 - w * 0.5} ${s * 50} ${-14 - w * 0.3}Q${s * 24}-16 ${s * 9}-44Z`,
        );
        trace(
          c,
          `M${s * 20}-50Q${s * 44} ${-46 - w * 0.4} ${s * 62} ${-32 - w * 0.5}`,
          'rgba(80,44,16,.45)',
          2.4,
        );
        /* fore wing with a wavy edge */
        curl(
          c,
          '#dcc391',
          `M${s * 8}-88Q${s * 46} ${-136 - w} ${s * 104} ${-132 - w}Q${s * 110} ${-112 - w} ${s * 101} ${-104 - w}Q${s * 104} ${-90 - w} ${s * 92} ${-84 - w * 0.9}Q${s * 92} ${-70 - w * 0.8} ${s * 78} ${-66 - w * 0.8}Q${s * 44} ${-48 - w * 0.4} ${s * 9}-58Z`,
        );
        trace(
          c,
          `M${s * 14}-82Q${s * 50} ${-118 - w} ${s * 98} ${-124 - w}M${s * 14}-72Q${s * 52} ${-78 - w * 0.6} ${s * 86} ${-78 - w * 0.9}`,
          'rgba(110,66,26,.45)',
          3,
        );
        dot(c, s * 66, -97 - w * 0.8, 15, '#8a5a30', true);
        dot(c, s * 66, -97 - w * 0.8, 9.5, '#ffb52e');
        dot(c, s * 66, -97 - w * 0.8, 5, INK);
        /* a piece it has eaten out of itself by mistake */
        dot(c, s * 34, -76 - w * 0.3, 4, '#8a6a40');
        /* feathery antennae */
        const top = [s * 34, -142 + f * 2];
        trace(c, `M${s * 7}-112Q${s * 14}-136 ${top[0]} ${top[1]}`, INK, 6);
        trace(c, `M${s * 7}-112Q${s * 14}-136 ${top[0]} ${top[1]}`, '#8a5a30', 2.6);
        trace(
          c,
          `M${s * 11}-124l${s * 9} 3M${s * 15}-131l${s * 9} 5M${s * 21}-137l${s * 8} 6M${s * 11}-124l${s * -1}-8M${s * 16}-132l${s * -1}-8M${s * 23}-138l${s * 0}-7`,
          INK,
          2.4,
        );
      }
      /* striped body and a fluffy collar */
      dot(c, 0, -46, 15, '#a87c48', true, 34);
      for (const y of [-46, -34, -23]) trace(c, `M-12 ${y}Q0 ${y + 6} 12 ${y}`, '#6b4a26', 4);
      curl(
        c,
        '#f3e6c4',
        'M-23-84Q-30-74-22-70Q-22-60-12-62Q-6-54 0-61Q6-54 12-62Q22-60 22-70Q30-74 23-84Q0-96-23-84Z',
      );
      dot(c, 0, -98, 23, '#c9a56c', true, 19);
      eyes(c, 0, -100, 14, 11);
      /* mouth with a bite of a file in it */
      trace(c, 'M-7-85Q0-81 7-85', INK, 3);
      poly(
        c,
        [
          [-5, -84],
          [6, -84],
          [9, -73],
          [2, -76],
          [-3, -72],
        ],
        '#fff',
      );
    },
  ],
  /* Scale from the wings of the giant moth */
  wingdust: [
    30,
    30,
    (c) => {
      curl(c, '#e0a94e', 'M-12-6Q-14-20 0-27Q14-20 12-6L6-9L0-3L-6-9Z');
      trace(c, 'M0-23V-9M-5-19L-6-12M5-19L6-12', 'rgba(110,60,20,.6)', 2);
    },
  ],
  /* Cable tangle of the server room, reaching out with loose plugs */
  tangle: [
    170,
    150,
    (c, f) => {
      const cord = (d: string, color: string, w = 8) => {
        trace(c, d, INK, w + 5);
        trace(c, d, color, w);
        c.save();
        c.translate(-w * 0.14, -w * 0.2);
        trace(c, d, 'rgba(255,255,255,.35)', w * 0.22);
        c.restore();
      };
      /* four cables as feet */
      for (const [x, color, s] of [
        [-34, '#3d6fd0', 1],
        [-12, '#dc3a35', -1],
        [12, '#5cae5a', 1],
        [34, '#ffd94a', -1],
      ] as const) {
        cord(`M${x * 0.8}-34Q${x * 1.25}-22 ${x + s * f * 3}-8`, color);
        box(c, x + s * f * 3 - 8, -10, 16, 9, 3, '#4b4562');
      }
      /* arms with plugs */
      cord(`M-40-76Q-78-${84 + f * 4}-68-${112 + f * 6}`, '#ffd94a');
      cord(`M40-70Q80-${70 - f * 4} 70-${104 - f * 6}`, '#3d6fd0');
      for (const [x, y, r] of [
        [-68, -112 - f * 6, -0.2],
        [70, -104 + f * 6, 0.25],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(r);
        for (const u of [-6, 3]) box(c, u, -21, 4, 11, 1, '#c7d0dc');
        box(c, -10, -12, 20, 15, 4, '#4b4562');
        c.restore();
      }
      dot(c, 0, -72, 50, '#2f2a44', true, 46);
      /* loops all around, the ends disappear in the knot */
      cord('M-46-62Q-52-112-8-117Q32-121 42-92', '#dc3a35');
      cord('M-44-92Q-20-124 22-112Q56-96 45-60', '#5cae5a');
      cord('M-47-76Q-54-36-14-29Q30-24 44-50', '#3d6fd0');
      cord('M-40-46Q-10-16 28-34Q52-50 48-82', '#ffd94a');
      cord('M-32-34Q-2-54 34-38', '#dc3a35');
      cord('M-34-108Q0-96 36-104', '#8c9bb0', 6);
      eyes(c, 0, -76, 19, 12);
      /* crooked mouth */
      trace(c, 'M-19-52l6-6 6 5 7-6 6 6 7-5 6 6', INK, 4.5);
      /* one plug has come loose, it sparks */
      poly(
        c,
        [
          [-74, -144],
          [-63, -147],
          [-68, -138],
          [-60, -138],
          [-73, -126],
          [-70, -134],
          [-78, -134],
        ],
        '#ffd94a',
      );
    },
  ],
  /* Vending machine of the canteen */
  vending: [
    140,
    172,
    (c, f) => {
      legs(c, 34, f, 14);
      box(c, -54, -160, 108, 148, 9, '#2f8fa8');
      box(c, 36, -156, 15, 140, 6, '#226d82', false);
      /* illuminated sign */
      box(c, -47, -154, 94, 24, 6, '#fff3b0');
      box(c, -18, -150, 12, 16, 3, '#dc3a35');
      box(c, -4, -150, 12, 16, 3, '#5cae5a');
      box(c, 10, -150, 12, 16, 3, '#ffb52e');
      trace(c, 'M-40-147l0 10M-32-147l0 10M30-147l0 10M38-147l0 10', '#c98f2c', 2.4);
      /* window with cans on two shelves */
      box(c, -46, -124, 66, 76, 5, '#17303d');
      for (const [y, colors] of [[-64, ['#dc3a35', '#ffb52e', '#5cae5a', '#6fd0ff']]] as const)
        colors.forEach((q, i) => {
          box(c, -42 + i * 15, y - 2, 12, 15, 3, q);
          trace(c, `M${-39 + i * 15} ${y + 1}l0 9`, 'rgba(255,255,255,.6)', 2);
        });
      trace(c, 'M-44-49.5L18-49.5M-44-70L18-70', '#8c9bb0', 3);
      eyes(c, -13, -94, 16, 11);
      trace(c, 'M-41-118L-30-118M-41-112L-36-112', SHINE, 3);
      /* keypad, slot for coins and a note that has been ignored for years */
      box(c, 25, -124, 23, 34, 3, '#c7d0dc');
      for (let i = 0; i < 9; i++)
        dot(c, 30.5 + (i % 3) * 6, -118 + Math.floor(i / 3) * 7.5, 2, i === 4 ? '#dc3a35' : INK);
      trace(c, 'M30-96.5l13 0', '#5b6488', 2);
      box(c, 29, -84, 15, 9, 2, '#1f1a24');
      trace(c, 'M33-79.5l7 0', '#ffd94a', 2.4);
      box(c, 26, -70, 21, 18, 1, '#ffe97a');
      trace(c, 'M30-65l13 0M30-60l9 0', '#8a7a2c', 1.8);
      /* flap as a mouth, a can is stuck in it */
      box(c, -42, -42, 84, 26, 6, '#17131d');
      for (const x of [-34, -18, 14, 30]) {
        poly(
          c,
          [
            [x - 7, -41],
            [x + 7, -41],
            [x, -31],
          ],
          '#fff',
        );
      }
      box(c, -13, -38 + f, 25, 15, 4, '#dc3a35');
      box(c, 7, -38 + f, 6, 15, 2, '#c7d0dc');
      trace(c, `M-9 ${-34 + f}l12 0`, 'rgba(255,255,255,.7)', 2.6);
      trace(c, 'M-49-122L-49-30', 'rgba(255,255,255,.45)', 3.4);
      /* dent from all the kicks */
      trace(c, 'M44-40q-6 5-1 11M48-36q-3 3 0 6', 'rgba(20,40,50,.55)', 2.4);
    },
  ],
  /* Can of the vending machine, seen from the side */
  can: [
    30,
    22,
    (c) => {
      box(c, -13, -20, 26, 18, 5, '#c7d0dc');
      box(c, -9, -20, 18, 18, 1, '#dc3a35');
      trace(c, 'M-7-8q4-8 7-3t7-3', '#fff', 3);
      trace(c, 'M-9-17L9-17', 'rgba(255,255,255,.6)', 2);
    },
  ],
  /* Forklift of the mail room, driving to the right */
  forklift: [
    190,
    168,
    (c, f) => {
      const y = f * 1.2,
        wheel = (x: number, r: number) => {
          dot(c, x, -r, r, INK);
          dot(c, x, -r, r * 0.52, '#c7d0dc', true);
          c.save();
          c.translate(x, -r);
          c.rotate(f * 0.8);
          trace(c, `M${-r * 0.4} 0H${r * 0.4}M0 ${-r * 0.4}V${r * 0.4}`, '#5b6488', 2);
          c.restore();
        };
      /* forks with a crate */
      box(c, 40, -22 + y, 52, 7, 2, '#8c9bb0');
      box(c, 48, -62 + y, 42, 39, 3, '#d9a066');
      box(c, 48, -50 + y, 42, 7, 0, '#b57f4a', false);
      box(c, 48, -36 + y, 42, 5, 0, '#b57f4a', false);
      trace(c, `M53 ${-57 + y}l12 0`, SHINE, 2.4);
      /* mast */
      for (const x of [31, 41]) box(c, x, -146 + y, 7, 130, 2, x === 31 ? '#4b4562' : '#66607e');
      box(c, 28, -150 + y, 23, 8, 3, '#4b4562');
      box(c, 28, -84 + y, 23, 8, 3, '#4b4562');
      /* roof of the cab with a flashing light */
      for (const [u, v] of [
        [-52, -46],
        [18, 24],
      ] as const)
        line(
          c,
          [
            [u, -70 + y],
            [v, -132 + y],
          ],
          6,
        );
      box(c, -56, -142 + y, 88, 12, 5, '#f57c1f');
      dot(c, -34, -147 + y, 8, f > 0 ? '#fff3b0' : '#ffd94a', true, 7);
      /* seat and steering wheel, nobody is driving */
      box(c, -44, -98 + y, 13, 32, 5, '#4b4562');
      line(
        c,
        [
          [14, -70 + y],
          [6, -92 + y],
        ],
        4,
      );
      trace(c, `M-3 ${-88 + y}L15 ${-97 + y}`, INK, 5);
      /* body with the counterweight */
      curl(
        c,
        '#f57c1f',
        `M-76 ${-18 + y}V${-58 + y}Q-76 ${-74 + y}-60 ${-74 + y}H24Q32 ${-74 + y} 32 ${-66 + y}V${-18 + y}Z`,
      );
      box(c, -76, -34 + y, 108, 14, 3, '#28213a');
      for (let i = 0; i < 6; i++)
        poly(
          c,
          [
            [-72 + i * 18, -21 + y],
            [-64 + i * 18, -33 + y],
            [-56 + i * 18, -33 + y],
            [-64 + i * 18, -21 + y],
          ],
          '#ffd94a',
          false,
        );
      trace(c, `M-70 ${-64 + y}V${-42 + y}`, 'rgba(255,255,255,.6)', 4);
      trace(c, `M-64 ${-54 + y}h10M-64 ${-47 + y}h10`, 'rgba(90,50,10,.6)', 2.4);
      moved(c, 0, y, () => eyes(c, -10, -54, 15, 10));
      trace(c, `M-20 ${-38 + y}Q-9 ${-43 + y} 4 ${-38 + y}`, INK, 3.4);
      wheel(-48, 15);
      wheel(16, 18);
    },
  ],
  /* Crate that the forklift puts down */
  palletbox: [
    62,
    66,
    (c) => {
      box(c, -25, -10, 50, 6, 1, '#8a5a30');
      for (const x of [-24, -5, 14]) box(c, x, -7, 10, 6, 1, '#6b4422');
      box(c, -25, -56, 50, 47, 3, '#d9a066');
      for (const y of [-44, -32, -20]) trace(c, `M-24 ${y}H24`, 'rgba(90,50,20,.55)', 2.4);
      line(
        c,
        [
          [-20, -14],
          [20, -51],
        ],
        8,
        '#b57f4a',
      );
      for (const x of [-25, 17]) box(c, x, -56, 8, 47, 2, '#c98a52');
      for (const [x, y] of [
        [-21, -51],
        [21, -51],
        [-21, -14],
        [21, -14],
      ] as const)
        dot(c, x, y, 1.7, '#5b3a1e');
      trace(c, 'M-14-52L10-52', SHINE, 2.4);
    },
  ],
  splinter: [
    30,
    16,
    (c) => {
      poly(
        c,
        [
          [-13, -9],
          [6, -13],
          [13, -7],
          [2, -3],
        ],
        '#d9a066',
      );
      trace(c, 'M-7-8L6-9', 'rgba(90,50,20,.6)', 1.6);
    },
  ],
  /* Management consultants: one on the shoulders of the other, in a single coat that is much too long */
  consultancy: [
    136,
    190,
    (c, f) => {
      const y = f * 1.4;
      for (const s of [-1, 1]) {
        const [u, v] = stride(s, f, 7, 5);
        line(
          c,
          [
            [s * 13, -24],
            [s * 13 + u, -5 + v],
          ],
          13,
          '#2c3a5c',
        );
        box(c, s * 13 - 9 + u, -10 + v, 21, 9, 4, INK);
      }
      /* sleeves, one hand points at the chart, the other one holds a case */
      line(
        c,
        [
          [-28, -108 + y],
          [-46, -74 - f * 3],
        ],
        19,
      );
      line(
        c,
        [
          [-28, -108 + y],
          [-46, -74 - f * 3],
        ],
        13,
        '#c9a878',
      );
      box(c, -64, -68 - f * 3, 36, 27, 4, '#4b3a35');
      box(c, -53, -74 - f * 3, 14, 8, 3, 'transparent');
      box(c, -49, -59 - f * 3, 7, 6, 1, '#ffd94a');
      dot(c, -46, -72 - f * 3, 6, '#f0c3a0', true);
      /* coat */
      curl(
        c,
        '#c9a878',
        `M-24 ${-120 + y}Q0 ${-128 + y} 24 ${-120 + y}Q34 ${-112 + y} 34 ${-92 + y}L42-22Q0-10-42-22L-34 ${-92 + y}Q-34 ${-112 + y}-24 ${-120 + y}Z`,
      );
      trace(c, `M2 ${-92 + y}L4-17M-20 ${-44 + y}L-23-20M25 ${-44 + y}L28-20`, undefined, 2);
      /* the one below peeks out between the buttons */
      box(c, -20, -80 + y, 42, 29, 9, '#28202f');
      moved(c, 0, y, () => {
        box(c, -15, -78, 32, 25, 8, '#e0a987');
        curl(c, '#e2b13c', 'M-17-64Q-20-80 0-80Q22-80 19-64Q13-73 1-73Q-11-73-17-64Z');
        eye(c, -6, -65, 5, -5, -64.5, 2.3);
        eye(c, 8, -65, 5, 9, -64.5, 2.3);
        trace(c, 'M-4-57q5 2 9 0', INK, 2);
      });
      /* belt and buttons */
      box(c, -37, -46 + y, 75, 9, 2, '#a8865a');
      box(c, -6, -49 + y, 15, 15, 3, '#ffd94a');
      box(c, -2, -45 + y, 7, 7, 1, '#a8865a', false);
      for (const [u, v] of [
        [-8, -90],
        [-10, -27],
      ] as const)
        dot(c, u, v + y, 2.8, '#6b4c2a', true);
      /* collar, shirt and tie of the one on top */
      poly(
        c,
        [
          [-12, -124 + y],
          [14, -124 + y],
          [1, -95 + y],
        ],
        '#fff',
      );
      poly(
        c,
        [
          [-3, -121 + y],
          [5, -121 + y],
          [6, -106 + y],
          [1, -98 + y],
          [-4, -106 + y],
        ],
        '#2f9e5b',
      );
      poly(
        c,
        [
          [-24, -122 + y],
          [-9, -126 + y],
          [-1, -96 + y],
          [-20, -102 + y],
        ],
        '#dcbd8f',
      );
      poly(
        c,
        [
          [26, -122 + y],
          [11, -126 + y],
          [3, -96 + y],
          [22, -102 + y],
        ],
        '#dcbd8f',
      );
      line(
        c,
        [
          [28, -108 + y],
          [47, -92 + f * 3],
          [52, -116 + f * 3],
        ],
        18,
      );
      line(
        c,
        [
          [28, -108 + y],
          [47, -92 + f * 3],
          [52, -116 + f * 3],
        ],
        12,
        '#c9a878',
      );
      line(
        c,
        [
          [53, -120 + f * 3],
          [60, -150 + f * 3],
        ],
        4,
      );
      dot(c, 60, -152 + f * 3, 4, '#dc3a35', true);
      dot(c, 53, -120 + f * 3, 6.5, '#f0c3a0', true);
      /* head: slicked back hair, headset and a smile that costs extra */
      moved(c, 0, y + bounce(), () => {
        box(c, -22, -166, 45, 43, 16, '#f0c3a0');
        curl(c, '#3a2430', 'M-24-146Q-29-176 2-177Q31-176 25-148Q21-160 9-163Q-14-163-24-146Z');
        trace(c, 'M-15-166Q-6-173 6-172M-9-161Q2-168 16-167', 'rgba(255,255,255,.35)', 2);
        eyes(c, 3, -146, 10, 7);
        box(c, -7, -135, 20, 8, 3, '#fff');
        trace(c, 'M-6-131H12M-1-134V-128M4-134V-128M9-134V-128', '#a79fae', 1.2);
        dot(c, -23, -144, 5.5, '#28202f', true);
        trace(c, 'M-22-139Q-20-130-10-129', INK, 2.6);
        dot(c, -9, -129, 2.4, INK);
      });
    },
  ],
  /* The two on their own: the one from the top and the one from below */
  partner: [
    92,
    116,
    scaled(
      1.48,
      person({
        shirt: '#2c3a5c',
        dim: '#1f2a45',
        legs: '#2c3a5c',
        skin: '#f0c3a0',
        front: (c) => {
          poly(
            c,
            [
              [-6, -37],
              [6, -37],
              [0, -23],
            ],
            '#fff',
          );
          line(
            c,
            [
              [0, -35],
              [0, -25],
            ],
            3.4,
            '#2f9e5b',
          );
          line(
            c,
            [
              [19, -22],
              [27, -40],
            ],
            2.6,
          );
          dot(c, 27, -41, 2.4, '#dc3a35', true);
        },
        detail: (c) => {
          for (const x of [-9, -5, 6, 10]) trace(c, `M${x}-34V-16`, 'rgba(255,255,255,.28)', 1);
        },
        hair: (c) => curl(c, '#3a2430', 'M-16-52Q-20-72 1-72Q21-72 17-53Q13-61 5-62Q-9-62-16-52Z'),
        top: (c) => {
          dot(c, -15, -49, 3.8, '#28202f', true);
          trace(c, 'M-14-46Q-12-40-5-39.5', INK, 2);
        },
      }),
    ),
  ],
  junior: [
    92,
    116,
    scaled(
      1.48,
      person({
        shirt: '#5a6f9c',
        dim: '#465a84',
        legs: '#2c3a5c',
        skin: '#e0a987',
        front: (c) => {
          poly(
            c,
            [
              [-6, -37],
              [6, -37],
              [0, -24],
            ],
            '#fff',
          );
          /* calculator full of green numbers */
          box(c, 12, -33, 14, 18, 2, '#28202f');
          box(c, 14, -31, 10, 5, 1, '#8ff0a8', false);
          for (const [x, y] of [
            [16, -22.5],
            [19, -22.5],
            [22, -22.5],
            [16, -19],
            [19, -19],
            [22, -19],
          ] as const)
            dot(c, x, y, 1, '#fff');
        },
        detail: (c) => trace(c, 'M-10-36L-2-22M10-36L2-22', 'rgba(255,255,255,.3)', 1.5),
        hair: (c) =>
          curl(c, '#e2b13c', 'M-17-42Q-24-72 1-72Q26-72 19-42L14-46Q15-58 7-61Q-9-61-13-45Z'),
        top: (c) => {
          for (const x of [-4, 8]) {
            c.save();
            c.lineWidth = 2;
            c.beginPath();
            c.arc(x, -48, 6, 0, TAU);
            c.stroke();
            c.restore();
          }
        },
      }),
    ),
  ],
  /* What the consultants throw around: a percentage that sounds good */
  percent: [
    30,
    30,
    (c) => {
      dot(c, 0, -14, 11.5, '#2f9e5b', true);
      trace(c, 'M4-20L-4-8', '#fff', 2.8);
      dot(c, -4.4, -17.5, 2.7, '#fff');
      dot(c, 4.6, -10.5, 2.7, '#fff');
    },
  ],
  /* Tow truck as a boss: a heavy old-timer, driving to the right, with a crane as high as itself */
  wrecker: [
    226,
    184,
    (c, f) => {
      const y = f * 1.3,
        tyre = (x: number) => {
          dot(c, x, -18, 18.5, INK);
          dot(c, x, -18, 10, '#fbf6e9', true);
          dot(c, x, -18, 4, '#dc3a35', true);
          c.save();
          c.translate(x, -18);
          c.rotate(f * 0.8);
          trace(c, 'M-15 0h4M11 0h4M0-15v4M0 11v4', '#8c8494', 2.6);
          c.restore();
        };
      /* crane */
      for (const [w, q] of [
        [17, INK],
        [11, '#fbf6e9'],
      ] as const)
        line(
          c,
          [
            [-20, -46 + y],
            [-84, -152 + y],
          ],
          w,
          q,
        );
      for (const k of [0.2, 0.42, 0.64, 0.86])
        line(
          c,
          [
            [-20 - 64 * k, -46 - 106 * k + y],
            [-20 - 64 * (k + 0.1), -46 - 106 * (k + 0.1) + y],
          ],
          9,
          '#dc3a35',
        );
      line(
        c,
        [
          [-64, -48 + y],
          [-56, -104 + y],
        ],
        7,
      );
      dot(c, -84, -152 + y, 10, '#4b4562', true);
      dot(c, -84, -152 + y, 3.6, '#ffd94a', true);
      trace(c, `M-20 ${-64 + y}L-78 ${-158 + y}`, INK, 2.6);
      /* flat bed with a winch */
      box(c, -100, -58 + y, 104, 34, 6, '#3fae8a');
      box(c, -100, -58 + y, 104, 10, 4, '#fbf6e9');
      dot(c, -26, -62 + y, 13, '#4b4562', true);
      trace(c, `M-33 ${-68 + y}q7 6 14 0M-36 ${-62 + y}q10 7 20 0`, '#c7d0dc', 2.4);
      /* cab */
      curl(
        c,
        '#3fae8a',
        `M-4 ${-22 + y}V${-100 + y}Q-3 ${-118 + y} 16 ${-119 + y}H44Q58 ${-118 + y} 63 ${-104 + y}L72 ${-72 + y}Q102 ${-71 + y} 104 ${-54 + y}V${-22 + y}Z`,
      );
      curl(
        c,
        '#fbf6e9',
        `M-2 ${-104 + y}Q-2 ${-119 + y} 16 ${-119 + y}H44Q58 ${-118 + y} 62 ${-104 + y}Z`,
      );
      /* light on the roof */
      box(c, 14, -134 + y, 26, 14, 6, f > 0 ? '#ffd94a' : '#ff9a3c');
      box(c, 9, -122 + y, 36, 6, 2, '#4b4562');
      /* windscreen with the eyes */
      curl(c, '#bfe3f2', `M8 ${-68 + y}V${-98 + y}H56L66 ${-68 + y}Z`);
      moved(c, 0, y, () => eyes(c, 37, -83, 13, 10));
      trace(c, `M-2 ${-62 + y}H70M2 ${-54 + y}V${-28 + y}`, 'rgba(20,70,60,.5)', 2.4);
      trace(c, `M8 ${-56 + y}h9`, INK, 3);
      /* grille as a mouth, bumper and headlight */
      curl(
        c,
        '#17131d',
        `M58 ${-54 + y}Q80 ${-62 + y} 100 ${-54 + y}L98 ${-38 + y}Q80 ${-43 + y} 60 ${-37 + y}Z`,
      );
      for (const x of [68, 78, 88]) box(c, x - 3, -55 + y, 6, 14, 1, '#fff');
      dot(c, 98, -62 + y, 8, '#fff3b0', true);
      box(c, -102, -30 + y, 210, 10, 4, '#c7d0dc');
      box(c, -102, -48 + y, 8, 12, 2, '#dc3a35');
      trace(c, `M-90 ${-40 + y}H-10`, 'rgba(255,255,255,.55)', 3);
      tyre(-62);
      tyre(56);
    },
  ],
  /* Wheel nut that comes loose when something heavy lands */
  nut: [
    26,
    26,
    (c) => {
      poly(
        c,
        Array.from({ length: 6 }, (_, i) => [cos((i * PI) / 3) * 10, -12 + sin((i * PI) / 3) * 10]),
        '#ffb52e',
      );
      dot(c, 0, -12, 4, '#4b4562', true);
    },
  ],
  /* The heavy hook on its chain, hanging from the top */
  towhook: [
    40,
    46,
    (c) => {
      box(c, -7, -43, 14, 13, 4, '#ffd94a');
      dot(c, 0, -37, 2.6, INK);
      for (const [w, q] of [
        [12, INK],
        [6.5, '#c7d0dc'],
      ] as const) {
        c.save();
        c.lineWidth = w;
        c.strokeStyle = q;
        c.beginPath();
        c.moveTo(0, -30);
        c.lineTo(0, -25);
        c.arc(-1, -15, 9.5, -PI / 2 + 0.3, PI * 0.95);
        c.stroke();
        c.restore();
      }
    },
  ],
};

Object.assign(ART, VARIANT_ART);

/* Everything is drawn in the light, from the boss to the paper clip */
for (const k in ART) ART[k]![2] = lit(ART[k]![2]);
