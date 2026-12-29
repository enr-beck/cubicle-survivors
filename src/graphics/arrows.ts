/* Arrows at the edge of the picture. They show where bosses, fast enemies and loot are while you cannot see them. */
import { TAU, abs, atan2, clamp, cos, floor, hypot, max, min, sin } from '../util.ts';
import { g, calm, W, H, Z, D, vis } from '../canvas.ts';
import { MATERIALS } from '../data/materials.ts';
import { game } from '../state.ts';
import { ART } from './art.js';
import { INK, pen, poly } from './primitives.js';
import { putMid } from './sprites.js';

/* Fast enemies by behaviour: from the weight enough on, those from the same direction get an arrow. One racer is
   enough for that, single emails are not, there are always some of them around.
   reach: how far outside the picture they are noticed, in units. apart: distance between two arrows in pixels. */
export const FAST = {
  weight: { racer: 5, queuejumper: 5, mail: 1 },
  enough: 5,
  reach: 320,
  apart: 46,
};

/* Size of the arrows, on phones they stay big enough to see */
const scale = () => clamp(Z, 0.8, 1.3);

/* Room in pixels for the displays: badge and clock at the top, weapons at the bottom */
const insets = () => {
  const x = 36 * scale();
  if (H <= 480) return { x, top: 92, bottom: 36 };
  return W <= 700 ? { x, top: 124, bottom: 76 } : { x, top: 172, bottom: 104 };
};

const seen = (o) => {
  const [a, b] = vis();
  return abs(o.x - game.p.x) < a - 10 && abs(o.y - game.p.y) < b - 10;
};

/* Point at the edge in the direction of o, in pixels from the player in the middle */
function edge(o) {
  const a = atan2(o.y - game.p.y, o.x - game.p.x),
    { x, top, bottom } = insets(),
    k = min(
      (W / 2 - x) / max(abs(cos(a)), 0.001),
      (H / 2 - (sin(a) < 0 ? top : bottom)) / max(abs(sin(a)), 0.001),
    );
  return { a, x: cos(a) * k, y: sin(a) * k };
}
const close = (m, n) => hypot(m.x - n.x, m.y - n.y) < FAST.apart;

/* Fast enemies outside the picture, grouped by direction. The nearest one sets place and distance of its group. */
function fastGroups() {
  const [a, b] = vis(),
    groups = [];
  const coming = game.foes
    .filter((e) => FAST.weight[e.role] && !e.dead && !seen(e))
    .map((e) => ({
      e,
      gap: max(abs(e.x - game.p.x) - a, abs(e.y - game.p.y) - b, 0),
    }))
    .filter(({ gap }) => gap < FAST.reach)
    .sort((m, n) => m.gap - n.gap);
  for (const { e, gap } of coming) {
    const spot = edge(e),
      group = groups.find((o) => close(o, spot)),
      weight = FAST.weight[e.role];
    if (group) group.weight += weight;
    else groups.push({ ...spot, k: 'fast', gap, weight });
  }
  return groups.filter((o) => o.weight >= FAST.enough);
}

/* Everything that gets an arrow right now */
export function arrows() {
  const list = [],
    add = (o, k, c, art) => o && !seen(o) && list.push({ ...edge(o), k, c, art });
  for (const e of game.foes)
    /* Of the board only the member that has the floor counts. An arrow must not give away the archivist
       between the false lanterns or where the pneumatic tube comes up. */
    if (
      e.f.boss &&
      !e.f.part &&
      !e.dead &&
      (!e.board || e === game.boss) &&
      !(e.hide > 0 || e.under > 0)
    )
      add(e, 'boss', '#ff8a3c', e.look || e.k);
  add(
    game.foes.find((e) => e.loot.length),
    'thief',
    '#ffd94a',
  );
  add(game.cake, 'cake', '#ff9dae');
  add(game.find, 'find', MATERIALS[game.find?.k]);
  /* where there is already an arrow, a second one would only cover it */
  list.push(...fastGroups().filter((o) => !list.some((q) => close(q, o))));
  return list;
}

export function drawArrows(t) {
  const size = scale();
  for (const o of arrows()) {
    g.setTransform(D, 0, 0, D, (W / 2 + o.x) * D, (H / 2 + o.y) * D);
    g.scale(size, size);
    if (o.art) {
      const [w, h] = ART[o.art];
      /* the tip sticks out of the disc with the boss on it */
      g.rotate(o.a);
      pen(g);
      poly(
        g,
        [
          [30, 0],
          [12, -15],
          [12, 15],
        ],
        o.c,
      );
      g.rotate(-o.a);
      g.beginPath();
      g.arc(0, 0, 19, 0, TAU);
      g.fillStyle = '#fbf6e9';
      g.fill();
      g.lineWidth = 7;
      g.strokeStyle = INK;
      g.stroke();
      g.lineWidth = 3.5;
      g.strokeStyle = o.c;
      g.stroke();
      putMid(o.art, 0, 0, 0, 27 / max(w, h));
      continue;
    }
    g.rotate(o.a);
    pen(g);
    if (o.k === 'fast') {
      /* two chevrons, bigger the closer they are */
      const q = 1.15 - 0.45 * (o.gap / FAST.reach),
        lit = calm ? 1 : floor(t * 5) % 2;
      g.scale(q, q);
      for (const i of [0, 1])
        poly(
          g,
          [
            [i * 14 - 4, -13],
            [i * 14 + 4, -13],
            [i * 14 + 14, 0],
            [i * 14 + 4, 13],
            [i * 14 - 4, 13],
            [i * 14 + 5, 0],
          ],
          i === lit ? '#ff5a4a' : '#ffb3a8',
        );
    } else
      poly(
        g,
        [
          [18, 0],
          [-10, -14],
          [-4, 0],
          [-10, 14],
        ],
        o.c,
      );
  }
}
