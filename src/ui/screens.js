/* Wechsel zwischen den Bildschirmen. */
import { $ } from '../util.js';
import { texts, euro } from '../i18n.js';
import { S } from '../save.js';
import { game } from '../state.js';

export function show(s) {
  game.state = s;
  for (const k of ['title', 'shop', 'daily', 'level', 'pause', 'end']) $(k).hidden = k !== s;
  $('hud').hidden = s === 'title' || s === 'shop' || s === 'daily';
  if (s === 'title' || s === 'end') labels();
  $('msg').style.visibility = s === 'play' ? '' : 'hidden';
  game.stick = null;
  if (s === 'play') game.hudT = 0;
}

/* Gewählte Figur, Stockwerk und Arbeitstag in einer Zeile */
export const choiceText = () =>
  texts.characters[S.character].name +
  ', ' +
  (S.place === 'office' ? '' : texts.places[S.place].name + ', ') +
  texts.days[S.day].name;

export function labels() {
  for (const b of document.querySelectorAll('.toshop'))
    b.textContent = texts.title.office(euro(S.money));
  $('today').textContent = choiceText();
}
