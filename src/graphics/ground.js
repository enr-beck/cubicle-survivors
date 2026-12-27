/* Floor covering that comes with each floor. The ones to buy are in floors.js. */
import { TAU, PI, cos, random, sin } from '../util.js';
import { D, Z, g } from '../canvas.js';

const SIZE = 512;

/* Pixels per unit. Large and sharp screens show more than one pixel per unit, there the floor is drawn
   twice as fine. Phones and small windows would only pay for it with memory. */
const fineness = () => (D * Z > 1.25 ? 2 : 1);

/* Soft patch of a color without alpha, for example '20,30,40' */
function patch(x, u, v, r, color, a, ry = r) {
  x.save();
  x.translate(u, v);
  x.scale(1, ry / r);
  const fade = x.createRadialGradient(0, 0, 0, 0, 0, r);
  fade.addColorStop(0, `rgba(${color},${a})`);
  fade.addColorStop(1, `rgba(${color},0)`);
  x.fillStyle = fade;
  x.fillRect(-r, -r, r * 2, r * 2);
  x.restore();
}
/* Patches all over the tile. Those at the edge continue on the other side, so that no seam shows. */
function patches(x, n, colors, a, r) {
  for (let i = 0; i < n; i++) {
    const u = random() * SIZE,
      v = random() * SIZE,
      q = r * (0.5 + random() * 0.5);
    for (const s of [-SIZE, 0, SIZE])
      for (const t of [-SIZE, 0, SIZE])
        if (u + s > -q && u + s < SIZE + q && v + t > -q && v + t < SIZE + q)
          patch(x, u + s, v + t, q, colors[i % colors.length], a, q * 0.7);
  }
}
/* Many small strokes w × h in alternating colours, l: how much longer they can be in both directions */
function grain(x, u, v, size, n, colors, w, h, l = [0, 0]) {
  for (let i = 0; i < n; i++) {
    const a = w + random() * l[0],
      b = h + random() * l[1];
    x.fillStyle = colors[i % colors.length];
    x.fillRect(u + random() * (size - a), v + random() * (size - b), a, b);
  }
}
/* Edge of a slab: light at the top left, dark at the bottom right, then the joint */
function bevel(x, u, v, size, light, dark, joint, w = 2) {
  x.fillStyle = light;
  x.fillRect(u + w, v + w, size - w, 1.5);
  x.fillRect(u + w, v + w, 1.5, size - w);
  x.fillStyle = dark;
  x.fillRect(u + w, v + size - 2, size - w, 2);
  x.fillRect(u + size - 2, v + w, 2, size - w);
  x.fillStyle = joint;
  x.fillRect(u, v, size, w);
  x.fillRect(u, v, w, size);
}
/* Light falls across a slab from the top left */
function slope(x, u, v, size, a, b) {
  const fade = x.createLinearGradient(u, v, u + size, v + size);
  fade.addColorStop(0, `rgba(255,255,255,${a})`);
  fade.addColorStop(0.5, 'rgba(255,255,255,0)');
  fade.addColorStop(0.5, 'rgba(20,10,30,0)');
  fade.addColorStop(1, `rgba(20,10,30,${b})`);
  x.fillStyle = fade;
  x.fillRect(u, v, size, size);
}
/* Hairline crack with a light edge that ends before it leaves the slab */
function crack(x, u, v, angle, length, color) {
  const points = [[u, v]];
  for (let l = 0; l < length; l += 9) {
    angle += (random() - 0.5) * 1.1;
    points.push([(u += cos(angle) * 9), (v += sin(angle) * 9)]);
  }
  for (const [d, c, w] of [
    [1.2, 'rgba(255,255,255,.12)', 1.2],
    [0, color, 1.3],
  ]) {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    for (const [a, b] of points) x.lineTo(a + d, b + d);
    x.stroke();
  }
}

/* paint: slabs of 512 / count each, receives corner, column and row. after: the whole tile */
const slabs = (count, paint, after) => (x) => {
  const size = SIZE / count;
  for (let i = 0; i < count; i++)
    for (let j = 0; j < count; j++) paint(x, i * size, j * size, i, j);
  after?.(x);
};

