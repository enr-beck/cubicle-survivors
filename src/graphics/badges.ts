/* Pictures of achievements with a reward, under the ID of the achievement. Achievements that unlock
   a weapon show the weapon instead. All are 56 x 56, x from -28 to 28,
   y from -56 to 0. */
import { TAU, PI } from '../util.ts';
import { INK, box, poly, dot, line, curl, trace } from './primitives.ts';
import type { AchievementId, EventId } from '../types.ts';
import type { Ctx, Paint } from './types.ts';

export const BADGE_SIZE = 56;

const star = (c: Ctx, x: number, y: number, r: number) =>
  poly(
    c,
    Array.from({ length: 10 }, (_, i) => {
      const a = (i * PI) / 5 - PI / 2,
        q = i % 2 ? r * 0.48 : r;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    }),
    '#ffd94a',
  );

/* Four-pointed twinkle on something clean */
const sparkle = (c: Ctx, x: number, y: number, r: number) =>
  poly(
    c,
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * PI) / 4 - PI / 2,
        q = i % 2 ? r * 0.36 : r;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    }),
    '#fff3b0',
  );

/* Head with shoulders, hair is a path around the centre of the head */
const colleague = (
  c: Ctx,
  x: number,
  y: number,
  shirt: string,
  skin: string,
  color: string,
  hair: string,
) => {
  c.save();
  c.translate(x, y);
  c.lineWidth = 2.5;
  box(c, -11, 7, 22, 15, 6, shirt);
  box(c, -9.5, -9, 19, 18, 7, skin);
  curl(c, color, hair);
  for (const s of [-1, 1]) dot(c, s * 3.8, 1, 1.8, INK);
  c.restore();
};

