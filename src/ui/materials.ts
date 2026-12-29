/* Materials collected so far, in the HR office. */
import { $ } from '../util.ts';
import { formatNumber, texts } from '../i18n.ts';
import { icon } from '../graphics/sprites.js';
import { MATERIALS, STAMP_STRESS } from '../data/materials.ts';
import { PLACES } from '../data/days.ts';
import { S } from '../save.ts';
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
  $('materials').innerHTML = Object.keys(MATERIALS)
    .map((k) => {
      const n = S.materials[k] || 0;
      return `<div class="${n ? '' : 'none'}"><img src="${icon(k)}" alt=""><b>${formatNumber(n)}</b><div><strong>${texts.materials[k]}</strong><span>${origin(k)}</span></div></div>`;
    })
    .join('');
}
