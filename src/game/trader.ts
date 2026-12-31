/* Materials trader: sells material the player has already found once, for money. */
import { max } from '../util.ts';
import { TRADER } from '../data/materials.ts';
import { PLACES } from '../data/days.ts';
import { S } from '../save.ts';
import { game } from '../state.ts';
import type { MaterialId } from '../types.ts';

/* Round amounts like in the office shop: steps of 50, from 1,000 on steps of 500 */
const round = (n: number) => {
  const step = n < 1000 ? 50 : 500;
  return Math.round(n / step) * step;
};

/* What the next piece costs, null if it is not for sale: golden stamps, and what has never been found */
export function materialPrice(k: MaterialId) {
  const place = Object.values(PLACES).find((o) => o.material === k);
  /* materials that are used up are still in the list with 0 */
  if (!place || !(k in S.materials)) return null;
  return round(TRADER.first * place.money * 2 ** (S.trader[k] || 0));
}

/* Buys one piece. Returns whether that was possible. */
export function buyMaterial(k: MaterialId) {
  const price = materialPrice(k),
    bought = S.trader[k] || 0;
  if (price === null || S.money < price || bought >= TRADER.most) return false;
  S.money -= price;
  S.materials[k]! += 1;
  S.trader[k] = bought + 1;
  return true;
}

/* After a run, at its first end. Quitting early does not count, otherwise starting and stopping would be enough. */
export function lowerPrices() {
  if (game.T < TRADER.minTime) return;
  for (const k of Object.keys(S.trader)) {
    S.trader[k] = max(0, S.trader[k]! - 1);
    if (!S.trader[k]) delete S.trader[k];
  }
}