export const BADGES: Partial<Record<AchievementId, Paint>> = {
  /* Healthy heart with a pulse */
  fit: (c) => {
    curl(
      c,
      '#dc3a35',
      'M0-6C-10-14-25-24-25-37C-25-52-6-54 0-42C6-54 25-52 25-37C25-24 10-14 0-6Z',
    );
    line(
      c,
      [
        [-18, -30],
        [-8, -30],
        [-3, -40],
        [4, -20],
        [8, -30],
        [18, -30],
      ],
      3.5,
      '#fff',
    );
  },
  /* Printer with a crumpled sheet */
  paperjam: (c) => {
    poly(
      c,
      [
        [-14, -26],
        [-17, -37],
        [-11, -43],
        [-14, -53],
        [-4, -49],
        [4, -54],
        [9, -48],
        [16, -50],
        [13, -40],
        [17, -34],
        [14, -26],
      ],
      '#fff',
    );
    line(
      c,
      [
        [-7, -41],
        [0, -36],
        [6, -42],
      ],
      2.5,
    );
    box(c, -26, -31, 52, 24, 5, '#c9c4cf');
    box(c, -18, -15, 36, 12, 2, '#4b4562');
    dot(c, 18, -23, 2.8, '#dc3a35');
    line(
      c,
      [
        [-18, -23],
        [-4, -23],
      ],
      3,
    );
  },
  /* Sparkling clean coffee cup */
  coffeemaker: (c) => {
    dot(c, 13, -21, 9, '#fff', true);
    dot(c, 13, -21, 4, INK);
    curl(c, '#fff', 'M-22-34L14-34Q14-9 3-7L-11-7Q-22-9-22-34Z');
    dot(c, -4, -34, 18, '#7a4526', true, 5);
    line(
      c,
      [
        [-24, -4],
        [18, -4],
      ],
      5,
    );
    sparkle(c, 17, -45, 10);
    sparkle(c, -17, -48, 6);
  },
  /* Form with five stars and a tick */
  appraisal: (c) => {
    box(c, -21, -54, 42, 50, 3, '#a9743f');
    box(c, -16, -48, 32, 40, 1, '#fff');
    box(c, -8, -56, 16, 7, 2, '#c9d3e0');
    trace(c, 'M-11-39H11M-11-33H5', 'rgba(42,22,74,.45)', 2.4);
    for (const i of [-1, 0, 1]) star(c, i * 10, -22, 6);
    dot(c, 15, -11, 9, '#5cae5a', true);
    trace(c, 'M10.5-11l3.4 3.6 6-7', '#fff', 3);
  },
  /* Thumbs up, in green and with a leaf */
  greenthumb: (c) => {
    curl(c, '#4fa65b', 'M4-42Q6-55 23-54Q23-39 8-38Z');
    line(
      c,
      [
        [8, -42],
        [16, -49],
      ],
      2.5,
    );
    curl(
      c,
      '#8ccf8a',
      'M-12-26L-3-37Q-4-47 2-47Q9-46 7-31L20-31Q25-30 24-25Q26-21 23-18Q24-13 21-11Q20-5 15-5L-12-5Z',
    );
    for (const y of [-24.5, -17.5, -11])
      line(
        c,
        [
          [13, y],
          [21, y],
        ],
        2,
      );
    box(c, -25, -29, 13, 26, 3, '#3d72b8');
  },
  /* Cigarette in a prohibition sign */
  smokebreak: (c) => {
    dot(c, 0, -28, 25, '#fff', true);
    box(c, -16, -28, 22, 8, 1, '#fff');
    box(c, -16, -28, 9, 8, 1, '#ff8a3c');
    box(c, 6, -28, 7, 8, 1, '#8b8494');
    c.save();
    c.lineWidth = 2.5;
    c.stroke(new Path2D('M10-33Q6-37 10-40Q14-43 10-46'));
    c.restore();
    for (const [w, color] of [
      [9, INK],
      [5, '#dc3a35'],
    ] as const) {
      line(
        c,
        [
          [-15, -43],
          [15, -13],
        ],
        w,
        color,
      );
      c.save();
      c.lineWidth = w;
      c.strokeStyle = color;
      c.beginPath();
      c.arc(0, -28, 22.5, 0, TAU);
      c.stroke();
      c.restore();
    }
  },
  /* Slice of cake with a cherry */
  cake: (c) => {
    dot(c, 0, -7, 27, '#fff', true, 5);
    poly(
      c,
      [
        [-22, -30],
        [20, -37],
        [20, -9],
        [-22, -9],
      ],
      '#e9b872',
    );
    line(
      c,
      [
        [-20, -19],
        [18, -21],
      ],
      5,
      '#dc3a35',
    );
    curl(c, '#ff9dae', 'M-23-29Q-10-43 15-43Q21-43 21-35L21-31Q17-26 13-31Q8-25 3-29Q-2-23-7-28Z');
    dot(c, 8, -46, 5.5, '#dc3a35', true);
  },
  /* Paper shredder */
  paperless: (c) => {
    box(c, -14, -54, 28, 28, 2, '#fff');
    for (const y of [-47, -40])
      line(
        c,
        [
          [-7, y],
          [7, y],
        ],
        2.5,
        '#8b8494',
      );
    for (const x of [-15, -7.5, 0, 7.5]) box(c, x, -20, 7.5, 17 - (x % 2 ? 3 : 0), 1, '#fff');
    box(c, -26, -33, 52, 15, 5, '#4b4562');
    dot(c, 19, -25.5, 2.8, '#8ccf8a');
  },
  /* Unplugged cable */
  cabinet: (c) => {
    for (const [w, color] of [
      [8, INK],
      [3.5, '#5b6488'],
    ] as const) {
      c.save();
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke(new Path2D('M-25-6Q-6-2-8-20'));
      c.restore();
    }
    for (const x of [-15, -3]) box(c, x, -50, 5, 13, 1, '#c9d3e0');
    curl(c, '#dc3a35', 'M-22-39L8-39L8-29Q6-17-7-17Q-20-17-22-29Z');
    poly(
      c,
      [
        [19, -54],
        [9, -35],
        [16, -35],
        [11, -19],
        [26, -40],
        [18, -40],
        [25, -54],
      ],
      '#ffd94a',
    );
  },
  /* Cable neatly rolled up, with its plug */
  tangle: (c) => {
    for (const [w, color] of [
      [10, INK],
      [5, '#3d6fd0'],
    ] as const)
      for (const r of [18, 9]) {
        c.save();
        c.lineWidth = w;
        c.strokeStyle = color;
        c.beginPath();
        c.arc(-4, -30, r, 0, TAU);
        if (r === 18) {
          c.moveTo(-4, -12);
          c.quadraticCurveTo(8, -10, 13, -12);
        }
        c.stroke();
        c.restore();
      }
    box(c, -9, -52, 10, 44, 2, '#ffd94a');
    box(c, 12, -18, 10, 13, 3, '#c9d3e0');
    for (const y of [-16, -10]) box(c, 21, y, 7, 3, 1, '#c9d3e0');
  },
  /* Can on its way back, with an arrow around it */
  vending: (c) => {
    for (const [w, color] of [
      [9, INK],
      [4.5, '#5cae5a'],
    ] as const) {
      c.save();
      c.lineWidth = w;
      c.strokeStyle = color;
      c.beginPath();
      c.arc(0, -28, 22, -0.5, PI + 0.9);
      c.stroke();
      c.restore();
    }
    poly(
      c,
      [
        [11, -35],
        [26, -33],
        [20, -48],
      ],
      '#5cae5a',
    );
    box(c, -10, -45, 20, 33, 4, '#c9d3e0');
    box(c, -10, -39, 20, 21, 1, '#dc3a35');
    curl(c, '#fff', 'M-10-26Q-4-34 1-29T10-32V-26Q4-22-1-26T-10-20Z');
    line(
      c,
      [
        [-3, -45],
        [4, -48],
      ],
      3,
    );
  },
  /* empty plate with cutlery */
  canteen: (c) => {
    dot(c, 0, -28, 17, '#fff', true);
    dot(c, 0, -28, 10, '#e4e9f2');
    for (const [x, y] of [
      [-4, -25],
      [3, -31],
      [4, -23],
    ] as const)
      dot(c, x, y, 1.6, '#a8672f');
    for (const [w, color] of [
      [6.5, INK],
      [2.5, '#c9d3e0'],
    ] as const) {
      line(
        c,
        [
          [-23, -40],
          [-23, -8],
        ],
        w,
        color,
      );
      c.save();
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke(new Path2D('M-26.5-50L-26.5-42Q-23-37-19.5-42L-19.5-50'));
      c.restore();
    }
    curl(c, '#c9d3e0', 'M21-52Q28-44 26-27L21-27Z');
    box(c, 20.5, -27, 5, 20, 2, '#4b4562');
  },
  /* Plunger */
  tube: (c) => {
    line(
      c,
      [
        [0, -22],
        [0, -52],
      ],
      9,
    );
    line(
      c,
      [
        [0, -22],
        [0, -52],
      ],
      4,
      '#d9a066',
    );
    curl(c, '#dc3a35', 'M-20-8Q-20-29 0-29Q20-29 20-8Z');
    box(c, -24, -11, 48, 7, 3, '#a82a2a');
    line(
      c,
      [
        [-11, -14],
        [-7, -21],
      ],
      3.5,
      '#ff9d8a',
    );
  },
  /* Bone as a reward */
  /* Licence with a small forklift on it */
  forklift: (c) => {
    box(c, -26, -46, 52, 38, 5, '#fff');
    box(c, -26, -46, 52, 10, 4, '#f57c1f');
    box(c, -19, -25, 17, 9, 2, '#f57c1f');
    line(
      c,
      [
        [-15, -25],
        [-15, -32],
        [-5, -32],
        [-3, -25],
      ],
      2.5,
    );
    line(
      c,
      [
        [2, -32],
        [2, -15],
        [9, -15],
      ],
      3,
    );
    for (const x of [-15, -5]) dot(c, x, -14, 3.2, INK);
    line(
      c,
      [
        [12, -29],
        [20, -29],
      ],
      2.5,
    );
    dot(c, 18, -12, 8, '#dc3a35', true);
    trace(c, 'M14-12l3 3 5-6', '#fff', 2.6);
  },
  /* Tidy shelf */
  rollshelf: (c) => {
    box(c, -26, -54, 52, 49, 3, '#7d8794');
    for (const y of [-49, -27]) box(c, -21, y, 42, 18, 1, '#3b4a6b');
    (
      [
        ['#dc3a35', -20, -48],
        ['#ffd94a', -10, -48],
        ['#8ccf8a', 0, -48],
        ['#3d8ac4', 10, -48],
        ['#3d8ac4', -20, -26],
        ['#8ccf8a', -10, -26],
        ['#dc3a35', 0, -26],
        ['#ffd94a', 10, -26],
      ] as const
    ).forEach(([color, x, y]) => box(c, x, y, 9.5, 17, 1, color));
  },
  /* Light bulb with a small moth that got its light back */
  moth: (c) => {
    dot(c, 0, -34, 19, '#ffd94a', true);
    dot(c, -7, -41, 4.5, '#fff3b0');
    box(c, -8, -17, 16, 11, 2, '#c9d3e0');
    trace(c, 'M-7-13H7M-7-9.5H7', INK, 1.8);
    for (const s of [-1, 1]) {
      curl(c, '#dcc391', `M0-32Q${s * 7}-43 ${s * 15}-40Q${s * 15}-29 0-28Z`);
      curl(c, '#b8925c', `M0-29Q${s * 9}-29 ${s * 10}-22Q${s * 5}-18 0-25Z`);
    }
    dot(c, 0, -30, 2.6, '#6b4a26', true, 7);
  },
  /* Blacked-out form with a cross */
  privacy: (c) => {
    box(c, -21, -54, 38, 50, 2, '#fff');
    for (const [y, w] of [
      [-47, 26],
      [-39, 18],
      [-31, 28],
      [-23, 14],
    ] as const)
      box(c, -15, y, w, 5, 0, INK, false);
    dot(c, 13, -15, 12, '#dc3a35', true);
    for (const s of [-1, 1])
      line(
        c,
        [
          [13 - s * 5, -20],
          [13 + s * 5, -10],
        ],
        4,
        '#fff',
      );
  },
  /* Strips of paper held together with tape */
  shredder: (c) => {
    [2, -2, 3, -1, 1].forEach((y, i) => {
      box(c, -22.5 + i * 9, -52 + y, 9, 46, 0, '#fff');
      for (const q of [-43, -35, -16]) box(c, -20 + i * 9, q + y, 5, 3, 0, '#8b8494', false);
    });
    c.save();
    c.translate(0, -27);
    c.rotate(-0.16);
    box(c, -27, -6, 54, 12, 1, '#ffe58a');
    c.restore();
  },
  /* The empty coat, back on its hanger */
  consultancy: (c) => {
    for (const [w, color] of [
      [5.5, INK],
      [2.4, '#c7d0dc'],
    ] as const) {
      c.save();
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke(new Path2D('M-3-50Q-2-55 2-53T0-45L20-37M0-45L-20-37'));
      c.restore();
    }
    curl(
      c,
      '#c9a878',
      'M-9-43L-22-38L-25-14L-17-13L-16-26L-18-3Q0 0 18-3L16-26L17-13L25-14L22-38L9-43Q0-36-9-43Z',
    );
    poly(
      c,
      [
        [-9, -43],
        [-1, -28],
        [-12, -32],
      ],
      '#dcbd8f',
    );
    poly(
      c,
      [
        [9, -43],
        [1, -28],
        [12, -32],
      ],
      '#dcbd8f',
    );
    trace(c, 'M1-27V-4', undefined, 2);
    box(c, -17, -22, 34, 5, 1, '#a8865a');
    box(c, -3, -24, 8, 8, 2, '#ffd94a');
    for (const y of [-11, -6]) dot(c, -4, y, 1.6, INK);
  },
  /* Golf flag with the ball right at the hole */
  golfcart: (c) => {
    dot(c, 0, -10, 27, '#5cae5a', true, 8);
    dot(c, -3, -10, 9, INK, false, 3.5);
    line(
      c,
      [
        [-3, -10],
        [-3, -53],
      ],
      4,
    );
    poly(
      c,
      [
        [-3, -54],
        [22, -45],
        [-3, -35],
      ],
      '#dc3a35',
    );
    dot(c, 13, -13, 5.5, '#fff', true);
  },
  /* Paid parking ticket with a coin */
  paystation: (c) => {
    c.save();
    c.translate(-3, -29);
    c.rotate(-0.14);
    box(c, -19, -24, 34, 47, 3, '#fff');
    box(c, -19, -24, 34, 13, 3, '#3d6f9e');
    c.lineWidth = 4.5;
    c.strokeStyle = '#28a05a';
    c.lineCap = c.lineJoin = 'round';
    c.stroke(new Path2D('M-11 3L-4 11L8-5'));
    c.restore();
    dot(c, 15, -14, 11, '#ffc93c', true);
    box(c, 13, -20, 4, 12, 1, '#fff3b0', false);
  },
  /* The hook, with nobody on it and its rope cut */
  wrecker: (c) => {
    trace(c, 'M-3-41Q-5-46-1-49L-6-54M1-42Q2-48 5-49L3-55', INK, 3.4);
    box(c, -8, -43, 16, 11, 3, '#ffd94a');
    dot(c, 0, -37.5, 2.4, INK);
    for (const [w, color] of [
      [13, INK],
      [7, '#c7d0dc'],
    ] as const) {
      c.save();
      c.lineWidth = w;
      c.strokeStyle = color;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, -31);
      c.lineTo(0, -28);
      c.arc(-1, -17, 11, -PI / 2 + 0.3, PI * 0.95);
      c.stroke();
      c.restore();
    }
    sparkle(c, 20, -40, 8);
  },
  /* Wheel clamp that has been sawn open */
  attendant: (c) => {
    dot(c, 0, -28, 24, '#4b4562', true);
    dot(c, 0, -28, 12, '#c7d0dc', true);
    dot(c, 0, -28, 4, INK);
    c.save();
    c.translate(-15, -17);
    c.rotate(-0.5);
    box(c, -8, -24, 14, 36, 4, '#ffd94a');
    c.restore();
    c.save();
    c.translate(17, -13);
    c.rotate(0.75);
    box(c, -7, -22, 14, 32, 4, '#ffd94a');
    c.restore();
  },
  /* small car driving into the sunset */
  carpark: (c) => {
    dot(c, 0, -30, 19, '#ffb04a', true);
    box(c, -26, -14, 52, 11, 2, '#6e7784');
    curl(
      c,
      '#dc3a35',
      'M-21-12V-20Q-21-25-15-26L-9-36Q-7-39-3-39H6Q10-39 12-36L17-26Q22-25 22-20V-12Z',
    );
    poly(
      c,
      [
        [-8, -26],
        [-4, -34],
        [7, -34],
        [12, -26],
      ],
      '#bfe3f2',
    );
    for (const x of [-11, 12]) dot(c, x, -10, 5.5, '#4b4562', true);
  },
  /* three stars as on promoted weapons */
  triple: (c) => {
    star(c, -14, -17, 14);
    star(c, 14, -17, 14);
    star(c, 0, -38, 16);
  },
  /* Rule book */
  worktorule: (c) => {
    box(c, -21, -53, 42, 50, 4, '#a82a2a');
    box(c, -17, -12, 38, 7, 1, '#fff');
    box(c, -21, -53, 42, 42, 4, '#dc3a35');
    box(c, -21, -53, 8, 42, 3, '#a82a2a');
    c.save();
    c.fillStyle = '#fff';
    c.strokeStyle = '#fff';
    c.lineWidth = 4;
    c.stroke(
      new Path2D(
        'M10-42Q9-47 4-47Q-2-47-2-42.500Q-2-39 4-36.500Q10-34 10-30Q10-26.500 5-26M-2-22Q-1-17 4-17Q10-17 10-21.500Q10-25 4-27.500Q-2-30-2-34Q-2-37.500 3-38',
      ),
    );
    c.restore();
  },
  /* black bars, things are looking up */
  quarter: (c) => {
    box(c, -26, -54, 52, 51, 4, '#fff');
    [10, 16, 23].forEach((h, i) => box(c, -19 + i * 14, -9 - h, 9, h, 1, INK, false));
    line(
      c,
      [
        [-18, -27],
        [-5, -34],
        [2, -32],
        [14, -44],
      ],
      4,
      '#4fa65b',
    );
    poly(
      c,
      [
        [8, -48],
        [19, -49],
        [18, -38],
      ],
      '#4fa65b',
      false,
    );
  },
  /* Office clerk, intern, janitor and IT colleague */
  team: (c) => {
    colleague(
      c,
      -13,
      -44,
      '#3d72b8',
      '#eeb08c',
      '#dc3a35',
      'M-11-3Q-11-11 0-11Q11-11 11-3L14-3L14 0L-11-3Z',
    );
    colleague(
      c,
      13,
      -44,
      '#6a4c93',
      '#f0c9a4',
      '#28202f',
      'M-11 8Q-13-12 0-12Q13-12 11 8Q8 2 8-4Q0-3-7-6Q-7 3-11 8Z',
    );
    colleague(
      c,
      -13,
      -23,
      '#fff',
      '#f3c19b',
      '#5a3825',
      'M-11-1Q-13-12-2-11Q12-13 11-1Q5-6 0-5Q-6-5-11-1Z',
    );
    colleague(
      c,
      13,
      -23,
      '#8fd9c4',
      '#c98a5f',
      '#d5542b',
      'M-11 2Q-14-12 0-12Q13-12 11 2Q9-5 4-7Q-2-1-11 2Z',
    );
  },
  /* Coach with colleagues */
  allstaff: (c) => {
    box(c, -27, -48, 54, 38, 7, '#ffd94a');
    box(c, -27, -21, 54, 6, 0, '#dc3a35', false);
    box(c, -27, -48, 54, 38, 7, 'transparent');
    (
      [
        ['#f3c19b', '#5a3825'],
        ['#c98a5f', '#d5542b'],
        ['#f0c9a4', '#28202f'],
      ] as const
    ).forEach(([skin, hair], i) => {
      const x = -22 + i * 15.5;
      box(c, x, -42, 13, 17, 2, '#bfe6fb', false);
      dot(c, x + 6.5, -30, 5, skin);
      box(c, x + 1.5, -37, 10, 5, 2.5, hair, false);
      c.save();
      c.lineWidth = 2.5;
      box(c, x, -42, 13, 17, 2, 'transparent');
      c.restore();
    });
    for (const x of [-14, 14]) {
      dot(c, x, -9, 7.5, '#4b4562', true);
      dot(c, x, -9, 2.5, '#fff');
    }
  },
  /* Paper clip in the ring of a find spot */
  finder: (c) => {
    c.beginPath();
    c.ellipse(0, -11, 25, 10, 0, 0, TAU);
    c.fillStyle = '#fff3b0';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.stroke();
    trace(c, 'M-7-20V-43Q-7-51 1-51Q9-51 9-43V-22Q9-14 3-14Q-2-14-2-21V-40', INK, 7);
    trace(c, 'M-7-20V-43Q-7-51 1-51Q9-51 9-43V-22Q9-14 3-14Q-2-14-2-21V-40', '#4aa8e0', 3);
    sparkle(c, -18, -42, 7);
    sparkle(c, 20, -34, 6);
  },
  /* Clipboard with everything ticked off */
  inventory: (c) => {
    box(c, -20, -50, 40, 49, 5, '#c98d55');
    box(c, -15, -44, 30, 39, 2, '#fff');
    box(c, -9, -55, 18, 11, 3, '#9aa0b0');
    for (const y of [-35, -24, -13]) {
      trace(c, `M-11 ${y}l3 3 5-7`, '#3f9a55', 3);
      line(
        c,
        [
          [1, y],
          [11, y],
        ],
        3,
      );
    }
  },
  /* Letter with a golden seal */
  sealed: (c) => {
    box(c, -21, -52, 34, 46, 3, '#fff');
    for (const y of [-43, -35, -27])
      line(
        c,
        [
          [-14, y],
          [6, y],
        ],
        3,
      );
    poly(
      c,
      [
        [5, -14],
        [2, 0],
        [10, -4],
        [18, 0],
        [15, -14],
      ],
      '#dc3a35',
    );
    dot(c, 10, -18, 12, '#ffd94a', true);
    dot(c, 10, -18, 5.5, '#e0a92e');
  },
  /* Arrow pointing up */
  upgraded: (c) => {
    poly(
      c,
      [
        [0, -54],
        [24, -29],
        [11, -29],
        [11, -13],
        [-11, -13],
        [-11, -29],
        [-24, -29],
      ],
      '#5fb573',
    );
    box(c, -11, -8, 22, 7, 2, '#8fd39c');
  },
  /* Cup with a star */
  masterpiece: (c) => {
    trace(c, 'M-14-46H-24Q-24-30-11-29M14-46H24Q24-30 11-29', INK, 5);
    curl(c, '#ffd94a', 'M-16-52H16V-38Q16-21 0-20Q-16-21-16-38Z');
    box(c, -4, -21, 8, 11, 1, '#e0a92e');
    box(c, -14, -11, 28, 10, 3, '#7a4a2c');
    c.save();
    c.lineWidth = 2;
    star(c, 0, -38, 9);
    c.restore();
  },
  /* Open steel locker, a star on every shelf */
  armoury: (c) => {
    box(c, -24, -54, 48, 52, 4, '#8aa0b8');
    box(c, -18, -49, 36, 42, 2, '#4b4562');
    box(c, -18, -29.5, 36, 4, 0, '#c7d2de');
    c.save();
    c.lineWidth = 2;
    for (const [x, y] of [
      [-9, -38],
      [9, -38],
      [-9, -16],
      [9, -16],
    ] as const)
      star(c, x, y, 7.5);
    c.restore();
  },
  /* Finish flag with a crown on top of the pole */
  marathon: (c) => {
    line(
      c,
      [
        [-17, -2],
        [-17, -42],
      ],
      5,
    );
    box(c, -17, -40, 38, 26, 3, '#fff');
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        if ((i + j) % 2) box(c, -15.5 + i * 8.8, -38.5 + j * 7.7, 8.8, 7.7, 0, INK, false);
    poly(
      c,
      [
        [-25, -43],
        [-27, -54],
        [-21, -49],
        [-17, -55],
        [-13, -49],
        [-7, -54],
        [-9, -43],
      ],
      '#ffd94a',
    );
  },
  /* Calendar with five days ticked off and a star for the weekend */
  week: (c) => {
    box(c, -25, -46, 50, 40, 4, '#fff');
    box(c, -25, -46, 50, 11, 4, '#d93833');
    for (let i = 0; i < 5; i++) {
      const x = -20 + (i % 3) * 15,
        y = -31 + Math.floor(i / 3) * 12;
      box(c, x, y, 10, 9, 1.5, '#8ccf8a');
    }
    star(c, 15, -14, 8);
  },
  /* Office chair that must not roll */
  noroll: (c) => {
    line(
      c,
      [
        [0, -24],
        [0, -10],
      ],
      8,
    );
    line(
      c,
      [
        [0, -24],
        [0, -10],
      ],
      3.5,
      '#c9d3e0',
    );
    line(
      c,
      [
        [-15, -6],
        [0, -12],
        [15, -6],
      ],
      5,
    );
    for (const x of [-15, 0, 15]) dot(c, x, -5, 3.6, '#4b4562', true);
    box(c, -14, -52, 28, 21, 6, '#3d72b8');
    box(c, -18, -30, 36, 9, 4, '#5b8bd0');
    dot(c, 17, -42, 10, '#dc3a35', true);
    line(
      c,
      [
        [11.5, -42],
        [22.5, -42],
      ],
      4.5,
      '#fff',
    );
  },
  /* Heart with a plaster and hardly anything left in it */
  closecall: (c) => {
    const heart = 'M0-5C-10-13-25-23-25-36C-25-51-6-53 0-41C6-53 25-51 25-36C25-23 10-13 0-5Z';
    curl(c, '#e9e4ee', heart);
    c.save();
    c.clip(new Path2D(heart));
    c.fillStyle = '#dc3a35';
    c.fillRect(-28, -17, 56, 17);
    c.restore();
    curl(c, 'transparent', heart);
    c.save();
    c.translate(5, -34);
    c.rotate(-0.6);
    box(c, -14, -5, 28, 10, 5, '#f0c9a4');
    for (const x of [-2, 2]) for (const y of [-1.8, 1.8]) dot(c, x, y, 1, INK);
    c.restore();
  },
  /* Flexed arm in a rolled-up shirt sleeve */
  ownsteam: (c) => {
    curl(
      c,
      '#eeb08c',
      'M-24-8L-24-24Q-12-33-2-26Q3-32 2-38L-3-42Q-6-52 4-54Q17-55 18-45Q20-28 18-16Q14-4-2-4Q-14-4-24-8Z',
    );
    trace(c, 'M4-54Q2-47 8-45M-1-25Q5-23 7-17', INK, 2.4);
    box(c, -27, -28, 13, 24, 3, '#fff');
    line(
      c,
      [
        [-20, -25],
        [-20, -7],
      ],
      2,
    );
    sparkle(c, -11, -46, 8);
  },
  /* Bare coat hook on an empty wall */
  minimalist: (c) => {
    box(c, -26, -52, 52, 46, 3, '#f3ead6');
    box(c, -20, -40, 40, 9, 3, '#a9743f');
    for (const x of [-11, 0, 11])
      for (const [w, color] of [
        [6, INK],
        [2.6, '#c9d3e0'],
      ] as const) {
        c.save();
        c.lineWidth = w;
        c.strokeStyle = color;
        c.lineCap = 'round';
        c.stroke(new Path2D(`M${x}-35V-24Q${x}-19 ${x + 5}-21`));
        c.restore();
      }
  },
  /* Stress ball squeezed by its face, still smiling */
  resilient: (c) => {
    curl(
      c,
      '#ffd94a',
      'M-21-37Q-9-32 0-32Q9-32 21-37Q29-27 21-16Q9-22 0-22Q-9-22-21-16Q-29-27-21-37Z',
    );
    box(c, -25, -54, 50, 12, 3, '#8a8296');
    box(c, -25, -14, 50, 11, 3, '#8a8296');
    box(c, -7, -56, 14, 8, 2, '#c9d3e0');
    curl(c, '#ffd94a', 'M-20-42H20Q28-28 20-14H-20Q-28-28-20-42Z');
    for (const s of [-1, 1]) dot(c, s * 8, -32, 2.8, INK);
    trace(c, 'M-9-24Q0-17 9-24', INK, 3);
  },
  /* Flame in sunglasses */
  burnout: (c) => {
    curl(
      c,
      '#ff8a3c',
      'M0-3C-17-3-24-14-21-27C-19-35-13-37-12-46C-5-43-3-39-2-35C2-41 4-47 2-55C15-49 24-35 22-21C20-9 13-3 0-3Z',
    );
    curl(c, '#ffd94a', 'M0-5C-9-5-13-10-12-17C-8-15-4-19-1-25C6-20 13-17 12-12C11-7 6-5 0-5Z');
    for (const s of [-1, 1]) box(c, s * 9 - 8, -31, 16, 10, 4, INK, false);
    line(
      c,
      [
        [-20, -30],
        [20, -30],
      ],
      3,
    );
    for (const s of [-1, 1])
      line(
        c,
        [
          [s * 9 - 4, -28],
          [s * 9 - 1, -28],
        ],
        2,
        '#8fb0ff',
      );
    trace(c, 'M-6-13Q0-9 6-13', INK, 2.6);
  },
  /* CV with a photo and a long list */
  resume: (c) => {
    box(c, -20, -54, 40, 51, 3, '#fff');
    box(c, -15, -49, 14, 17, 1, '#bfe3f2');
    dot(c, -8, -41.5, 3.4, '#eeb08c');
    box(c, -12.5, -37, 9, 4, 1.5, '#3d72b8', false);
    for (const y of [-46, -40, -34])
      line(
        c,
        [
          [4, y],
          [14, y],
        ],
        2.4,
      );
    for (const y of [-25, -17, -9]) {
      c.save();
      c.lineWidth = 1.5;
      star(c, -12, y, 4.6);
      c.restore();
      line(
        c,
        [
          [-3, y],
          [14, y],
        ],
        2.4,
      );
    }
  },
  /* Name tag with a waving hand */
  everyone: (c) => {
    box(c, -26, -46, 52, 40, 6, '#dc3a35');
    box(c, -21, -34, 42, 23, 2, '#fff', false);
    line(
      c,
      [
        [-12, -40],
        [12, -40],
      ],
      3.5,
      '#fff',
    );
    trace(c, 'M-15-17Q-12-29-8-22T-1-22T6-21T14-24', '#3d72b8', 3.4);
    dot(c, 18, -44, 9.5, '#ffd94a', true);
    for (const s of [-1, 1]) dot(c, 18 + s * 3.4, -46, 1.6, INK);
    trace(c, 'M14-42Q18-37 22-42', INK, 2.2);
  },
  /* Screwdriver and spanner, crossed */
  tinkerer: (c) => {
    c.save();
    c.translate(0, -28);
    c.rotate(0.75);
    curl(c, '#c9d3e0', 'M-5 24V-10Q-12-14-10-24L-4-19H4L10-24Q12-14 5-10V24Q0 29-5 24Z');
    c.restore();
    c.save();
    c.translate(0, -28);
    c.rotate(-0.75);
    box(c, -2.5, -26, 5, 28, 1, '#c9d3e0');
    box(c, -6.5, 0, 13, 26, 5, '#dc3a35');
    line(
      c,
      [
        [0, 6],
        [0, 20],
      ],
      2.4,
      '#ff9d8a',
    );
    c.restore();
  },
  /* Stamp card with seven stamps */
  dailyregular: (c) => {
    box(c, -26, -47, 52, 38, 4, '#f3ead6');
    line(
      c,
      [
        [-19, -40],
        [2, -40],
      ],
      3,
    );
    for (let i = 0; i < 7; i++) {
      const x = i < 3 ? -4 + i * 11 : -17 + (i - 3) * 11.4,
        y = i < 3 ? -31 : -18;
      dot(c, x, y, 4.2, '#5cae5a', true);
    }
    star(c, -18, -30, 7);
  },
  /* Arrow in the middle of a target */
  ambitious: (c) => {
    dot(c, -3, -26, 22, '#dc3a35', true);
    dot(c, -3, -26, 14.5, '#fff');
    dot(c, -3, -26, 7.5, '#dc3a35');
    line(
      c,
      [
        [-3, -26],
        [19, -48],
      ],
      5,
    );
    line(
      c,
      [
        [-3, -26],
        [19, -48],
      ],
      2,
      '#ffd94a',
    );
    poly(
      c,
      [
        [14, -43],
        [15, -52],
        [23, -56],
        [23, -50],
        [28, -49],
        [22, -42],
      ],
      '#ffd94a',
    );
  },
  /* Clock at night */
  overtime: (c) => {
    dot(c, 0, -27, 24, '#3b4a6b', true);
    dot(c, 0, -27, 17.5, '#fff');
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      dot(c, Math.cos(a) * 14, -27 + Math.sin(a) * 14, i % 3 ? 0.9 : 1.8, INK);
    }
    line(
      c,
      [
        [0, -27],
        [0, -38],
      ],
      3.4,
    );
    line(
      c,
      [
        [0, -27],
        [-7, -23],
      ],
      3.4,
    );
    curl(c, '#ffd94a', 'M20-56Q9-54 11-44Q14-34 25-38Q17-41 16-47Q16-52 20-56Z');
  },
  /* Receiver of the boss's phone with three ticks, one per call */
  yesboss: (c) => {
    curl(c, '#c8322e', 'M-24-31Q-24-50 0-50Q24-50 24-31L22-26H11L9-34Q0-38-9-34L-11-26H-22Z');
    for (const s of [-1, 0, 1]) {
      dot(c, s * 16, -12, 8, '#5fb573', true);
      trace(c, `M${s * 16 - 4}-12l3 3 5-6`, '#fff', 2.6);
    }
  },
  /* Running shoe with speed lines */
  speedy: (c) => {
    for (const [y, x] of [
      [-40, -10],
      [-29, -16],
      [-18, -20],
    ] as const)
      line(
        c,
        [
          [-27, y],
          [x, y],
        ],
        3.4,
        '#8fb0ff',
      );
    curl(c, '#5cae5a', 'M-12-42L0-44Q2-32 14-27Q27-23 26-12H-15Q-18-26-12-42Z');
    box(c, -17, -14, 44, 9, 4, '#fff');
    trace(c, 'M-1-31L6-36M5-26L12-31', '#fff', 3);
  },
  /* Two bursts, one behind the other */
  doubled: (c) => {
    const burst = (x: number, y: number, r: number, color: string) =>
      poly(
        c,
        Array.from({ length: 18 }, (_, i) => {
          const a = (i * PI) / 9 - PI / 2,
            q = i % 2 ? r * 0.62 : r;
          return [x + Math.cos(a) * q, y + Math.sin(a) * q];
        }),
        color,
      );
    burst(9, -37, 18, '#ffd94a');
    burst(-7, -22, 21, '#ff8a3c');
    burst(-7, -22, 10, '#fff3b0');
  },
  /* Crosshair on a red dot */
  softspot: (c) => {
    dot(c, 0, -28, 18, '#fff', true);
    dot(c, 0, -28, 7, '#dc3a35', true);
    for (const [x, y] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ] as const)
      line(
        c,
        [
          [x * 12, -28 + y * 12],
          [x * 25, -28 + y * 25],
        ],
        4,
      );
  },
  /* Heart made of riveted steel */
  indestructible: (c) => {
    curl(
      c,
      '#9fb0c6',
      'M0-5C-10-13-25-23-25-36C-25-51-6-53 0-41C6-53 25-51 25-36C25-23 10-13 0-5Z',
    );
    trace(c, 'M0-41V-6M-24-31H24', INK, 2.2);
    for (const s of [-1, 1]) for (const y of [-38, -25]) dot(c, s * (y < -30 ? 16 : 8), y, 2, INK);
    trace(c, 'M-19-37Q-18-44-12-45', '#fff', 3);
  },
  /* Plaster with a green plus */
  selfhealing: (c) => {
    c.save();
    c.translate(-3, -25);
    c.rotate(-0.7);
    box(c, -25, -9, 50, 18, 9, '#f0c9a4');
    box(c, -9, -9, 18, 18, 2, '#fbe6d0');
    for (const x of [-4, 4]) for (const y of [-4, 4]) dot(c, x, y, 1.5, INK);
    c.restore();
    for (const [w, color] of [
      [11, INK],
      [6, '#5cae5a'],
    ] as const) {
      c.save();
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke(new Path2D(w > 6 ? 'M16-23V-2M5.5-12.5H26.5' : 'M16-20.5V-4.5M8-12.5H24'));
      c.restore();
    }
  },
  /* Moving box that is far too full */
  hoarder: (c) => {
    box(c, -17, -49, 15, 28, 2, '#fff');
    trace(c, 'M-13-42H-6M-13-36H-6', INK, 2);
    star(c, 8, -38, 14);
    box(c, 13, -42, 9, 22, 2, '#5b8bd0');
    box(c, -23, -29, 46, 25, 3, '#c99a5f');
    box(c, -26, -31, 52, 8, 2, '#dcb27a');
    box(c, -7, -19, 14, 6, 3, '#7a5530', false);
  },
  /* Stopwatch with the time nearly up */
  piecework: (c) => {
    box(c, -5, -56, 10, 10, 2, '#8a8296');
    c.save();
    c.translate(19, -43);
    c.rotate(0.8);
    box(c, -4, -4, 8, 8, 2, '#8a8296');
    c.restore();
    dot(c, 0, -25, 22, '#dc3a35', true);
    dot(c, 0, -25, 16, '#fff');
    c.fillStyle = '#ffd94a';
    c.fill(new Path2D('M0-25V-39A14 14 0 1 1-12.1-32Z'));
    line(
      c,
      [
        [0, -25],
        [-10, -31],
      ],
      3.4,
    );
    dot(c, 0, -25, 2.6, INK);
  },
  /* Pig with a woolly coat, next to an egg */
  allrounder: (c) => {
    curl(
      c,
      '#fff',
      'M-20-17Q-29-22-24-30Q-28-39-19-42Q-16-52-7-49Q0-56 7-49Q16-52 19-42Q28-39 24-30Q29-22 20-17Q14-8 0-9Q-14-8-20-17Z',
    );
    for (const s of [-1, 1])
      poly(
        c,
        [
          [s * 15, -42],
          [s * 17, -31],
          [s * 7, -37],
        ],
        '#f29bb0',
      );
    dot(c, 0, -26, 14, '#ffb6c6', true);
    box(c, -7, -26, 14, 10, 5, '#f29bb0');
    for (const s of [-1, 1]) {
      dot(c, s * 2.8, -21, 1.5, INK);
      dot(c, s * 6, -30, 2, INK);
    }
    curl(c, '#f6e3c5', 'M20-20Q27-12 26-8Q25-3 20-3Q14-3 13-8Q13-12 20-20Z');
  },
};

