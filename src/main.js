const $ = (i) => document.getElementById(i),
  TAU = Math.PI * 2,
  INK = '#1f1a24';
const { min, max, abs, sin, cos, atan2, hypot, floor, random, PI, sqrt } = Math;
const clamp = (v, a, b) => max(a, min(b, v)),
  rnd = (a, b) => a + random() * (b - a),
  pick = (a) => a[floor(random() * a.length)];
const cv = $('cv'),
  g = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 0,
  H = 0,
  Z = 1,
  D = 1;
function resize() {
  D = min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * D;
  cv.height = H * D;
  Z = clamp(sqrt((W * H) / 680000), 0.62, 1.5);
}
addEventListener('resize', resize);
resize();

/* ---------- Figuren: Ursprung an den Füßen, gezeichnet nach oben ---------- */
function box(c, x, y, w, h, r, f, line = true) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = f;
  c.fill();
  if (line) c.stroke();
}
function poly(c, p, f, line = true) {
  c.beginPath();
  p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
  c.closePath();
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (line) c.stroke();
}
function dot(c, x, y, r, f, line = false, ry = r) {
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, TAU);
  c.fillStyle = f;
  c.fill();
  if (line) c.stroke();
}
function line(c, p, w = 3, col = INK) {
  c.save();
  c.lineWidth = w;
  c.strokeStyle = col;
  c.beginPath();
  p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
  c.stroke();
  c.restore();
}
function eyes(c, x, y, d, r, mad = 1) {
  for (const s of [-1, 1]) {
    dot(c, x + s * d, y, r, '#fff', true);
    dot(c, x + s * d * 0.8, y + r * 0.15, r * 0.45, INK);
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
function legs(c, d, f, h = 8, col = INK) {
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
const curl = (c, f, d) => {
  const q = new Path2D(d);
  c.fillStyle = f;
  c.fill(q);
  c.stroke(q);
};
function person(o) {
  const w = o.wide || 0;
  return (c, f) => {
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
    for (const x of [-4, 8]) {
      dot(c, x, -48, 4.6, '#fff', true);
      dot(c, x + 1, -47.5, 2, INK);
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
  };
}
const ART = {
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
      back: (c, f) =>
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
      hair: (c) => {
        curl(c, '#c9c4cf', 'M-10-43Q1-50 13-43Q12-34 2-37Q-8-34-10-43Z');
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
      back: (c) => curl(c, '#28202f', 'M-17-58Q-24-36-18-28L17-28Q23-38 17-58Z'),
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
      eyes(c, 0, -24, 7, 4.6);
      dot(c, 16, -34, 6, '#dc3a35', true);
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
      eyes(c, -1, -33, 7, 5);
      dot(c, -1, -18, 6, INK);
      dot(c, -1, -18, 3, '#ef7f3a');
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
    },
  ],
  meeting: [
    220,
    140,
    (c, f) => {
      for (const x of [-74, 74]) {
        box(c, x - 15, -104, 30, 46, 9, '#4b4562');
        line(
          c,
          [
            [x, -30],
            [x - f * 4, -3],
          ],
          7,
        );
      }
      box(c, -96, -66, 192, 46, 20, '#a0623a');
      box(c, -90, -32, 180, 12, 8, '#7b4527', false);
      line(
        c,
        [
          [-50, -20],
          [-54 - f * 4, -2],
        ],
        8,
      );
      line(
        c,
        [
          [50, -20],
          [54 - f * 4, -2],
        ],
        8,
      );
      [
        [-62, -78, 9],
        [-30, -86, 11],
        [4, -80, 9],
        [36, -88, 12],
        [68, -78, 8],
      ].forEach((q) => {
        line(
          c,
          [
            [q[0], q[1]],
            [q[0], -58],
          ],
          5,
        );
        dot(c, q[0], q[1], q[2], '#fff', true);
        dot(c, q[0] + f * 2, q[1] + 2, q[2] * 0.45, INK);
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
      ])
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
      eyes(c, 0, -86, 22, 13);
      box(c, -60, -60, 120, 22, 5, INK);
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
  rack: [
    306,
    92,
    (c) => {
      box(c, -150, -82, 300, 80, 4, '#2b2f45');
      box(c, -150, -82, 300, 28, 4, '#474d6b');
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
      for (let i = 0; i < 4; i++) {
        c.save();
        c.lineWidth = 3;
        c.strokeStyle = ['#dc3a35', '#ffd94a', '#3d8ac4', '#5cae5a'][i];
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
      line(
        c,
        [
          [-16, -36],
          [-18 - f * 7, -6],
        ],
        20,
        '#2c2740',
      );
      line(
        c,
        [
          [16, -36],
          [18 - f * 7, -6],
        ],
        20,
        '#2c2740',
      );
      line(
        c,
        [
          [-28 - f * 7, -4],
          [-12 - f * 7, -4],
        ],
        10,
      );
      line(
        c,
        [
          [12 - f * 7, -4],
          [28 - f * 7, -4],
        ],
        10,
      );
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
      box(c, -29, -154, 58, 58, 22, '#eeb08c');
      for (const s of [-1, 1]) {
        box(c, s * 28 - 6, -136, 12, 20, 5, '#8c8494');
      }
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
  desk: [
    170,
    124,
    (c) => {
      box(c, -70, -52, 140, 50, 4, '#8e5a38');
      box(c, -70, -70, 140, 40, 5, '#d79a63');
      box(c, 34, -26, 30, 20, 3, '#a86d45');
      line(
        c,
        [
          [45, -16],
          [53, -16],
        ],
        3,
      );
      box(c, -14, -66, 28, 8, 3, '#4b4562');
      box(c, -32, -112, 64, 46, 5, '#4b4562');
      box(c, -26, -106, 52, 33, 2, '#8fd3cf', false);
      poly(
        c,
        [
          [-26, -106],
          [2, -106],
          [-18, -73],
          [-26, -73],
        ],
        '#b8e8e2',
        false,
      );
      box(c, -22, -52, 38, 10, 3, '#efe9da');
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
      box(c, 40, -60, 13, 14, 3, '#dc3a35');
    },
  ],
  plant: [
    80,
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
        c.restore();
      }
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
    },
  ],
  thermo: [
    44,
    56,
    (c) => {
      box(c, -11, -42, 22, 38, 5, '#ffd94a');
      box(c, -8, -52, 16, 12, 4, '#dc3a35');
      box(c, 3, -40, 6, 34, 2, '#d9a92a', false);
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
    },
  ],
  stapler: [
    60,
    44,
    (c) => {
      box(c, -24, -14, 48, 9, 3, '#4b4562');
      c.save();
      c.translate(20, -16);
      c.rotate(0.24);
      box(c, -46, -13, 48, 14, 6, '#dc3a35');
      box(c, -40, -10, 24, 4, 2, '#ff8d80', false);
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
      for (const q of [
        [-22, -4, '#ffd94a'],
        [-10, -1, '#ff9dae'],
        [14, -2, '#fff'],
        [25, -9, '#9fe0d0'],
      ])
        dot(c, q[0], q[1], 3.4, q[2], true);
    },
  ],
  spill: [
    60,
    48,
    (c) => {
      dot(c, 2, -11, 25, '#6b3d22', true, 9);
      c.save();
      c.translate(-4, -14);
      c.rotate(-1.1);
      ART.mug[2](c);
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
    },
  ],
  rubberband: [
    46,
    40,
    (c) => {
      for (const [w, q] of [
        [10, INK],
        [5, '#ff9dae'],
      ]) {
        c.save();
        c.lineWidth = w;
        c.strokeStyle = q;
        c.beginPath();
        c.ellipse(0, -20, 17, 11, -0.35, 0, TAU);
        c.stroke();
        c.restore();
      }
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
      ]) {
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
    },
  ],
};
function clip(c, col) {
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
const pen = (c) => {
  c.lineWidth = 3;
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
};
const SP = {};
function sprite(k, f = 0) {
  const id = k + f;
  if (SP[id]) return SP[id];
  const [w, h, fn] = ART[k],
    S = 3,
    P = 6,
    mk = () => {
      const c = document.createElement('canvas');
      c.width = (w + P * 2) * S;
      c.height = (h + P * 2) * S;
      return c;
    };
  const a = mk(),
    c = a.getContext('2d');
  c.scale(S, S);
  c.translate(w / 2 + P, h + P);
  pen(c);
  fn(c, f);
  const b = mk(),
    d = b.getContext('2d');
  d.drawImage(a, 0, 0);
  d.globalCompositeOperation = 'source-in';
  d.fillStyle = '#fff';
  d.fillRect(0, 0, b.width, b.height);
  return (SP[id] = { a, b, x: -w / 2 - P, y: -h - P, w: w + P * 2, h: h + P * 2 });
}
function put(k, f, x, y, rot = 0, sx = 1, sy = 1, white = false) {
  const s = sprite(k, f);
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  if (sx !== 1 || sy !== 1) g.scale(sx, sy);
  g.drawImage(white ? s.b : s.a, s.x, s.y, s.w, s.h);
  g.restore();
}
/* um die Mitte gedreht, für Geschosse und Symbole */
function putMid(k, x, y, rot, s = 1) {
  const h = ART[k][1];
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  const q = sprite(k);
  g.drawImage(q.a, q.x, q.y + h / 2, q.w, q.h);
  g.restore();
}
const icons = {};
function icon(k) {
  if (icons[k]) return icons[k];
  const [w, h, fn] = ART[k],
    c = document.createElement('canvas');
  c.width = c.height = 152;
  const x = c.getContext('2d'),
    s = 138 / max(w, h);
  x.translate(76, 76 + (h * s) / 2);
  x.scale(s, s);
  pen(x);
  fn(x, 0);
  return (icons[k] = c.toDataURL());
}

/* ---------- Daten ---------- */
const WEAP = {
  stapler: {
    n: 'Tacker',
    i: 'stapler',
    mate: 'caffeine',
    evo: 'Elektrotacker',
    d: [
      'Schießt Klammern auf den nächsten Gegner.',
      'Eine Klammer mehr.',
      'Mehr Schaden, Klammern durchschlagen einen Gegner.',
      'Noch eine Klammer, schnelleres Tackern.',
      'Vier Klammern, die zwei Gegner durchschlagen.',
      'Dauerfeuer. Der Betriebsrat ist entsetzt.',
    ],
    s: [
      [1, 10, 0.68, 0],
      [2, 10, 0.66, 0],
      [2, 14, 0.6, 1],
      [3, 15, 0.54, 1],
      [4, 17, 0.48, 2],
      [5, 22, 0.2, 4],
    ],
  },
  mugs: {
    n: 'Kaffeetassen',
    i: 'mug',
    mate: 'thickskin',
    evo: 'Thermoskannen',
    d: [
      'Zwei Tassen kreisen um dich.',
      'Eine dritte Tasse.',
      'Größerer Kreis, mehr Schaden.',
      'Eine vierte Tasse.',
      'Fünf Tassen, größerer Kreis.',
      'Acht Kannen halten alles auf Abstand.',
    ],
    s: [
      [2, 10, 66],
      [3, 11, 70],
      [3, 15, 80],
      [4, 17, 86],
      [5, 20, 95],
      [8, 30, 122],
    ],
  },
  punch: {
    n: 'Locher',
    i: 'punch',
    mate: 'tiepin',
    evo: 'Aktenvernichter',
    d: [
      'Streut Konfetti in Laufrichtung.',
      'Mehr Konfetti.',
      'Mehr Konfetti, mehr Schaden.',
      'Breiter und stärker.',
      'Fünfzehn Schnipsel pro Stoß.',
      'Schreddert in alle Richtungen.',
    ],
    s: [
      [7, 10, 1.1],
      [9, 11, 1.05],
      [11, 13, 1],
      [13, 16, 0.95],
      [15, 20, 0.9],
      [32, 25, 0.65],
    ],
  },
  spill: {
    n: 'Verschütteter Kaffee',
    i: 'spill',
    mate: 'fruit',
    evo: 'Vollautomat',
    d: [
      'Heiße Pfützen verbrennen, was hineinläuft.',
      'Größere Pfützen.',
      'Zwei Pfützen auf einmal.',
      'Heißer und größer.',
      'Drei Pfützen, noch heißer.',
      'Flutet das Großraumbüro und bremst alle aus.',
    ],
    s: [
      [1, 48, 18],
      [1, 58, 20],
      [2, 58, 22],
      [2, 66, 30],
      [3, 68, 36],
      [4, 90, 52],
    ],
  },
  chair: {
    n: 'Bürostuhl',
    i: 'chair',
    mate: 'sneakers',
    evo: 'Chefsessel',
    d: [
      'Ein Stuhl rollt durch die Menge und prallt ab.',
      'Mehr Schaden.',
      'Ein zweiter Stuhl.',
      'Prallt öfter ab, mehr Schaden.',
      'Drei Stühle.',
      'Massives Leder, massiver Aufprall.',
    ],
    s: [
      [1, 24, 1],
      [1, 34, 1],
      [2, 34, 2],
      [2, 44, 3],
      [3, 50, 3],
      [3, 90, 5],
    ],
  },
  mail: {
    n: 'Rundmail',
    i: 'cc',
    mate: 'magnet',
    evo: 'Antwort an alle',
    d: [
      'Eine Druckwelle stößt Gegner zurück.',
      'Größere Reichweite.',
      'Kommt öfter, mehr Schaden.',
      'Größer und stärker.',
      'Noch öfter, noch stärker.',
      'Das ganze Stockwerk hat es gelesen.',
    ],
    s: [
      [125, 14, 3.8],
      [148, 18, 3.7],
      [165, 23, 3.2],
      [188, 31, 3.1],
      [212, 38, 2.7],
      [310, 62, 1.9],
    ],
  },
  laser: {
    n: 'Laserpointer',
    i: 'laser',
    mate: 'battery',
    evo: 'Beamer',
    requires: 'noon',
    d: [
      'Ein Strahl dreht sich um dich und durchdringt alles.',
      'Längerer Strahl, mehr Schaden.',
      'Ein zweiter Strahl.',
      'Stärker, länger und ausdauernder.',
      'Drei Strahlen.',
      'Vier Strahlen, die nie ausgehen. Nächste Folie, bitte.',
    ],
    s: [
      [1, 11, 190, 2.4],
      [1, 15, 210, 2.6],
      [2, 14, 210, 2.6],
      [2, 18, 235, 2.9],
      [3, 19, 255, 3.2],
      [4, 20, 330, 9],
    ],
  },
  rubberband: {
    n: 'Gummiband',
    i: 'rubberband',
    mate: 'clipchain',
    evo: 'Gummiband-Gatling',
    requires: 'paperjam',
    d: [
      'Springt von Gegner zu Gegner.',
      'Mehr Schaden, ein Sprung mehr.',
      'Ein zweites Gummiband.',
      'Mehr Schaden, ein Sprung mehr.',
      'Drei Gummibänder mit sechs Sprüngen.',
      'Vier auf einmal, fast ohne Pause. Autsch.',
    ],
    s: [
      [1, 17, 3, 1.1],
      [1, 21, 4, 1.1],
      [2, 20, 4, 1.1],
      [2, 25, 5, 1],
      [3, 27, 6, 0.95],
      [4, 30, 7, 0.55],
    ],
  },
  plant: {
    n: 'Zimmerpflanze',
    i: 'snap',
    mate: 'wateringcan',
    evo: 'Dschungelbüro',
    requires: 'greenthumb',
    d: [
      'Steht im Weg und schnappt nach Gegnern.',
      'Mehr Schaden, größere Reichweite.',
      'Eine zweite Pflanze.',
      'Stärker und langlebiger.',
      'Drei Pflanzen, noch bissiger.',
      'Vier Riesenpflanzen. Wer hat die gegossen?',
    ],
    s: [
      [1, 17, 100, 6],
      [1, 23, 112, 7],
      [2, 23, 112, 7],
      [2, 31, 124, 8],
      [3, 35, 134, 8],
      [4, 42, 165, 10],
    ],
  },
};
const EI = { mugs: 'thermo', chair: 'throne', laser: 'beamer' };
const PASS = {
  caffeine: { n: 'Koffeintabletten', i: 'pills', d: 'Waffen laden 8 % schneller.' },
  tiepin: { n: 'Krawattennadel', i: 'pin', d: '12 % mehr Schaden.' },
  sneakers: { n: 'Turnschuhe', i: 'shoe', d: 'Du läufst 8 % schneller.' },
  thickskin: { n: 'Dickes Fell', i: 'skin', d: '20 mehr Leben, 7 % weniger Schaden.' },
  fruit: { n: 'Obstkorb', i: 'fruit', d: 'Heilt 0,5 Leben pro Sekunde.' },
  magnet: { n: 'Magnet', i: 'magnet', d: 'Größere Sammelreichweite, 6 % mehr Erfahrung.' },
  battery: {
    n: 'Ersatzbatterien',
    i: 'battery',
    requires: 'noon',
    d: 'Laser, Pfützen und Pflanzen halten 12 % länger.',
  },
  clipchain: {
    n: 'Büroklammerkette',
    i: 'clipchain',
    requires: 'paperjam',
    d: 'Ein Treffer mehr für Klammern, Gummis und Stühle.',
  },
  wateringcan: {
    n: 'Gießkanne',
    i: 'wateringcan',
    requires: 'greenthumb',
    d: 'Laser, Pfützen, Pflanzen und Rundmails reichen 8 % weiter.',
  },
};
const FOE = {
  note: { hp: 9, v: 66, dm: 6, r: 13, xp: 1 },
  mail: { hp: 13, v: 98, dm: 7, r: 14, xp: 1, fly: 1 },
  binder: { hp: 44, v: 46, dm: 12, r: 19, xp: 3 },
  phone: { hp: 32, v: 54, dm: 8, r: 17, xp: 3 },
  cal: { hp: 58, v: 52, dm: 12, r: 20, xp: 4 },
  mini: { hp: 14, v: 88, dm: 6, r: 10, xp: 1 },
  xls: {
    hp: 50,
    v: 46,
    dm: 11,
    r: 18,
    xp: 4,
    intro: 'Excel-Tabelle! Sie zerfällt in fliegende Zellen.',
  },
  consultant: {
    hp: 42,
    v: 58,
    dm: 6,
    r: 15,
    xp: 6,
    cap: 2,
    intro: 'Der Berater treibt alle an. Schalte ihn zuerst aus!',
  },
  chatterbox: {
    hp: 56,
    v: 70,
    dm: 5,
    r: 16,
    xp: 6,
    cap: 2,
    intro: 'Der Quasselkollege hält dich auf. Bloß weg!',
  },
  printer: { hp: 950, v: 46, dm: 15, r: 46, xp: 40, boss: 'Der Drucker (Papierstau)' },
  meeting: { hp: 3600, v: 50, dm: 22, r: 54, xp: 80, boss: 'Das Meeting' },
  error: { hp: 9, v: 70, dm: 6, r: 13, xp: 1 },
  update: { hp: 18000, v: 54, dm: 24, r: 50, xp: 120, boss: 'Das Zwangs-Update' },
  manager: { hp: 20000, v: 62, dm: 26, r: 42, xp: 120, boss: 'Der Chef' },
};
const DAY = [
  ['Guten Morgen! Nur noch acht Stunden.', ['note']],
  ['Du hast 214 ungelesene E-Mails.', ['note', 'note', 'mail']],
  ['Die Ablage lebt.', ['note', 'mail', 'binder']],
  ['Mahlzeit! Der Drucker hat Papierstau.', ['note', 'note', 'binder', 'mail']],
  [
    'Suppenkoma. Das Telefon klingelt trotzdem.',
    ['note', 'note', 'mail', 'mail', 'binder', 'binder', 'phone', 'phone', 'chatterbox'],
  ],
  ['Dieser Termin zieht Folgetermine nach sich.', ['mail', 'note', 'binder', 'cal', 'xls']],
  [
    'Das Meeting hätte eine E-Mail sein können.',
    ['cal', 'binder', 'phone', 'mail', 'note', 'xls', 'chatterbox'],
  ],
  [
    '„Kannst du das noch schnell fertig machen?“',
    ['cal', 'binder', 'mail', 'mail', 'phone', 'xls', 'consultant'],
  ],
  [
    '17:00 Uhr. „Hast du kurz Zeit?“',
    ['cal', 'binder', 'mail', 'phone', 'note', 'xls', 'consultant', 'chatterbox'],
  ],
];
const BOSSES = { 3: 'printer', 6: 'meeting', 8: 'manager' };
const PLACES = {
  office: { n: 'Großraumbüro', d: 'Schreibtische, Pflanzen und um fünf der Chef.', money: 1 },
  server: {
    n: 'Serverraum',
    d: 'Enge Gänge, Kabel unter Strom und um fünf das Zwangs-Update.',
    money: 1.25,
    requires: 'manager',
    say: {
      0: 'Willkommen im Serverraum. Vorsicht, Kabel!',
      8: '17:00 Uhr. „Update wird installiert. Nicht ausschalten!“',
    },
  },
};
const CHATTER = [
  'Also, am Wochenende …',
  'Weißt du, wen ich traf?',
  'Apropos Urlaub …',
  'Und dann sagt der …',
  'Hast du kurz? Also …',
];
const ACHIEVEMENTS = {
  noon: { n: 'Mittagspause', d: 'Halte bis 12:00 Uhr durch.', w: 'laser' },
  paperjam: { n: 'Papierstau behoben', d: 'Besiege den Drucker.', w: 'rubberband' },
  greenthumb: { n: 'Grüner Daumen', d: 'Erreiche Level 20 in einer Runde.', w: 'plant' },
  promoted: { n: 'Karriereleiter', d: 'Befördere eine Waffe.', g: 100 },
  smokebreak: { n: 'Nichtraucherpause', d: 'Überstehe einen Feueralarm ohne Schaden.', g: 120 },
  cake: {
    n: 'Kein Stück abgegeben',
    d: 'Iss 30 Leben vom Kuchen, bevor ein Gegner etwas abbekommt.',
    g: 150,
  },
  paperless: { n: 'Papierlos', d: 'Besiege den Drucker, ohne getroffen zu werden.', g: 200 },
  manager: { n: 'Endlich Feierabend', d: 'Besiege den Chef.', g: 200 },
  triple: { n: 'Vetternwirtschaft', d: 'Befördere drei Waffen in einer Runde.', g: 250 },
  worktorule: {
    n: 'Dienst nach Vorschrift',
    d: 'Besiege den Chef mit höchstens zwei Waffen.',
    g: 500,
  },
  quarter: { n: 'Schwarze Zahlen', d: 'Überstehe den Quartalsabschluss.', g: 500 },
  team: { n: 'Teamgeist', d: 'Besiege den Chef mit allen vier Figuren.', g: 600 },
};
const EVENT = {
  fire: { n: 'Feueralarm', t: 12, s: 'Feueralarm! Alle rennen durcheinander.' },
  dark: { n: 'Stromausfall', t: 14, s: 'Stromausfall. Achte auf die Augen!' },
  cake: {
    n: 'Geburtstagskuchen',
    t: 26,
    s: 'Kuchen in der Küche! Leider hat es sich herumgesprochen.',
  },
};
const TALK = [
  'Hast du kurz Zeit?',
  'Nur eine Kleinigkeit!',
  'Das brauche ich bis gestern.',
  'Wir sind hier wie eine Familie.',
  'Kannst du Samstag?',
  'Halber Tag Urlaub heute?',
];

const CHARACTERS = {
  hero: {
    n: 'Sachbearbeiter',
    c: '#ffd94a',
    w: 'stapler',
    hp: 100,
    v: 1,
    d: 'Startet mit dem Tacker. Kann alles ein bisschen.',
  },
  intern: {
    n: 'Praktikantin',
    c: '#ff9dae',
    w: 'mugs',
    hp: 75,
    v: 1.18,
    mag: 1.3,
    price: 250,
    d: 'Startet mit Kaffeetassen. Sehr schnell, sammelt weiter, hält weniger aus.',
  },
  janitor: {
    n: 'Hausmeister',
    c: '#9fe0d0',
    w: 'chair',
    hp: 150,
    v: 0.88,
    arm: 0.9,
    price: 400,
    d: 'Startet mit dem Bürostuhl. Langsam, aber kaum kleinzukriegen.',
  },
  it: {
    n: 'IT-Kollegin',
    c: '#c9b5ea',
    w: 'mail',
    hp: 85,
    v: 1,
    cd: 0.86,
    price: 600,
    d: 'Startet mit der Rundmail. Ihre Waffen laden schneller.',
  },
};
const DAY_TYPES = [
  { n: 'Normaler Tag', d: 'Der übliche Wahnsinn.', hp: 1, dm: 1, count: 1, v: 1, money: 1 },
  {
    n: 'Montag',
    d: 'Gegner halten mehr aus und schlagen härter zu.',
    hp: 1.18,
    dm: 1.15,
    count: 1.05,
    v: 1,
    money: 1.4,
  },
  {
    n: 'Quartalsabschluss',
    d: 'Mehr, zähere und schnellere Gegner.',
    hp: 1.5,
    dm: 1.25,
    count: 1.15,
    v: 1.05,
    money: 2,
  },
];
const UPGRADES = {
  cushion: { n: 'Sitzkissen', i: 'cushion', d: '8 mehr Leben', p: [60, 110, 180, 270, 380] },
  insoles: { n: 'Weiche Einlagen', i: 'shoe', d: '3 % schneller laufen', p: [80, 160, 280] },
  glasses: { n: 'Lesebrille', i: 'glasses', d: '4 % mehr Schaden', p: [80, 140, 220, 320, 440] },
  council: { n: 'Betriebsrat', i: 'mega', d: 'Einmal mehr neu mischen', p: [70, 150, 260] },
  raise: { n: 'Gehaltserhöhung', i: 'money', d: '10 % mehr Gehalt', p: [120, 240, 400] },
  sicknote: {
    n: 'Krankenschein',
    i: 'sicknote',
    d: 'Rettet dich einmal pro Tag vor dem Burnout',
    p: [500],
  },
};
const S = {
  money: 0,
  upgrades: {},
  owned: ['hero'],
  character: 'hero',
  day: 0,
  maxDay: 0,
  achievements: [],
  winners: [],
  place: 'office',
  shift: null,
};
const save = () => {
  try {
    localStorage.setItem('cubicle-survivors-career', JSON.stringify(S));
  } catch (e) {}
};
/* Das Spiel hieß früher „Feierabend“, Schlüssel, Feldnamen und Kennungen im Speicher waren deutsch. Solche Stände werden beim Laden übersetzt und bleiben unter dem alten Schlüssel unverändert liegen. */
const OLD_KEYS = { career: 'karriere', best: 'best', sound: 'ton' };
const stored = (k) =>
  localStorage.getItem('cubicle-survivors-' + k) ??
  localStorage.getItem('feierabend-' + OLD_KEYS[k]);
const OLD_FIELDS = {
  geld: 'money',
  ware: 'upgrades',
  da: 'owned',
  wer: 'character',
  tag: 'day',
  frei: 'maxDay',
  erf: 'achievements',
  siege: 'winners',
  ort: 'place',
  schicht: 'shift',
};
const OLD_IDS = {
  prakti: 'intern',
  haus: 'janitor',
  buero: 'office',
  kissen: 'cushion',
  sohlen: 'insoles',
  brille: 'glasses',
  rat: 'council',
  lohn: 'raise',
  schein: 'sicknote',
  mittag: 'noon',
  stau: 'paperjam',
  daumen: 'greenthumb',
  befoerdert: 'promoted',
  rauch: 'smokebreak',
  kuchen: 'cake',
  papierlos: 'paperless',
  chef: 'manager',
  drei: 'triple',
  dienst: 'worktorule',
  quartal: 'quarter',
  alle: 'team',
};
function readSave() {
  const o = JSON.parse(stored('career'));
  if (!o || !('geld' in o)) return o;
  const id = (k) => OLD_IDS[k] || k,
    n = {};
  for (const k in OLD_FIELDS) n[OLD_FIELDS[k]] = o[k];
  for (const k of ['owned', 'achievements', 'winners']) n[k] = n[k]?.map(id);
  n.character = id(n.character);
  n.place = id(n.place);
  n.upgrades = Object.fromEntries(Object.entries(n.upgrades || {}).map(([k, v]) => [id(k), v]));
  return n;
}
try {
  const o = readSave();
  if (o) {
    S.money = max(0, floor(+o.money) || 0);
    for (const k in UPGRADES)
      S.upgrades[k] = clamp(floor(+o.upgrades?.[k]) || 0, 0, UPGRADES[k].p.length);
    for (const k in CHARACTERS) if (k !== 'hero' && o.owned?.includes(k)) S.owned.push(k);
    S.maxDay = clamp(floor(+o.maxDay) || 0, 0, DAY_TYPES.length - 1);
    S.day = clamp(floor(+o.day) || 0, 0, S.maxDay);
    if (S.owned.includes(o.character)) S.character = o.character;
    S.achievements = Object.keys(ACHIEVEMENTS).filter((k) => o.achievements?.includes(k));
    S.winners = Object.keys(CHARACTERS).filter((k) => o.winners?.includes(k));
  } else if (JSON.parse(stored('best'))?.won) S.maxDay = 1;
} catch (e) {}
try {
  const o = readSave();
  if (o?.place === 'server' && o.achievements?.includes('manager')) S.place = 'server';
  const h = o?.shift;
  if (h && typeof h.d === 'string' && typeof h.text === 'string')
    S.shift = { d: h.d, text: h.text, p: floor(+h.p) || 0, n: floor(+h.n) || 1 };
} catch (e) {}
/* bereits Geschafftes aus älteren Spielständen anerkennen */
try {
  const b = JSON.parse(stored('best')),
    legacy = [];
  if (S.maxDay > 0) legacy.push('noon', 'paperjam', 'manager');
  else if (b && b.t >= 180) legacy.push('noon');
  const missing = legacy.filter((k) => !S.achievements.includes(k));
  for (const k of missing) {
    S.achievements.push(k);
    S.money += ACHIEVEMENTS[k].g || 0;
  }
  if (missing.length) save();
} catch (e) {}
const isUnlocked = (o) => !o.requires || S.achievements.includes(o.requires);
/* Tägliche Schicht: Zufall aus dem Datum, damit alle dieselben Bedingungen haben */
function seededRandom(t) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
function dailyShift(t = new Date()) {
  const j = t.getFullYear(),
    m = t.getMonth(),
    q = t.getDate(),
    d = [j, String(m + 1).padStart(2, '0'), String(q).padStart(2, '0')].join('-'),
    z = seededRandom(d);
  z();
  return {
    d,
    date: q + '.' + (m + 1) + '.' + j,
    character: Object.keys(CHARACTERS)[floor(z() * 4)],
    place: z() < 0.6 ? 'office' : 'server',
    day: m % 3 === 2 && new Date(j, m, q + 1).getMonth() !== m ? 2 : t.getDay() === 1 ? 1 : 0,
  };
}
const upgradeLevel = (k) => S.upgrades[k] || 0,
  euro = (n) => n.toLocaleString('de-DE') + '\u00a0€';

/* ---------- Ton ---------- */
let AC = null,
  out = null,
  mute = false,
  beat = 0,
  nextT = 0;
const lastS = {};
try {
  mute = stored('sound') === '0';
} catch (e) {}
function audio() {
  try {
    if (!AC) {
      AC = new (self.AudioContext || self.webkitAudioContext)();
      out = AC.createGain();
      out.gain.value = mute ? 0 : 0.5;
      out.connect(AC.destination);
    }
    if (AC.state === 'suspended') AC.resume().catch(() => {});
  } catch (e) {}
}
function tone(f, t, d, v, type = 'triangle', f2 = f) {
  if (!AC) return;
  const o = AC.createOscillator(),
    a = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  a.gain.setValueAtTime(v, t);
  a.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(a).connect(out);
  o.start(t);
  o.stop(t + d);
}
function sfx(k) {
  if (!AC || mute) return;
  const t = AC.currentTime;
  if (t - (lastS[k] || -9) < ({ hit: 0.06, get: 0.05, shot: 0.08 }[k] || 0.1)) return;
  lastS[k] = t;
  if (k === 'shot') tone(900, t, 0.05, 0.05, 'square', 300);
  if (k === 'hit') tone(220, t, 0.06, 0.06, 'square', 110);
  if (k === 'get') tone(1100 + random() * 250, t, 0.08, 0.08, 'sine', 1700);
  if (k === 'hurt') tone(180, t, 0.22, 0.28, 'sawtooth', 60);
  if (k === 'boom') tone(130, t, 0.35, 0.3, 'sawtooth', 35);
  if (k === 'lvl') [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.25, 0.18));
  if (k === 'boss')
    [196, 185, 175, 165].forEach((f, i) => tone(f, t + i * 0.2, 0.35, 0.25, 'sawtooth'));
  if (k === 'siren') {
    tone(620, t, 0.45, 0.1, 'triangle', 880);
    tone(880, t + 0.5, 0.45, 0.1, 'triangle', 620);
  }
  if (k === 'power') tone(400, t, 0.9, 0.22, 'sawtooth', 30);
  if (k === 'party')
    [392, 392, 440, 392, 523, 494].forEach((f, i) =>
      tone(f, t + [0, 0.15, 0.3, 0.6, 0.9, 1.2][i], 0.3, 0.16),
    );
  if (k === 'win')
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.13, 0.4, 0.2));
}
const CH = [
  [48, 64, 67, 71],
  [45, 60, 64, 67],
  [50, 65, 69, 72],
  [43, 59, 65, 69],
];
setInterval(() => {
  if (!AC || mute || state !== 'play' || ev?.k === 'dark') {
    nextT = 0;
    return;
  }
  const st = boss ? 0.15 : 0.18;
  if (!nextT) nextT = AC.currentTime + 0.05;
  while (nextT < AC.currentTime + 0.25) {
    const b = beat % 16,
      c = CH[floor(beat / 16) % 4],
      hz = (n) => 440 * 2 ** ((n - 69) / 12);
    if (b % 8 === 0 || b % 8 === 6)
      tone(hz(c[0] - (b % 8 === 6 ? 5 : 0)), nextT, 0.32, 0.2, 'sine');
    if ([0, 3, 6, 10, 12].includes(b)) for (const n of c.slice(1)) tone(hz(n), nextT, 0.2, 0.04);
    if ([2, 7, 9, 14].includes(b) && floor(beat / 16) % 2)
      tone(hz(c[1 + (beat % 3)] + 12), nextT, 0.28, 0.05, 'sine');
    beat++;
    nextT += st;
  }
}, 80);

/* ---------- Zustand ---------- */
let state = 'title',
  T = 0,
  p,
  foes = [],
  shots = [],
  bad = [],
  pools = [],
  gems = [],
  bits = [],
  texts = [],
  waves = [],
  chairs = [],
  boss = null,
  kills = 0,
  dealt = {},
  hour = -1,
  spawnT = 0,
  rushT = 0,
  shake = 0,
  won = false,
  winT = 0,
  bands = [],
  plants = [],
  newAchievements = [],
  seen = {},
  msgQ = [],
  ev = null,
  cake = null,
  evT = 70,
  bag = [],
  bonus = 0,
  paid = 0,
  character = CHARACTERS.hero,
  day = DAY_TYPES[0],
  place = 'office',
  dailyRun = null,
  today = null,
  offerCount = 0,
  rerollCount = 0,
  eventRandom = random,
  rolls = 3,
  clockT = 0,
  cam = { x: 0, y: 0 },
  grid = new Map();
let best = null;
try {
  best = JSON.parse(stored('best'));
} catch (e) {}
const clock = (t) => {
  const m = 540 + floor(t),
    h = floor(m / 60) % 24;
  return String(h).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
const showBest = () => {
  $('best').textContent = best
    ? (best.won ? 'überstanden, ' : clock(best.t) + ' Uhr, ') + best.k + ' erledigt'
    : 'noch keiner';
};
showBest();

function reset(d) {
  dailyRun = d || null;
  eventRandom = d ? seededRandom(d.d + 'events') : random;
  offerCount = rerollCount = 0;
  T = 0;
  foes = [];
  shots = [];
  bad = [];
  pools = [];
  gems = [];
  bits = [];
  texts = [];
  waves = [];
  chairs = [];
  boss = null;
  kills = 0;
  dealt = {};
  hour = -1;
  spawnT = 0;
  rushT = 35;
  shake = 0;
  won = false;
  winT = 0;
  bands = [];
  plants = [];
  newAchievements = [];
  seen = {};
  msgQ = [];
  ev = cake = null;
  evT = 70;
  bag = [];
  bonus = 0;
  paid = 0;
  const h = d || S;
  character = CHARACTERS[h.character];
  day = DAY_TYPES[h.day];
  place = h.place;
  rolls = 3 + shop('council');
  const mh = character.hp + 8 * shop('cushion');
  p = {
    k: h.character,
    rev: shop('sicknote'),
    x: 0,
    y: 0,
    r: 13,
    hp: mh,
    mh,
    v: 158 * character.v * (1 + 0.03 * shop('insoles')),
    lv: 1,
    xp: 0,
    need: 6,
    fx: 1,
    dx: 1,
    dy: 0,
    inv: 0,
    walk: 0,
    slow: 0,
    hits: 0,
    las: 0,
    lasT: 0,
    w: { [character.w]: 1 },
    p: {},
    cd: {},
    spin: 0,
    hurt: 0,
  };
  show('play');
  slots();
}
function show(s) {
  state = s;
  for (const k of ['title', 'shop', 'daily', 'level', 'pause', 'end']) $(k).hidden = k !== s;
  $('hud').hidden = s === 'title' || s === 'shop' || s === 'daily';
  if (s === 'title' || s === 'end') labels();
  $('msg').style.visibility = s === 'play' ? '' : 'hidden';
  stick = null;
  if (s === 'play') hudT = 0;
}
const pl = (k) => p.p[k] || 0,
  shop = (k) => (dailyRun ? 0 : upgradeLevel(k)),
  mulD = () => (1 + 0.12 * pl('tiepin')) * (1 + 0.04 * shop('glasses')),
  mulC = () => (1 - 0.08 * pl('caffeine')) * (character.cd || 1),
  durationFactor = () => 1 + 0.12 * pl('battery'),
  rangeFactor = () => 1 + 0.08 * pl('wateringcan');

/* ---------- Büromöbel ---------- */
const chunks = new Map(),
  CS = 460;
/* Serverraum: versetzte Rack-Reihen, dazwischen Kabel, die im Takt unter Strom stehen */
function racks(cx, cy, r) {
  const a = [];
  a.cables = [];
  for (const v of [-115, 115]) {
    const x = cx * CS + (v > 0 ? 230 : 0),
      y = cy * CS + v;
    if (r() < 0.88) a.push({ k: 'rack', x, y, w: 150, h: 56 });
    if ((cx || cy) && r() < 0.5)
      a.cables.push({ x: cx * CS + (r() - 0.5) * 380, y1: y + 2, y2: y + 172, ph: r() * 6.5 });
  }
  return a;
}
const cableState = (q) => {
  const t = (T + q.ph) % 6.5;
  return t < 3.6 ? 0 : t < 4.9 ? 1 : 2;
};
function props(cx, cy) {
  const k = place + cx + ',' + cy;
  let a = chunks.get(k);
  if (a) return a;
  a = [];
  let s = ((cx * 73856093) ^ (cy * 19349663)) >>> 0;
  const r = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  r();
  r();
  if (place === 'server') a = racks(cx, cy, r);
  else if (cx || cy) {
    const n = r();
    if (n < 0.62)
      a.push({
        k: 'desk',
        x: cx * CS + (r() - 0.5) * 180,
        y: cy * CS + (r() - 0.5) * 180,
        w: 70,
        h: 44,
      });
    else if (n < 0.8)
      a.push({
        k: 'cooler',
        x: cx * CS + (r() - 0.5) * 260,
        y: cy * CS + (r() - 0.5) * 260,
        w: 18,
        h: 20,
      });
    if (r() < 0.4)
      a.push({
        k: 'plant',
        x: cx * CS + 150 + r() * 50,
        y: cy * CS + 150 + r() * 50,
        w: 15,
        h: 16,
      });
  }
  if (chunks.size > 900) chunks.clear();
  chunks.set(k, a);
  return a;
}
function solid(o) {
  const cx = floor(o.x / CS + 0.5),
    cy = floor(o.y / CS + 0.5);
  let hit = null;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++)
      for (const q of props(cx + i, cy + j)) {
        const nx = clamp(o.x, q.x - q.w, q.x + q.w),
          ny = clamp(o.y, q.y - q.h, q.y),
          dx = o.x - nx,
          dy = o.y - ny,
          d = hypot(dx, dy);
        if (d < o.r) {
          hit = q;
          if (d > 0.01) {
            o.x = nx + (dx / d) * o.r;
            o.y = ny + (dy / d) * o.r;
          } else {
            const up = o.y - (q.y - q.h),
              dn = q.y - o.y;
            if (up < dn) o.y = q.y - q.h - o.r;
            else o.y = q.y + o.r;
          }
        }
      }
  return hit;
}

/* ---------- Spielablauf ---------- */
function regrid() {
  grid.clear();
  for (const e of foes) {
    const k = floor(e.x / 64) * 100003 + floor(e.y / 64);
    const a = grid.get(k);
    a ? a.push(e) : grid.set(k, [e]);
  }
}
function near(x, y, r, fn) {
  r += 56;
  for (let i = floor((x - r) / 64); i <= floor((x + r) / 64); i++)
    for (let j = floor((y - r) / 64); j <= floor((y + r) / 64); j++) {
      const a = grid.get(i * 100003 + j);
      if (a) for (const e of a) if (!e.dead && fn(e) === false) return;
    }
}
function target(rng = 560) {
  let b = null,
    bd = rng * rng;
  for (const e of foes) {
    const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
    if (d < bd) {
      bd = d;
      b = e;
    }
  }
  return b;
}
const vis = () => [W / 2 / Z, H / 2 / Z];
function rim() {
  const [a, b] = vis(),
    s = floor(rnd(0, 4)),
    m = 50;
  return s < 2
    ? [p.x + rnd(-a, a), p.y + (s ? 1 : -1) * (b + m)]
    : [p.x + (s - 2 ? 1 : -1) * (a + m), p.y + rnd(-b, b)];
}
function spawn(k, x, y) {
  if (k === 'note' && place === 'server' && random() < 0.6) k = 'error';
  let f = FOE[k];
  const m = T / 60;
  if (f.cap && foes.filter((e) => e.k === k && !e.dead).length >= f.cap) {
    k = 'note';
    f = FOE.note;
  }
  if (f.intro && !seen[k]) {
    seen[k] = 1;
    say(f.intro);
  }
  if (x === undefined) [x, y] = rim();
  const late = max(0, m - 8);
  const hp =
    day.hp *
    (f.boss ? f.hp * (1 + late * 0.4) : f.hp * (1 + m * 0.2 + m * m * 0.052 + late * late * 0.7));
  const e = {
    k,
    f,
    x,
    y,
    hp,
    mh: hp,
    r: f.r,
    v: f.v * day.v * rnd(0.9, 1.12) * (1 + late * 0.05),
    kx: 0,
    ky: 0,
    fl: 0,
    cup: 0,
    side: random() < 0.5 ? 1 : -1,
    turn: 0,
    t: rnd(0, 3),
    act: 2,
    n: 0,
    slow: 0,
    dash: 0,
    tele: 0,
    hits: p.hits,
    born: T,
    calm: rnd(28, 55),
    lure: random() < 0.6,
    pan: 0,
    pt: 0,
  };
  foes.push(e);
  return e;
}
function txt(x, y, s, c = '#fff', z = 17) {
  if (texts.length < 70) texts.push({ x: x + rnd(-8, 8), y, s, c, z, t: 0.7 });
}
function burst(x, y, n, cols) {
  for (let i = 0; i < n && bits.length < 260; i++) {
    const a = rnd(0, TAU),
      v = rnd(40, 190);
    bits.push({
      x,
      y,
      vx: cos(a) * v,
      vy: sin(a) * v - 50,
      t: rnd(0.3, 0.7),
      c: pick(cols),
      r: rnd(0, 3),
      s: rnd(3, 7),
    });
  }
}
function hit(e, d, src, kx = 0, ky = 0) {
  if (e.dead) return;
  d *= mulD();
  const cr = random() < 0.08;
  if (cr) d *= 2;
  d = min(d, e.hp);
  e.hp -= d;
  if (e.k === 'update') e.load = max(0, (e.load || 0) - (d / e.mh) * 1.5);
  e.fl = 0.09;
  dealt[src] = (dealt[src] || 0) + d;
  const kr = e.f.boss ? 0.05 : 1;
  e.kx += kx * kr;
  e.ky += ky * kr;
  if (d >= 1) txt(e.x, e.y - e.r - 10, Math.round(d), cr ? '#ffd94a' : '#fff', cr ? 24 : 17);
  sfx('hit');
  if (e.hp <= 0.01) die(e);
}
function gem(x, y, v) {
  if (gems.length > 300) {
    pick(gems).v += v;
    return;
  }
  gems.push({ x, y, v, k: v >= 10 ? 'clip3' : v >= 3 ? 'clip2' : 'clip1', go: 0, t: rnd(0, 6) });
}
function die(e) {
  e.dead = 1;
  kills++;
  burst(e.x, e.y, e.f.boss ? 60 : 7, ['#fff', '#fbf6e9', '#ffd94a', '#ff9dae']);
  if (e.k === 'xls')
    for (let i = 0, a = rnd(0, TAU); i < 5; i++) {
      shoot('cell', e.x, e.y, a + (i / 5) * TAU, 190, 7);
      bad[bad.length - 1].t = 1.25;
    }
  if (e.k === 'cal')
    for (let i = 0; i < 3; i++) spawn('mini', e.x + rnd(-16, 16), e.y + rnd(-16, 16));
  if (e.f.boss) {
    bonus += e.f.xp;
    if (e.k === 'printer') {
      earn('paperjam');
      if (e.hits === p.hits) earn('paperless');
    }
    sfx('boom');
    shake = 14;
    if (boss === e) boss = null;
    for (let i = 0; i < 10; i++) gem(e.x + rnd(-60, 60), e.y + rnd(-60, 60), e.f.xp / 10);
    gems.push({ x: e.x, y: e.y, k: 'parcel', t: 0, go: 0 });
    bad = [];
    if ((e.k === 'manager' || e.k === 'update') && !won) {
      won = true;
      winT = 1.1;
      p.inv = 3;
    }
  } else {
    gem(e.x, e.y, e.f.xp);
    const r = random();
    if (r < 0.011) gems.push({ x: e.x + 12, y: e.y, k: 'bread', t: 0, go: 0 });
    else if (r < 0.0145) gems.push({ x: e.x + 12, y: e.y, k: 'magnet', t: 0, go: 0 });
  }
}
function hurt(d) {
  if (p.inv > 0 || (won && state !== 'play')) return;
  d *= (1 - 0.07 * pl('thickskin')) * day.dm * (character.arm || 1);
  p.hp -= d;
  p.hits++;
  p.inv = 0.45;
  p.hurt = 0.2;
  shake = max(shake, 6);
  sfx('hurt');
  txt(p.x, p.y - 44, '-' + Math.round(d), '#ff8d80', 22);
  if (p.hp <= 0) {
    if (p.rev > 0) {
      p.rev--;
      p.hp = p.mh / 2;
      p.inv = 3;
      waves.push({ x: p.x, y: p.y, R: 320, r: 10, d: 20, h: new Set() });
      sfx('win');
      say('Krankenschein eingereicht. Es geht weiter!');
    } else {
      p.hp = 0;
      finish(false);
    }
  }
}
function shoot(k, x, y, a, v, dm) {
  bad.push({ k, x, y, vx: cos(a) * v, vy: sin(a) * v, dm, t: 5, rot: 0 });
}
/* Meldungen warten aufeinander, damit keine sofort überschrieben wird */
function say(t) {
  msgQ.push(t);
  if (!say.b) next();
}
function next() {
  const t = msgQ.shift(),
    m = $('msg');
  if (!t) {
    m.classList.remove('on');
    say.b = 0;
    return;
  }
  say.b = 1;
  m.textContent = t;
  m.classList.add('on');
  setTimeout(next, msgQ.length ? 2300 : 3400);
}
function earn(k) {
  if (S.achievements.includes(k)) return;
  const o = ACHIEVEMENTS[k];
  S.achievements.push(k);
  S.money += o.g || 0;
  save();
  newAchievements.push(o.n);
  sfx('lvl');
  say('Erfolg „' + o.n + '“: ' + (o.w ? WEAP[o.w].n + ' freigeschaltet!' : euro(o.g) + ' Prämie!'));
}

function fire(dt) {
  for (const k in p.w) {
    const L = p.w[k] - 1,
      s = WEAP[k].s[L],
      evo = L === 5;
    p.cd[k] = (p.cd[k] ?? 0.3) - dt;
    if (k === 'mugs') {
      p.spin += dt * (evo ? 3.6 : 2.9);
      for (let i = 0; i < s[0]; i++) {
        const a = p.spin + (i / s[0]) * TAU,
          x = p.x + cos(a) * s[2],
          y = p.y + sin(a) * s[2];
        near(x, y, 16, (e) => {
          if (e.cup <= 0 && hypot(e.x - x, e.y - y) < e.r + 15) {
            e.cup = 0.42;
            hit(e, s[1], k, cos(a) * 130, sin(a) * 130);
          }
        });
      }
      continue;
    }
    if (k === 'laser') {
      p.las += dt * 3.2;
      if (evo) p.lasT = 1;
      if (p.lasT > 0) {
        p.lasT -= dt;
        const R = s[2] * rangeFactor();
        for (let i = 0; i < s[0]; i++) {
          const a = p.las + (i / s[0]) * TAU,
            c = cos(a),
            q = sin(a);
          near(p.x, p.y, R, (e) => {
            if ((e.las || 0) > T) return;
            const x = e.x - p.x,
              y = e.y - p.y,
              l = x * c + y * q;
            if (l > 0 && l < R + e.r && abs(y * c - x * q) < e.r + 6) {
              e.las = T + 0.25;
              hit(e, s[1], k, c * 45, q * 45);
            }
          });
        }
      } else if (p.cd[k] <= 0) {
        p.lasT = s[3] * durationFactor();
        p.cd[k] = p.lasT + 2.4 * mulC();
      }
      continue;
    }
    if (p.cd[k] > 0) continue;
    if (k === 'stapler') {
      const e = target();
      if (!e) {
        p.cd[k] = 0.1;
        continue;
      }
      const a = atan2(e.y - p.y, e.x - p.x);
      for (let i = 0; i < s[0]; i++) {
        const b = a + (i - (s[0] - 1) / 2) * 0.13;
        shots.push({
          k: 'staple',
          src: k,
          x: p.x,
          y: p.y - 8,
          vx: cos(b) * 540,
          vy: sin(b) * 540,
          d: s[1],
          pc: s[3] + pl('clipchain'),
          t: 1.1,
          r: 7,
          rot: b + PI / 2,
          h: [],
        });
      }
      sfx('shot');
      p.cd[k] = s[2] * mulC();
    }
    if (k === 'punch') {
      const a = atan2(p.dy, p.dx);
      for (let i = 0; i < s[0]; i++) {
        const b = evo ? (i / s[0]) * TAU + p.spin : a + rnd(-0.5, 0.5),
          v = rnd(330, 500);
        shots.push({
          k: 'dot',
          c: pick(['#ffd94a', '#ff9dae', '#fff', '#9fe0d0']),
          src: k,
          x: p.x,
          y: p.y - 6,
          vx: cos(b) * v,
          vy: sin(b) * v,
          d: s[1],
          pc: evo ? 2 : 1,
          t: rnd(0.4, 0.62),
          r: 6,
          rot: 0,
          h: [],
        });
      }
      p.cd[k] = s[2] * mulC();
    }
    if (k === 'spill') {
      for (let i = 0; i < s[0]; i++) {
        const [a, b] = vis(),
          c = foes.filter((e) => abs(e.x - p.x) < min(a, 330) && abs(e.y - p.y) < min(b, 330)),
          e = c.length ? pick(c) : { x: p.x + rnd(-150, 150), y: p.y + rnd(-150, 150) };
        pools.push({
          x: e.x,
          y: e.y,
          r: s[1] * rangeFactor(),
          d: s[2],
          t: (evo ? 4 : 3.2) * durationFactor(),
          n: (evo ? 4 : 3.2) * durationFactor(),
          tick: 0,
          slow: evo,
          a: rnd(0, 6),
        });
      }
      p.cd[k] = 3 * mulC();
    }
    if (k === 'chair') {
      for (let i = 0; i < s[0]; i++) {
        const e = foes.length ? pick(foes) : null,
          a = e ? atan2(e.y - p.y, e.x - p.x) : rnd(0, TAU);
        chairs.push({
          x: p.x,
          y: p.y,
          vx: cos(a) * 390,
          vy: sin(a) * 390,
          d: s[1],
          b: s[2] + pl('clipchain'),
          evo,
          r: evo ? 38 : 22,
          t: 6,
          rot: 0,
          h: new Map(),
        });
      }
      p.cd[k] = 2.9 * mulC();
    }
    if (k === 'rubberband') {
      const c = foes
        .filter((e) => (e.x - p.x) ** 2 + (e.y - p.y) ** 2 < 230400)
        .sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - (b.x - p.x) ** 2 - (b.y - p.y) ** 2);
      if (!c.length) {
        p.cd[k] = 0.1;
        continue;
      }
      for (let i = 0; i < s[0]; i++)
        bands.push({
          x: p.x,
          y: p.y - 8,
          e: c[i % c.length],
          d: s[1],
          j: s[2] + pl('clipchain'),
          h: [],
          t: 4,
          px: p.x,
          py: p.y,
          rot: rnd(0, 6),
        });
      sfx('shot');
      p.cd[k] = s[3] * mulC();
    }
    if (k === 'plant') {
      const a0 = rnd(0, TAU);
      for (let i = 0; i < s[0]; i++) {
        const a = a0 + (i / s[0]) * TAU,
          w = evo ? rnd(85, 120) : rnd(50, 85),
          q = {
            x: p.x + cos(a) * w,
            y: p.y + sin(a) * w,
            r: 14,
            R: s[2] * rangeFactor(),
            d: s[1],
            t: s[3] * durationFactor(),
            tick: rnd(0.1, 0.5),
            evo,
            bite: 0,
            born: T,
          };
        solid(q);
        plants.push(q);
      }
      p.cd[k] = s[3] * 0.75 * mulC();
    }
    if (k === 'mail') {
      waves.push({ x: p.x, y: p.y, R: s[0] * rangeFactor(), r: 10, d: s[1], h: new Set() });
      p.cd[k] = s[2] * mulC();
    }
  }
}

function brain(e, dt) {
  const dx = p.x - e.x,
    dy = p.y - e.y,
    d = hypot(dx, dy) || 1;
  let a = atan2(dy, dx),
    v = e.v;
  e.act -= dt;
  e.t += dt;
  if (e.k === 'phone') {
    if (d < 220) v = d < 150 ? -v * 0.7 : 0;
    if (e.act <= 0 && d < 420) {
      e.act = 3.2;
      shoot('ring', e.x, e.y - 10, a, 165, 9);
    }
  }
  if (e.k === 'mail') a += sin(e.t * 4) * 0.5;
  if (e.k === 'consultant') {
    if (d < 210) v = d < 150 ? -v * 0.7 : 0;
    near(e.x, e.y, 150, (o) => {
      if (o !== e && !o.f.boss && hypot(o.x - e.x, o.y - e.y) < 150) o.haste = 0.2;
    });
  }
  if (e.k === 'chatterbox') {
    if (d < 62) v = 0;
    if (d < 130) {
      p.slow = 0.12;
      if (!(e.sayT > 0)) {
        e.say = pick(CHATTER);
        e.sayT = 2.4;
      }
    }
  }
  if (e.haste > 0) {
    e.haste -= dt;
    v *= 1.35;
  }
  if (!e.f.boss) {
    if (ev?.k === 'fire') {
      e.pt -= dt;
      if (e.pt <= 0) {
        e.pt = rnd(0.7, 1.5);
        e.pan = rnd(0, TAU);
      }
      a = e.pan;
      v = e.v * 1.5;
    } else if (ev?.k === 'dark') v *= 0.88;
    if (cake && e.lure) {
      const x = cake.x - e.x,
        y = cake.y - e.y,
        q = hypot(x, y);
      if (q < 750) {
        a = atan2(y, x);
        v = q < 50 ? 0 : e.v;
      }
    }
  }
  if (e.k === 'printer' && e.act <= 0) {
    e.n++;
    const r = e.n % 3 === 0,
      n = r ? 16 : 7;
    for (let i = 0; i < n; i++)
      shoot('sheet', e.x, e.y, r ? (i / n) * TAU : a + (i - 3) * 0.19, r ? 145 : 195, 9);
    e.act = 2.3;
  }
  if (e.k === 'update') {
    e.load = (e.load || 0) + dt / 9;
    if (e.load >= 1) {
      e.load = 0;
      e.act = 2.2;
      shake = max(shake, 10);
      sfx('boom');
      e.say = 'Neustart!';
      e.sayT = 1.6;
      for (let i = 0; i < 26; i++) shoot('popup', e.x, e.y, (i / 26) * TAU, i % 2 ? 150 : 205, 14);
      for (let i = 0; i < 5; i++) spawn('error', e.x + rnd(-70, 70), e.y + rnd(-40, 40));
    } else if (e.act <= 0) {
      e.n++;
      const m = e.n % 3;
      if (m === 1)
        for (let i = 0; i < 7; i++) shoot('popup', e.x, e.y, a + (i - 3) * 0.21, 215, 13);
      else if (m === 2)
        for (let i = 0; i < 6; i++) spawn('error', e.x + rnd(-80, 80), e.y + rnd(-40, 40));
      else
        for (let i = 0; i < 3; i++)
          for (let j = -1; j < 2; j++)
            shoot(
              'popup',
              e.x + cos(a) * i * 26,
              e.y + sin(a) * i * 26,
              a + j * 0.5,
              240 - i * 25,
              13,
            );
      e.act = 2.4;
    }
  }
  if ((e.k === 'meeting' || e.k === 'manager') && e.tele <= 0 && e.dash <= 0 && e.act <= 0) {
    e.n++;
    const m = e.n % 3;
    if (m === 1) {
      e.tele = 0.75;
      e.ang = a;
    } else if (e.k === 'meeting') {
      for (let i = 0; i < (m ? 6 : 4); i++)
        spawn(m ? 'mini' : 'cal', e.x + rnd(-70, 70), e.y + rnd(-40, 40));
    } else {
      if (m === 2)
        for (let i = 0; i < 9; i++) shoot('briefcase', e.x, e.y, a + (i - 4) * 0.2, 225, 13);
      else for (let i = 0; i < 20; i++) shoot('briefcase', e.x, e.y, (i / 20) * TAU + e.n, 160, 13);
      e.say = pick(TALK);
      e.sayT = 2.4;
    }
    e.act = 2.5;
  }
  if (e.sayT > 0) e.sayT -= dt;
  if (e.tele > 0) {
    e.tele -= dt;
    v = 0;
    if (e.tele <= 0) e.dash = 0.62;
  }
  if (e.dash > 0) {
    e.dash -= dt;
    a = e.ang;
    v = 520;
  }
  if (e.turn > 0) {
    e.turn -= dt;
    if (e.detour == null) a += e.side * 1.25;
    else if (abs(e.detour - e.x) < 6) {
      e.turn = 0;
      e.detour = null;
    } else a = e.detour > e.x ? 0 : PI;
  } else e.detour = null;
  if (e.slow > 0) {
    e.slow -= dt;
    v *= 0.45;
  }
  e.x += (cos(a) * v + e.kx) * dt;
  e.y += (sin(a) * v + e.ky) * dt;
  const q = max(0, 1 - dt * 7);
  e.kx *= q;
  e.ky *= q;
  e.fl -= dt;
  e.cup -= dt;
  if (!e.f.boss)
    near(e.x, e.y, e.r - 30, (o) => {
      if (o === e || o.f.boss) return;
      const x = e.x - o.x,
        y = e.y - o.y,
        m = (e.r + o.r) * 0.82,
        l = x * x + y * y;
      if (l < m * m && l > 0.01) {
        const s = sqrt(l),
          u = (m - s) * 0.22;
        e.x += (x / s) * u;
        e.y += (y / s) * u;
      }
    });
  if (!e.f.fly && !e.f.boss) {
    const q = solid(e);
    if (q && e.turn <= 0) {
      if (q.k !== 'rack') e.turn = 0.45;
      else if (abs(e.x - q.x) < q.w) {
        const m = q.y - q.h / 2;
        if (e.y > m !== p.y > m) {
          const l = q.x - q.w - e.r - 7,
            u = q.x + q.w + e.r + 7;
          e.detour = abs(e.x - l) + abs(p.x - l) < abs(e.x - u) + abs(p.x - u) ? l : u;
          e.turn = 4;
        }
      } else if (e.y < q.y && e.y > q.y - q.h) e.turn = 0.45;
    }
  }
  if (d < e.r + p.r - 2) hurt(e.f.dm * (1 + T / 600));
  const [A, B] = vis();
  if (abs(dx) > A + 260 || abs(dy) > B + 260) [e.x, e.y] = rim();
}

const bossAt = (m) => BOSSES[m] || (m > 8 && m % 2 === 0);
function event(k) {
  if (!k) {
    const q = floor(T / 60) + 1;
    if ((bossAt(q) && q * 60 - T < 20) || (boss && T - boss.born < boss.calm)) {
      evT = 4;
      return;
    }
    if (!bag.length) {
      /* gezogen wird von hinten: Kuchen kommt in der Hälfte der Fälle zuerst, das hält den Vormittag fair */
      bag = eventRandom() < 0.5 ? ['fire', 'dark'] : ['dark', 'fire'];
      const q = eventRandom();
      bag.splice(q < 0.5 ? 2 : q < 0.75 ? 1 : 0, 0, 'cake');
    }
    /* im Bosskampf bleibt das Licht an, damit seine Angriffe sichtbar sind */
    let i = bag.length - 1;
    while (i >= 0 && boss && bag[i] === 'dark') i--;
    if (i < 0) {
      bag = [...bag, 'fire', 'cake'];
      evT = 1;
      return;
    }
    k = bag.splice(i, 1)[0];
  }
  const o = EVENT[k];
  evT = 55 + 20 * eventRandom();
  say(o.s);
  if (k === 'cake') {
    const q = { r: 60 };
    let n = 0;
    do {
      const a = rnd(0, TAU),
        d = rnd(250, 360);
      q.x = p.x + cos(a) * d;
      q.y = p.y + sin(a) * d;
    } while (solid(q) && n++ < 12);
    cake = { x: q.x, y: q.y, hp: 60, t: o.t };
    sfx('party');
  } else {
    ev = { k, t: o.t, n: o.t, beep: 0, hits: p.hits };
    if (k === 'dark') sfx('power');
  }
}
function events(dt) {
  evT -= dt;
  if (evT <= 0 && !ev && !cake) event();
  if (ev) {
    if (ev.k === 'fire' && (ev.beep -= dt) <= 0) {
      ev.beep = 1.5;
      sfx('siren');
    }
    if ((ev.t -= dt) <= 0) {
      if (ev.k === 'fire' && ev.hits === p.hits) earn('smokebreak');
      ev = null;
    }
  }
  if (cake) {
    let n = 0;
    near(cake.x, cake.y, 20, (e) => {
      if (!e.f.boss && hypot(e.x - cake.x, e.y - cake.y) < 75) n++;
    });
    cake.hp -= min(4, n * 0.5) * dt;
    if (n) cake.foe = 1;
    if (p.hp < p.mh && hypot(p.x - cake.x, p.y - cake.y) < 95) {
      const h = min(8 * dt, p.mh - p.hp, max(0, cake.hp));
      p.hp += h;
      cake.hp -= h;
      cake.eaten = (cake.eaten || 0) + h;
      if (!cake.foe && cake.eaten >= 30) earn('cake');
      cake.heal = (cake.heal || 0) + h;
      if (cake.heal >= 4) {
        cake.heal -= 4;
        txt(p.x, p.y - 44, '+4', '#a8f0a0', 20);
        sfx('get');
      }
    }
    if ((cake.t -= dt) <= 0 || cake.hp <= 0) {
      burst(cake.x, cake.y - 30, 24, ['#ff9dae', '#fff', '#ffd94a']);
      cake = null;
    }
  }
}

function updateCables() {
  const cx = floor(p.x / CS + 0.5),
    cy = floor(p.y / CS + 0.5);
  for (let i = -2; i < 3; i++)
    for (let j = -2; j < 3; j++)
      for (const q of props(cx + i, cy + j).cables || []) {
        if (cableState(q) < 2) continue;
        if (abs(p.x - q.x) < p.r + 4 && p.y > q.y1 && p.y < q.y2) hurt(6);
        if (state !== 'play') return;
        near(q.x, (q.y1 + q.y2) / 2, 95, (e) => {
          if (
            !e.f.fly &&
            !e.f.boss &&
            !((e.shockedUntil || 0) > T) &&
            abs(e.x - q.x) < e.r + 4 &&
            e.y > q.y1 &&
            e.y < q.y2
          ) {
            e.shockedUntil = T + 0.4;
            hit(e, 16, 'cable');
          }
        });
      }
}
function update(dt) {
  T += dt;
  if (winT > 0 && (winT -= dt) <= 0) {
    finish(true);
    return;
  }
  const m = floor(T / 60);
  if (m !== hour) {
    hour = m;
    if (m === 3) earn('noon');
    const d = DAY[m];
    if (d) say(PLACES[place].say?.[m] || d[0]);
    else if (m > 8) say('Überstunden: ' + clock(T) + ' Uhr. Niemand dankt es dir.');
    const b = BOSSES[m] || (m > 8 && m % 2 === 0 ? pick(['printer', 'meeting', 'manager']) : 0);
    if (b) {
      boss = spawn(b === 'manager' && place === 'server' ? 'update' : b);
      sfx('boss');
      shake = 8;
    }
  }
  /* Nachschub */
  const kinds = DAY[min(m, 8)][1],
    want = min(200, 15 + T * 0.3) * day.count;
  spawnT -= dt;
  if (spawnT <= 0) {
    spawnT = max(0.16, 0.62 - T * 0.0011);
    if (foes.length < want) for (let i = 0; i < 1 + floor(T / 110); i++) spawn(pick(kinds));
    else if (foes.length < want * 1.35) spawn(pick(kinds));
  }
  rushT -= dt;
  if (rushT <= 0) {
    rushT = max(22, 40 - m * 2);
    const [a, b] = vis(),
      n = 12 + m * 4;
    if (random() < 0.5 || m < 1)
      for (let i = 0; i < n; i++) {
        const w = (i / n) * TAU,
          R = max(a, b) * 0.95 + 30;
        spawn('note', p.x + cos(w) * R, p.y + sin(w) * R);
      }
    else {
      const s = random() < 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++)
        spawn('mail', p.x + s * (a + 50 + rnd(0, 90)), p.y + rnd(-b, b) * 0.6);
    }
  }
  /* Spieler */
  const [ix, iy] = input(),
    l = hypot(ix, iy);
  if (l > 0.12) {
    const s = min(1, l),
      v = p.v * (1 + 0.08 * pl('sneakers')) * (p.slow > 0 ? 0.64 : 1);
    p.dx = ix / l;
    p.dy = iy / l;
    p.x += p.dx * v * s * dt;
    p.y += p.dy * v * s * dt;
    p.walk += dt * 11;
    if (abs(ix) > 0.1) p.fx = ix < 0 ? -1 : 1;
  } else p.walk = 0;
  solid(p);
  p.inv -= dt;
  p.hurt -= dt;
  p.slow -= dt;
  p.hp = min(p.mh, p.hp + (0.15 + 0.5 * pl('fruit')) * dt);
  regrid();
  events(dt);
  if (place === 'server') {
    updateCables();
    if (state !== 'play') return;
  }
  fire(dt);
  for (let i = 0, n = foes.length; i < n; i++)
    if (!foes[i].dead) {
      brain(foes[i], dt);
      if (state !== 'play') return;
    }
  for (const s of shots) {
    s.t -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.k === 'dot') {
      s.vx *= 1 - dt * 2;
      s.vy *= 1 - dt * 2;
    }
    near(s.x, s.y, s.r, (e) => {
      if (s.h.includes(e)) return;
      if (hypot(e.x - s.x, e.y - s.y) < e.r + s.r) {
        s.h.push(e);
        const q = hypot(s.vx, s.vy) || 1;
        hit(e, s.d, s.src, (s.vx / q) * 75, (s.vy / q) * 75);
        if (s.pc-- <= 0) {
          s.t = 0;
          return false;
        }
      }
    });
  }
  for (const c of chairs) {
    c.t -= dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += dt * 3 * (c.vx < 0 ? -1 : 1);
    const [a, b] = vis();
    if (c.b > 0) {
      if (abs(c.x - p.x) > a - 20 && (c.x - p.x) * c.vx > 0) {
        c.vx *= -1;
        c.b--;
        c.h.clear();
      }
      if (abs(c.y - p.y) > b - 20 && (c.y - p.y) * c.vy > 0) {
        c.vy *= -1;
        c.b--;
        c.h.clear();
      }
    } else if (abs(c.x - p.x) > a + 60 || abs(c.y - p.y) > b + 60) c.t = 0;
    near(c.x, c.y, c.r, (e) => {
      if (c.h.has(e) && c.h.get(e) > T) return;
      if (hypot(e.x - c.x, e.y - c.y) < e.r + c.r) {
        c.h.set(e, T + 0.6);
        hit(e, c.d, 'chair', c.vx * 0.6, c.vy * 0.6);
      }
    });
  }
  for (const o of bands) {
    o.t -= dt;
    o.px = o.x;
    o.py = o.y;
    o.rot += dt * 14;
    const retarget = () => {
      let b = null,
        d = 52900;
      near(o.x, o.y, 230, (e) => {
        const q = (e.x - o.x) ** 2 + (e.y - o.y) ** 2;
        if (q < d && !o.h.includes(e)) {
          d = q;
          b = e;
        }
      });
      o.e = b;
      if (!b) o.t = 0;
    };
    if (o.e.dead) retarget();
    if (!o.e) continue;
    const x = o.e.x - o.x,
      y = o.e.y - o.y,
      d = hypot(x, y) || 1,
      m = 620 * dt;
    if (d < o.e.r + m) {
      const e = o.e;
      o.x = e.x;
      o.y = e.y;
      o.h.push(e);
      if (o.h.length > 3) o.h.shift();
      hit(e, o.d, 'rubberband', (x / d) * 70, (y / d) * 70);
      if (--o.j <= 0) o.t = 0;
      else retarget();
    } else {
      o.x += (x / d) * m;
      o.y += (y / d) * m;
    }
  }
  for (const o of plants) {
    o.t -= dt;
    o.tick -= dt;
    o.bite -= dt;
    if (o.tick <= 0) {
      const c = [];
      near(o.x, o.y, o.R, (e) => {
        const d = hypot(e.x - o.x, e.y - o.y);
        if (d < o.R + e.r) c.push([d, e]);
      });
      if (c.length) {
        c.sort((a, b) => a[0] - b[0]);
        o.tick = 0.65;
        o.bite = 0.16;
        o.b = [];
        for (const [d, e] of c.slice(0, o.evo ? 5 : 3)) {
          o.b.push([e.x, e.y]);
          hit(e, o.d, 'plant', ((o.x - e.x) / (d || 1)) * 30, ((o.y - e.y) / (d || 1)) * 30);
        }
      } else o.tick = 0.12;
    }
  }
  for (const o of pools) {
    o.t -= dt;
    o.tick -= dt;
    if (o.tick <= 0) {
      o.tick = 0.35;
      near(o.x, o.y, o.r, (e) => {
        if (hypot(e.x - o.x, (e.y + e.r * 0.6 - o.y) * 1.5) < o.r + e.r * 0.4) {
          if (o.slow) e.slow = 0.5;
          hit(e, o.d * 0.35, 'spill');
        }
      });
    }
  }
  for (const w of waves) {
    w.r += dt * 430;
    w.x = p.x;
    w.y = p.y;
    near(w.x, w.y, w.r, (e) => {
      const d = hypot(e.x - w.x, e.y - w.y);
      if (!w.h.has(e) && d < w.r + e.r) {
        w.h.add(e);
        hit(e, w.d, 'mail', ((e.x - w.x) / d) * 330, ((e.y - w.y) / d) * 330);
      }
    });
  }
  for (const b of bad) {
    b.t -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += dt * 4;
    if (hypot(b.x - p.x, b.y - p.y) < p.r + 7) {
      b.t = 0;
      hurt(b.dm);
      if (state !== 'play') return;
    }
  }
  const pr = 62 * (1 + 0.3 * pl('magnet')) * (character.mag || 1);
  let lvl = false,
    mail = false;
  for (const q of gems) {
    q.t += dt;
    const dx = p.x - q.x,
      dy = p.y - q.y,
      d = hypot(dx, dy) || 1;
    if (d < pr) q.go = max(q.go, 120);
    if (q.go) {
      q.go += dt * 900;
      q.x += (dx / d) * min(d, q.go * dt);
      q.y += (dy / d) * min(d, q.go * dt);
    }
    if (d < 20) {
      q.dead = 1;
      if (q.v) {
        sfx('get');
        p.xp += q.v * (1 + 0.06 * pl('magnet'));
      } else if (q.k === 'bread') {
        p.hp = min(p.mh, p.hp + 35);
        txt(p.x, p.y - 44, '+35', '#a8f0a0', 22);
        sfx('get');
      } else if (q.k === 'magnet') {
        for (const o of gems) if (o.v) o.go = 300;
        sfx('lvl');
      } else if (q.k === 'parcel') mail = true;
    }
  }
  for (const b of bits) {
    b.t -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 260 * dt;
    b.r += dt * 8;
  }
  for (const t of texts) {
    t.t -= dt;
    t.y -= 38 * dt;
  }
  foes = foes.filter((e) => !e.dead);
  shots = shots.filter((s) => s.t > 0);
  chairs = chairs.filter((s) => s.t > 0);
  pools = pools.filter((s) => s.t > 0);
  bands = bands.filter((s) => s.t > 0);
  plants = plants.filter((s) => s.t > 0);
  waves = waves.filter((w) => w.r < w.R);
  bad = bad.filter((b) => b.t > 0);
  gems = gems.filter((q) => !q.dead);
  bits = bits.filter((b) => b.t > 0);
  texts = texts.filter((t) => t.t > 0);
  shake = max(0, shake - dt * 30);
  if (mail) {
    offer('Hauspost für dich');
    return;
  }
  if (p.xp >= p.need) {
    p.xp -= p.need;
    p.lv++;
    if (p.lv === 20) earn('greenthumb');
    p.need = floor(5 + p.lv * 3 + p.lv * p.lv * 0.5);
    p.hp = min(p.mh, p.hp + 4);
    offer('Level ' + p.lv + ': Such dir was aus');
  }
}

