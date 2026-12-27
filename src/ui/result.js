/* End of a run: pay, best values and result to share. */
import { $, clock, duration, max, pick } from '../util.js';
import { texts, euro, formatNumber, formatDate } from '../i18n.js';
import { finishRun } from '../leaderboard.js';
import { dailyPoints } from '../game/points.js';
import { dailyShift, shiftDate } from '../game/shift.js';
import { PAYOUT } from '../data/goals.js';
import { WEAP } from '../data/weapons.js';
import { MARATHON, PLACES, DAY_TYPES, REGULAR_DAYS, STRESS_PAY } from '../data/days.js';
import { CHARACTERS, FIRST_TEAM } from '../data/career.js';
import { dayFrom, stored, save, S } from '../save.js';
import { sfx } from '../sound.js';
import { payFactor, unusedPay, shop, game } from '../state.js';
import { earn } from '../game/messages.js';
import { checkEnd, checkWin } from '../game/milestones.js';
import { settleGoal } from '../game/goals.js';
import { maxStress, raiseStress } from '../game/stress.js';
import { MARATHON_BOSSES } from '../game/schedule.js';
import { recordMarathon, recordRound } from '../game/statistics.js';
import { unlockCharacters } from '../game/unlocks.js';
import { weaponName } from './weapon-stats.js';
import { showRankingButtons } from './ranking.js';
import { show } from './screens.js';
import { startCredits } from './credits.js';

let best = null;
try {
  best = JSON.parse(stored('best'));
} catch (e) {}
export const showBest = () => {
  $('best').textContent = best
    ? texts.title.best(best.won, clock(best.t), best.k)
    : texts.title.noBest;
};
/* Total pay of the run, what has already been paid out is deducted, so that overtime does not count twice */
const wage = () =>
  Math.round(
    (game.T / 6 + game.kills / 40 + game.bonus + (game.won ? 150 : 0)) *
      game.day.money *
      /* in the marathon you visit every floor, so it has a factor of its own */
      (game.marathon ? MARATHON.money : PLACES[game.place].money) *
      (1 + STRESS_PAY * game.stress) *
      payFactor() +
      game.saved,
  );

const goalMoney = ({ status, stake }) =>
  status === 'done' ? '+' + euro(stake * PAYOUT) : '−' + euro(stake);

/* What a win on a workday unlocks. Returns the hints for the player. */
function unlockByWin() {
  const t = texts.result,
    ti = DAY_TYPES.indexOf(game.day),
    unlocksDay = ti === S.maxDay && ti < REGULAR_DAYS - 1,
    stressBefore = maxStress(game.place);
  if (unlocksDay) S.maxDay++;
  raiseStress();
  if (ti === 2) earn('quarter');
  unlockCharacters('win');
  earn(PLACES[game.place].achievement);
  checkWin();
  if (game.place === 'office') {
    if (Object.keys(game.p.w).length < 3) earn('worktorule');
    if (game.p.rev === shop('sicknote')) earn('fit');
    if (!S.winners.includes(game.p.k)) S.winners.push(game.p.k);
    if (FIRST_TEAM.every((k) => S.winners.includes(k))) earn('team');
    if (Object.keys(CHARACTERS).every((k) => S.winners.includes(k))) earn('allstaff');
  }
  const stress = maxStress(game.place);
  return (
    (unlocksDay ? t.dayUnlocked(texts.days[S.maxDay].name) : '') +
    (stress > stressBefore ? t.stressUnlocked(texts.stress.level(stress)) : '')
  );
}

/* Hints for workdays that came with an achievement of this run, also after a loss */
const newDays = () =>
  game.newAchievements
    .map((k) => texts.days[dayFrom(k)])
    .map((day) => (day ? texts.result.dayUnlocked(day.name) : ''))
    .join('');

/* Best workday for the start screen */
function recordBest(win) {
  const nb = !best || (win && !best.won) || ((win === !!best.won || win) && game.T > best.t);
  if (nb && !(best && best.won && !win)) {
    best = { t: game.T, k: game.kills, won: win || !!(best && best.won) };
    try {
      localStorage.setItem('cubicle-survivors-best', JSON.stringify(best));
    } catch (e) {}
  }
  showBest();
}

/* Heading, text and what was played, for a workday and for the marathon */
function dayResult(win, unlocked) {
  const t = texts.result;
  return {
    heading: win ? t.won : game.T > 480 ? t.lostLate : t.lost(clock(game.T)),
    text: win ? texts.places[game.place].won + unlocked : pick(t.comfort),
    rows: [
      [
        t.day,
        texts.days[DAY_TYPES.indexOf(game.day)].name +
          (game.place === 'office' ? '' : ', ' + texts.places[game.place].name) +
          (game.stress ? ', ' + texts.stress.level(game.stress) : ''),
      ],
      [t.time, t.clock(clock(game.T))],
    ],
  };
}
function marathonResult(win, record) {
  const t = texts.marathon,
    { beaten } = game.marathon,
    max = MARATHON_BOSSES.length;
  return {
    heading: win ? t.won : t.lost(beaten + 1, max),
    text: (win ? t.wonText : pick(texts.result.comfort)) + (record ? ' ' + t.record : ''),
    rows: [
      [t.bosses, t.progress(beaten, max)],
      [t.time, duration(game.T)],
    ],
  };
}

