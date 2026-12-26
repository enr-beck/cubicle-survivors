/* Pictures of achievements with a reward, under the ID of the achievement. Achievements that unlock
   a weapon show the weapon instead. All are 56 x 56, x from -28 to 28,
   y from -56 to 0. */
import { TAU, PI } from '../util.js';
import { INK, box, poly, dot, line, curl } from './primitives.js';

export const BADGE_SIZE = 56;

const star = (c, x, y, r) =>
  poly(
    c,
    Array.from({ length: 10 }, (_, i) => {
      const a = (i * PI) / 5 - PI / 2,
        q = i % 2 ? r * 0.48 : r;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    }),
    '#ffd94a',
  );

/* Head with shoulders, hair is a path around the centre of the head */
const colleague = (c, x, y, shirt, skin, color, hair) => {
  c.save();
  c.translate(x, y);
  c.lineWidth = 2.5;
  box(c, -11, 7, 22, 15, 6, shirt);
  box(c, -9.5, -9, 19, 18, 7, skin);
  curl(c, color, hair);
  for (const s of [-1, 1]) dot(c, s * 3.8, 1, 1.8, INK);
  c.restore();
};

export const BADGES = {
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
    ]) {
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
  /* Screen with an update arrow */
  update: (c) => {
    box(c, -5, -14, 10, 9, 0, '#8b8494');
    box(c, -14, -7, 28, 5, 2, '#8b8494');
    box(c, -27, -53, 54, 40, 5, '#3d8ac4');
    c.save();
    c.lineWidth = 4.5;
    c.strokeStyle = '#fff';
    c.beginPath();
    c.arc(0, -33, 11, -0.2, PI * 1.55);
    c.stroke();
    c.restore();
    poly(
      c,
      [
        [-1, -51],
        [9, -43.5],
        [-1, -37],
      ],
      '#fff',
      false,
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
    ])
      dot(c, x, y, 1.6, '#a8672f');
    for (const [w, color] of [
      [6.5, INK],
      [2.5, '#c9d3e0'],
    ]) {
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
  /* Parcel that is going back, with an arrow */
  mailroom: (c) => {
    box(c, -21, -42, 42, 38, 3, '#d9a066');
    box(c, -4, -42, 8, 38, 0, '#f0d5a0', false);
    curl(c, '#dc3a35', 'M-24-33L-7-49L-7-40Q22-42 22-20Q14-29-7-27L-7-18Z');
  },
  /* closed file with a ribbon and a stamp */
  archive: (c) => {
    box(c, -17, -49, 36, 42, 2, '#fbf6e9');
    box(c, -22, -46, 40, 42, 3, '#c9966a');
    box(c, -22, -46, 8, 42, 3, '#9a6a44', false);
    box(c, -9, -40, 21, 12, 2, '#fbf6e9');
    line(
      c,
      [
        [-22, -18],
        [18, -18],
      ],
      4,
      '#dc3a35',
    );
    dot(c, 2, -18, 7, '#dc3a35', true);
    dot(c, 0, -20, 2, '#fff');
  },
  /* crossed-out executive chair */
  executive: (c) => {
    box(c, -3, -18, 6, 10, 1, '#8c8494');
    for (const x of [-13, 0, 13]) dot(c, x, -4, 3, '#4b4562', true);
    line(
      c,
      [
        [-13, -8],
        [13, -8],
      ],
      5,
    );
    box(c, -15, -53, 30, 32, 8, '#6b3d2c');
    for (const [x, y] of [
      [-6, -45],
      [6, -45],
      [0, -38],
    ])
      dot(c, x, y, 1.7, '#ffd94a');
    box(c, -18, -27, 36, 10, 4, '#855039');
    line(
      c,
      [
        [-22, -50],
        [22, -10],
      ],
      9,
    );
    line(
      c,
      [
        [-22, -50],
        [22, -10],
      ],
      4.5,
      '#dc3a35',
    );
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
    [
      ['#f3c19b', '#5a3825'],
      ['#c98a5f', '#d5542b'],
      ['#f0c9a4', '#28202f'],
    ].forEach(([skin, hair], i) => {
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
};
