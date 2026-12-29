/* Walking direction from keyboard, finger, controller or bot. */
import { game } from './state.ts';

export const keys: Record<string, boolean> = {};
/* Stick or D-pad, filled by gamepad.js */
export const pad = { x: 0, y: 0 };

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