/* ---------- Auswahl ---------- */
let deal = [],
  lockT = 0;
function options() {
  const available = (o) => dailyRun || isUnlocked(o),
    z = dailyRun ? seededRandom(dailyRun.d + 'offers' + offerCount + '-' + rerollCount) : random;
  const o = [],
    nw = Object.keys(p.w).length,
    np = Object.keys(p.p).length,
    qw =
      max(1, 6 - nw) /
      max(1, Object.keys(WEAP).filter((k) => !p.w[k] && available(WEAP[k])).length),
    qp =
      max(1, 6 - np) / max(1, Object.keys(PASS).filter((k) => !pl(k) && available(PASS[k])).length);
  for (const k in WEAP) {
    const l = p.w[k] || 0,
      w = WEAP[k];
    if (!l) {
      if (nw < 4 && available(w)) o.push({ k, w: (nw < 2 ? 2.2 : 1.1) * qw, t: 'Neue Waffe' });
    } else if (l < 5) o.push({ k, w: 1.5, t: 'Stufe ' + (l + 1) });
    else if (l === 5 && pl(w.mate)) o.push({ k, w: 50, evo: 1, t: 'Beförderung!' });
  }
  for (const k in PASS) {
    const l = pl(k);
    if (!l ? np < 4 && available(PASS[k]) : l < 5)
      o.push({ k, ps: 1, w: l ? 0.9 : qp, t: l ? 'Stufe ' + (l + 1) : 'Neue Ausstattung' });
  }
  const r = [];
  while (r.length < 3 && o.length) {
    let s = z() * o.reduce((a, b) => a + b.w, 0),
      i = 0;
    while ((s -= o[i].w) > 0 && i < o.length - 1) i++;
    r.push(o.splice(i, 1)[0]);
  }
  if (r.length < 3) r.push({ k: 'bread', x: 1, t: 'Sofort' });
  return r;
}
function offer(h) {
  $('lvh').textContent = h;
  sfx('lvl');
  offerCount++;
  rerollCount = 0;
  deal = options();
  paint();
  show('level');
  lockT = performance.now() + 350;
  $('cards').firstChild.focus({ preventScroll: true });
}
function paint() {
  $('cards').innerHTML = deal
    .map((o, i) => {
      const w = WEAP[o.k],
        q = PASS[o.k];
      let n, ic, d;
      if (o.x) {
        n = 'Butterbrot';
        ic = 'bread';
        d = 'Heilt 40 Leben.';
      } else if (q) {
        n = q.n;
        ic = q.i;
        d = q.d;
        const f = Object.entries(WEAP).find((a) => a[1].mate === o.k);
        if (!pl(o.k) && p.w[f[0]]) d += ' Nötig, um „' + f[1].n + '“ zu befördern.';
      } else {
        const l = p.w[o.k] || 0;
        n = o.evo ? w.evo : w.n;
        ic = o.evo ? EI[o.k] || w.i : w.i;
        d = w.d[l];
        if (l === 4 && !pl(w.mate)) d += ' Danach mit „' + PASS[w.mate].n + '“ beförderbar.';
      }
      return `<button data-i="${i}" class="${o.evo ? 'evo' : ''}"><img src="${icon(ic)}" alt=""><strong>${n}</strong><em>${o.t}</em><span>${d}</span></button>`;
    })
    .join('');
  $('reroll').textContent = 'Neu mischen (' + rolls + ' übrig)';
  $('reroll').disabled = !rolls;
}
function choose(i) {
  const o = deal[i];
  if (state !== 'level' || !o || performance.now() < lockT) return;
  if (o.x) p.hp = min(p.mh, p.hp + 40);
  else if (o.ps) {
    p.p[o.k] = pl(o.k) + 1;
    if (o.k === 'thickskin') {
      p.mh += 20;
      p.hp += 20;
    }
  } else p.w[o.k] = (p.w[o.k] || 0) + 1;
  if (o.evo) {
    shake = 10;
    say(WEAP[o.k].n + ' wurde befördert: ' + WEAP[o.k].evo + '!');
    earn('promoted');
    if (Object.values(p.w).filter((l) => l > 5).length > 2) earn('triple');
  }
  p.inv = max(p.inv, 0.5);
  slots();
  show('play');
}
function slots() {
  $('slots').innerHTML =
    Object.keys(p.w)
      .map((k) => {
        const e = p.w[k] > 5,
          i = e ? EI[k] || WEAP[k].i : WEAP[k].i;
        return `<div class="${e ? 'evo' : ''}"><img src="${icon(i)}" alt="${WEAP[k].n}"><b>${e ? '★' : p.w[k]}</b></div>`;
      })
      .join('') +
    Object.keys(p.p)
      .map((k) => `<div><img src="${icon(PASS[k].i)}" alt="${PASS[k].n}"><b>${p.p[k]}</b></div>`)
      .join('');
}
/* Gesamtlohn der Runde, bereits Ausgezahltes wird abgezogen, damit Überstunden nicht doppelt zählen */
const wage = () =>
  Math.round(
    (T / 6 + kills / 40 + bonus + (won ? 150 : 0)) *
      day.money *
      PLACES[place].money *
      (1 + 0.1 * shop('raise')),
  );