const PAINT = {
  /* Carpet tiles, laid with alternating rotation, with a dense pile in several shades */
  office: slabs(
    4,
    (x, u, v, i, j) => {
      const turned = (i + j) % 2;
      x.fillStyle = (i * 5 + j * 3) % 8 === 1 ? '#327075' : turned ? '#39777a' : '#347073';
      x.fillRect(u, v, 128, 128);
      const pile = [
          'rgba(255,255,255,.05)',
          'rgba(10,30,40,.075)',
          'rgba(120,220,200,.055)',
          'rgba(8,26,52,.07)',
        ],
        l = [9, 0];
      grain(x, u, v, 128, 900, pile, turned ? 3 : 1.2, turned ? 1.2 : 3, turned ? l : [0, 9]);
      /* a few loops catch the light */
      grain(x, u, v, 128, 60, ['rgba(214,255,240,.13)', 'rgba(6,24,34,.16)'], 1.6, 1.6);
      slope(x, u, v, 128, 0.045, 0.07);
      bevel(x, u, v, 128, 'rgba(200,240,232,.12)', 'rgba(10,34,42,.16)', 'rgba(12,38,44,.42)');
    },
    (x) => patches(x, 9, ['8,34,44', '170,230,215'], 0.09, 120),
  ),
  /* Raised floor with brushed panels, screws, scratches and perforated panels */
  server: slabs(
    8,
    (x, u, v, i, j) => {
      x.fillStyle = (i * 5 + j * 3) % 11 === 2 ? '#525c7e' : (i + j) % 2 ? '#5b6488' : '#566083';
      x.fillRect(u, v, 64, 64);
      grain(x, u, v, 64, 70, ['rgba(255,255,255,.035)', 'rgba(16,18,44,.05)'], 14, 1, [30, 0]);
      slope(x, u, v, 64, 0.09, 0.13);
      if ((i * 3 + j * 5) % 7 === 1)
        for (let a = 0; a < 6; a++)
          for (let b = 0; b < 6; b++) {
            const p = u + 12 + a * 8,
              q = v + 12 + b * 8;
            x.fillStyle = 'rgba(214,222,255,.2)';
            x.beginPath();
            x.arc(p + 0.6, q + 0.8, 2.3, 0, TAU);
            x.fill();
            x.fillStyle = 'rgba(20,22,44,.72)';
            x.beginPath();
            x.arc(p, q, 2.1, 0, TAU);
            x.fill();
          }
      else if (random() < 0.45) {
        x.strokeStyle = 'rgba(226,232,255,.13)';
        x.lineWidth = 1;
        x.beginPath();
        const a = u + 14 + random() * 24,
          b = v + 14 + random() * 30;
        x.moveTo(a, b);
        x.lineTo(a + 8 + random() * 14, b + random() * 12 - 6);
        x.stroke();
      }
      bevel(x, u, v, 64, 'rgba(226,232,255,.16)', 'rgba(16,18,42,.24)', 'rgba(20,22,46,.6)');
      for (const a of [7.5, 57])
        for (const b of [7.5, 57]) {
          x.fillStyle = 'rgba(20,22,44,.45)';
          x.beginPath();
          x.arc(u + a, v + b, 2.5, 0, TAU);
          x.fill();
          x.fillStyle = '#8089ab';
          x.beginPath();
          x.arc(u + a - 0.3, v + b - 0.3, 1.8, 0, TAU);
          x.fill();
          x.strokeStyle = 'rgba(20,22,44,.7)';
          x.lineWidth = 0.8;
          x.beginPath();
          x.moveTo(u + a - 1.5, v + b - 1);
          x.lineTo(u + a + 0.9, v + b + 0.4);
          x.stroke();
        }
    },
    (x) => patches(x, 7, ['18,20,52', '190,204,255'], 0.08, 130),
  ),
  /* Glazed tiles: rounded edges, clouds in the glaze, shine, a few chipped or darker ones */
  canteen: slabs(
    8,
    (x, u, v, i, j) => {
      x.fillStyle = '#8b6a4c';
      x.fillRect(u, v, 64, 64);
      grain(x, u, v, 64, 24, ['rgba(255,240,214,.1)', 'rgba(50,28,20,.14)'], 1.5, 1.5);
      x.save();
      x.beginPath();
      x.roundRect(u + 1.5, v + 1.5, 61, 61, 4);
      x.clip();
      x.fillStyle = (i * 3 + j * 5) % 13 === 4 ? '#b18e6b' : (i + j) % 2 ? '#b99673' : '#a9835f';
      x.fillRect(u, v, 64, 64);
      for (let n = 0; n < 3; n++)
        patch(
          x,
          u + random() * 64,
          v + random() * 64,
          16 + random() * 18,
          n % 2 ? '255,236,204' : '92,54,32',
          0.13,
        );
      grain(x, u, v, 64, 26, ['rgba(255,240,214,.16)', 'rgba(70,42,28,.17)'], 1, 1, [1.4, 1]);
      slope(x, u, v, 64, 0.14, 0.13);
      if ((i * 7 + j * 3) % 23 === 5) crack(x, u + 20, v + 2, 1.2, 44, 'rgba(70,42,28,.4)');
      x.restore();
      /* Rounded edge and the shine of the glaze */
      x.lineWidth = 1.8;
      x.lineCap = 'round';
      x.strokeStyle = 'rgba(255,248,232,.34)';
      x.beginPath();
      x.moveTo(u + 3, v + 56);
      x.lineTo(u + 3, v + 6);
      x.arc(u + 6, v + 6, 3, PI, PI * 1.5);
      x.lineTo(u + 56, v + 3);
      x.stroke();
      x.strokeStyle = 'rgba(62,34,24,.3)';
      x.beginPath();
      x.moveTo(u + 61, v + 7);
      x.lineTo(u + 61, v + 58);
      x.arc(u + 58, v + 58, 3, 0, PI / 2);
      x.lineTo(u + 7, v + 61);
      x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.2)';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(u + 10, v + 17);
      x.quadraticCurveTo(u + 10, v + 10, u + 24, v + 10);
      x.stroke();
    },
    (x) => patches(x, 6, ['84,48,28', '255,236,200'], 0.07, 130),
  ),
  /* Smooth concrete in large slabs with pores, clouds and cracks */
  mailroom: slabs(
    4,
    (x, u, v, i, j) => {
      x.fillStyle = (i + j) % 2 ? '#69727f' : '#6e7784';
      x.fillRect(u, v, 128, 128);
      for (let n = 0; n < 5; n++)
        patch(
          x,
          u + 30 + random() * 68,
          v + 30 + random() * 68,
          30,
          n % 2 ? '206,216,232' : '30,36,54',
          0.08,
        );
      grain(x, u, v, 128, 420, ['rgba(255,255,255,.06)', 'rgba(20,26,40,.1)'], 1, 1, [1.4, 1]);
      grain(x, u, v, 128, 16, ['rgba(20,26,40,.3)'], 1.6, 1.6);
      slope(x, u, v, 128, 0.05, 0.07);
      if (i === 2 && j === 1) crack(x, u + 26, v + 30, 0.7, 76, 'rgba(24,30,46,.36)');
      bevel(x, u, v, 128, 'rgba(226,234,246,.13)', 'rgba(24,30,46,.14)', 'rgba(24,30,46,.42)', 2.5);
    },
    (x) => patches(x, 7, ['24,30,46', '200,212,230'], 0.07, 140),
  ),
  /* Worn linoleum in large sheets, mottled, with scratches */
  archive: slabs(
    4,
    (x, u, v, i, j) => {
      x.fillStyle = i % 2 ? '#716c60' : '#756f62';
      x.fillRect(u, v, 128, 128);
      x.save();
      x.beginPath();
      x.rect(u, v, 128, 128);
      x.clip();
      x.lineCap = 'round';
      for (let n = 0; n < 30; n++) {
        const a = u + random() * 128,
          b = v + random() * 128,
          l = 5 + random() * 9;
        x.strokeStyle = ['rgba(30,24,30,.06)', 'rgba(255,240,210,.05)', 'rgba(110,70,40,.06)'][
          n % 3
        ];
        x.lineWidth = 3 + random() * 6;
        x.beginPath();
        x.moveTo(a, b);
        x.quadraticCurveTo(a + random() * 14 - 7, b + l / 2, a + random() * 10 - 5, b + l);
        x.stroke();
      }
      x.restore();
      grain(x, u, v, 128, 150, ['rgba(255,240,210,.07)', 'rgba(30,24,30,.1)'], 1, 1.4, [1, 2]);
      x.fillStyle = 'rgba(34,26,32,.42)';
      if (!(i % 2)) x.fillRect(u, v, 1.8, 128);
      if (j === (i % 2 ? 0 : 2)) x.fillRect(u, v, 128, 1.8);
      x.fillStyle = 'rgba(255,244,216,.12)';
      if (!(i % 2)) x.fillRect(u + 1.8, v, 1.4, 128);
      if (j === (i % 2 ? 0 : 2)) x.fillRect(u, v + 1.8, 128, 1.4);
    },
    (x) => patches(x, 8, ['26,20,28', '240,224,190'], 0.08, 130),
  ),
  /* Coated concrete: large even areas with a fine grain, dried puddles and cracks */
  carpark: slabs(
    2,
    (x, u, v, i, j) => {
      x.fillStyle = i + j === 1 ? '#6d7078' : '#70737b';
      x.fillRect(u, v, 256, 256);
      const stone = ['rgba(255,255,255,.055)', 'rgba(20,18,34,.09)', 'rgba(255,240,220,.04)'];
      grain(x, u, v, 256, 2600, stone, 1, 1, [1.3, 1]);
      grain(x, u, v, 256, 40, ['rgba(20,18,34,.26)', 'rgba(235,238,250,.16)'], 1.7, 1.7);
      if (i === j) crack(x, u + 70, v + 50, 0.9, 130, 'rgba(24,22,36,.38)');
      bevel(x, u, v, 256, 'rgba(230,234,246,.12)', 'rgba(24,22,36,.12)', 'rgba(24,22,36,.44)', 2.5);
    },
    (x) => patches(x, 10, ['22,20,34', '214,218,232'], 0.085, 120),
  ),
  /* Dark red carpet with a woven golden pattern and a dense pile */
  executive: slabs(
    8,
    (x, u, v, i, j) => {
      x.fillStyle = (i + j) % 2 ? '#74414f' : '#6d3c4a';
      x.fillRect(u, v, 64, 64);
      const frame = (r) => {
        x.beginPath();
        x.moveTo(u + 32, v + 32 - r);
        x.lineTo(u + 32 + r, v + 32);
        x.lineTo(u + 32, v + 32 + r);
        x.lineTo(u + 32 - r, v + 32);
        x.closePath();
      };
      x.fillStyle = 'rgba(40,8,26,.13)';
      frame(26);
      x.fill();
      for (const [r, w, a] of [
        [26, 2, 0.24],
        [21, 1, 0.16],
      ]) {
        x.strokeStyle = `rgba(232,190,120,${a})`;
        x.lineWidth = w;
        frame(r);
        x.stroke();
      }
      /* Blossom in the middle, small dots where the diamonds meet */
      for (let n = 0; n < 4; n++) {
        const a = (n * PI) / 2;
        x.fillStyle = 'rgba(232,190,120,.24)';
        x.beginPath();
        x.ellipse(u + 32 + cos(a) * 6, v + 32 + sin(a) * 6, 5, 2.4, a, 0, TAU);
        x.fill();
      }
      x.fillStyle = 'rgba(240,206,142,.32)';
      x.beginPath();
      x.arc(u + 32, v + 32, 2, 0, TAU);
      x.fill();
      x.fillStyle = 'rgba(232,190,120,.2)';
      for (const [a, b] of [
        [3, 3],
        [61, 3],
        [3, 61],
        [61, 61],
      ]) {
        x.beginPath();
        x.arc(u + a, v + b, 2.2, 0, TAU);
        x.fill();
      }
      const pile = ['rgba(255,220,220,.05)', 'rgba(40,8,26,.1)', 'rgba(255,170,150,.04)'];
      grain(x, u, v, 64, 230, pile, 1.1, 2.5, [0, 4]);
    },
    (x) => patches(x, 9, ['34,6,24', '255,206,196'], 0.08, 120),
  ),
  /* Polished slabs with veins, for the corridors of the executive floor */
  marble: slabs(4, (x, u, v, i, j) => {
    x.save();
    x.beginPath();
    x.rect(u, v, 128, 128);
    x.clip();
    x.fillStyle = (i + j) % 2 ? '#b8b1ad' : '#aea7a5';
    x.fillRect(u, v, 128, 128);
    for (let n = 0; n < 5; n++)
      patch(
        x,
        u + random() * 128,
        v + random() * 128,
        26 + random() * 30,
        n % 2 ? '255,252,246' : '104,94,116',
        0.16,
      );
    x.lineCap = 'round';
    x.lineJoin = 'round';
    /* Veins get thinner on the way and branch off */
    const vein = (a, b, w, angle, color) => {
      while (w > 0.35 && b < v + 134) {
        const q = angle + (random() - 0.5) * 1.3,
          l = 7 + random() * 9;
        x.strokeStyle = color;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo((a += cos(q) * l), (b += sin(q) * l));
        x.stroke();
        if (w > 0.8 && random() < 0.22)
          vein(a, b, w * 0.55, q + (random() < 0.5 ? 0.8 : -0.8), color);
        w *= 0.965;
      }
    };
    for (let n = 0; n < 4; n++)
      vein(
        u + random() * 128,
        v - 4,
        1 + random() * 1.6,
        1.1 + random() * 0.7,
        n % 2 ? 'rgba(92,84,104,.26)' : 'rgba(255,255,255,.34)',
      );
    /* Shine */
    const shine = x.createLinearGradient(u, v, u + 60, v + 18);
    shine.addColorStop(0, 'rgba(255,255,255,0)');
    shine.addColorStop(0.5, 'rgba(255,255,255,.2)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = shine;
    x.fillRect(u, v, 128, 128);
    x.restore();
    bevel(x, u, v, 128, 'rgba(255,255,255,.3)', 'rgba(70,60,82,.2)', 'rgba(70,60,82,.45)');
  }),
};

/* Drawn the first time it is needed, and again when the window moves to a much sharper or coarser screen */
const patterns = {};
export function ground(k) {
  const q = fineness();
  if (patterns[k]?.q === q) return patterns[k].pattern;
  const c = document.createElement('canvas');
  c.width = c.height = SIZE * q;
  const x = c.getContext('2d');
  x.scale(q, q);
  PAINT[k](x);
  const pattern = g.createPattern(c, 'repeat');
  pattern.setTransform({ a: 1 / q, d: 1 / q });
  patterns[k] = { q, pattern };
  return pattern;
}
