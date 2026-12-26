/* Workshop in the HR office: variants of the starting weapon of the selected character. */
import { $ } from '../util.js';
import { texts, euro } from '../i18n.js';
import { icon } from '../graphics/sprites.js';
import { VARIANTS, VARIANT_PRICE, WEAP } from '../data/weapons.js';
import { CHARACTERS } from '../data/career.js';
import { S } from '../save.js';
import { chosenVariant, ownsVariant, pickVariant, workshopOpen } from '../game/variants.js';
import { audio, sfx } from '../sound.js';
import { traitList, variantChanges } from './traits.js';

export function showWorkshop() {
  const t = texts.workshop,
    { w } = CHARACTERS[S.character],
    open = workshopOpen(S.character);
  $('workshop').hidden = !VARIANTS[w];
  if (!VARIANTS[w]) return;
  $('workshopTitle').textContent = t.title(texts.weapons[w].name);
  $('workshopHint').textContent = open ? t.hint : t.locked(texts.characters[S.character].name);
  $('variants').innerHTML = ['', ...Object.keys(VARIANTS[w])]
    .map((id) => {
      const active = chosenVariant(w) === id,
        owned = ownsVariant(id),
        { name, text } = texts.variants[id] || texts.weapons[w],
        status = active
          ? t.active
          : owned
            ? texts.office.choose
            : open
              ? euro(VARIANT_PRICE)
              : t.closed;
      return `<button id="variant-${id || 'none'}" data-k="${id}" aria-pressed="${active}" ${owned || (open && S.money >= VARIANT_PRICE) ? '' : 'disabled'}><img src="${icon(WEAP[w].i, undefined, VARIANTS[w][id]?.c)}" alt=""><strong>${name}</strong><span>${text}</span>${id ? traitList(variantChanges(w, id)) : ''}<em>${status}</em></button>`;
    })
    .join('');
}

/* redo saves and redraws the HR office */
export function connectWorkshop(redo) {
  $('variants').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const result = pickVariant(S.character, b.dataset.k);
    if (!result) return;
    if (result === 'bought') {
      audio();
      sfx('lvl');
    }
    redo(b.id);
  };
}
