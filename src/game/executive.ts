/* Executive floor: fast marble and revolving doors. */
import { PI, floor, hypot, max, min, sin, cos, atan2 } from '../util.ts';
import { sfx } from '../sound.js';
import { game } from '../state.ts';
import { CS, onMarble, props } from './map.ts';
import { hit } from './combat.ts';
import type { Foe, Player, Point, RevolvingDoor } from '../types.ts';

/* How much faster the player and enemies are on marble */
const POLISHED = 1.2;
/* Revolving door: radius, seconds for half a turn, then it does not take the same figure along
   again for wait seconds. foeDm is the damage to enemies when they are thrown out. */
export const DOOR = { r: 62, turn: 0.75, wait: 2.5, foeDm: 18 };

export const marbleFactor = (o: Point) =>
  game.place === 'executive' && onMarble(o) ? POLISHED : 1;

/* Angle of the wings at time T */
export const doorAngle = (q: RevolvingDoor) => (q.dir * game.T * PI) / DOOR.turn / 2.5;

function doorAt(o: Point) {
  const cx = floor(o.x / CS + 0.5),
    cy = floor(o.y / CS + 0.5);
  /* Doors always stand in the middle of their chunk */
  return props(cx, cy).doors?.find((q: RevolvingDoor) => hypot(o.x - q.x, o.y - q.y) < DOOR.r);
}

/* Takes o half a turn around and out on the other side. Returns whether o is inside the door. */
export function revolve(o: Player | Foe, dt: number) {
  if (!o.door) {
    if (game.T < (o.doorUntil || 0)) return false;
    const q = doorAt(o);
    if (!q) return false;
    o.door = { q, a: atan2(o.y - q.y, o.x - q.x), t: 0 };
    if (o === game.p) sfx('door');
  }
  /* The glass keeps everything away from the player */
  if (o === game.p) o.inv = max(o.inv, 0.1);
  const { q, a } = o.door,
    k = min(1, (o.door.t += dt) / DOOR.turn),
    w = a + q.dir * PI * k,
    /* close to the centre inside, all the way out at the end */
    l = DOOR.r * 0.62 + max(0, k - 0.75) * 4 * (DOOR.r * 0.38 + o.r + 4),
    x = q.x + cos(w) * l,
    y = q.y + sin(w) * l,
    /* slides in, so nobody jumps */
    s = min(1, 0.3 + k * 2);
  o.x += (x - o.x) * s;
  o.y += (y - o.y) * s;
  if (k < 1) return true;
  o.door = null;
  o.doorUntil = game.T + DOOR.wait;
  if (o !== game.p) hit(o as Foe, DOOR.foeDm, 'door', cos(w) * 320, sin(w) * 320);
  return true;
}

/* Distance to the line segment between two points */
export function toSegment(o: Point, [x1, y1]: [number, number], [x2, y2]: [number, number]) {
  const x = x2 - x1,
    y = y2 - y1,
    k = max(0, min(1, ((o.x - x1) * x + (o.y - y1) * y) / (x * x + y * y || 1)));
  return hypot(o.x - x1 - x * k, o.y - y1 - y * k);
}
