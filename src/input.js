/* Laufrichtung aus Tastatur, Finger, Controller oder Bot. */
import { game } from './state.js';

export const keys = {};
/* Stick oder Steuerkreuz, gefüllt von gamepad.js */
export const pad = { x: 0, y: 0 };

/* Der Hacker vertauscht nach seiner Ankündigung kurz alle Richtungen, auch für Finger und Bot. */
export const swapped = () => game.swap?.warn <= 0;

export function input() {
  const [x, y] = direction();
  return swapped() ? [-x, -y] : [x, y];
}

function direction() {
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
