/* Outfits that every character can wear. Coordinates as in art.ts: the head reaches
   from -15 to 15 and from -63 to -36.
   hat: replaces the character's own headgear, back: behind the figure, top: in front of it */
import { INK, box, poly, dot, line, curl, trace } from './primitives.ts';
import type { Ctx, Outfit, OutfitId } from './types.ts';

/* Piece of cable, d is an SVG path */
const cable = (c: Ctx, d: string, color: string, w = 4) => {
  trace(c, d, INK, w + 3);
  trace(c, d, color, w);
  trace(c, d, 'rgba(255,255,255,.3)', w * 0.25);
};

/* One wing of the giant moth, s: side -1 or 1, w: beat */
const wing = (c: Ctx, s: number, w: number) => {
  curl(
    c,
    '#b8925c',
    `M${s * 8}-27Q${s * 27}-28 ${s * 35} ${-18 - w}Q${s * 35} ${-7 - w} ${s * 23}-6Q${s * 12}-9 ${s * 7}-20Z`,
  );
  curl(
    c,
    '#dcc391',
    `M${s * 6}-35Q${s * 20} ${-58 - w} ${s * 44} ${-58 - w * 2}Q${s * 48} ${-49 - w * 2} ${s * 44} ${-44 - w * 2}Q${s * 44} ${-34 - w} ${s * 35} ${-29 - w}Q${s * 20}-20 ${s * 6}-24Z`,
  );
  dot(c, s * 32, -43 - w * 1.5, 6.5, '#8a5a30', true);
  dot(c, s * 32, -43 - w * 1.5, 3.6, '#ffb52e');
};

/* Nothing for '', that is without an outfit */
export const OUTFITS: Record<OutfitId, Outfit> & { ''?: undefined } = {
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
      ] as const)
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
      ] as const)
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
      ] as const)
        dot(c, x, y, 2.6, f);
    },
  },
  /* Trophies of defeated bosses */
  mothwings: {
    hat: true,
    back: (c, f) => {
      for (const s of [-1, 1]) wing(c, s, f * 3);
    },
    top: (c, f) => {
      for (const s of [-1, 1]) {
        const d = `M${s * 4}-64Q${s * 6}-76 ${s * 15} ${-80 + f}`;
        trace(c, d, INK, 5);
        trace(c, d, '#8a5a30', 2.2);
        trace(c, `M${s * 6}-72l${s * 6} 2M${s * 9}-76l${s * 6} 3M${s * 7}-74l0-6`, INK, 2.2);
      }
    },
  },
  hardhat: {
    hat: true,
    top: (c) => {
      curl(c, '#ff9a3c', 'M-18-61Q-19-85 0-86Q19-85 18-61Z');
      box(c, -4, -89, 8, 26, 4, '#ffb566');
      box(c, -20, -65, 45, 6, 3, '#ff9a3c');
      box(c, 8, -76, 8, 7, 2, '#fff');
    },
  },
  cablescarf: {
    top: (c, f) => {
      cable(c, `M-9-30Q-15-22-12 ${-13 + f}`, '#5cae5a');
      cable(c, 'M-13-36Q0-27 14-36', '#dc3a35');
      cable(c, 'M-14-31Q0-22 15-31', '#3d6fd0');
      cable(c, 'M-12-34Q2-25 13-30', '#ffd94a');
      /* the plug at the end */
      box(c, -14.5, -5 + f, 1.8, 5, 0, '#c7d0dc');
      box(c, -10.5, -5 + f, 1.8, 5, 0, '#c7d0dc');
      box(c, -16, -13 + f, 9, 9, 2, '#4b4562');
    },
  },
  golfcap: {
    hat: true,
    top: (c) => {
      curl(c, '#3f8f4f', 'M-20-62Q-25-78-6-80Q14-83 21-68L22-61Z');
      trace(
        c,
        'M-17-72L-8-62M-9-78L4-62M3-80L15-63M-19-65L-6-79M-7-62L8-80M6-62L17-74',
        '#d8ecc0',
        1.8,
      );
      curl(c, '#2f6b4f', 'M3-63Q18-68 28-59Q17-56 4-59Z');
      dot(c, 0, -81, 4.5, '#fff', true);
    },
  },
  peakedcap: {
    hat: true,
    top: (c) => {
      curl(c, '#28436b', 'M-18-62Q-25-78-10-80Q0-84 11-80Q25-78 18-62Z');
      box(c, -17.5, -67, 35, 6, 1, '#d8f04a');
      trace(c, 'M-14-59.5Q3-57 21-59.5', '#17131d', 5);
      dot(c, 0, -73.5, 3.8, '#ffd94a', true);
    },
  },
  /* For winning at the highest stress level and for promoting every weapon */
  flames: {
    hat: true,
    top: (c, f) => {
      curl(
        c,
        '#ff8a3c',
        `M-17-57Q-24-70-17-${79 - f}Q-14-74-11-73Q-14-86-3-${95 + f}Q-3-85 4-81Q9-85 9-${92 - f}Q19-82 18-72Q21-74 21-${78 + f}Q25-66 17-57Q9-64 0-64Q-9-64-17-57Z`,
      );
      curl(
        c,
        '#ffd94a',
        `M-11-63Q-14-70-9-73Q-7-68-4-68Q-5-77 1-${82 + f}Q2-74 7-71Q11-73 11-${77 - f}Q15-69 11-63Q0-68-11-63Z`,
      );
    },
  },
  mortarboard: {
    hat: true,
    top: (c, f) => {
      curl(c, '#3b3450', 'M-16-59Q-17-72-13-74H14Q18-72 17-59Q0-66-16-59Z');
      poly(
        c,
        [
          [-26, -76],
          [1, -86],
          [28, -76],
          [1, -66],
        ],
        '#4b4562',
      );
      trace(c, `M1-76L20-72Q22-66 21-${61 - f}`, INK, 4.5);
      trace(c, `M1-76L20-72Q22-66 21-${61 - f}`, '#ffd94a', 2);
      box(c, 18, -62 + f, 6, 9, 1.5, '#ffd94a');
      dot(c, 1, -76, 2.4, '#ffd94a');
    },
  },
};
