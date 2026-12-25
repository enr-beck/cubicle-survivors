/* Ende einer Runde: Gehalt, Bestwerte und Ergebnis zum Teilen. */
import { $, clock, max, pick, euro, min, floor, formatNumber } from '../util.js';
import { WEAP } from '../data/weapons.js';
import { PLACES, DAY_TYPES } from '../data/days.js';
import { CHARACTERS } from '../data/career.js';
import { stored, save, S } from '../save.js';
import { sfx } from '../sound.js';
import { shop, game } from '../state.js';
import { earn } from '../game/messages.js';
import { show } from './screens.js';

let best = null;
try {
  best = JSON.parse(stored('best'));
} catch (e) {}
const showBest = () => {
  $('best').textContent = best
    ? (best.won ? 'überstanden, ' : clock(best.t) + ' Uhr, ') + best.k + ' erledigt'
    : 'noch keiner';
};
showBest();
/* Gesamtlohn der Runde, bereits Ausgezahltes wird abgezogen, damit Überstunden nicht doppelt zählen */
const wage = () =>
  Math.round(
    (game.T / 6 + game.kills / 40 + game.bonus + (game.won ? 150 : 0)) *
      game.day.money *
      PLACES[game.place].money *
      (1 + 0.1 * shop('raise')),
  );

export function finish(win) {
  if (win) game.won = true;
  const plus = max(0, wage() - game.paid);
  game.paid += plus;
  S.money += plus;
  const ti = DAY_TYPES.indexOf(game.day),
    unlocksDay = win && ti === S.maxDay && ti < DAY_TYPES.length - 1;
  if (unlocksDay) S.maxDay++;
  if (win && ti === 2) earn('quarter');
  if (win && game.place === 'office') {
    earn('manager');
    if (Object.keys(game.p.w).length < 3) earn('worktorule');
    if (!S.winners.includes(game.p.k)) S.winners.push(game.p.k);
    if (S.winners.length === Object.keys(CHARACTERS).length) earn('team');
  }
  save();
  show('end');
  $('edge').className = '';
  sfx(win ? 'win' : 'boom');
  $('eh').textContent = win
    ? 'Endlich Feierabend!'
    : game.T > 480
      ? 'Burnout nach Dienstschluss'
      : 'Burnout um ' + clock(game.T) + ' Uhr';
  $('ep').textContent = win
    ? (game.place === 'server'
        ? 'Das Update ist abgebrochen und du bist frei.'
        : 'Der Chef ist sprachlos und du bist frei.') +
      ' Bis morgen, neun Uhr.' +
      (unlocksDay ? ' Neu freigeschaltet: ' + DAY_TYPES[S.maxDay].n + '.' : '')
    : pick([
        'Die Personalabteilung wünscht gute Besserung.',
        'Deine Zimmerpflanze übernimmt vorerst.',
        'Der Drucker hat gewonnen. Wie immer.',
      ]);
  const nb = !best || (win && !best.won) || ((win === !!best.won || win) && game.T > best.t);
  if (!game.dailyRun && nb && !(best && best.won && !win)) {
    best = { t: game.T, k: game.kills, won: win || !!(best && best.won) };
    try {
      localStorage.setItem('cubicle-survivors-best', JSON.stringify(best));
    } catch (e) {}
  }
  showBest();
  $('es').innerHTML = [
    ['Gehalt', '+' + euro(plus)],
    ['Arbeitstag', game.day.n + (game.place === 'server' ? ', Serverraum' : '')],
    ['Uhrzeit', clock(game.T) + ' Uhr'],
    ['Erledigte Vorgänge', game.kills],
    ['Level', game.p.lv],
    ...(game.newAchievements.length ? [['Neue Erfolge', game.newAchievements.join(', ')]] : []),
  ]
    .map((a) => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`)
    .join('');
  const r = Object.entries(game.dealt)
      .filter((a) => WEAP[a[0]])
      .sort((a, b) => b[1] - a[1]),
    mx = r[0]?.[1] || 1;
  $('bars').innerHTML = r
    .map(
      ([k, v]) =>
        `<div class="bar"><span>${WEAP[k].n}</span><i style="width:${(v / mx) * 100}%"></i><b>${v > 9999 ? Math.round(v / 1000) + ' Tsd.' : Math.round(v)}</b></div>`,
    )
    .join('');
  $('more').hidden = !win || !!game.dailyRun;
  $('again').textContent = game.dailyRun ? 'Noch ein Versuch' : 'Neuer Arbeitstag';
  if (game.dailyRun) recordDaily(win);
  updateShare(!!game.dailyRun);
  $('again').focus({ preventScroll: true });
}

function recordDaily(win) {
  const q = game.dailyRun,
    points =
      floor(min(game.T, 480)) * 10 +
      game.kills +
      game.bonus * 10 +
      (win ? 2000 + max(0, floor((720 - game.T) * 10)) : 0),
    previous = S.shift?.d === q.d ? S.shift : null,
    n = (previous?.n || 0) + 1;
  let z = '';
  for (let i = 0; i < 8; i++) z += game.T >= (i + 1) * 60 ? '🟩' : game.T >= i * 60 ? '🟥' : '⬜';
  z += win ? '🏆' : game.T >= 480 ? '🟥' : '⬜';
  const text =
    'Cubicle Survivors, tägliche Schicht ' +
    q.date +
    '\n' +
    CHARACTERS[q.character].n +
    ', ' +
    PLACES[q.place].n +
    ', ' +
    DAY_TYPES[q.day].n +
    '\n' +
    z +
    '\n' +
    (win ? 'Feierabend' : 'Burnout') +
    ' um ' +
    clock(game.T) +
    ' Uhr, ' +
    formatNumber(game.kills) +
    ' erledigt\n' +
    formatNumber(points) +
    ' Punkte im ' +
    n +
    '. Versuch';
  const improved = !previous || points > previous.p;
  S.shift = { d: q.d, p: improved ? points : previous.p, text: improved ? text : previous.text, n };
  save();
  $('es').insertAdjacentHTML(
    'beforeend',
    '<div><dt>Punkte</dt><dd>' +
      formatNumber(points) +
      '</dd></div><div><dt>Tagesbestwert</dt><dd>' +
      formatNumber(S.shift.p) +
      '</dd></div>',
  );
}

export function updateShare(visible) {
  for (const b of document.querySelectorAll('.share')) {
    b.hidden = !visible;
    if (visible) b.firstElementChild.value = S.shift.text;
  }
}
