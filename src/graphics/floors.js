/* Floor coverings to buy, as seamless tiles. Patterns stay pale, so that nothing looks like a danger. */
import { TAU, PI, sin, cos } from '../util.js';
import { g } from '../canvas.js';
import { LOOKS } from '../data/looks.js';

const SIZE = 512;
const DARK = 'rgba(16,24,44,.22)',
  LIGHT = 'rgba(255,255,255,.07)';

const PAINT = {
  /* Floorboards with staggered joints */
  parquet(x, [a, b]) {
    for (let i = 0; i < 8; i++)
      for (let j = -1; j < 3; j++) {
        const u = j * 256 + ((i * 96) % 256),
          v = i * 64;
        x.fillStyle = (i * 3 + j + 3) % 2 ? a : b;
        x.fillRect(u, v, 256, 64);
        x.strokeStyle = DARK;
        x.lineWidth = 2;
        x.strokeRect(u, v, 256, 64);
        x.strokeStyle = 'rgba(30,20,20,.1)';
        for (const [m, l] of [
          [16, 90],
          [34, 150],
          [48, 60],
        ]) {
          x.beginPath();
          x.moveTo(u + 20 + ((i * 37 + m) % 70), v + m);
          x.lineTo(u + 20 + ((i * 37 + m) % 70) + l, v + m);
          x.stroke();
        }
      }
  },
  chess(x, [a, b]) {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        x.fillStyle = (i + j) % 2 ? a : b;
        x.fillRect(i * 64, j * 64, 64, 64);
        x.fillStyle = LIGHT;
        x.fillRect(i * 64 + 6, j * 64 + 6, 52, 3);
      }
  },
  /* mown stripes with tufts of grass */
  lawn(x, [a, b]) {
    for (let i = 0; i < 4; i++) {
      x.fillStyle = i % 2 ? a : b;
      x.fillRect(i * 128, 0, 128, SIZE);
    }
    x.lineWidth = 2.5;
    x.lineCap = 'round';
    for (let i = 0; i < 130; i++) {
      const u = 8 + ((i * 197) % (SIZE - 16)),
        v = 12 + ((i * i * 53 + i * 131) % (SIZE - 16));
      x.strokeStyle = i % 3 ? 'rgba(14,44,24,.24)' : 'rgba(210,255,190,.14)';
      x.beginPath();
      x.moveTo(u - 4, v - 7);
      x.lineTo(u, v);
      x.lineTo(u + 4, v - 8);
      x.stroke();
    }
  },
  /* Street rug from a children's room */
  playrug(x, [a, b]) {
    x.fillStyle = a;
    x.fillRect(0, 0, SIZE, SIZE);
    x.fillStyle = 'rgba(190,240,190,.1)';
    for (const [u, v, w, h] of [
      [130, 130, 350, 140],
      [130, 330, 150, 150],
    ]) {
      x.beginPath();
      x.roundRect(u, v, w, h, 26);
      x.fill();
    }
    /* House, trees and car park. No pond, that would look like a puddle. */
    x.fillStyle = 'rgba(255,255,255,.12)';
    for (let i = 0; i < 5; i++) x.fillRect(320 + i * 34, 350, 5, 90);
    x.fillRect(320, 350, 141, 5);
    x.fillStyle = '#776a78';
    x.fillRect(180, 180, 80, 54);
    x.fillStyle = '#7d5f6b';
    x.beginPath();
    x.moveTo(168, 182);
    x.lineTo(220, 146);
    x.lineTo(272, 182);
    x.fill();
    x.fillStyle = 'rgba(16,56,40,.35)';
    for (const [u, v] of [
      [340, 170],
      [390, 215],
      [440, 165],
      [170, 375],
      [225, 430],
      [240, 365],
    ]) {
      x.beginPath();
      x.arc(u, v, 19, 0, TAU);
      x.fill();
    }
    x.fillStyle = b;
    x.fillRect(20, 0, 70, SIZE);
    x.fillRect(0, 20, SIZE, 70);
    x.strokeStyle = 'rgba(255,255,255,.2)';
    x.lineWidth = 4;
    x.setLineDash([22, 20.67]);
    x.beginPath();
    x.moveTo(55, 100);
    x.lineTo(55, SIZE + 10);
    x.moveTo(100, 55);
    x.lineTo(SIZE + 10, 55);
    x.stroke();
    x.setLineDash([]);
  },
  /* Cinema carpet with stars and arcs */
  stars(x, [a, b]) {
    x.fillStyle = a;
    x.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const u = i * 128 + 64 + (j % 2 ? 24 : -24),
          v = j * 128 + 64,
          r = 15 + ((i * 5 + j * 3) % 4) * 5;
        if ((i + j) % 2) {
          x.fillStyle = 'rgba(190,180,255,.2)';
          x.beginPath();
          for (let k = 0; k < 10; k++) {
            const q = (k / 10) * TAU + i + j * 2,
              s = k % 2 ? r * 0.45 : r;
            x.lineTo(u + cos(q) * s, v + sin(q) * s);
          }
          x.fill();
        } else {
          x.fillStyle = b;
          x.beginPath();
          x.arc(u, v, 38, 0, TAU);
          x.fill();
          x.strokeStyle = 'rgba(24,18,60,.25)';
          x.lineWidth = 7;
          x.lineCap = 'round';
          x.beginPath();
          x.arc(u, v, 24, i + j, i + j + PI);
          x.stroke();
        }
      }
  },
};

const tiles = {},
  patterns = {},
  previews = {};

function tile(k) {
  if (tiles[k]) return tiles[k];
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  PAINT[k](c.getContext('2d'), LOOKS.floor[k].c);
  return (tiles[k] = c);
}
export const floorPattern = (k) => (patterns[k] ??= g.createPattern(tile(k), 'repeat'));
/* Picture for the selection in the HR office */
export const floorPreview = (k) => (previews[k] ??= tile(k).toDataURL());