function labels() {
  for (const b of document.querySelectorAll('.toshop'))
    b.textContent = 'Personalbüro (' + euro(S.money) + ')';
  $('today').textContent =
    CHARACTERS[S.character].n +
    ', ' +
    (S.place === 'server' ? 'Serverraum, ' : '') +
    DAY_TYPES[S.day].n;
}
function finish(win) {
  if (win) won = true;
  const plus = max(0, wage() - paid);
  paid += plus;
  S.money += plus;
  const ti = DAY_TYPES.indexOf(day),
    unlocksDay = win && ti === S.maxDay && ti < DAY_TYPES.length - 1;
  if (unlocksDay) S.maxDay++;
  if (win && ti === 2) earn('quarter');
  if (win && place === 'office') {
    earn('manager');
    if (Object.keys(p.w).length < 3) earn('worktorule');
    if (!S.winners.includes(p.k)) S.winners.push(p.k);
    if (S.winners.length === Object.keys(CHARACTERS).length) earn('team');
  }
  save();
  show('end');
  $('edge').className = '';
  sfx(win ? 'win' : 'boom');
  $('eh').textContent = win
    ? 'Endlich Feierabend!'
    : T > 480
      ? 'Burnout nach Dienstschluss'
      : 'Burnout um ' + clock(T) + ' Uhr';
  $('ep').textContent = win
    ? (place === 'server'
        ? 'Das Update ist abgebrochen und du bist frei.'
        : 'Der Chef ist sprachlos und du bist frei.') +
      ' Bis morgen, neun Uhr.' +
      (unlocksDay ? ' Neu freigeschaltet: ' + DAY_TYPES[S.maxDay].n + '.' : '')
    : pick([
        'Die Personalabteilung wünscht gute Besserung.',
        'Deine Zimmerpflanze übernimmt vorerst.',
        'Der Drucker hat gewonnen. Wie immer.',
      ]);
  const nb = !best || (win && !best.won) || ((win === !!best.won || win) && T > best.t);
  if (!dailyRun && nb && !(best && best.won && !win)) {
    best = { t: T, k: kills, won: win || !!(best && best.won) };
    try {
      localStorage.setItem('cubicle-survivors-best', JSON.stringify(best));
    } catch (e) {}
  }
  showBest();
  $('es').innerHTML = [
    ['Gehalt', '+' + euro(plus)],
    ['Arbeitstag', day.n + (place === 'server' ? ', Serverraum' : '')],
    ['Uhrzeit', clock(T) + ' Uhr'],
    ['Erledigte Vorgänge', kills],
    ['Level', p.lv],
    ...(newAchievements.length ? [['Neue Erfolge', newAchievements.join(', ')]] : []),
  ]
    .map((a) => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`)
    .join('');
  const r = Object.entries(dealt)
      .filter((a) => WEAP[a[0]])
      .sort((a, b) => b[1] - a[1]),
    mx = r[0]?.[1] || 1;
  $('bars').innerHTML = r
    .map(
      ([k, v]) =>
        `<div class="bar"><span>${WEAP[k].n}</span><i style="width:${(v / mx) * 100}%"></i><b>${v > 9999 ? Math.round(v / 1000) + ' Tsd.' : Math.round(v)}</b></div>`,
    )
    .join('');
  $('more').hidden = !win || !!dailyRun;
  $('again').textContent = dailyRun ? 'Noch ein Versuch' : 'Neuer Arbeitstag';
  if (dailyRun) recordDaily(win);
  updateShare(!!dailyRun);
  $('again').focus({ preventScroll: true });
}

/* ---------- Tägliche Schicht ---------- */
const formatNumber = (n) => n.toLocaleString('de-DE');
function recordDaily(win) {
  const q = dailyRun,
    points =
      floor(min(T, 480)) * 10 +
      kills +
      bonus * 10 +
      (win ? 2000 + max(0, floor((720 - T) * 10)) : 0),
    previous = S.shift?.d === q.d ? S.shift : null,
    n = (previous?.n || 0) + 1;
  let z = '';
  for (let i = 0; i < 8; i++) z += T >= (i + 1) * 60 ? '🟩' : T >= i * 60 ? '🟥' : '⬜';
  z += win ? '🏆' : T >= 480 ? '🟥' : '⬜';
  const text =
    'Cubicle Survivors, tägliche Schicht ' +
    q.date +
    '\n' +
    CHARACTERS[q.character].n +
    ', ' +
    PLACES[q.place].n +
    ', ' +
    DAY_TYPES[q.day].n +
    '\n' +
    z +
    '\n' +
    (win ? 'Feierabend' : 'Burnout') +
    ' um ' +
    clock(T) +
    ' Uhr, ' +
    formatNumber(kills) +
    ' erledigt\n' +
    formatNumber(points) +
    ' Punkte im ' +
    n +
    '. Versuch';
  const improved = !previous || points > previous.p;
  S.shift = { d: q.d, p: improved ? points : previous.p, text: improved ? text : previous.text, n };
  save();
  $('es').insertAdjacentHTML(
    'beforeend',
    '<div><dt>Punkte</dt><dd>' +
      formatNumber(points) +
      '</dd></div><div><dt>Tagesbestwert</dt><dd>' +
      formatNumber(S.shift.p) +
      '</dd></div>',
  );
}
function updateShare(visible) {
  for (const b of document.querySelectorAll('.share')) {
    b.hidden = !visible;
    if (visible) b.firstElementChild.value = S.shift.text;
  }
}
function daily() {
  today = dailyShift();
  const o = CHARACTERS[today.character],
    played = S.shift?.d === today.d,
    b = $('dchar').firstElementChild;
  b.src = icon(today.character);
  b.style.background = o.c;
  $('dl').innerHTML = [
    ['Datum', today.date],
    ['Figur', o.n],
    ['Arbeitsplatz', PLACES[today.place].n],
    ['Arbeitstag', DAY_TYPES[today.day].n],
    ['Dein Bestwert heute', played ? formatNumber(S.shift.p) + ' Punkte' : 'noch keiner'],
  ]
    .map((a) => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`)
    .join('');
  $('dstart').textContent = played ? 'Noch ein Versuch' : 'Schicht antreten';
  updateShare(played);
  show('daily');
  $('daily').scrollTop = 0;
}
for (const b of document.querySelectorAll('.todaily')) b.onclick = daily;
$('dstart').onclick = () => {
  audio();
  reset(today);
};
$('dback').onclick = () => show('title');
for (const b of document.querySelectorAll('.share button'))
  b.onclick = async () => {
    const t = b.previousElementSibling;
    let ok = false;
    try {
      await navigator.clipboard.writeText(t.value);
      ok = true;
    } catch (e) {
      t.focus();
      t.select();
      try {
        ok = document.execCommand('copy');
      } catch (_) {}
    }
    b.textContent = ok ? 'Kopiert' : 'Text ist markiert, bitte selbst kopieren';
    setTimeout(() => (b.textContent = 'Ergebnis kopieren'), 2200);
  };

