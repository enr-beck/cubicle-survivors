/* Materials collected so far and the trader who sells more, in the HR office. */
import { $ } from '../util.ts';
import { euro, formatNumber, texts } from '../i18n.ts';
import { icon } from '../graphics/sprites.ts';
import { MATERIALS, STAMP_STRESS } from '../data/materials.ts';
import { PLACES } from '../data/days.ts';
import { S } from '../save.ts';
import { buyMaterial, materialPrice } from '../game/trader.ts';
import { audio, sfx } from '../sound.ts';
import type { MaterialId } from '../types.ts';

/* Where a material comes from */
function origin(k: MaterialId) {
  const place = Object.keys(PLACES).find((p) => PLACES[p].material === k);
  return place
    ? texts.places[place].name
    : texts.storage.stamp(...(STAMP_STRESS.map(texts.stress.level) as [string, string]));
}

export function showMaterials() {
  $('materialsTitle').textContent = texts.storage.title;
  $('materialsHint').textContent = texts.storage.hint;
  $('traderHint').textContent = texts.storage.trader;
  $('materials').innerHTML = Object.keys(MATERIALS)
    .map((k) => {
      const n = S.materials[k] || 0,
        price = materialPrice(k),
        buy =
          price === null
            ? ''
            : `<button id="material-${k}" data-k="${k}" aria-label="${texts.storage.buy(texts.materials[k], euro(price))}" ${S.money < price ? 'disabled' : ''}>${euro(price)}</button>`;
      return `<div class="${n ? '' : 'none'}"><img src="${icon(k)}" alt=""><b>${formatNumber(n)}</b><div><strong>${texts.materials[k]}</strong><span>${origin(k)}</span></div>${buy}</div>`;
    })
    .join('');
}

/* redo saves and redraws the HR office */
export function connectMaterials(redo: (id: string) => void) {
  $('materials').onclick = (e) => {
    const b = (e.target as Element).closest('button');
    if (!b || b.disabled || !buyMaterial(b.dataset.k as MaterialId)) return;
    audio();
    sfx('lvl');
    redo(b.id);
  };
}
