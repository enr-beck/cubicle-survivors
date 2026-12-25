/* Laufrichtung aus Tastatur, Finger oder Bot. */
import { game } from './state.js';

export const keys = {};

export function input() {
  let x = 0,
    y = 0;
  if (keys.KeyA || keys.ArrowLeft) x--;
  if (keys.KeyD || keys.ArrowRight) x++;
  if (keys.KeyW || keys.ArrowUp) y--;
  if (keys.KeyS || keys.ArrowDown) y++;
  if (game.bot) return game.bot();
  if (game.stick && !x && !y) return [game.stick.dx, game.stick.dy];
  return [x, y];
}