/* ---------- Personalbüro ---------- */
function office() {
  $('balance').textContent = euro(S.money);
  $('people').innerHTML = Object.entries(CHARACTERS)
    .map(([k, o]) => {
      const owned = S.owned.includes(k),
        active = S.character === k;
      return `<button id="character-${k}" data-k="${k}" aria-pressed="${active}" style="--c:${o.c}"><img src="${icon(k)}" alt=""><strong>${o.n}</strong><span>${o.d}</span><em>${active ? 'Heute im Dienst' : owned ? 'Auswählen' : S.money >= o.price ? 'Einstellen für ' + euro(o.price) : 'Kostet ' + euro(o.price)}</em></button>`;
    })
    .join('');
  $('places').innerHTML = Object.entries(PLACES)
    .map(
      ([k, o]) =>
        `<button id="place-${k}" data-k="${k}" aria-pressed="${S.place === k}" ${isUnlocked(o) ? '' : 'disabled'}><strong>${o.n}</strong><span>${isUnlocked(o) ? o.d : 'Erst den Chef besiegen.'}</span><em>${o.money === 1 ? 'Normales Gehalt' : Math.round(o.money * 100 - 100) + ' % mehr Gehalt'}</em></button>`,
    )
    .join('');
  $('days').innerHTML = DAY_TYPES.map(
    (o, i) =>
      `<button id="day-${i}" data-i="${i}" aria-pressed="${S.day === i}" ${i > S.maxDay ? 'disabled' : ''}><strong>${o.n}</strong><span>${i > S.maxDay ? 'Erst „' + DAY_TYPES[i - 1].n + '“ überstehen.' : o.d}</span><em>${o.money === 1 ? 'Normales Gehalt' : Math.round(o.money * 100 - 100) + ' % mehr Gehalt'}</em></button>`,
  ).join('');
  $('upgrades').innerHTML = Object.entries(UPGRADES)
    .map(([k, o]) => {
      const l = upgradeLevel(k),
        p = o.p[l];
      return `<div><img src="${icon(o.i)}" alt=""><div><strong>${o.n}</strong><span>${o.d}${o.p.length > 1 ? ' pro Stufe' : ''}</span><div class="pips" role="img" aria-label="Stufe ${l} von ${o.p.length}">${o.p.map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div><button id="buy-${k}" data-k="${k}" aria-label="${o.n} kaufen" ${p === undefined || S.money < p ? 'disabled' : ''}>${p === undefined ? 'Voll' : euro(p)}</button></div>`;
    })
    .join('');
  $('achievementsTitle').textContent =
    'Erfolge (' + S.achievements.length + ' von ' + Object.keys(ACHIEVEMENTS).length + ')';
  $('achievements').innerHTML = Object.entries(ACHIEVEMENTS)
    .map(([k, o]) => {
      const done = S.achievements.includes(k);
      return `<div class="${done ? 'done' : ''}"><img src="${icon(o.w ? WEAP[o.w].i : 'money')}" alt=""><div><strong>${o.n}</strong><span>${o.d}</span><span><b>${done ? 'Geschafft: ' : 'Belohnung: '}${o.w ? WEAP[o.w].n + ' mit ' + PASS[WEAP[o.w].mate].n : euro(o.g)}</b></span></div></div>`;
    })
    .join('');
}
const redo = (id) => {
  save();
  office();
  const b = $(id);
  if (b && !b.disabled) b.focus({ preventScroll: true });
};
$('people').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.k,
    o = CHARACTERS[k];
  if (!S.owned.includes(k)) {
    if (S.money < o.price) {
      $('balance').animate?.(
        calm
          ? []
          : [
              { transform: 'translateX(-6px)' },
              { transform: 'translateX(6px)' },
              { transform: 'none' },
            ],
        { duration: 90, iterations: 3 },
      );
      return;
    }
    S.money -= o.price;
    S.owned.push(k);
    audio();
    sfx('lvl');
  }
  S.character = k;
  redo(b.id);
};
$('days').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  S.day = +b.dataset.i;
  redo(b.id);
};
$('places').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  S.place = b.dataset.k;
  redo(b.id);
};
$('upgrades').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const k = b.dataset.k,
    c = UPGRADES[k].p[upgradeLevel(k)];
  if (c === undefined || S.money < c) return;
  S.money -= c;
  S.upgrades[k] = upgradeLevel(k) + 1;
  audio();
  sfx('lvl');
  redo(b.id);
};
for (const b of document.querySelectorAll('.toshop'))
  b.onclick = () => {
    office();
    show('shop');
    $('shop').scrollTop = 0;
  };
