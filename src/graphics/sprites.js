/* Vorgezeichnete Bilder der Figuren und Symbole für die Oberfläche. */
import { ceil, clamp, max, min } from '../util.js';
import { g, D, Z } from '../canvas.js';
import { pen, dot, findEyes } from './primitives.js';
import { ART } from './art.js';
import { OUTFITS } from './outfits.js';
import { BADGES, BADGE_SIZE } from './badges.js';
import { paintPortrait } from './portraits.js';

const SP = {};

function sprite(k, f = 0, outfit = '') {
  /* 3 is enough for the normal camera. The near one on a sharp screen needs more, or figures look blurry. */
  const S = ceil(clamp(D * Z, 3, 4)),
    id = k + f + outfit + S;
  if (SP[id]) return SP[id];
  const [w, h, fn] = ART[k],
    /* Hüte ragen über die Figur hinaus */
    P = outfit ? 34 : 6,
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
  const eyes = findEyes(() => fn(c, f, OUTFITS[outfit]));
  const b = mk(),
    d = b.getContext('2d');
  d.drawImage(a, 0, 0);
  d.globalCompositeOperation = 'source-in';
  d.fillStyle = '#fff';
  d.fillRect(0, 0, b.width, b.height);
  return (SP[id] = { a, b, eyes, x: -w / 2 - P, y: -h - P, w: w + P * 2, h: h + P * 2 });
}

/* Schwarz-Weiß-Fassung für die Kopien des Kopierers, erst bei Bedarf gezeichnet */
function grayscale(s) {
  if (s.gray) return s.gray;
  const c = document.createElement('canvas');
  c.width = s.a.width;
  c.height = s.a.height;
  const x = c.getContext('2d');
  x.drawImage(s.a, 0, 0);
  x.globalCompositeOperation = 'saturation';
  x.fillStyle = '#808080';
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(s.a, 0, 0);
  return (s.gray = c);
}

/* look: 'white' beim Treffer, 'gray' für Kopien */
export function put(k, f, x, y, rot = 0, sx = 1, sy = 1, look = '', outfit = '') {
  const s = sprite(k, f, outfit);
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  if (sx !== 1 || sy !== 1) g.scale(sx, sy);
  g.drawImage(look === 'white' ? s.b : look === 'gray' ? grayscale(s) : s.a, s.x, s.y, s.w, s.h);
  g.restore();
}

/* Stück aus der Zeichnung eines besiegten Gegners: eine von cells × cells Zellen, die davonfliegt */
export function putPiece({ of, gray, i, j, cells, x, y, r, t, face }) {
  const s = sprite(of),
    img = gray ? grayscale(s) : s.a,
    w = s.w / cells,
    h = s.h / cells,
    q = 0.55 + min(0.45, t);
  g.save();
  g.translate(x, y);
  g.scale(face, 1);
  /* fliegt vom Platz in der Zeichnung los */
  g.translate(s.x + (i + 0.5) * w, s.y + (j + 0.5) * h);
  g.rotate(r);
  g.scale(q, q);
  const u = img.width / cells,
    v = img.height / cells;
  g.drawImage(img, i * u, j * v, u, v, -w / 2, -h / 2, w, h);
  g.restore();
}

/* nur die Augen, leuchtend und an derselben Stelle wie bei put */
export function putEyes(k, f, x, y, rot = 0, sx = 1, sy = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(sx, sy);
  for (const q of sprite(k, f).eyes) {
    dot(g, q.x, q.y, max(q.r, 3.6), '#fff');
    dot(g, q.px, q.py, max(q.pr, 1.7), '#dc3a35');
  }
  g.restore();
}

/* um die Mitte gedreht, für Geschosse und Symbole */
export function putMid(k, x, y, rot, s = 1) {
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

/* Quadratisches Bild für die Oberfläche, einmal gezeichnet und dann gemerkt */
function picture(id, w, h, paint) {
  if (icons[id]) return icons[id];
  const c = document.createElement('canvas');
  c.width = c.height = 152;
  const x = c.getContext('2d'),
    s = 138 / max(w, h);
  x.translate(76, 76 + (h * s) / 2);
  x.scale(s, s);
  pen(x);
  paint(x);
  return (icons[id] = c.toDataURL());
}

/* Mit outfit bleibt über dem Kopf Platz für einen Hut, auch wenn es leer ist */
export function icon(k, outfit) {
  const [w, h, fn] = ART[k];
  return picture(k + '/' + outfit, w, h + (outfit === undefined ? 0 : 28), (c) =>
    fn(c, 0, OUTFITS[outfit]),
  );
}

/* Large picture of a character for the HR office. Only those with the current outfit are kept,
   otherwise trying on every outfit would pile up pictures. */
const portraits = {};
export function portrait(k, outfit = '') {
  if (portraits[k]?.outfit === outfit) return portraits[k].url;
  const c = document.createElement('canvas');
  c.width = c.height = 400;
  paintPortrait(c.getContext('2d'), k, outfit, 400);
  return (portraits[k] = { outfit, url: c.toDataURL() }).url;
}

/* Bild eines Erfolgs mit Prämie */
export const badge = (k) => picture('badge/' + k, BADGE_SIZE, BADGE_SIZE, BADGES[k]);
