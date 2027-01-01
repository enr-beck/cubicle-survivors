/* Walking direction from keyboard, finger, controller or bot. */
import { PI, atan2, cos, hypot, round, sin } from './util.ts';
import { game } from './state.ts';

export const keys: Record<string, boolean> = {};
/* Stick or D-pad, filled by gamepad.ts */
export const pad = { x: 0, y: 0 };

/* So close to the middle of the on-screen D-pad, in pixels, the player stands still */
const DEAD_ZONE = 12;
/* Direction on the on-screen D-pad for a finger x and y pixels away from its middle: one of eight, always at full speed */
export function dpadDirection(x: number, y: number): [number, number] {
  if (hypot(x, y) < DEAD_ZONE) return [0, 0];
  const a = (round(atan2(y, x) / (PI / 4)) * PI) / 4;
  return [cos(a), sin(a)];
}

/* After a warning, the hacker briefly swaps all directions, also for finger and bot. */
export const swapped = () => game.swap !== null && game.swap.warn <= 0;

export function input(): [number, number] {
  const [x, y] = direction();
  return swapped() ? [-x, -y] : [x, y];
}

function direction(): [number, number] {
  let x = 0,
    y = 0;
  if (keys.KeyA || keys.ArrowLeft) x--;
  if (keys.KeyD || keys.ArrowRight) x++;
  if (keys.KeyW || keys.ArrowUp) y--;
  if (keys.KeyS || keys.ArrowDown) y++;
  if (game.bot) return game.bot();
  if (game.stick && !x && !y) return [game.stick.dx, game.stick.dy];
  return x || y ? [x, y] : [pad.x, pad.y];
}
