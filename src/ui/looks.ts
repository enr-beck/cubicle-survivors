/* Selection of outfits, floor coverings, companions, chairs, gilding and titles in the HR office. */
import { $ } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { badge, icon } from '../graphics/sprites.ts';
import { floorPreview } from '../graphics/floors.ts';
import { placePreview } from '../graphics/render.ts';
import { GOLD, LOOKS } from '../data/looks.ts';
import { CHARACTERS } from '../data/career.ts';
import { VARIANTS, WEAP } from '../data/weapons.ts';
import { S } from '../save.ts';
import { chosenVariant } from '../game/variants.ts';
import { currentLook, ownsLook, pickLook } from '../game/looks.ts';
import { audio, sfx } from '../sound.ts';
import type { Look, LookId, LookKind, Variant } from '../types.ts';

/* What nothing special looks like is drawn for an empty id */
const PICTURE: { [K in LookKind]: (id: LookId<K> | '') => string } = {
  outfit: (id) => icon(S.character, id),
  companion: (id) => icon(id ? LOOKS.companion[id].still! : S.character),
  chair: (id) => icon(LOOKS.chair[id as LookId<'chair'>]?.k || 'rollchair'),
  /* on the starting weapon of the selected character */
  gilding: (id) => {
    const { w } = CHARACTERS[S.character],
      tint = id
        ? GOLD.tint
        : (VARIANTS[w] as Partial<Record<string, Variant>>)?.[chosenVariant(w)]?.c;
    return icon(WEAP[w].i, undefined, tint, !!LOOKS.gilding[id as LookId<'gilding'>]?.shots);
  },
  title: (id) => (id ? badge(LOOKS.title[id].by!) : icon(S.character)),
  floor: (id) => (id ? floorPreview(id) : placePreview(S.place)),
};

export function showLooks() {
  const t = texts.looks;
  $('floorTitle').textContent = t.floorTitle(texts.places[S.place].name);
  for (const kind of Object.keys(LOOKS)) {
    const looks = LOOKS[kind] as Partial<Record<string, Look>>,
      names = t[kind] as Record<string, string>,
      picture = PICTURE[kind] as (id: string) => string;
    $(kind + 's').innerHTML = (['', ...Object.keys(looks)] as (LookId | '')[])
      .map((id) => {
        const active = currentLook(kind) === id,
          owned = ownsLook(id),
          { p: price, by } = looks[id] || ({} as Look);
        return `<button id="${kind}-${id || 'none'}" data-k="${id}" aria-pressed="${active}" ${owned || (!by && S.money >= price!) ? '' : 'disabled'}><img src="${picture(id)}" alt=""><strong>${names[id || 'none']}</strong><em>${active ? t.active[kind] : owned ? texts.office.choose : by ? t.earn(texts.achievements[by].name) : euro(price!)}</em></button>`;
      })
      .join('');
  }
}

/* redo saves and redraws the HR office */
export function connectLooks(redo: (id: string) => void) {
  for (const kind of Object.keys(LOOKS))
    $(kind + 's').onclick = (e) => {
      const b = (e.target as Element).closest('button');
      if (!b || b.disabled) return;
      const result = pickLook(kind, b.dataset.k as LookId | '');
      if (!result) return;
      if (result === 'bought') {
        audio();
        sfx('lvl');
      }
      redo(b.id);
    };
}
