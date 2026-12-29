/* Flashlight: shines in a cone the way you walk, hurts and dazzles everyone in it. The floodlight also shines backwards.
   Dazzled enemies are slower and their attacks don't get ready. */
import { PI, abs, asin, atan2, cos, hypot, max, min, sin } from '../util.ts';
import { LIGHT } from '../data/weapons.ts';
import { game, mulC, rangeFactor } from '../state.ts';
import { near, hit } from './combat.ts';
import { nthUse, special } from './specials.ts';
import { afflict } from './status.ts';
import type { Game, WeaponValues } from '../types.ts';

/* The shortest turn from one direction to another */
const turn = (from: number, to: number) => atan2(sin(to - from), cos(to - from));

/* Does the cone graze a circle with radius r around x and y? */
export function inBeam(q: Game['beams'][number], x: number, y: number, r = 0) {
  const dx = x - game.p.x,
    dy = y - game.p.y,
    l = hypot(dx, dy) || 1;
  return (
    l < q.R + r && abs(turn(q.a, atan2(dy, dx))) < (q.width * PI) / 360 + (l > r ? asin(r / l) : PI)
  );
}

/* s: values of the current level. The light is always on, it hurts every time the pause is over. */
export function shine(dt: number, [count, d, pause, reach, width]: WeaponValues) {
  const { p } = game,
    aim = atan2(p.dy, p.dx),
    off = turn((p.beam ??= aim), aim);
  p.beam += max(-LIGHT.turn * dt, min(LIGHT.turn * dt, off));
  p.highBeam = max(0, (p.highBeam || 0) - dt);
  const flash = p.cd.flashlight! <= 0,
    high = flash && nthUse('flashlight') ? special('flashlight') : null;
  if (high) p.highBeam = high.show;
  const R = reach * rangeFactor() * (p.highBeam ? special('flashlight')?.reach || 1 : 1);
  game.beams = Array.from({ length: count }, (_, i) => ({
    a: p.beam! + (i / count) * PI * 2,
    d: d * (high?.dmg || 1),
    R,
    width,
  }));
  if (!flash) return;
  p.cd.flashlight = pause * mulC();
  /* the cones may overlap close to the player, nobody is hit twice */
  near(p.x, p.y, R, (e) => {
    if ((e.under || 0) > 0 || !game.beams.some((q) => inBeam(q, e.x, e.y, e.r))) return;
    const l = hypot(e.x - p.x, e.y - p.y) || 1;
    afflict(e, 'dazzled');
    hit(
      e,
      game.beams[0]!.d,
      'flashlight',
      ((e.x - p.x) / l) * LIGHT.push,
      ((e.y - p.y) / l) * LIGHT.push,
    );
  });
}
