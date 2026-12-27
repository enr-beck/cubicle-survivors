/* Selection of outfits, floor coverings, companions, chairs, gilding and titles in the HR office. */
import { $ } from '../util.js';
import { texts, euro } from '../i18n.js';
import { badge, icon } from '../graphics/sprites.js';
import { floorPreview } from '../graphics/floors.js';
import { placePreview } from '../graphics/render.js';
import { GOLD, LOOKS } from '../data/looks.js';
import { CHARACTERS } from '../data/career.js';
import { VARIANTS, WEAP } from '../data/weapons.js';
import { S } from '../save.js';
import { chosenVariant } from '../game/variants.js';
import { currentLook, ownsLook, pickLook } from '../game/looks.js';
import { audio, sfx } from '../sound.js';

const PICTURE = {
  outfit: (id) => icon(S.character, id),
  companion: (id) => icon(id ? LOOKS.companion[id].still : S.character),
  chair: (id) => icon(LOOKS.chair[id]?.k || 'rollchair'),
  /* on the starting weapon of the selected character */
  gilding: (id) => {
    const { w } = CHARACTERS[S.character],
      tint = id ? GOLD.tint : VARIANTS[w]?.[chosenVariant(w)]?.c;
    return icon(WEAP[w].i, undefined, tint, !!LOOKS.gilding[id]?.shots);
  },
  title: (id) => (id ? badge(LOOKS.title[id].by) : icon(S.character)),
  floor: (id) => (id ? floorPreview(id) : placePreview(S.place)),
};

export function showLooks() {
  const t = texts.looks;
  $('floorTitle').textContent = t.floorTitle(texts.places[S.place].name);
  for (const kind in LOOKS)
    $(kind + 's').innerHTML = ['', ...Object.keys(LOOKS[kind])]
      .map((id) => {
        const active = currentLook(kind) === id,
          owned = ownsLook(id),
          { p: price, by } = LOOKS[kind][id] || {};
        return `<button id="${kind}-${id || 'none'}" data-k="${id}" aria-pressed="${active}" ${owned || (!by && S.money >= price) ? '' : 'disabled'}><img src="${PICTURE[kind](id)}" alt=""><strong>${t[kind][id || 'none']}</strong><em>${active ? t.active[kind] : owned ? texts.office.choose : by ? t.earn(texts.achievements[by].name) : euro(price)}</em></button>`;
      })
      .join('');
}

/* redo saves and redraws the HR office */
export function connectLooks(redo) {
  for (const kind in LOOKS)
    $(kind + 's').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const result = pickLook(kind, b.dataset.k);
      if (!result) return;
      if (result === 'bought') {
        audio();
        sfx('lvl');
      }
      redo(b.id);
    };
}