/* Pictures of events for their door sign, same size. The cake is in BADGES. */
export const SIGNS: Partial<Record<EventId, Paint>> & Record<'call', Paint> = {
  /* Phone with the receiver off, for the calls of the boss */
  call: (c) => {
    curl(c, '#c8322e', 'M-20-8Q-18-28-8-29H8Q18-28 20-8Z');
    dot(c, 0, -17, 7, '#fbf6e9', true);
    dot(c, 0, -17, 2.5, INK);
    curl(c, '#dc3a35', 'M-25-34Q-25-48 0-48Q25-48 25-34L13-33Q13-39 0-39Q-13-39-13-33Z');
    trace(c, 'M-27-20Q-31-26-28-32M27-20Q31-26 28-32', INK, 2.5);
  },
  /* Ringing alarm bell */
  fire: (c) => {
    trace(c, 'M-22-39Q-27-28-22-17M22-39Q27-28 22-17', '#d93833', 3);
    dot(c, 0, -28, 17, '#dc3a35', true);
    dot(c, 0, -28, 6, '#fbf6e9', true);
    trace(c, 'M-10-34Q-8-39-3-40', 'rgba(255,255,255,.8)', 2.5);
  },
  /* Light bulb that has gone out */
  dark: (c) => {
    box(c, -6, -18, 12, 12, 3, '#9aa0b0');
    dot(c, 0, -32, 15, '#8a8296', true);
    trace(c, 'M-4-19L-6-31L0-27L6-31L4-19', INK, 2);
    trace(c, 'M-9-38Q-7-42-3-43', 'rgba(255,255,255,.7)', 2.5);
  },
};
