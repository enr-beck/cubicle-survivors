/* Companions from achievements: they walk behind the player and do nothing else. Enemies, weapons and rules ignore them. */
import { abs, hypot } from '../util.ts';
import { LOOKS } from '../data/looks.ts';
import { game } from '../state.ts';
import { currentLook } from './looks.ts';
import type { Companion, Look, Point } from '../types.ts';

/* beside: distance to the player at the start, gap: distance behind the player along the way they came, step: distance between the points remembered of that way,
   jump: from here on the player did not walk but was taken somewhere, patience: seconds until it sits down */
export const FOLLOW = { beside: 28, gap: 46, step: 6, jump: 120, patience: 0.4 };

/* It walks exactly where the player walked, so it never gets stuck or runs through furniture */
export function updateCompanion(dt: number) {
  const { p } = game,
    kind = (LOOKS.companion as Record<string, Look>)[currentLook('companion')];
  if (!kind) {
    game.companion = null;
    return;
  }
  let q = game.companion;
  const last = q?.path[0];
  if (!q || !last || hypot(p.x - last.x, p.y - last.y) > FOLLOW.jump) {
    const at = { x: p.x - p.fx * FOLLOW.beside, y: p.y };
    q = game.companion = { ...at, path: [{ x: p.x, y: p.y }, at], walk: 0, idle: 1, fx: p.fx };
  } else if (hypot(p.x - last.x, p.y - last.y) >= FOLLOW.step) q.path.unshift({ x: p.x, y: p.y });
  /* back along the way until the gap is reached, what lies behind is forgotten */
  let from: Point = p,
    left = FOLLOW.gap;
  for (const [i, o] of q.path.entries()) {
    const l = hypot(o.x - from.x, o.y - from.y);
    if (l >= left) {
      const x = from.x + ((o.x - from.x) * left) / l,
        y = from.y + ((o.y - from.y) * left) / l,
        moved = hypot(x - q.x, y - q.y);
      q.path.length = i + 1;
      if (moved > 0.1) {
        q.walk += moved * 0.09;
        q.idle = 0;
        if (abs(x - q.x) > 0.3) q.fx = x < q.x ? -1 : 1;
      } else q.idle += dt;
      Object.assign(q, { x, y });
      return;
    }
    left -= l;
    from = o;
  }
  q.idle += dt;
}

export const companionWaits = (q: Companion) => q.idle > FOLLOW.patience;
