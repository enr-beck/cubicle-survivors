/* Buying and selecting outfits and floor coverings. */
import { LOOKS } from '../data/looks.js';
import { S } from '../save.js';

export const ownsLook = (id) => !id || S.looks.owned.includes(id);

/* What is being worn or lies at the selected workplace, empty means: nothing special */
export const currentLook = (kind) =>
  (kind === 'outfit' ? S.looks.outfit : S.looks.floors[S.place]) || '';

/* Selects something and buys it first if necessary. The floor covering applies to the selected workplace,
   but is only bought once. Returns 'bought', 'chosen' or, without enough money, null. */
export function pickLook(kind, id) {
  const buy = !ownsLook(id);
  if (buy) {
    const { p } = LOOKS[kind][id];
    if (S.money < p) return null;
    S.money -= p;
    S.looks.owned.push(id);
  }
  if (kind === 'outfit') S.looks.outfit = id;
  else S.looks.floors[S.place] = id;
  return buy ? 'bought' : 'chosen';
}
