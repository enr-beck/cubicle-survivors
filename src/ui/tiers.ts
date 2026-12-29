/* Tier of the selected character's starting weapon in the HR office. */
import { $ } from '../util.ts';
import { texts } from '../i18n.ts';
import { icon } from '../graphics/sprites.ts';
import { TIERS } from '../data/materials.ts';
import { CHARACTERS } from '../data/career.ts';
import { VARIANTS, WEAP } from '../data/weapons.ts';
import { S } from '../save.ts';
import { boughtTier, buyTier, tierPrice } from '../game/tiers.ts';
import { earned } from '../game/messages.ts';
import { chosenVariant } from '../game/variants.ts';
import { isGolden } from '../game/looks.ts';
import { GOLD } from '../data/looks.ts';
import { audio, sfx } from '../sound.ts';
import { tierBonuses, traitList } from './traits.ts';
import type { Variant } from '../types.ts';

export function showTier() {
  const t = texts.tiers,
    { w } = CHARACTERS[S.character],
    now = boughtTier(w),
    price = tierPrice(w),
    column = (title: string, tier: number) =>
      `<div><strong>${title}</strong>${tier ? traitList(tierBonuses(w, tier)) : `<span>${t.none}</span>`}${
        tier === TIERS.length ? `<span>${t.effects[w]}</span>` : ''
      }</div>`;
  $('tierTitle').textContent = t.title(texts.weapons[w].name);
  $('tierHint').textContent = t.hint;
  $('tier').innerHTML =
    `<img src="${icon(WEAP[w].i, undefined, isGolden(w, now) ? GOLD.tint : (VARIANTS[w] as Partial<Record<string, Variant>>)?.[chosenVariant(w)]?.c)}" alt="">` +
    column(t.now(now), now) +
    (price
      ? column(t.next(now + 1), now + 1) +
        `<ul class="price">${price
          .map(
            ({ k, n, enough }) =>
              `<li class="${enough ? '' : 'missing'}"><img src="${icon(k)}" alt=""><span>${texts.materials[k]}: ${t.have(S.materials[k] || 0, n)}</span></li>`,
          )
          .join('')}</ul>` +
        `<button id="buyTier" ${price.every((o) => o.enough) ? '' : 'disabled'}>${t.buy}</button>`
      : `<em>${t.full(TIERS.length)}</em>`);
}

/* redo saves and redraws the HR office */
export function connectTier(redo: (id: string) => void) {
  $('tier').onclick = (e) => {
    const b = (e.target as Element).closest('button');
    const before = S.achievements.length;
    if (!b || b.disabled || !buyTier(CHARACTERS[S.character].w)) return;
    audio();
    sfx('lvl');
    redo(b.id);
    /* messages of a run are not visible here */
    $('tier').insertAdjacentHTML(
      'beforeend',
      S.achievements
        .slice(before)
        .map((k) => `<p>${earned(k)}</p>`)
        .join(''),
    );
  };
}
