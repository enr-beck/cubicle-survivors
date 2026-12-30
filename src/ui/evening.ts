/* Evening in the work week: the day is done, and the player chooses the floor for the next one.
   Rules are in src/game/week.ts. */
import { $ } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { PLACES, WEEK } from '../data/days.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { wage } from '../game/pay.ts';
import { rolledJustNow } from '../game/roll.ts';
import { bossOf, floorChoices, nextDay } from '../game/week.ts';
import { icon } from '../graphics/sprites.ts';
import { placeScene } from '../graphics/title.ts';
import { show } from './screens.ts';
import type { PlaceId } from '../types.ts';

export function openEvening() {
  const t = texts.week,
    { day, bosses } = game.week!,
    next = day + 1,
    { money } = PLACES.office;
  $('eveningTitle').textContent = t.done(t.days[day]!);
  $('calendar').innerHTML = WEEK.days
    .map(
      (_, i) =>
        `<li class="${i < next ? 'done' : i === next ? 'next' : ''}">${t.short[i]}<span>${bosses[i] ? `<img src="${icon(bosses[i])}" alt="">` : '?'}</span></li>`,
    )
    .join('');
  $('eveningText').textContent = t.evening(
    euro(wage()),
    Math.ceil(game.p.hp) + ' / ' + game.p.mh,
    t.days[next]!,
  );
  $('nextFloors').innerHTML = floorChoices()
    .map((k) => {
      const more = Math.round((PLACES[k].money / money) * 100 - 100),
        /* what is in brackets in the name of a boss is too much here */
        boss = texts.bosses[bossOf(next, k) as keyof typeof texts.bosses].replace(/ \(.*\)$/, '');
      return `<button data-k="${k}"><img src="${placeScene(k)}" alt=""><strong>${texts.places[k].name}</strong><span>${t.at(boss)}</span><em>${more ? texts.office.morePay(more) : texts.office.normalPay}</em></button>`;
    })
    .join('');
  sfx('win');
  show('evening');
  $('evening').scrollTop = 0;
  /* like the cards when levelling up: whoever is still walking or rolling must not choose by accident */
  game.lockT = performance.now() + (rolledJustNow() ? 900 : 350);
  $('nextFloors').querySelector('button')!.focus({ preventScroll: true });
}

export function chooseFloor(k: PlaceId) {
  if (game.state !== 'evening' || performance.now() < game.lockT) return;
  /* first back to the game, messages only show there */
  show('play');
  nextDay(k);
}
$('nextFloors').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (b) chooseFloor(b.dataset.k as PlaceId);
};
