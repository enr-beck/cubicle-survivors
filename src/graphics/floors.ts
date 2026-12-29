/* Floor coverings to buy or to earn, as seamless tiles. Patterns stay pale, so that nothing looks like a danger. */
import { TAU, PI, cos, floor, random, sin } from '../util.ts';
import { LOOKS } from '../data/looks.ts';
import { SIZE, bevel, grain, patch, patches, patterns, slope, tile } from './texture.ts';
import type { LookId } from '../types.ts';
import type { Ctx, XY } from './types.ts';

/* Draws something that sticks out at the edge of the tile again on the other side */
const wrapped = (x: Ctx, paint: () => void) => {
  for (const s of [-SIZE, 0, SIZE])
    for (const t of [-SIZE, 0, SIZE]) {
      x.save();
      x.translate(s, t);
      paint();
      x.restore();
    }
};
const disc = (x: Ctx, u: number, v: number, r: number, color: string, ry = r) => {
  x.fillStyle = color;
  x.beginPath();
  x.ellipse(u, v, r, ry, 0, 0, TAU);
  x.fill();
};

const PAINT: Record<LookId<'floor'>, (x: Ctx, colors: readonly [string, string]) => void> = {
  /* Floorboards with staggered joints, grain and a few knots */
  parquet(x, [a, b]) {
    const board = (
      u: number,
      v: number,
      color: string,
      strokes: (readonly [number, number, number, number, number, string])[],
      knot: XY | false,
      shade: string,
    ) => {
      x.save();
      x.beginPath();
      x.rect(u, v, 256, 64);
      x.clip();
      x.fillStyle = color;
      x.fillRect(u, v, 256, 64);
      x.fillStyle = shade;
      x.fillRect(u, v, 256, 64);
      for (const [p, q, l, bend, w, c] of strokes) {
        x.strokeStyle = c;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(u + p, v + q);
        x.quadraticCurveTo(u + p + l / 2, v + q + bend, u + p + l, v + q);
        x.stroke();
      }
      if (knot) {
        const [p, q] = knot;
        for (const r of [13, 9, 5]) {
          x.strokeStyle = 'rgba(40,24,18,.17)';
          x.lineWidth = 1.3;
          x.beginPath();
          x.ellipse(u + p, v + q, r * 1.7, r * 0.7, 0, 0, TAU);
          x.stroke();
        }
        disc(x, u + p, v + q, 4, 'rgba(40,24,18,.24)', 1.8);
      }
      x.fillStyle = 'rgba(255,240,216,.17)';
      x.fillRect(u + 1.5, v + 1.5, 253, 1.4);
      x.fillRect(u + 1.5, v + 1.5, 1.4, 61);
      x.fillStyle = 'rgba(24,14,14,.2)';
      x.fillRect(u, v + 61.5, 256, 1.5);
      x.fillStyle = 'rgba(22,16,24,.42)';
      x.fillRect(u, v, 256, 1.5);
      x.fillRect(u, v, 1.5, 64);
      x.restore();
      for (const q of [9, 55])
        for (const p of [7, 249]) disc(x, u + p, v + q, 1.3, 'rgba(24,14,14,.4)');
    };
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++) {
        const u = j * 256 + ((i * 96) % 256),
          strokes = Array.from(
            { length: 34 },
            (_, n) =>
              [
                random() * 256 - 40,
                4 + random() * 56,
                40 + random() * 130,
                random() * 8 - 4,
                0.8 + random() * 1.3,
                n % 3 ? 'rgba(34,20,18,.12)' : 'rgba(255,236,206,.09)',
              ] as const,
          ),
          knot = (i * 3 + j) % 5 === 2 && ([60 + random() * 130, 22 + random() * 20] as const),
          shade = random() < 0.5 ? 'rgba(255,230,200,.05)' : 'rgba(30,16,20,.05)';
        /* boards that stick out on the right continue on the left */
        for (const s of [0, -SIZE])
          board(u + s, i * 64, (i * 3 + j + 3) % 2 ? a : b, strokes, knot, shade);
      }
    patches(x, 6, ['30,18,20', '255,232,200'], 0.06, 130);
  },
  /* Polished stone tiles with fine veins and shine */
  chess(x, [a, b]) {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const u = i * 64,
          v = j * 64;
        x.save();
        x.beginPath();
        x.rect(u, v, 64, 64);
        x.clip();
        x.fillStyle = (i + j) % 2 ? a : b;
        x.fillRect(u, v, 64, 64);
        for (let n = 0; n < 3; n++)
          patch(
            x,
            u + random() * 64,
            v + random() * 64,
            20 + random() * 14,
            n % 2 ? '214,234,250' : '14,32,58',
            0.08,
          );
        /* Veins run through in every direction, not on every tile */
        for (let n = 0; n < 2; n++) {
          if (random() < 0.45) continue;
          const q = random() * TAU,
            p = u + 32 + random() * 24 - 12,
            o = v + 32 + random() * 24 - 12;
          x.strokeStyle = n ? 'rgba(14,32,58,.13)' : 'rgba(224,240,252,.17)';
          x.lineWidth = 0.7 + random() * 0.6;
          x.beginPath();
          x.moveTo(p - cos(q) * 50, o - sin(q) * 50);
          for (let l = -36; l < 60; l += 12)
            x.lineTo(p + cos(q) * l + random() * 8 - 4, o + sin(q) * l + random() * 8 - 4);
          x.stroke();
        }
        x.restore();
        slope(x, u, v, 64, 0.1, 0.12);
        bevel(x, u, v, 64, 'rgba(230,242,252,.2)', 'rgba(12,26,46,.17)', 'rgba(14,28,48,.36)', 1.5);
        x.strokeStyle = 'rgba(255,255,255,.17)';
        x.lineWidth = 3;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(u + 9, v + 15);
        x.quadraticCurveTo(u + 9, v + 9, u + 22, v + 9);
        x.stroke();
      }
    patches(x, 6, ['12,26,50', '214,232,250'], 0.06, 130);
  },
  /* Mown stripes made of single blades of grass, with clover and daisies */
  lawn(x, [a, b]) {
    for (let i = 0; i < 4; i++) {
      x.fillStyle = i % 2 ? a : b;
      x.fillRect(i * 128, 0, 128, SIZE);
    }
    patches(x, 12, ['14,50,26', '196,232,130'], 0.09, 100);
    x.lineCap = 'round';
    const greens = [
      'rgba(14,44,24,.2)',
      'rgba(176,226,140,.13)',
      'rgba(20,60,30,.17)',
      'rgba(214,240,160,.1)',
    ];
    /* mown up and down in turns, so the blades lean the other way in every second stripe */
    for (let n = 0; n < 2600; n++) {
      const u = 3 + random() * (SIZE - 6),
        v = 10 + random() * (SIZE - 12),
        up = floor(u / 128) % 2 ? 1 : -1,
        l = 5 + random() * 5;
      x.strokeStyle = greens[n % 4]!;
      x.lineWidth = 1 + random() * 0.7;
      x.beginPath();
      x.moveTo(u, v);
      x.quadraticCurveTo(u, v - l * 0.6, u + up * (1 + random() * 2.5), v - l);
      x.stroke();
    }
    for (let i = 0; i < 26; i++) {
      const u = 14 + ((i * 197) % (SIZE - 28)),
        v = 14 + ((i * i * 53 + i * 131) % (SIZE - 28));
      if (i % 5)
        for (let k = 0; k < 3; k++) {
          const q = (k / 3) * TAU + i;
          disc(x, u + cos(q) * 2.8, v + sin(q) * 2.8, 2.7, 'rgba(120,176,92,.42)');
          disc(x, u + cos(q) * 2.8, v + sin(q) * 2.8, 1.2, 'rgba(200,232,160,.3)');
        }
      else {
        for (let k = 0; k < 7; k++) {
          const q = (k / 7) * TAU;
          disc(x, u + cos(q) * 3.4, v + sin(q) * 3.4, 1.7, 'rgba(236,240,224,.5)');
        }
        disc(x, u, v, 2, 'rgba(228,196,96,.62)');
      }
    }
  },
  /* Street rug from a children's room, printed on short pile */
  playrug(x, [a, b]) {
    x.fillStyle = a;
    x.fillRect(0, 0, SIZE, SIZE);
    for (const [u, v, w, h] of [
      [130, 130, 350, 140],
      [130, 330, 150, 150],
    ] as const) {
      x.fillStyle = 'rgba(190,240,190,.1)';
      x.beginPath();
      x.roundRect(u, v, w, h, 26);
      x.fill();
      x.strokeStyle = 'rgba(214,250,206,.14)';
      x.lineWidth = 2;
      x.stroke();
    }
    /* Car park. No pond, that would look like a puddle. */
    x.fillStyle = 'rgba(30,40,60,.12)';
    x.fillRect(320, 350, 141, 90);
    x.fillStyle = 'rgba(255,255,255,.15)';
    for (let i = 0; i < 5; i++) x.fillRect(320 + i * 34, 350, 5, 90);
    x.fillRect(320, 350, 141, 5);
    /* House with chimney, door, windows and garden path */
    x.fillStyle = 'rgba(16,40,34,.2)';
    x.fillRect(186, 188, 82, 54);
    x.fillStyle = 'rgba(236,226,200,.16)';
    x.fillRect(212, 234, 16, 34);
    x.fillStyle = '#665966';
    x.fillRect(242, 146, 13, 24);
    x.fillStyle = '#776a78';
    x.fillRect(180, 180, 80, 54);
    x.fillStyle = 'rgba(255,255,255,.07)';
    x.fillRect(180, 180, 80, 3);
    x.fillRect(180, 180, 3, 54);
    x.fillStyle = '#5f4d5c';
    x.beginPath();
    x.roundRect(212, 206, 16, 28, [6, 6, 0, 0]);
    x.fill();
    for (const u of [188, 236]) {
      x.fillStyle = 'rgba(246,226,160,.42)';
      x.fillRect(u, 194, 16, 16);
      x.fillStyle = '#665966';
      x.fillRect(u + 7, 194, 2, 16);
      x.fillRect(u, 201, 16, 2);
    }
    x.fillStyle = '#7d5f6b';
    x.beginPath();
    x.moveTo(168, 182);
    x.lineTo(220, 146);
    x.lineTo(272, 182);
    x.fill();
    x.strokeStyle = 'rgba(255,226,220,.13)';
    x.lineWidth = 1.5;
    for (const k of [0.36, 0.68]) {
      x.beginPath();
      x.moveTo(220 - 52 * k, 146 + 36 * k);
      x.lineTo(220 + 52 * k, 146 + 36 * k);
      x.stroke();
    }
    /* Trees from above */
    for (const [u, v] of [
      [340, 170],
      [390, 215],
      [440, 165],
      [170, 375],
      [225, 430],
      [240, 365],
    ] as const) {
      disc(x, u + 4, v + 5, 19, 'rgba(12,40,32,.2)');
      for (let k = 0; k < 7; k++) {
        const q = (k / 7) * TAU + u;
        disc(x, u + cos(q) * 11, v + sin(q) * 11, 9.5, '#356450');
      }
      disc(x, u, v, 13, '#3b6c56');
      disc(x, u - 5, v - 6, 7, 'rgba(180,230,180,.15)');
    }
    /* Roads with kerbs */
    const road = (color: string, w: number) => {
      x.fillStyle = color;
      x.fillRect(55 - w, 0, w * 2, SIZE);
      x.fillRect(0, 55 - w, SIZE, w * 2);
    };
    road('rgba(20,40,44,.3)', 39);
    road('rgba(226,230,226,.2)', 37.5);
    road(b, 35);
    x.strokeStyle = 'rgba(255,255,255,.25)';
    x.lineWidth = 4;
    x.setLineDash([22, 20.67]);
    x.beginPath();
    x.moveTo(55, 100);
    x.lineTo(55, SIZE + 10);
    x.moveTo(100, 55);
    x.lineTo(SIZE + 10, 55);
    x.stroke();
    x.setLineDash([]);
    /* Zebra crossings at the junction */
    x.fillStyle = 'rgba(255,255,255,.17)';
    for (let i = 0; i < 5; i++) {
      x.fillRect(25 + i * 13, 100, 7, 18);
      x.fillRect(100, 25 + i * 13, 18, 7);
    }
    const pile = ['rgba(255,255,255,.055)', 'rgba(8,24,30,.085)'];
    grain(x, 0, 0, SIZE, 7000, pile, 1.1, 2.2, [0, 2]);
    patches(x, 6, ['10,34,34', '220,244,224'], 0.06, 130);
  },
  /* Cinema carpet with stars, arcs and confetti */
  stars(x, [a, b]) {
    x.fillStyle = a;
    x.fillRect(0, 0, SIZE, SIZE);
    const star = (u: number, v: number, r: number, turn: number) => {
      x.beginPath();
      for (let k = 0; k < 10; k++) {
        const q = (k / 10) * TAU + turn,
          s = k % 2 ? r * 0.45 : r;
        x.lineTo(u + cos(q) * s, v + sin(q) * s);
      }
      x.closePath();
    };
    /* Swirls in the background */
    x.lineCap = 'round';
    x.strokeStyle = 'rgba(196,184,255,.07)';
    x.lineWidth = 12;
    wrapped(x, () => {
      for (const [u, v, r, q] of [
        [128, 128, 92, 0.4],
        [384, 150, 78, 2.6],
        [250, 380, 104, 4.4],
      ] as const) {
        x.beginPath();
        x.arc(u, v, r, q, q + PI * 1.1);
        x.stroke();
      }
    });
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const u = i * 128 + 64 + (j % 2 ? 24 : -24),
          v = j * 128 + 64,
          r = 15 + ((i * 5 + j * 3) % 4) * 5;
        if ((i + j) % 2) {
          const turn = i + j * 2;
          x.fillStyle = 'rgba(28,20,70,.2)';
          star(u + 2, v + 3, r, turn);
          x.fill();
          x.fillStyle = 'rgba(190,180,255,.24)';
          star(u, v, r, turn);
          x.fill();
          x.strokeStyle = 'rgba(226,218,255,.2)';
          x.lineWidth = 1.5;
          x.stroke();
          x.fillStyle = 'rgba(226,218,255,.14)';
          star(u, v, r * 0.5, turn);
          x.fill();
        } else {
          disc(x, u, v, 38, b);
          x.strokeStyle = 'rgba(206,196,255,.12)';
          x.lineWidth = 2;
          x.beginPath();
          x.arc(u, v, 37, 0, TAU);
          x.stroke();
          for (const [q, w, c] of [
            [24, 7, 'rgba(24,18,60,.25)'],
            [12, 4, 'rgba(24,18,60,.17)'],
          ] as const) {
            x.strokeStyle = c;
            x.lineWidth = w;
            x.beginPath();
            x.arc(u, v, q, i + j, i + j + PI);
            x.stroke();
          }
        }
      }
    /* Confetti woven into the carpet */
    for (let i = 0; i < 60; i++) {
      x.save();
      x.translate(8 + ((i * 197) % (SIZE - 16)), 8 + ((i * i * 37 + i * 89) % (SIZE - 16)));
      x.rotate(i * 1.7);
      x.fillStyle = ['rgba(255,196,226,.17)', 'rgba(176,226,255,.16)', 'rgba(255,236,170,.15)'][
        i % 3
      ]!;
      x.fillRect(-3.5, -1.3, 7, 2.6);
      x.restore();
    }
    const pile = ['rgba(236,226,255,.055)', 'rgba(18,10,50,.09)', 'rgba(190,170,255,.05)'];
    grain(x, 0, 0, SIZE, 7000, pile, 1.1, 2.4, [0, 3]);
    patches(x, 8, ['20,12,52', '210,200,255'], 0.07, 120);
  },
  /* Office carpet after the party for the good quarter: paper dots, strips and streamers */
  confetti(x, [a, b]) {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        x.fillStyle = (i + j) % 2 ? a : b;
        x.fillRect(i * 128, j * 128, 128, 128);
        bevel(
          x,
          i * 128,
          j * 128,
          128,
          'rgba(226,236,250,.1)',
          'rgba(16,26,48,.1)',
          'rgba(16,26,48,.24)',
        );
      }
    grain(x, 0, 0, SIZE, 6000, ['rgba(255,255,255,.05)', 'rgba(14,24,46,.08)'], 1.1, 2.2, [0, 2]);
    const colors = ['255,157,174', '255,226,130', '150,232,180', '160,206,255', '214,180,255'];
    x.lineCap = 'round';
    wrapped(x, () => {
      for (const [i, [u, v, turn]] of (
        [
          [90, 110, 0.4],
          [340, 60, 2.2],
          [430, 330, 4],
          [180, 380, 5.3],
        ] as const
      ).entries()) {
        x.save();
        x.translate(u, v);
        x.rotate(turn);
        x.strokeStyle = `rgba(${colors[i]},.26)`;
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(-44, 0);
        for (let l = -44; l < 44; l += 4) x.lineTo(l, sin(l * 0.2) * 8);
        x.stroke();
        x.restore();
      }
    });
    for (let i = 0; i < 230; i++) {
      const u = 6 + random() * (SIZE - 12),
        v = 6 + random() * (SIZE - 12),
        color = `rgba(${colors[i % 5]},${i % 3 ? 0.3 : 0.42})`;
      if (i % 2) disc(x, u, v, 2.6, color);
      else {
        x.save();
        x.translate(u, v);
        x.rotate(i * 1.7);
        x.fillStyle = color;
        x.fillRect(-4, -1.6, 8, 3.2);
        x.restore();
      }
    }
    patches(x, 6, ['14,24,46', '214,228,250'], 0.06, 130);
  },
  /* Glazed kitchen tiles, every second one with a painted blossom */
  tiles(x, [a, b]) {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const u = i * 64,
          v = j * 64,
          painted = (i + j) % 2;
        x.fillStyle = painted ? a : b;
        x.fillRect(u, v, 64, 64);
        for (let n = 0; n < 2; n++)
          patch(
            x,
            u + 20 + random() * 24,
            v + 20 + random() * 24,
            18,
            n ? '255,240,210' : '40,30,24',
            0.09,
          );
        if (painted) {
          for (let n = 0; n < 4; n++) {
            const q = (n * PI) / 2 + PI / 4;
            x.fillStyle = 'rgba(255,240,206,.26)';
            x.beginPath();
            x.ellipse(u + 33 + cos(q) * 11, v + 33 + sin(q) * 11, 9, 4.6, q, 0, TAU);
            x.fill();
          }
          disc(x, u + 33, v + 33, 3.4, 'rgba(120,60,40,.3)');
          for (const [p, q] of [
            [8, 8],
            [58, 8],
            [8, 58],
            [58, 58],
          ] as const)
            disc(x, u + p, v + q, 3.4, 'rgba(255,240,206,.2)');
        }
        slope(x, u, v, 64, 0.1, 0.1);
        bevel(x, u, v, 64, 'rgba(255,248,230,.24)', 'rgba(40,28,24,.2)', 'rgba(52,40,36,.5)', 2.5);
        x.strokeStyle = 'rgba(255,255,255,.17)';
        x.lineWidth = 3;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(u + 9, v + 16);
        x.quadraticCurveTo(u + 9, v + 9, u + 20, v + 9);
        x.stroke();
      }
    patches(x, 6, ['50,36,26', '255,240,214'], 0.06, 130);
  },
  /* Car park surface with bays on both sides of a line, a P and arrows */
  asphalt(x, [a, b]) {
    x.fillStyle = a;
    x.fillRect(0, 0, SIZE, SIZE);
    x.fillStyle = b;
    x.fillRect(0, 0, SIZE, 336);
    const stones = ['rgba(255,255,255,.07)', 'rgba(14,14,26,.13)', 'rgba(255,240,216,.05)'];
    grain(x, 0, 0, SIZE, 9000, stones, 1.2, 1.2, [1.6, 1.4]);
    x.fillStyle = 'rgba(255,255,255,.2)';
    x.fillRect(0, 165, SIZE, 6);
    for (let i = 0; i < 4; i++) x.fillRect(i * 128 + 61, 8, 6, 320);
    x.fillStyle = 'rgba(255,255,255,.17)';
    for (const u of [128, 384]) {
      x.fillRect(u - 34, 420, 44, 8);
      x.beginPath();
      x.moveTo(u + 34, 424);
      x.lineTo(u + 8, 408);
      x.lineTo(u + 8, 440);
      x.fill();
    }
    x.strokeStyle = 'rgba(255,255,255,.19)';
    x.lineWidth = 8;
    for (const [u, v] of [
      [128, 86],
      [384, 250],
    ] as const) {
      x.beginPath();
      x.moveTo(u - 12, v + 26);
      x.lineTo(u - 12, v - 24);
      x.lineTo(u + 4, v - 24);
      x.arc(u + 4, v - 10, 14, -PI / 2, PI / 2);
      x.lineTo(u - 12, v + 4);
      x.stroke();
    }
    /* worn paint */
    grain(x, 0, 0, SIZE, 1500, [a, b], 1.5, 1.5, [2, 2]);
    patches(x, 9, ['16,16,28', '224,226,238'], 0.07, 120);
  },
  /* Red runner with golden borders on light stone */
  redcarpet(x, [a, b]) {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        x.fillStyle = b;
        x.fillRect(i * 64, j * 64, 64, 64);
        slope(x, i * 64, j * 64, 64, 0.08, 0.09);
        bevel(
          x,
          i * 64,
          j * 64,
          64,
          'rgba(255,250,255,.16)',
          'rgba(30,22,40,.14)',
          'rgba(30,22,40,.34)',
        );
      }
    x.fillStyle = 'rgba(24,14,30,.22)';
    x.fillRect(74, 0, 374, SIZE);
    x.fillStyle = a;
    x.fillRect(80, 0, 352, SIZE);
    for (const u of [90, 416]) {
      x.fillStyle = 'rgba(240,206,130,.42)';
      x.fillRect(u, 0, 6, SIZE);
      x.fillStyle = 'rgba(240,206,130,.24)';
      x.fillRect(u + (u < 256 ? 11 : -7), 0, 2, SIZE);
    }
    /* Pattern woven into the red, only a little lighter */
    x.strokeStyle = 'rgba(255,206,190,.09)';
    x.lineWidth = 3;
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 8; j++) {
        const u = 146 + i * 73,
          v = j * 64 + (i % 2 ? 32 : 0);
        for (const o of [v, v + SIZE]) {
          x.beginPath();
          x.moveTo(u, o - 26);
          x.lineTo(u + 26, o);
          x.lineTo(u, o + 26);
          x.lineTo(u - 26, o);
          x.closePath();
          x.stroke();
        }
      }
    const pile = ['rgba(255,226,220,.055)', 'rgba(50,6,20,.09)'];
    x.save();
    x.beginPath();
    x.rect(80, 0, 352, SIZE);
    x.clip();
    grain(x, 0, 0, SIZE, 7000, pile, 1.1, 2.4, [0, 3]);
    x.restore();
    patches(x, 7, ['40,8,26', '255,226,216'], 0.06, 130);
  },
};

const paint = (x: Ctx, k: LookId<'floor'>) => PAINT[k](x, LOOKS.floor[k].c as [string, string]);
export const floorPattern = patterns(paint);

/* Picture for the selection in the HR office */
const previews: Partial<Record<LookId<'floor'>, string>> = {};
export const floorPreview = (k: LookId<'floor'>) =>
  (previews[k] ??= tile((x) => paint(x, k)).toDataURL());
