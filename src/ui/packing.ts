/* Packing list: its entry in the HR office and the screen where weapons are left at home. */
import { $ } from '../util.ts';
import { texts } from '../i18n.ts';
import { icon } from '../graphics/sprites.ts';
import { WEAP, PACKING } from '../data/weapons.ts';
import { CHARACTERS } from '../data/career.ts';
import { S, save } from '../save.ts';
import { homeLimit, leftAtHome, packable, togglePacked } from '../game/packing.ts';
import { show } from './screens.ts';
import type { WeaponId } from '../types.ts';

/* Entry in the tab Workday */
export function showPacking() {
  const t = texts.packing,
    names = leftAtHome().map((k) => texts.weapons[k].name),
    limit = homeLimit();
  $('packingToday').textContent = !limit
    ? t.locked(PACKING.keep + 1)
    : names.length
      ? t.atHome(names.join(', '))
      : t.none;
  /* everything that can be offered, crossed out what stays at home */
  $('packed').innerHTML = packable()
    .map(
      (k) =>
        `<span class="${leftAtHome().includes(k) ? 'home' : ''}"><img src="${icon(WEAP[k].i)}" alt=""></span>`,
    )
    .join('');
  $<HTMLButtonElement>('toPacking').disabled = !limit;
}

function paint() {
  const t = texts.packing,
    limit = homeLimit(),
    home = leftAtHome(),
    own = CHARACTERS[S.character].w;
  $('packingHint').textContent = t.hint(limit);
  $('packingCount').textContent = t.count(home.length, limit);
  $('packingList').innerHTML = packable()
    .map((k) => {
      const away = home.includes(k),
        fixed = k === own || (!away && home.length >= limit);
      return `<button id="pack-${k}" data-k="${k}" aria-pressed="${away}" ${fixed ? 'disabled' : ''}><img src="${icon(WEAP[k].i)}" alt=""><strong>${texts.weapons[k].name}</strong><em>${k === own ? t.own : away ? t.home : t.packed}</em></button>`;
    })
    .join('');
}

export function closePacking() {
  showPacking();
  show('shop');
  /* The HR office starts at the top again after it was hidden */
  $('toPacking').focus({ preventScroll: true });
  $('toPacking').scrollIntoView({ block: 'center' });
}

$('toPacking').onclick = () => {
  paint();
  show('packing');
  $('packing').scrollTop = 0;
};
$('packingList').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (!b || b.disabled || !togglePacked(b.dataset.k as WeaponId)) return;
  save();
  paint();
  $(b.id).focus({ preventScroll: true });
};
$('packingBack').onclick = closePacking;
