/* Outfits und Böden kaufen und auswählen. */
import { LOOKS } from '../data/looks.js';
import { S } from '../save.js';

export const ownsLook = (id) => !id || S.looks.owned.includes(id);

/* Was gerade getragen wird oder am gewählten Arbeitsplatz liegt, leer heißt: nichts Besonderes */
export const currentLook = (kind) =>
  (kind === 'outfit' ? S.looks.outfit : S.looks.floors[S.place]) || '';

/* Wählt aus und kauft vorher, falls nötig. Der Boden gilt für den gewählten Arbeitsplatz,
   gekauft wird er nur einmal. Liefert 'bought', 'chosen' oder bei zu wenig Geld null. */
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
