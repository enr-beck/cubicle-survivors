/* Darkness of the archive. It belongs to the floor, so it looks the same with every effects setting. */
import { PI, TAU, abs, ceil, hypot, max, min, sin } from '../util.ts';
import { g, cam, calm } from '../canvas.ts';
import { game } from '../state.ts';
import { LAMPS } from '../game/map.ts';
import { ARCHIVIST } from '../data/foes.ts';
import { hiding } from '../game/archive.ts';
import type { Point } from '../types.ts';

/* Radius around the player that is fully bright and where the darkness is complete, and how dark it gets there.
   When the archivist hides or the giant moth eats the light, all of it closes in. */
const SIGHT = { clear: 120, end: 270, dark: 0.76 },
  HIDDEN = { clear: 90, end: 215, dark: 0.9 },
  EATEN = { clear: 80, end: 195, dark: 0.95 };
const LANTERN = 125;
const SCALE = 0.17;

const map = document.createElement('canvas'),
  m = map.getContext('2d')!;

/* How bright a lamp is, from 0 to 1: flickers when switching on, fades when going out */
export const lampPower = ({ t, on }: { t: number; on: number }) =>
  min(1, t * 1.5) * (on < 0.35 && !calm ? (sin(on * 70) > 0 ? 1 : 0.35) : 1);

/* Is anything more than an outline visible there? */
export const inLight = (o: Point & { k?: string }) =>
  o.k === 'archivist' ||
  hypot(o.x - game.p.x, o.y - game.p.y) < 165 ||
  game.lamps.some((q) => abs(o.x - q.x) < 170 && abs(o.y - q.y) < 130);

/* Makes a hole in the darkness with a soft edge, inner is the share that is fully bright */
function hole(x: number, y: number, rx: number, ry: number, inner: number, strength: number) {
  m.save();
  m.translate(x, y);
  m.scale(rx, ry);
  const r = m.createRadialGradient(0, 0, inner, 0, 0, 1);
  r.addColorStop(0, `rgba(0,0,0,${strength})`);
  r.addColorStop(1, 'rgba(0,0,0,0)');
  m.fillStyle = r;
  m.beginPath();
  m.arc(0, 0, 1, 0, TAU);
  m.fill();
  m.restore();
}

/* a and b: half the width and height of the visible section */
export function drawGloom(a: number, b: number) {
  const left = cam.x - a - 12,
    top = cam.y - b - 12,
    w = a * 2 + 24,
    h = b * 2 + 24,
    hide = hiding()?.hide || 0,
    dusk = max(0, ...game.foes.map((e) => e.dusk || 0)),
    k = max(dusk, min(1, max(0, (ARCHIVIST.hide.last - hide) * 4), hide * 3)),
    now = (q: keyof typeof SIGHT) => SIGHT[q] + ((dusk ? EATEN : HIDDEN)[q] - SIGHT[q]) * k;
  map.width = ceil(w * SCALE);
  map.height = ceil(h * SCALE);
  m.setTransform(SCALE, 0, 0, SCALE, -left * SCALE, -top * SCALE);
  m.fillStyle = `rgba(10,9,28,${now('dark')})`;
  m.fillRect(left, top, w, h);
  m.globalCompositeOperation = 'destination-out';
  const end = now('end');
  hole(game.p.x, game.p.y, end, end, now('clear') / end, 1);
  for (const q of game.lamps) hole(q.x, q.y, 290, 225, 0.35, 0.94 * lampPower(q));
  for (const q of [...game.lanterns, ...game.foes.filter((e) => e.k === 'archivist')])
    hole(q.x, q.y - 20, LANTERN, LANTERN, 0.2, 0.85);
  for (const q of game.beams) {
    const half = (q.width * PI) / 360,
      r = m.createRadialGradient(game.p.x, game.p.y, 0, game.p.x, game.p.y, q.R);
    r.addColorStop(0.6, 'rgba(0,0,0,.9)');
    r.addColorStop(1, 'rgba(0,0,0,.35)');
    m.fillStyle = r;
    m.beginPath();
    m.moveTo(game.p.x, game.p.y);
    m.arc(game.p.x, game.p.y, q.R, q.a - half, q.a + half);
    m.fill();
  }
  m.globalCompositeOperation = 'source-over';
  g.drawImage(map, left, top, w, h);
}
