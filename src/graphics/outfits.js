/* Outfits that every character can wear. Coordinates as in art.js: the head reaches
   from -15 to 15 and from -63 to -36.
   hat: replaces the character's own headgear, back: behind the figure, top: in front of it */
import { box, poly, dot, line, curl } from './primitives.js';

export const OUTFITS = {
  headband: {
    hat: true,
    top: (c, f) => {
      curl(c, '#dc3a35', `M13-60L25-${57 + f}L29-${38 + f * 2}L24-${33 + f * 2}L19-${38 + f * 2}Z`);
      line(
        c,
        [
          [22, -50],
          [27, -47 - f],
        ],
        2.5,
        '#ffd94a',
      );
      box(c, -18, -62, 35, 7, 3, '#dc3a35');
      for (const x of [-10, -1, 8])
        line(
          c,
          [
            [x, -57],
            [x + 3, -60],
          ],
          2.5,
          '#ffd94a',
        );
    },
  },
  partyhat: {
    hat: true,
    top: (c) => {
      poly(
        c,
        [
          [-12, -64],
          [12, -66],
          [2, -93],
        ],
        '#3d8ac4',
      );
      for (const [x, y, w] of [
        [-7, -70, 15],
        [-3, -79, 8],
      ])
        line(
          c,
          [
            [x, y],
            [x + w, y - 3],
          ],
          3.5,
          '#ffd94a',
        );
      dot(c, 2, -94, 5, '#ff9dae', true);
    },
  },
  shades: {
    top: (c) => {
      line(
        c,
        [
          [-16, -51],
          [15, -51],
        ],
        4,
      );
      for (const x of [-11, 2]) {
        box(c, x, -53, 13, 10, 4, '#2a2436');
        line(
          c,
          [
            [x + 3, -47],
            [x + 6, -50.5],
          ],
          2,
          '#8fc7ea',
        );
      }
    },
  },
  santahat: {
    hat: true,
    top: (c, f) => {
      curl(c, '#dc3a35', `M-16-62Q-15-86 4-87Q22-86 26-${68 + f}L20-${66 + f}Q17-73 14-62Z`);
      box(c, -19, -67, 37, 9, 4.5, '#fff');
      dot(c, 24, -64 - f, 5.5, '#fff', true);
    },
  },
  propeller: {
    hat: true,
    top: (c, f) => {
      line(
        c,
        [
          [0, -76],
          [0, -84],
        ],
        4,
      );
      const w = 10 + 7 * Math.abs(f);
      dot(c, -w / 2 - 1, -85 + f, w / 2 + 1, '#ffd94a', true, 3.5);
      dot(c, w / 2 + 1, -85 - f, w / 2 + 1, '#8ff0a8', true, 3.5);
      curl(c, '#3d8ac4', 'M-17-58Q-18-77 0-77Q18-77 17-58Z');
      curl(c, '#dc3a35', 'M-8-58Q-9-74 0-77Q9-74 8-58Z');
      box(c, 3, -61, 23, 6, 3, '#ffd94a');
    },
  },
  cape: {
    back: (c, f) =>
      curl(
        c,
        '#dc3a35',
        `M-11-39Q-24-28-${28 + f * 2}-7Q-18-${3 - f}-10-7Q0-${2 + f} 10-7Q18-${3 - f} ${26 - f * 2}-7Q22-28 11-39Z`,
      ),
    top: (c) => {
      line(
        c,
        [
          [-12, -35],
          [0, -32],
          [12, -35],
        ],
        8,
      );
      line(
        c,
        [
          [-12, -35],
          [0, -32],
          [12, -35],
        ],
        4.5,
        '#dc3a35',
      );
      dot(c, 0, -31.5, 3.5, '#ffd94a', true);
    },
  },
  wizardhat: {
    hat: true,
    top: (c) => {
      curl(c, '#5b3f9b', 'M-16-62Q-9-82-2-92Q5-103 17-99Q9-93 10-84Q12-72 16-62Z');
      dot(c, 0, -61, 26, '#5b3f9b', true, 5.5);
      line(
        c,
        [
          [-14, -66],
          [14, -66],
        ],
        4.5,
        '#ffd94a',
      );
      for (const [x, y, r] of [
        [-3, -76, 2.6],
        [6, -73, 1.8],
        [3, -88, 2.2],
      ])
        dot(c, x, y, r, '#ffd94a');
    },
  },
  crown: {
    hat: true,
    top: (c) => {
      poly(
        c,
        [
          [-15, -62],
          [-18, -84],
          [-8, -75],
          [0, -90],
          [8, -75],
          [18, -84],
          [15, -62],
        ],
        '#ffd94a',
      );
      line(
        c,
        [
          [-13, -64.5],
          [13, -64.5],
        ],
        3,
        '#d9a92a',
      );
      for (const [x, y, f] of [
        [-9, -70, '#dc3a35'],
        [0, -72, '#3d8ac4'],
        [9, -70, '#dc3a35'],
      ])
        dot(c, x, y, 2.6, f);
    },
  },
};
