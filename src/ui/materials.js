/* Materials collected so far, in the HR office. */
import { $ } from '../util.js';
import { formatNumber, texts } from '../i18n.js';
import { icon } from '../graphics/sprites.js';
import { MATERIALS, STAMP_STRESS } from '../data/materials.js';
import { PLACES } from '../data/days.js';
import { S } from '../save.js';

/* Where a material comes from */
function origin(k) {
  const place = Object.keys(PLACES).find((p) => PLACES[p].material === k);
  return place
    ? texts.places[place].name
    : texts.storage.stamp(...STAMP_STRESS.map(texts.stress.level));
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