export function finish(win) {
  if (win) {
    game.won = true;
    game.saved = unusedPay();
    if (!game.marathon) game.wonAt = game.T;
  }
  const plus = max(0, wage() - game.paid);
  game.paid += plus;
  S.money += plus;
  const goal = settleGoal(win);
  recordRound(win);
  checkEnd(win, goal);
  let result;
  if (game.marathon) {
    const record = recordMarathon();
    if (win) earn('marathon');
    result = marathonResult(win, record);
  } else {
    result = dayResult(win, win ? unlockByWin() : '');
    if (!game.dailyRun) recordBest(win);
  }
  save();
  $('edge').className = '';
  const t = texts.result;
  $('eh').textContent = result.heading;
  $('ep').textContent = result.text + newDays();
  $('es').innerHTML = [
    [t.pay, '+' + euro(plus)],
    ...(win && game.saved ? [[t.unused, '+' + euro(game.saved)]] : []),
    ...(Object.keys(game.collected).length
      ? [
          [
            t.material,
            Object.entries(game.collected)
              .map(([k, n]) => n + ' × ' + texts.materials[k])
              .join(', '),
          ],
        ]
      : []),
    ...(goal
      ? [[texts.goals[goal.k].name, texts.goal.result(goal.status === 'done', goalMoney(goal))]]
      : []),
    ...result.rows,
    [t.kills, game.kills],
    [t.level, game.p.lv],
    ...(game.newAchievements.length
      ? [[t.achievements, game.newAchievements.map((k) => texts.achievements[k].name).join(', ')]]
      : []),
    ...(game.newCharacters.length
      ? [[t.characters, game.newCharacters.map((k) => texts.characters[k].name).join(', ')]]
      : []),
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
        `<div class="bar"><span>${weaponName(k)}</span><i style="width:${(v / mx) * 100}%"></i><b>${v > 9999 ? texts.thousands(Math.round(v / 1000)) : Math.round(v)}</b></div>`,
    )
    .join('');
  $('more').textContent = game.place === 'carpark' ? t.forgotCard : texts.ui.overtime;
  $('more').hidden = !win || !!game.dailyRun || !!game.marathon;
  $('again').textContent = game.dailyRun || game.marathon ? texts.daily.retry : t.newDay;
  if (game.dailyRun) recordDaily(win);
  updateShare(!!game.dailyRun);
  showRankingButtons();
  const showResult = () => {
    show('end');
    sfx(win ? 'win' : 'boom');
    $('again').focus({ preventScroll: true });
  };
  /* The last floor ends with the credits. Everything is settled and saved by now, skipping or closing costs nothing. */
  if (win && game.place === 'carpark' && !game.marathon)
    startCredits(showResult, [
      [t.time, t.clock(clock(game.T))],
      [t.kills, formatNumber(game.kills)],
      [t.level, game.p.lv],
      [t.pay, '+' + euro(plus)],
    ]);
  else showResult();
}

function recordDaily(win) {
  const q = game.dailyRun,
    run = { time: game.T, kills: game.countedKills, bonus: game.bonus, won: win },
    points = dailyPoints(run),
    previous = S.shift?.d === q.d ? S.shift : null,
    n = (previous?.n || 0) + 1;
  /* only the values are stored, the text for them is created when displayed in the selected language */
  S.shift =
    !previous || points > previous.p
      ? { d: q.d, p: points, n, run: { t: game.T, k: game.kills, won: win, n } }
      : { ...previous, n };
  save();
  $('es').insertAdjacentHTML(
    'beforeend',
    '<div><dt>' +
      texts.result.points +
      '</dt><dd>' +
      formatNumber(points) +
      '</dd></div><div><dt>' +
      texts.result.dailyBest +
      '</dt><dd>' +
      formatNumber(S.shift.p) +
      '</dd></div>',
  );
  submit(run);
}

/* The place arrives a moment later. If the next run has started by then, its row no longer exists. */
function submit(run) {
  const answer = finishRun(run);
  if (!answer) return;
  const t = texts.ranking,
    row = document.createElement('div'),
    [label, value] = ['dt', 'dd'].map((tag) => row.appendChild(document.createElement(tag)));
  label.textContent = texts.ui.ranking;
  value.textContent = t.sending;
  $('es').append(row);
  answer.then(
    ({ own, total }) => (value.textContent = t.place(formatNumber(own.rank), formatNumber(total))),
    (e) => (value.textContent = e.code === 'offline' ? t.notSent : t.notCounted),
  );
}

export function shareText({ d, p, run }) {
  const q = dailyShift(shiftDate(d));
  let marks = '';
  for (let i = 0; i < 8; i++) marks += run.t >= (i + 1) * 60 ? '🟩' : run.t >= i * 60 ? '🟥' : '⬜';
  marks += run.won ? '🏆' : run.t >= 480 ? '🟥' : '⬜';
  return texts.result.share({
    date: formatDate(shiftDate(d)),
    character: texts.characters[q.character].name,
    place: texts.places[q.place].name,
    day: texts.days[q.day].name,
    marks,
    won: run.won,
    clock: clock(run.t),
    kills: formatNumber(run.k),
    points: formatNumber(p),
    attempt: run.n,
  });
}

export function updateShare(visible) {
  for (const b of document.querySelectorAll('.share')) {
    b.hidden = !visible;
    if (visible) b.firstElementChild.value = shareText(S.shift);
  }
}
