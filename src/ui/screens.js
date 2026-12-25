/* Wechsel zwischen den Bildschirmen. */
import { $, euro } from '../util.js';
import { DAY_TYPES } from '../data/days.js';
import { CHARACTERS } from '../data/career.js';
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

export function labels() {
  for (const b of document.querySelectorAll('.toshop'))
    b.textContent = 'Personalbüro (' + euro(S.money) + ')';
  $('today').textContent =
    CHARACTERS[S.character].n +
    ', ' +
    (S.place === 'server' ? 'Serverraum, ' : '') +
    DAY_TYPES[S.day].n;
}
