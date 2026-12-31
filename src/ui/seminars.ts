/* Seminars of the character shown in the HR office. */
import { $ } from '../util.ts';
import { texts, euro, formatNumber } from '../i18n.ts';
import { ABILITIES } from '../data/abilities.ts';
import { SEMINARS, SPECIAL } from '../data/seminars.ts';
import { S } from '../save.ts';
import {
  abilityAt,
  boughtSeminars,
  buySeminar,
  currentNumber,
  improvement,
  seminarOpen,
} from '../game/seminars.ts';
import { icon } from '../graphics/sprites.ts';
import { audio, sfx } from '../sound.ts';
import { shownCharacter } from './team.ts';
import type { CharacterId } from '../types.ts';

/* What the ability does with everything that has been booked */
export const abilityText = (k: CharacterId) =>
  texts.abilities[k].text(formatNumber(currentNumber(k)), boughtSeminars(k) >= SEMINARS.p.length);

/* What a level brings */
function effect(k: CharacterId, level: number) {
  const t = texts.seminars;
  if (level === 1)
    return t.faster(formatNumber(abilityAt(k, 1).every), formatNumber(ABILITIES[k].every));
  if (level > 2) {
    const text = t.special[k];
    return typeof text === 'string' ? text : text(formatNumber(SPECIAL.accountant.limit));
  }
  const [now, before] = improvement(k).map((n) => formatNumber(n)) as [string, string],
    better: Partial<Record<CharacterId, (now: string, before: string) => string>> = t.better;
  return (better[k] || t.longer)(now, before);
}

export function showSeminars() {
  const t = texts.seminars,
    k = shownCharacter(),
    booked = boughtSeminars(k);
  $('seminarTitle').textContent = t.title;
  $('seminarHint').textContent = t.hint;
  const { i, every } = abilityAt(k, booked);
  $('seminarAbility').innerHTML =
    `<img src="${icon(i)}" alt=""><div><strong>${texts.abilities[k].name}</strong><span>${abilityText(k)}</span></div><em>${t.recharge(formatNumber(every))}</em>`;
  $('seminars').innerHTML = SEMINARS.p
    .map((price, i) => {
      const level = i + 1,
        done = level <= booked,
        next = level === booked + 1,
        open = seminarOpen(k, level),
        status = done ? t.booked : open ? euro(price) : t.locked;
      return `<button id="seminar-${level}" class="${done ? 'booked' : ''}" ${next && open && S.money >= price ? '' : 'disabled'}><strong>${t.level(level)}</strong><span>${effect(k, level)}</span><em>${status}</em></button>`;
    })
    .join('');
}

/* redo saves and redraws the HR office */
export function connectSeminars(redo: (id: string) => void) {
  $('seminars').onclick = (e) => {
    const b = (e.target as Element).closest('button');
    if (!b || b.disabled || !buySeminar(shownCharacter())) return;
    audio();
    sfx('lvl');
    redo(b.id);
  };
}
