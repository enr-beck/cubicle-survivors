/* Leaderboard of the daily shift: choosing a name, the best of the day and the own place. */
import { $, floor, rnd } from '../util.ts';
import { texts, formatNumber, formatDate } from '../i18n.js';
import { game } from '../state.ts';
import { dailyShift, shiftDate } from '../game/shift.js';
import { join, leave, loadBoard, memberName, service } from '../leaderboard.js';
import { show } from './screens.js';

let shift = null,
  /* the latest request, older answers are ignored */
  latest = 0,
  renaming = false,
  /* deleting needs a second press */
  leaving = false;

const errorText = (code) => texts.ranking.errors[code] || texts.ranking.errors.offline;

function refreshMember() {
  const t = texts.ranking,
    name = memberName(),
    form = !name || renaming;
  $('joinForm').hidden = !form;
  $('member').hidden = form;
  $('joinHint').hidden = renaming;
  $('join').textContent = renaming ? t.save : t.join;
  $('joinError').textContent = '';
  $('memberName').textContent = t.playingAs(name);
  $('leave').textContent = leaving ? t.leaveSure : t.leave;
}

/* Names come from other players, so they are only ever set as text */
function row(rank, { name, points, won, own }) {
  const li = document.createElement('li');
  li.classList.toggle('own', !!own);
  for (const text of [
    formatNumber(rank) + '.',
    name + (won ? ' 🏆' : ''),
    texts.daily.points(formatNumber(points)),
  ]) {
    const span = document.createElement('span');
    span.textContent = text;
    li.append(span);
  }
  return li;
}

async function refreshBoard() {
  const t = texts.ranking,
    n = ++latest;
  $('rankingShift').textContent = [
    formatDate(shiftDate(shift.d)),
    texts.characters[shift.character].name,
    texts.places[shift.place].name,
  ].join(', ');
  $('rankingStatus').textContent = t.loading;
  $('rankingList').replaceChildren();
  try {
    const { rows, own, total } = await loadBoard(shift);
    if (n !== latest) return;
    $('rankingStatus').textContent = own
      ? t.place(formatNumber(own.rank), formatNumber(total))
      : total
        ? t.total(total, formatNumber(total))
        : t.empty;
    const list = rows.map((r, i) => row(i + 1, r));
    /* further down than the list goes */
    if (own && own.rank > rows.length)
      list.push(row(own.rank, { ...own, name: memberName(), own: true }));
    $('rankingList').replaceChildren(...list);
  } catch (e) {
    if (n === latest) $('rankingStatus').textContent = errorText(e.code);
  }
}

/* After a run the board of its shift, even if a new day has begun meanwhile */
function open(from) {
  game.rankingFrom = from;
  shift = from === 'end' ? game.dailyRun : dailyShift();
  renaming = leaving = false;
  /* Whoever cannot type with the controller can take the suggestion */
  $('playerName').value = memberName() || texts.ranking.suggestion(floor(rnd(100, 1000)));
  refreshMember();
  refreshBoard();
  show('ranking');
  $('ranking').scrollTop = 0;
  $('rankingBack').focus({ preventScroll: true });
}
for (const b of document.querySelectorAll('.toranking'))
  b.onclick = () => open(b.closest('.over').id);

export function closeRanking() {
  show(game.rankingFrom);
  $(game.rankingFrom).querySelector('.toranking').focus({ preventScroll: true });
}
$('rankingBack').onclick = closeRanking;

$('joinForm').onsubmit = async (e) => {
  e.preventDefault();
  if ($('join').disabled) return;
  $('join').disabled = true;
  $('joinError').textContent = '';
  try {
    await join($('playerName').value);
    renaming = false;
    refreshMember();
    refreshBoard();
  } catch (error) {
    $('joinError').textContent = errorText(error.code);
  }
  $('join').disabled = false;
};
$('rename').onclick = () => {
  renaming = true;
  leaving = false;
  $('playerName').value = memberName();
  refreshMember();
  $('playerName').focus();
};
$('leave').onclick = async () => {
  if (!leaving) {
    leaving = true;
    return refreshMember();
  }
  $('leave').disabled = true;
  try {
    await leave();
    leaving = false;
    refreshMember();
    refreshBoard();
  } catch (e) {
    $('rankingStatus').textContent = errorText(e.code);
  }
  $('leave').disabled = false;
};

/* Without an address of the service there is no leaderboard and nothing to say about it */
export function showRankingButtons() {
  for (const b of document.querySelectorAll('.toranking, .tolegal'))
    b.hidden = !service.url || (b.closest('#end') && !game.dailyRun);
}
