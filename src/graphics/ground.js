/* Floor covering that comes with each floor. The ones to buy are in floors.js. */
import { TAU, floor, random } from '../util.js';
import { g } from '../canvas.js';

/* Carpet tiles in the office, laid with alternating rotation, with a fine pile */
const floorTile = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const u = i * 128,
        v = j * 128,
        turned = (i + j) % 2;
      x.fillStyle = (i * 5 + j * 3) % 8 === 1 ? '#327075' : turned ? '#39777a' : '#347073';
      x.fillRect(u, v, 128, 128);
      for (let n = 0; n < 170; n++) {
        const l = 4 + random() * 9,
          a = random() * (128 - l),
          b = floor(random() * 32) * 4 + 1;
        x.fillStyle = n % 2 ? 'rgba(255,255,255,.035)' : 'rgba(10,30,40,.065)';
        if (turned) x.fillRect(u + a, v + b, l, 2);
        else x.fillRect(u + b, v + a, 2, l);
      }
      /* Joint with a light edge */
      x.fillStyle = 'rgba(16,44,50,.3)';
      x.fillRect(u, v, 128, 2);
      x.fillRect(u, v, 2, 128);
      x.fillStyle = 'rgba(200,240,232,.06)';
      x.fillRect(u + 2, v + 2, 126, 2);
      x.fillRect(u + 2, v + 2, 2, 126);
    }
  return c;
})();
/* Floor covering of each floor */
export const FLOORS = {};
FLOORS.office = g.createPattern(floorTile, 'repeat');
/* Block of tiles of 64 each, paint receives corner, column and row */
function tiled(paint) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) paint(x, i * 64, j * 64, i, j);
  return g.createPattern(c, 'repeat');
}
/* Raised floor with perforated panels, screws and scratches */
FLOORS.server = tiled((x, u, v, i, j) => {
  x.fillStyle = (i * 5 + j * 3) % 11 === 2 ? '#525c7e' : (i + j) % 2 ? '#5b6488' : '#566083';
  x.fillRect(u, v, 64, 64);
  x.fillStyle = 'rgba(255,255,255,.07)';
  x.fillRect(u + 1, v + 1, 62, 2);
  x.fillRect(u + 1, v + 1, 2, 62);
  if ((i * 3 + j * 5) % 7 === 1)
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 6; b++) {
        x.fillStyle = 'rgba(20,22,44,.42)';
        x.beginPath();
        x.arc(u + 12 + a * 8, v + 12 + b * 8, 2, 0, TAU);
        x.fill();
        x.fillStyle = 'rgba(200,210,250,.1)';
        x.fillRect(u + 11 + a * 8, v + 14 + b * 8, 2, 1);
      }
  else
    for (let n = 0; n < 7; n++) {
      x.fillStyle = n % 2 ? 'rgba(255,255,255,.05)' : 'rgba(16,18,44,.08)';
      x.fillRect(u + 6 + random() * 40, v + 6 + random() * 50, 3 + random() * 10, 1.5);
    }
  x.fillStyle = 'rgba(20,22,44,.35)';
  for (const a of [6, 58])
    for (const b of [6, 58]) {
      x.beginPath();
      x.arc(u + a, v + b, 1.6, 0, TAU);
      x.fill();
    }
  x.strokeStyle = 'rgba(24,26,52,.4)';
  x.lineWidth = 2;
  x.strokeRect(u, v, 64, 64);
});
/* Tiles with shine, speckles and a few darker ones */
FLOORS.canteen = tiled((x, u, v, i, j) => {
  x.fillStyle = (i * 3 + j * 5) % 13 === 4 ? '#b18e6b' : (i + j) % 2 ? '#b99673' : '#a9835f';
  x.fillRect(u, v, 64, 64);
  for (let n = 0; n < 14; n++) {
    x.fillStyle = n % 2 ? 'rgba(255,240,214,.1)' : 'rgba(70,42,28,.1)';
    x.fillRect(u + 4 + random() * 54, v + 4 + random() * 54, 2 + random() * 2, 2);
  }
  x.fillStyle = 'rgba(255,255,255,.1)';
  x.fillRect(u + 6, v + 6, 22, 4);
  x.fillRect(u + 6, v + 6, 4, 13);
  x.fillStyle = 'rgba(70,42,28,.12)';
  x.fillRect(u + 1, v + 58, 62, 5);
  x.fillRect(u + 58, v + 1, 5, 57);
  x.strokeStyle = 'rgba(70,42,28,.3)';
  x.lineWidth = 2;
  x.strokeRect(u, v, 64, 64);
});
/* Smooth concrete in large slabs with speckles and a few stains */
FLOORS.mailroom = tiled((x, u, v, i, j) => {
  x.fillStyle = (i >> 1) + (j >> 1) === 1 ? '#69727f' : '#6e7784';
  x.fillRect(u, v, 64, 64);
  for (let n = 0; n < 34; n++) {
    x.fillStyle = n % 2 ? 'rgba(255,255,255,.05)' : 'rgba(20,26,40,.08)';
    x.fillRect(u + random() * 61, v + random() * 61, 2 + random() * 2, 2);
  }
  x.fillStyle = 'rgba(24,30,46,.28)';
  if (!(i % 2)) x.fillRect(u, v, 2.5, 64);
  if (!(j % 2)) x.fillRect(u, v, 64, 2.5);
});
/* Worn linoleum in large sheets, with scratches and lighter paths */
FLOORS.archive = tiled((x, u, v, i, j) => {
  x.fillStyle = (i >> 1) % 2 ? '#716c60' : '#756f62';
  x.fillRect(u, v, 64, 64);
  for (let n = 0; n < 26; n++) {
    x.fillStyle = n % 3 ? 'rgba(30,24,30,.09)' : 'rgba(255,240,210,.07)';
    x.fillRect(u + random() * 58, v + random() * 61, 3 + random() * 4, 2);
  }
  x.fillStyle = 'rgba(34,26,32,.3)';
  if (!(i % 2)) x.fillRect(u, v, 2, 64);
  if ((i >> 1) % 2 ? j === 1 : j === 3) x.fillRect(u, v, 64, 2);
});
/* Coated concrete: large even areas with a fine grain and a few repaired spots */
FLOORS.carpark = tiled((x, u, v, i, j) => {
  x.fillStyle = (i >> 2) + (j >> 2) === 1 ? '#6d7078' : '#70737b';
  x.fillRect(u, v, 64, 64);
  for (let n = 0; n < 40; n++) {
    x.fillStyle = n % 2 ? 'rgba(255,255,255,.045)' : 'rgba(20,18,34,.07)';
    x.fillRect(u + random() * 62, v + random() * 62, 2, 2);
  }
  x.fillStyle = 'rgba(24,22,36,.3)';
  if (!(i % 4)) x.fillRect(u, v, 2.5, 64);
  if (!(j % 4)) x.fillRect(u, v, 64, 2.5);
});
/* Dark red carpet with small golden diamonds and a fine pile */
FLOORS.executive = tiled((x, u, v, i, j) => {
  x.fillStyle = (i + j) % 2 ? '#74414f' : '#6d3c4a';
  x.fillRect(u, v, 64, 64);
  for (let n = 0; n < 60; n++) {
    x.fillStyle = n % 2 ? 'rgba(255,220,220,.045)' : 'rgba(40,8,26,.08)';
    x.fillRect(u + random() * 60, v + random() * 58, 2, 3 + random() * 5);
  }
  x.strokeStyle = 'rgba(232,190,120,.17)';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(u + 32, v + 6);
  x.lineTo(u + 58, v + 32);
  x.lineTo(u + 32, v + 58);
  x.lineTo(u + 6, v + 32);
  x.closePath();
  x.stroke();
  x.fillStyle = 'rgba(232,190,120,.2)';
  x.beginPath();
  x.moveTo(u + 32, v + 26);
  x.lineTo(u + 38, v + 32);
  x.lineTo(u + 32, v + 38);
  x.lineTo(u + 26, v + 32);
  x.fill();
});