$('back').onclick = () => show('title');

/* ---------- Eingabe ---------- */
const keys = {};
let stick = null;
function input() {
  let x = 0,
    y = 0;
  if (keys.KeyA || keys.ArrowLeft) x--;
  if (keys.KeyD || keys.ArrowRight) x++;
  if (keys.KeyW || keys.ArrowUp) y--;
  if (keys.KeyS || keys.ArrowDown) y++;
  if (bot) return bot();
  if (stick && !x && !y) return [stick.dx, stick.dy];
  return [x, y];
}
let bot = null;
const toggle = () => {
  if (state === 'play') {
    show('pause');
    $('resume').focus({ preventScroll: true });
  } else if (state === 'pause') show('play');
};
const sound = () => {
  mute = !mute;
  audio();
  if (out) out.gain.value = mute ? 0 : 0.5;
  $('waves').style.opacity = mute ? 0 : 1;
  try {
    localStorage.setItem('cubicle-survivors-sound', mute ? '0' : '1');
  } catch (e) {}
};
$('waves').style.opacity = mute ? 0 : 1;
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (/^Arrow|Space/.test(e.code) && state === 'play') e.preventDefault();
  if (e.repeat) {
    if (state === 'level') e.preventDefault();
    return;
  }
  if (e.code === 'Escape' && (state === 'shop' || state === 'daily')) show('title');
  else if (e.code === 'Escape' || e.code === 'KeyP') toggle();
  if (e.code === 'KeyM') sound();
  if (state === 'level') {
    const n = +e.key;
    if (n > 0 && n < 4) choose(n - 1);
    const s = { ArrowLeft: -1, ArrowUp: -1, KeyA: -1, ArrowRight: 1, ArrowDown: 1, KeyD: 1 }[
      e.code
    ];
    if (s) {
      e.preventDefault();
      const b = [...$('cards').children],
        i = b.indexOf(document.activeElement);
      b[(i + s + b.length) % b.length].focus();
    }
  }
});
addEventListener('keyup', (e) => {
  keys[e.code] = false;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  stick = null;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'play' && !bot) toggle();
});
cv.addEventListener('pointerdown', (e) => {
  if (state !== 'play') return;
  stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cv.addEventListener('pointermove', (e) => {
  if (!stick || e.pointerId !== stick.id) return;
  let x = e.clientX - stick.x,
    y = e.clientY - stick.y;
  const l = hypot(x, y),
    R = 52;
  if (l > R) {
    stick.x += (x / l) * (l - R);
    stick.y += (y / l) * (l - R);
    x *= R / l;
    y *= R / l;
  }
  stick.dx = x / R;
  stick.dy = y / R;
});
for (const t of ['pointerup', 'pointercancel'])
  cv.addEventListener(t, (e) => {
    if (stick && e.pointerId === stick.id) stick = null;
  });
$('start').onclick = $('start2').onclick = () => {
  audio();
  reset();
};
$('again').onclick = () => {
  audio();
  reset(dailyRun);
};
$('resume').onclick = () => show('play');
$('quit').onclick = () => finish(false);
$('pau').onclick = toggle;
$('snd').onclick = (e) => {
  sound();
  e.currentTarget.blur();
};
$('more').onclick = () => {
  newAchievements = [];
  p.hp = p.mh;
  p.inv = 2;
  show('play');
};
$('cards').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) choose(+b.dataset.i);
};
$('skip').onclick = () => {
  if (state === 'level' && performance.now() > lockT) {
    p.inv = max(p.inv, 0.5);
    show('play');
  }
};
$('reroll').onclick = () => {
  if (rolls > 0) {
    rolls--;
    rerollCount++;
    deal = options();
    paint();
  }
};

