/* Bildschirm der täglichen Schicht. */
import { $, formatNumber } from '../util.js';
import { icon } from '../graphics/sprites.js';
import { PLACES, DAY_TYPES } from '../data/days.js';
import { CHARACTERS } from '../data/career.js';
import { S } from '../save.js';
import { audio } from '../sound.js';
import { dailyShift } from '../game/shift.js';
import { reset } from '../game/run.js';
import { show } from './screens.js';
import { updateShare } from './result.js';

let today = null;

export function daily() {
  today = dailyShift();
  const o = CHARACTERS[today.character],
    played = S.shift?.d === today.d,
    b = $('dchar').firstElementChild;
  b.src = icon(today.character);
  b.style.background = o.c;
  $('dl').innerHTML = [
    ['Datum', today.date],
    ['Figur', o.n],
    ['Arbeitsplatz', PLACES[today.place].n],
    ['Arbeitstag', DAY_TYPES[today.day].n],
    ['Dein Bestwert heute', played ? formatNumber(S.shift.p) + ' Punkte' : 'noch keiner'],
  ]
    .map((a) => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`)
    .join('');
  $('dstart').textContent = played ? 'Noch ein Versuch' : 'Schicht antreten';
  updateShare(played);
  show('daily');
  $('daily').scrollTop = 0;
}
for (const b of document.querySelectorAll('.todaily')) b.onclick = daily;
$('dstart').onclick = () => {
  audio();
  reset(today);
};
$('dback').onclick = () => show('title');
for (const b of document.querySelectorAll('.share button'))
  b.onclick = async () => {
    const t = b.previousElementSibling;
    let ok = false;
    try {
      await navigator.clipboard.writeText(t.value);
      ok = true;
    } catch (e) {
      t.focus();
      t.select();
      try {
        ok = document.execCommand('copy');
      } catch (_) {}
    }
    b.textContent = ok ? 'Kopiert' : 'Text ist markiert, bitte selbst kopieren';
    setTimeout(() => (b.textContent = 'Ergebnis kopieren'), 2200);
  };
