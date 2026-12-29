/* Status effects of the enemies: seconds left in e.stuck, e.scalded and so on, see STATUS.
   The extra damage of matching weapons, critical hits and knockback are in hit() in combat.ts. */
import { TAU, max, rnd } from '../util.ts';
import { STATUS } from '../data/weapons.ts';
import { game } from '../state.ts';
import { hit } from './combat.ts';
import type { Foe, StatusId } from '../types.ts';

/* Guests of the queue pass everything on to its head, the status too */
const bearer = (e: Foe) => e.head || e;

export function afflict(e: Foe, k: StatusId) {
  const o = bearer(e);
  /* a new direction only at the beginning, otherwise the enemy would tremble */
  if (k === 'confused' && !((o.confused || 0) > 0)) o.stray = rnd(0, TAU);
  const { last, immune } = STATUS[k];
  if (immune) {
    if (game.T < (o.alertUntil || 0)) return;
    o.alertUntil = game.T + last + immune;
  }
  o[k] = max(o[k] || 0, last);
}

/* damage: what the puddle deals per second. Whoever stands in a puddle only starts burning after leaving it. */
export function scald(e: Foe, damage: number) {
  afflict(e, 'scalded');
  const o = bearer(e);
  o.burn = damage * STATUS.scalded.burn!;
  o.burnT = STATUS.scalded.every;
}

export function updateStatus(dt: number) {
  for (const e of game.foes) {
    if (e.dead) continue;
    for (const id in STATUS) {
      const k = id as StatusId;
      if ((e[k] || 0) > 0) e[k]! -= dt;
    }
    if ((e.scalded || 0) > 0 && (e.burnT! -= dt) <= 0) {
      e.burnT! += STATUS.scalded.every!;
      hit(e, e.burn! * STATUS.scalded.every!, 'spill');
    }
  }
}
