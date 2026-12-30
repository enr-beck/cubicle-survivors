/* Arrows at the edge of the picture. They show where bosses, fast enemies and loot are while you cannot see them. */
import { TAU, abs, atan2, clamp, cos, floor, hypot, max, min, sin } from '../util.ts';
import { g, calm, W, H, Z, D, vis } from '../canvas.ts';
import { MATERIALS } from '../data/materials.ts';
import { game } from '../state.ts';
import { ART } from './art.ts';
import { INK, pen, poly } from './primitives.ts';
import { putMid } from './sprites.ts';
import type { Foe, FoeId, Point } from '../types.ts';

/* Fast enemies by behaviour: from the weight enough on, those from the same direction get an arrow. One racer is
   enough for that, single emails are not, there are always some of them around.
   reach: how far outside the picture they are noticed, in units. apart: distance between two arrows in pixels. */
export const FAST: {
  weight: Partial<Record<FoeId, number>>;
  enough: number;
  reach: number;
  apart: number;
} = {
  weight: { racer: 5, queuejumper: 5, mail: 1 },
  enough: 5,
  reach: 320,
  apart: 56,
};

/* At the edge of the picture in the direction a. k: what it shows, c: colour, art: drawing of the target on it.
   gap: distance outside the picture, weight: of a group of fast enemies */
interface Arrow extends Point {
  a: number;
  k: string;
  c: string;
  art: string;
  gap?: number;
  weight?: number;
}
type FastArrow = Arrow & { gap: number; weight: number };

/* Size of the arrows, on phones they stay big enough to see */
const scale = () => clamp(Z, 0.8, 1.3);

/* Room in pixels for the displays: badge and clock at the top, weapons at the bottom */
const insets = () => {
  const x = 36 * scale();
  if (H <= 480) return { x, top: 92, bottom: 36 };
  return W <= 700 ? { x, top: 124, bottom: 76 } : { x, top: 172, bottom: 104 };
};

const seen = (o: Point) => {
  const [a, b] = vis();
  return abs(o.x - game.p.x) < a - 10 && abs(o.y - game.p.y) < b - 10;
};

/* Displays that are visible right now, measured by src/ui/hud.ts. They lie above the picture and would cover arrows. */
type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;
let displays: Box[] = [];
export const setDisplays = (boxes: Box[]) => {
  displays = boxes;
};
/* However close a display comes, arrows stay this many pixels away from the player */
const NEAREST = 40;

/* How far an arrow in the direction a can go from the player before it gets behind a display */
function wayTo(b: Box, a: number) {
  const room = 36 * scale(),
    dx = cos(a) || 1e-9,
    dy = sin(a) || 1e-9,
    x = [(b.left - room - W / 2) / dx, (b.right + room - W / 2) / dx] as const,
    y = [(b.top - room - H / 2) / dy, (b.bottom + room - H / 2) / dy] as const,
    start = max(min(...x), min(...y)),
    end = min(max(...x), max(...y));
  return start < end && end > 0 ? max(start, NEAREST) : Infinity;
}

/* Point at the edge in the direction of o, in pixels from the player in the middle. Displays in the way move it closer. */
function edge(o: Point) {
  const a = atan2(o.y - game.p.y, o.x - game.p.x),
    { x, top, bottom } = insets(),
    k = min(
      (W / 2 - x) / max(abs(cos(a)), 0.001),
      (H / 2 - (sin(a) < 0 ? top : bottom)) / max(abs(sin(a)), 0.001),
      ...displays.map((b) => wayTo(b, a)),
    );
  return { a, x: cos(a) * k, y: sin(a) * k };
}
const close = (m: Point, n: Point) => hypot(m.x - n.x, m.y - n.y) < FAST.apart;

/* Fast enemies outside the picture, grouped by direction. The nearest one sets place, distance and drawing of its group. */
function fastGroups() {
  const [a, b] = vis(),
    groups: FastArrow[] = [];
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
      weight = FAST.weight[e.role]!;
    if (group) group.weight += weight;
    else groups.push({ ...spot, k: 'fast', c: '#ff5a4a', art: e.look || e.k, gap, weight });
  }
  return groups.filter((o) => o.weight >= FAST.enough);
}

/* Everything that gets an arrow right now */
export function arrows() {
  const list: Arrow[] = [],
    add = <T extends Point>(
      o: T | null | undefined,
      k: string,
      c: (o: T) => string,
      art: (o: T) => string,
    ) => o && !seen(o) && list.push({ ...edge(o), k, c: c(o), art: art(o) }),
    look = (e: Foe) => e.look || e.k;
  for (const e of game.foes)
    /* Of the board only the member that has the floor counts. An arrow must not give away the archivist
       between the false lanterns or where the pneumatic tube comes up. */
    if (
      e.f.boss &&
      !e.f.part &&
      !e.dead &&
      (!e.board || e === game.boss) &&
      !((e.hide || 0) > 0 || (e.under || 0) > 0)
    )
      add(e, 'boss', () => '#ff8a3c', look);
  add(
    game.foes.find((e) => e.loot.length),
    'thief',
    () => '#ffd94a',
    look,
  );
  add(
    game.cake,
    'cake',
    () => '#ff9dae',
    () => 'cake',
  );
  add(game.request?.foe, 'client', () => '#c9a0ff', look);
  add(
    game.find,
    'find',
    (o) => MATERIALS[o.k],
    (o) => o.k,
  );
  /* where there is already an arrow, a second one would only cover it */
  list.push(...fastGroups().filter((o) => !list.some((q) => close(q, o))));
  return list;
}

export function drawArrows(t: number) {
  const size = scale();
  for (const o of arrows()) {
    const [w, h] = ART[o.art]!,
      fast = o.k === 'fast',
      /* fast enemies: bigger the closer they are, with a blinking tip */
      q = fast ? 1.15 - 0.35 * ((o as FastArrow).gap / FAST.reach) : 1,
      lit = !fast || calm || floor(t * 5) % 2;
    g.setTransform(D, 0, 0, D, (W / 2 + o.x) * D, (H / 2 + o.y) * D);
    g.scale(size * q, size * q);
    /* the tip sticks out of the disc with the target on it */
    g.rotate(o.a);
    pen(g);
    poly(
      g,
      [
        [30, 0],
        [12, -15],
        [12, 15],
      ],
      lit ? o.c : '#ffb3a8',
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
  }
}
