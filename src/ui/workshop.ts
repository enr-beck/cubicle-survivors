/* Workshop in the HR office: variants of the starting weapon of the character shown. */
import { $ } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { icon } from '../graphics/sprites.ts';
import { VARIANTS, VARIANT_PRICE, WEAP } from '../data/weapons.ts';
import { CHARACTERS } from '../data/career.ts';
import { S } from '../save.ts';
import { chosenVariant, ownsVariant, pickVariant, workshopOpen } from '../game/variants.ts';
import { audio, sfx } from '../sound.ts';
import { traitList, variantChanges } from './traits.ts';
import { shownCharacter } from './team.ts';
import type { Variant, VariantId } from '../types.ts';

export function showWorkshop() {
  const t = texts.workshop,
    { w } = CHARACTERS[shownCharacter()],
    open = workshopOpen(shownCharacter());
  $('workshop').hidden = !VARIANTS[w];
  if (!VARIANTS[w]) return;
  $('workshopTitle').textContent = t.title(texts.weapons[w].name);
  $('workshopHint').textContent = open ? t.hint : t.locked(texts.characters[shownCharacter()].name);
  const variants = VARIANTS[w] as Record<string, Variant>;
  $('variants').innerHTML = (['', ...Object.keys(variants)] as (VariantId | '')[])
    .map((id) => {
      const active = chosenVariant(w) === id,
        owned = ownsVariant(id),
        { name, text } = texts.variants[id as VariantId] || texts.weapons[w],
        status = active
          ? t.active
          : owned
            ? texts.office.choose
            : open
              ? euro(VARIANT_PRICE)
              : t.closed;
      return `<button id="variant-${id || 'none'}" data-k="${id}" aria-pressed="${active}" ${owned || (open && S.money >= VARIANT_PRICE) ? '' : 'disabled'}><img src="${icon(id || WEAP[w].i)}" alt=""><strong>${name}</strong><span>${text}</span>${id ? traitList(variantChanges(w, id)) : ''}<em>${status}</em></button>`;
    })
    .join('');
}

/* redo saves and redraws the HR office */
export function connectWorkshop(redo: (id: string) => void) {
  $('variants').onclick = (e) => {
    const b = (e.target as Element).closest('button');
    if (!b || b.disabled) return;
    const result = pickVariant(shownCharacter(), b.dataset.k as VariantId | '');
    if (!result) return;
    if (result === 'bought') {
      audio();
      sfx('lvl');
    }
    redo(b.id);
  };
}
