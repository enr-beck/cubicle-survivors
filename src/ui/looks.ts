/* Selection of outfits, floor coverings, companions, chairs, gilding and titles in the HR office, and the large
   preview in the tab for looks. */
import { $ } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { badge, icon, portrait } from '../graphics/sprites.ts';
import { paintMirror } from '../graphics/mirror.ts';
import { floorPreview } from '../graphics/floors.ts';
import { placePreview } from '../graphics/render.ts';
import { GOLD, LOOKS } from '../data/looks.ts';
import { CHARACTERS } from '../data/career.ts';
import { S, highestStress } from '../save.ts';
import { chosenDrawing } from '../game/variants.ts';
import { currentLook, ownsLook, pickLook } from '../game/looks.ts';
import { audio, sfx } from '../sound.ts';
import { shownCharacter } from './team.ts';
import type { Look, LookId, LookKind } from '../types.ts';

/* What nothing special looks like is drawn for an empty id */
const PICTURE: { [K in LookKind]: (id: LookId<K> | '') => string } = {
  outfit: (id) => icon(S.character, id),
  companion: (id) => icon(id ? LOOKS.companion[id].still! : S.character),
  chair: (id) => icon(LOOKS.chair[id as LookId<'chair'>]?.k || 'rollchair'),
  /* on the starting weapon of the character shown under Team */
  gilding: (id) => {
    const { w } = CHARACTERS[shownCharacter()],
      tint = id ? GOLD.tint : undefined;
    return icon(chosenDrawing(w), undefined, tint, !!LOOKS.gilding[id as LookId<'gilding'>]?.shots);
  },
  title: (id) => (id ? badge(LOOKS.title[id].by!) : icon(S.character)),
  floor: (id) => (id ? floorPreview(id) : placePreview(S.place)),
};

/* Everything chosen at once: figure, companion and seat side by side, the title on the staff badge below */
function showMirror() {
  const t = texts.looks,
    k = S.character,
    { outfit, companion, chair, title } = S.looks,
    name = texts.characters[k].name,
    picture = $<HTMLCanvasElement>('mirrorPicture'),
    badgeBox = $('mirrorBadge');
  paintMirror(picture);
  picture.setAttribute(
    'aria-label',
    [
      name,
      t.outfit[outfit || 'none'],
      t.companion[companion || 'none'],
      t.chair[chair || 'none'],
    ].join(', '),
  );
  badgeBox.querySelector('img')!.src = portrait(k, outfit, highestStress(k));
  badgeBox.querySelector('strong')!.textContent = name;
  badgeBox.querySelector('em')!.textContent = title && t.title[title];
}

export function showLooks() {
  showMirror();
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