/* ---------- Zeichnen ---------- */
const floorTile = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      x.fillStyle = (i + j) % 2 ? '#39777a' : '#347073';
      x.fillRect(i * 128, j * 128, 128, 128);
      x.strokeStyle = 'rgba(16,44,50,.28)';
      x.lineWidth = 2;
      x.strokeRect(i * 128, j * 128, 128, 128);
    }
  for (let i = 0; i < 420; i++) {
    x.fillStyle = random() < 0.5 ? 'rgba(255,255,255,.055)' : 'rgba(10,30,40,.09)';
    x.fillRect(random() * 256, random() * 256, random() < 0.5 ? 6 : 2, 2);
  }
  return c;
})();
const pat = g.createPattern(floorTile, 'repeat');
const pat2 = g.createPattern(
  (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const u = i * 64,
          v = j * 64;
        x.fillStyle = (i + j) % 2 ? '#5b6488' : '#566083';
        x.fillRect(u, v, 64, 64);
        if ((i * 3 + j * 5) % 7 === 1) {
          x.fillStyle = 'rgba(20,22,44,.42)';
          for (let a = 0; a < 6; a++)
            for (let b = 0; b < 6; b++) {
              x.beginPath();
              x.arc(u + 12 + a * 8, v + 12 + b * 8, 2, 0, TAU);
              x.fill();
            }
        }
        x.strokeStyle = 'rgba(24,26,52,.4)';
        x.lineWidth = 2;
        x.strokeRect(u, v, 64, 64);
      }
    return c;
  })(),
  'repeat',
);
const lamp = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d'),
    r = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  r.addColorStop(0, 'rgba(226,255,226,.23)');
  r.addColorStop(1, 'rgba(226,255,226,0)');
  x.fillStyle = r;
  x.fillRect(0, 0, 256, 256);
  return c;
})();
function ground(a, b, t) {
  g.fillStyle =
    (state === 'title' || state === 'shop' || state === 'daily' ? S.place : place) === 'server'
      ? pat2
      : pat;
  g.fillRect(cam.x - a, cam.y - b, a * 2, b * 2);
  for (let i = floor((cam.x - a) / 520); i <= (cam.x + a) / 520 + 1; i++)
    for (let j = floor((cam.y - b) / 420); j <= (cam.y + b) / 420 + 1; j++) {
      g.globalAlpha =
        (i * 7 + j * 13) % 5 === 0 && !calm && sin(t * 23 + i) * sin(t * 7.3) > 0.5 ? 0.35 : 1;
      g.drawImage(lamp, i * 520 - 270, j * 420 - 190, 540, 380);
    }
  g.globalAlpha = 1;
}
const shade = (x, y, r) => {
  g.fillStyle = 'rgba(12,26,36,.33)';
  g.beginPath();
  g.ellipse(x, y, r, r * 0.36, 0, 0, TAU);
  g.fill();
};
function drawTitle(t) {
  g.setTransform(D * Z, 0, 0, D * Z, (W * D) / 2, (H * D) / 2);
  cam.x = cam.y = 0;
  ground(W / 2 / Z, H / 2 / Z, t);
  const wide = W > 700,
    ch = wide ? 0 : $('title').firstElementChild.offsetHeight,
    aw = wide ? W - min(410, W * 0.5) - W * 0.06 : W,
    ah = wide ? H : H - ch - 16,
    s = min(aw / 430, ah / 440);
  g.setTransform(
    D * s,
    0,
    0,
    D * s,
    (wide ? W - aw / 2 : W / 2) * D,
    (wide ? H * 0.6 : ah * 0.64) * D,
  );
  pen(g);
  const cast = [
    ['desk', -118, -88, 1.15],
    ['plant', 148, -92, 1.3],
    ['manager', 28, -52, 1.2],
    ['cal', -140, -18, 1.35],
    ['mail', 152, -6, 1.4],
    ['hero', 4, 84, 2.1],
    ['phone', 138, 104, 1.4],
    ['binder', -128, 122, 1.45],
    ['note', -48, 146, 1.25],
    ['note', 74, 152, 1.35],
  ];
  for (let [i, [k, x, y, q]] of cast.entries()) {
    shade(x, y, ART[k][0] * 0.38 * q);
    const f =
      calm || k === 'desk' || k === 'plant'
        ? 0
        : sin(t * (k === 'mail' ? 14 : 5) + i * 2) > 0
          ? 1
          : -1;
    g.save();
    g.translate(x, y - (k === 'mail' ? 14 + (calm ? 0 : sin(t * 3) * 5) : 0));
    g.scale(q, q);
    if (k === 'hero') k = S.character;
    if (k !== 'desk' && !calm) g.rotate(sin(t * 2.4 + i) * 0.03);
    ART[k][2](g, f * 0.6);
    g.restore();
  }
}
function drawCable(q, t, liveOnly) {
  const s = cableState(q),
    n = 8;
  if (liveOnly && !s) return;
  const pt = [];
  for (let i = 0; i <= n; i++)
    pt.push([q.x + sin(i * 1.7 + q.ph) * 9, q.y1 + ((q.y2 - q.y1) * i) / n]);
  g.lineCap = g.lineJoin = 'round';
  if (!liveOnly) {
    line(g, pt, 9);
    line(g, pt, 4.5, s ? '#ffd94a' : '#8c8494');
  }
  if (s === 1 && (calm || sin(t * 22) > 0))
    for (let i = 1; i < n; i += 2) dotE(pt[i][0], pt[i][1], 5, 5, '#fff');
  if (s === 2) {
    const z = pt.map(([x, y], i) => [x + (calm ? (i % 2 ? 7 : -7) : rnd(-11, 11)), y]);
    g.globalAlpha = 0.45;
    line(g, z, 15, '#6fd0ff');
    g.globalAlpha = 1;
    line(g, z, 5, '#dff6ff');
    line(g, z, 2, '#fff');
  }
}
function draw(t) {
  const sh = calm ? 0 : shake,
    sx = rnd(-sh, sh) * 0.6,
    sy = rnd(-sh, sh) * 0.6;
  cam.x = p.x;
  cam.y = p.y;
  const [a, b] = vis();
  g.setTransform(
    D * Z,
    0,
    0,
    D * Z,
    (W / 2 - (cam.x + sx) * Z) * D,
    (H / 2 - (cam.y + sy) * Z) * D,
  );
  ground(a + 12, b + 12, t);
  if (cake) {
    g.save();
    g.beginPath();
    g.roundRect(cake.x - 120, cake.y - 78, 240, 156, 14);
    g.clip();
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? '#fbf6e9' : '#e9b9a6';
        g.fillRect(cake.x - 120 + i * 40, cake.y - 78 + j * 40, 40, 40);
      }
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(cake.x - 120, cake.y - 78, 240, 156, 14);
    g.stroke();
  }
  for (const o of pools) {
    const q = clamp(o.t * 2, 0, o.n - o.t < 0.08 ? 0.6 : 1);
    g.globalAlpha = min(1, o.t * 2) * 0.88;
    dotE(o.x, o.y, o.r * q, o.r * 0.68 * q, '#4d2a17');
    dotE(o.x - o.r * 0.1, o.y - o.r * 0.06, o.r * 0.82 * q, o.r * 0.52 * q, '#6b3d22');
    for (let i = 0; i < 3; i++) {
      const w = (t * 0.8 + i / 3 + o.a) % 1;
      g.globalAlpha = (1 - w) * 0.4 * min(1, o.t);
      dotE(o.x + (i - 1) * o.r * 0.45, o.y - w * 40, 5 + w * 6, 5 + w * 6, '#fff');
    }
  }
  g.globalAlpha = 1;
  for (const w of waves) {
    g.globalAlpha = 1 - (w.r / w.R) * 0.75;
    g.strokeStyle = '#dff3ff';
    g.lineWidth = 9;
    g.beginPath();
    g.arc(w.x, w.y, w.r, 0, TAU);
    g.stroke();
    g.strokeStyle = '#3d8ac4';
    g.lineWidth = 3;
    g.stroke();
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * TAU + w.R;
      putMid('cc', w.x + cos(q) * w.r, w.y + sin(q) * w.r, 0, 0.42);
    }
    g.globalAlpha = 1;
  }
  const inV = (o, m = 70) => abs(o.x - cam.x) < a + m && abs(o.y - cam.y) < b + m;
  for (const q of gems)
    if (inV(q)) {
      const y = q.y + sin(q.t * 4) * 2;
      if (!q.v) shade(q.x, q.y + 14, 15);
      putMid(q.k, q.x, y, q.v ? 0.3 : 0, q.v ? 1.05 : 1);
    }
  const visibleCables = [];
  if (place === 'server')
    for (let i = floor((cam.x - a) / CS); i <= (cam.x + a) / CS + 1; i++)
      for (let j = floor((cam.y - b) / CS) - 1; j <= (cam.y + b) / CS + 1; j++)
        for (const q of props(i, j).cables)
          if (abs(q.x - cam.x) < a + 20) {
            visibleCables.push(q);
            drawCable(q, t);
          }
  const L = [];
  for (let i = floor((cam.x - a) / CS); i <= (cam.x + a) / CS + 1; i++)
    for (let j = floor((cam.y - b) / CS); j <= (cam.y + b) / CS + 1; j++)
      for (const q of props(i, j)) L.push([q.y, 1, q]);
  for (const e of foes) if (inV(e, 120)) L.push([e.y + e.r, 2, e]);
  L.push([p.y + 14, 3, p]);
  if (cake) L.push([cake.y + 22, 4, cake]);
  for (const q of plants) L.push([q.y + 14, 5, q]);
  L.sort((m, n) => m[0] - n[0]);
  for (const [y, k, o] of L) {
    if (k === 1) {
      g.fillStyle = 'rgba(12,26,36,.3)';
      g.beginPath();
      g.roundRect(o.x - o.w + 6, o.y - o.h + 8, o.w * 2 + 4, o.h + 2, 8);
      g.fill();
      if (o.k === 'rack') {
        if (abs(p.x - o.x) < o.w + 10 && p.y < o.y - o.h && p.y > o.y - o.h - 50)
          g.globalAlpha = 0.6;
        put('rack', 0, o.x, o.y);
        g.globalAlpha = 1;
        for (let i = 0; i < 10; i++)
          if (sin(t * (2 + (i % 4)) + i * 2.3 + o.x) > 0)
            dotE(
              o.x - 110 + floor(i / 2) * 59,
              o.y - 44 + (i % 2) * 21,
              2.4,
              2.4,
              i % 3 ? '#8ff0a8' : '#ffd94a',
            );
      } else put(o.k, 0, o.x, o.y);
    } else if (k === 5) {
      const q = min(1, (T - o.born) * 5, o.t * 4) * (o.evo ? 1.25 : 1);
      g.globalAlpha = 0.2;
      g.strokeStyle = '#a9e59a';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(o.x, o.y, o.R, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
      shade(o.x, y, 16);
      if (o.bite > 0)
        for (const [x, u] of o.b) {
          pen(g);
          line(
            g,
            [
              [o.x, y - 50 * q],
              [x, u],
            ],
            8,
          );
          line(
            g,
            [
              [o.x, y - 50 * q],
              [x, u],
            ],
            4,
            '#5cae5a',
          );
          dotE(x, u, 9, 9, INK);
          dotE(x, u, 6.5, 6.5, '#dc3a35');
        }
      put('snap', 0, o.x, y, sin(t * 3 + o.born) * 0.06, q * (o.bite > 0 ? 1.15 : 1), q);
    } else if (k === 4) {
      shade(o.x, y, 46);
      put('cake', 0, o.x, y);
      g.fillStyle = INK;
      g.beginPath();
      g.roundRect(o.x - 34, y - 110, 68, 11, 5);
      g.fill();
      g.fillStyle = '#ff9dae';
      g.fillRect(o.x - 31, y - 107, 62 * clamp(o.hp / 60, 0, 1), 5);
    } else if (k === 2) {
      if (o.k === 'consultant') {
        g.globalAlpha = 0.16;
        dotE(o.x, o.y, 150, 150, '#ffd94a');
        g.globalAlpha = 0.55;
        g.strokeStyle = '#ffd94a';
        g.lineWidth = 2.5;
        g.setLineDash([10, 9]);
        g.beginPath();
        g.arc(o.x, o.y, 150, 0, TAU);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
      }
      const w = sin(o.t * (o.f.boss ? 7 : 11)),
        f = w > 0 ? 1 : -1,
        up = o.f.fly ? 12 + sin(o.t * 5) * 4 : 0;
      shade(o.x, y, o.r * 0.95);
      if (o.tele > 0) {
        g.save();
        g.translate(o.x, o.y);
        g.rotate(o.ang);
        g.globalAlpha = 0.4;
        g.fillStyle = '#dc3a35';
        g.fillRect(0, -o.r * 0.7, 360, o.r * 1.4);
        g.restore();
      }
      const j = o.tele > 0 ? rnd(-3, 3) : 0;
      put(o.k, f, o.x + j, y - up, w * 0.05, o.x > p.x ? -1 : 1, 1 + abs(w) * 0.03, o.fl > 0);
      if (o.k === 'update') {
        const u = o.load || 0;
        g.fillStyle = u > 0.8 ? '#dc3a35' : '#5cae5a';
        g.fillRect(o.x + j - 56, y - 56, 112 * u, 14);
        g.font = '700 15px "Barlow Condensed",sans-serif';
        g.textAlign = 'center';
        g.fillStyle = '#fff';
        g.fillText(floor(u * 100) + ' %', o.x + j, y - 44);
      }
      if (o.sayT > 0)
        bubble(
          o.x + (o.f.boss ? 0 : o.x < p.x ? -45 : 45),
          y - (o.f.boss ? 176 : 78),
          o.say,
          o.f.boss ? 19 : 14,
        );
    } else {
      shade(o.x, y, 15);
      g.strokeStyle = '#ffd94a';
      g.lineWidth = 3.5;
      g.beginPath();
      g.ellipse(o.x, y, 23, 10, 0, 0, TAU);
      g.stroke();
      const f = o.walk ? (sin(o.walk) > 0 ? 1 : -1) : 0;
      if (!(o.inv > 0 && o.hurt <= 0 && floor(t * 18) % 2 && !calm))
        put(
          p.k,
          f,
          o.x,
          y - (o.walk ? abs(sin(o.walk)) * 3 : 0),
          o.walk ? sin(o.walk) * 0.05 : 0,
          o.fx,
          1,
          o.hurt > 0.1,
        );
    }
  }
  if (p.w.mugs) {
    const l = p.w.mugs - 1,
      s = WEAP.mugs.s[l];
    for (let i = 0; i < s[0]; i++) {
      const q = p.spin + (i / s[0]) * TAU,
        x = p.x + cos(q) * s[2],
        y = p.y + sin(q) * s[2];
      shade(x, y + 17, 11);
      putMid(l === 5 ? 'thermo' : 'mug', x, y, sin(t * 6 + i) * 0.2, l === 5 ? 0.95 : 0.85);
    }
  }
  if (p.w.laser && p.lasT > 0) {
    const l = p.w.laser - 1,
      q = WEAP.laser.s[l],
      R = q[2] * rangeFactor();
    for (let i = 0; i < q[0]; i++) {
      const c = p.las + (i / q[0]) * TAU,
        m = [
          [p.x + cos(c) * 14, p.y - 6 + sin(c) * 14],
          [p.x + cos(c) * R, p.y + sin(c) * R],
        ];
      g.lineCap = 'round';
      g.globalAlpha = 0.4;
      line(g, m, l > 4 ? 17 : 12, l > 4 ? '#6fd0ff' : '#ff4a40');
      g.globalAlpha = 1;
      line(g, m, l > 4 ? 6 : 4, l > 4 ? '#3d8ac4' : '#dc3a35');
      line(g, m, 1.8, '#fff');
      dotE(m[1][0], m[1][1], 6, 6, '#fff');
    }
  }
  for (const o of bands) {
    g.globalAlpha = 0.5;
    line(
      g,
      [
        [o.px * 2.5 - o.x * 1.5, o.py * 2.5 - o.y * 1.5],
        [o.x, o.y],
      ],
      3,
      '#ff9dae',
    );
    g.globalAlpha = 1;
    putMid('rubberband', o.x, o.y, o.rot, 0.55);
  }
  for (const c of chairs) putMid(c.evo ? 'throne' : 'chair', c.x, c.y, c.rot, 1);
  for (const s of shots)
    if (s.k === 'dot') {
      dotE(s.x, s.y, 5.5, 5.5, INK);
      dotE(s.x, s.y, 3.6, 3.6, s.c);
    } else putMid('staple', s.x, s.y, s.rot, 1);
  for (const s of bad)
    putMid(s.k, s.x, s.y, s.k === 'ring' ? 0 : s.rot, s.k === 'ring' ? 1 + sin(t * 12) * 0.12 : 1);
  for (const q of bits) {
    g.save();
    g.translate(q.x, q.y);
    g.rotate(q.r);
    g.globalAlpha = min(1, q.t * 3);
    g.fillStyle = q.c;
    g.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * 0.7);
    g.restore();
  }
  /* Dämmerung */
  const n = clamp((T - 240) / 300, 0, 1);
  if (n) {
    g.fillStyle = `rgba(52,18,74,${n * 0.3})`;
    g.fillRect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
  }
  if (ev?.k === 'fire') {
    g.fillStyle = `rgba(224,40,36,${calm ? 0.2 : 0.23 + 0.11 * sin(t * 4)})`;
    g.fillRect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
    if (!calm) {
      g.strokeStyle = 'rgba(205,235,255,.55)';
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 70; i++) {
        const x = cam.x - a + ((i * 137.5) % (a * 2)),
          y = cam.y - b + ((i * 91.7 + t * 900) % (b * 2));
        g.moveTo(x, y);
        g.lineTo(x - 3, y + 20);
      }
      g.stroke();
    }
  }
  if (ev?.k === 'dark') {
    const q = min(1, (ev.n - ev.t) * 3, ev.t * 2),
      c = g.createRadialGradient(p.x, p.y, 110, p.x, p.y, 250);
    c.addColorStop(0, 'rgba(12,8,28,0)');
    c.addColorStop(1, `rgba(12,8,28,${0.94 * q})`);
    g.fillStyle = c;
    g.fillRect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
    g.globalAlpha = q;
    for (const e of foes)
      if (inV(e) && hypot(e.x - p.x, e.y - p.y) > 165) {
        const y = e.y + e.r - ART[e.k][1] * (ART[e.k][1] > 70 ? 0.64 : 0.45) - (e.f.fly ? 12 : 0);
        for (const x of [-6, 6]) {
          dotE(e.x + x, y, 3.6, 3.6, '#fff');
          dotE(e.x + x + (e.x > p.x ? -1 : 1), y, 1.7, 1.7, '#dc3a35');
        }
      }
    for (const q of visibleCables) drawCable(q, t, true);
    for (const o of bad) if (inV(o)) putMid(o.k, o.x, o.y, o.k === 'ring' ? 0 : o.rot);
    g.globalAlpha = 1;
  }
  g.textAlign = 'center';
  g.lineJoin = 'round';
  for (const q of texts) {
    g.globalAlpha = min(1, q.t * 3);
    g.font = `700 ${q.z}px "Barlow Condensed",sans-serif`;
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.strokeText(q.s, q.x, q.y);
    g.fillStyle = q.c;
    g.fillText(q.s, q.x, q.y);
  }
  g.globalAlpha = 1;
  const arrow = (o, c) => {
    const q = atan2(o.y - p.y, o.x - p.x),
      k = min((a - 40) / abs(cos(q) || 0.001), (b - 90) / abs(sin(q) || 0.001));
    g.save();
    g.translate(p.x + cos(q) * k, p.y + sin(q) * k);
    g.rotate(q);
    pen(g);
    poly(
      g,
      [
        [18, 0],
        [-10, -14],
        [-4, 0],
        [-10, 14],
      ],
      c,
    );
    g.restore();
  };
  if (boss && !inV(boss, -10)) arrow(boss, '#ff8a3c');
  if (cake && !inV(cake, -10)) arrow(cake, '#ff9dae');
  if (stick) {
    g.setTransform(D, 0, 0, D, 0, 0);
    g.globalAlpha = 0.3;
    dotE(stick.x, stick.y, 58, 58, INK);
    g.globalAlpha = 0.75;
    dotE(stick.x + stick.dx * 40, stick.y + stick.dy * 40, 24, 24, '#fbf6e9');
    g.globalAlpha = 1;
  }
}
function dotE(x, y, r, s, f) {
  g.fillStyle = f;
  g.beginPath();
  g.ellipse(x, y, r, s, 0, 0, TAU);
  g.fill();
}
function bubble(x, y, s, z = 19) {
  g.font = '700 ' + z + 'px Kalam,cursive';
  g.textAlign = 'center';
  const w = g.measureText(s).width + 26;
  pen(g);
  poly(
    g,
    [
      [x - 8, y - 4],
      [x + 12, y - 4],
      [x + 2, y + 14],
    ],
    '#fff',
  );
  box(g, x - w / 2, y - 21 - z, w, z * 2, 10, '#fff');
  g.fillStyle = INK;
  g.fillText(s, x, y - 21 + z * 0.35);
}
let hudT = 0;
const last = {};
const set = (k, v, fn) => {
  if (last[k] !== v) {
    last[k] = v;
    fn(v);
  }
};
function hud() {
  set('c', clock(T), (v) => ($('clock').textContent = v));
  set('h', Math.ceil(p.hp) + ' / ' + p.mh, (v) => {
    $('hp').lastChild.textContent = v;
    $('hp').firstChild.style.width = (p.hp / p.mh) * 100 + '%';
  });
  set(
    'x',
    Math.round((p.xp / p.need) * 200) / 2,
    (v) => ($('xp').firstChild.style.width = min(100, v) + '%'),
  );
  set('l', 'Level ' + p.lv + ', ' + kills + ' erledigt', (v) => ($('lvl').textContent = v));
  set('w', p.hp < p.mh * 0.3, (v) => ($('edge').className = v ? 'low' : ''));
  set('b', boss ? boss.f.boss : ev ? EVENT[ev.k].n : cake ? EVENT.cake.n : '', (v) => {
    $('boss').hidden = !v;
    $('boss').firstElementChild.textContent = v;
  });
  if (boss || ev || cake)
    $('boss').querySelector('i').style.width =
      clamp((boss ? boss.hp / boss.mh : ev ? ev.t / ev.n : cake.hp / 60) * 100, 0, 100) + '%';
}
let prev = 0;
function loop(ms) {
  requestAnimationFrame(loop);
  const dt = min(0.05, (ms - prev) / 1000 || 0);
  prev = ms;
  if (state === 'title' || state === 'shop' || state === 'daily') {
    drawTitle(ms / 1000);
    return;
  }
  if (state === 'play' && !(bot && bot.manual)) {
    update(dt);
  }
  draw(ms / 1000);
  if (ms - hudT > 70 || state !== 'play') {
    hudT = ms;
    hud();
  }
}
labels();
requestAnimationFrame(loop);
/* Nur für Tests: Adresse mit #test öffnen */
if (location.hash === '#test')
  window.test = {
    S,
    office,
    dailyShift,
    daily,
    get rolls() {
      return rolls;
    },
    spawn,
    get plants() {
      return plants;
    },
    get bands() {
      return bands;
    },
    event,
    get ev() {
      return ev;
    },
    get cake() {
      return cake;
    },
    get s() {
      return { state, T, p, foes, boss, kills, dealt, gems, bad };
    },
    bot(f) {
      bot = f;
    },
    update,
    choose: (i) => {
      lockT = 0;
      choose(i);
    },
    get deal() {
      return deal;
    },
    reset,
    at(t) {
      T = t;
      hour = floor(t / 60) - 1;
    },
    draw() {
      draw(1);
      hud();
    },
    finish,
  };
