/* Funny lines of the character on special occasions, see src/data/quips.ts. They change nothing about the game. */
import { hypot, pick, random } from '../util.ts';
import { LOW_HEALTH } from '../data/career.ts';
import { QUIP, QUIPS } from '../data/quips.ts';
import { texts } from '../i18n.ts';
import { settings } from '../settings.ts';
import { game } from '../state.ts';
import type { QuipId } from '../types.ts';

/* Which of the lines comes next, never the same one twice in a row, not even in the next run */
export function nextLine(k: QuipId | 'win') {
  const last = game.quipLast[k],
    left = texts.quips[game.p.k][k].map((_, n) => n).filter((n) => n !== last);
  return (game.quipLast[k] = pick(left));
}

/* Something has happened that the character may comment on */
export function quip(k: QuipId) {
  if (!settings.quips || game.T < game.quipNext || random() >= QUIPS[k].chance) return;
  game.quip = { k, n: nextLine(k), t: -QUIPS[k].delay };
  game.quipNext = game.T + QUIP.gap;
}

export function updateQuips(dt: number) {
  const { p, cake } = game,
    health = p.hp / p.mh;
  if (health < LOW_HEALTH && !game.quipLow) {
    game.quipLow = true;
    quip('low');
    /* only once they have recovered it counts anew */
  } else if (health > 0.5) game.quipLow = false;
  if (cake && !cake.found && hypot(p.x - cake.x, p.y - cake.y) < 95) {
    cake.found = true;
    quip('cake');
  }
  /* After the last boss the result follows at once, with a line of its own */
  if (game.quip && ((game.quip.t += dt) >= QUIP.last || game.winT > 0)) game.quip = null;
}
