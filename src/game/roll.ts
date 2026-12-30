/* Dodge roll: the player rolls a short distance on the office chair and is invulnerable while doing so. */
import { ceil, hypot, max } from '../util.ts';
import { ROLL } from '../data/days.ts';
import { sfx } from '../sound.ts';
import { demand, game, rollFactor } from '../state.ts';
import { solid } from './map.ts';

/* Recharge time in seconds, longer with stress, shorter with soft insoles */
export const rollPause = () => ROLL.every * rollFactor();

/* Space bar, A on the controller, button on the phone or bot. It starts in the next time step. */
export function roll() {
  if (game.state !== 'play') return;
  game.rollPress = performance.now();
  if (!game.p.roll && game.p.rollWait <= 0 && !demand('noRoll')) game.p.rollStart = true;
}

/* Space bar and A confirm the selection in menus. Anyone who has just rolled must not pick something there by accident. */
export const rolledJustNow = () => performance.now() - game.rollPress < 1000;

/* Is a roll of the apprentice's special ability due? It does not cost the recharge time of the normal one. */
const hop = () => {
  const { p } = game;
  if (p.roll || p.hops <= 0) return false;
  p.hops--;
  return true;
};

/* Rolls in the walking direction, when standing still in the last one. The direction is then fixed.
   Soup and slowing enemies have no effect during that time. Returns whether a roll is in progress. */
export function updateRoll(ix: number, iy: number, dt: number) {
  const { p } = game;
  p.rollWait = max(0, p.rollWait - dt);
  const pressed = p.rollStart;
  if (pressed || hop()) {
    const l = hypot(ix, iy);
    if (l > 0.12) {
      p.dx = ix / l;
      p.dy = iy / l;
    }
    p.rollStart = false;
    /* gets free of the cable tangle and off the hook of the tow truck */
    p.tied = 0;
    p.hooked = null;
    p.roll = { x: p.dx, y: p.dy, t: ROLL.last };
    if (pressed) p.rollWait = rollPause();
    p.rolled++;
    /* slightly longer, so that the last time step still counts */
    p.inv = max(p.inv, ROLL.last + 0.05);
    if (p.dx) p.fx = p.dx < 0 ? -1 : 1;
    sfx('roll');
  }
  if (!p.roll) return false;
  /* fast at first, slower towards the end */
  const way = (ROLL.way / ROLL.last) * (0.6 + (0.8 * p.roll.t) / ROLL.last) * dt,
    /* in small steps, otherwise it would go through thin furniture */
    steps = ceil(way / 10);
  for (let i = 0; i < steps; i++) {
    p.x += (p.roll.x * way) / steps;
    p.y += (p.roll.y * way) / steps;
    solid(p);
  }
  p.walk = 0;
  p.glide = null;
  if ((p.roll.t -= dt) <= 0) p.roll = null;
  return true;
}
