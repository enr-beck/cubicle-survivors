/* End of a run: pay, best values and result to share. */
import { $, clock, duration, max, pick } from '../util.ts';
import { texts, euro, formatNumber, shortNumber, formatDate } from '../i18n.ts';
import type { RunResult } from '../leaderboard.ts';
import { errorCode, finishRun } from '../leaderboard.ts';
import { dailyPoints } from '../game/points.js';
import { dailyShift, shiftDate } from '../game/shift.ts';
import { PAYOUT } from '../data/goals.ts';
import { WEAP } from '../data/weapons.ts';
import { settings } from '../settings.ts';
import { PLACES, DAY_TYPES, REGULAR_DAYS, WEEK } from '../data/days.ts';
import { CHARACTERS, FIRST_TEAM } from '../data/career.ts';
import { dayFrom, stored, save, S } from '../save.ts';
import { sfx } from '../sound.ts';
import { unusedPay, shop, game } from '../state.ts';
import { earn } from '../game/messages.ts';
import { checkEnd, checkWin } from '../game/milestones.ts';
import { nextLine } from '../game/quips.ts';
import { settleGoal } from '../game/goals.ts';
import { maxMarathonStress, maxStress, raiseStress } from '../game/stress.ts';
import { wage } from '../game/pay.ts';
import { MARATHON_BOSSES } from '../game/schedule.ts';
import { recordMarathon, recordRound, recordWeek } from '../game/statistics.ts';
import { unlockCharacters } from '../game/unlocks.ts';
import { weaponName } from './weapon-stats.ts';
import { showRankingButtons } from './ranking.ts';
import { show } from './screens.ts';
import type { Row } from './credits.ts';
import { startCredits } from './credits.ts';
import type { CurrentGoal, MaterialId, ShiftResult, WeaponId } from '../types.ts';

/* The best workday: seconds, enemies and whether it was won */
let best: { t: number; k: number; won: boolean } | null = null;
try {
  best = JSON.parse(stored('best')) as typeof best;
} catch (e) {}
export const showBest = () => {
  $('best').textContent = best
    ? texts.title.best(best.won, clock(best.t), best.k)
    : texts.title.noBest;
};
const goalMoney = ({ status, stake }: CurrentGoal) =>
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
    (unlocksDay ? t.dayUnlocked(texts.days[S.maxDay]!.name) : '') +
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
function recordBest(win: boolean) {
  const nb = !best || (win && !best.won) || ((win === !!best.won || win) && game.T > best.t);
  if (nb && !(best && best.won && !win)) {
    best = { t: game.T, k: game.kills, won: win || !!(best && best.won) };
    try {
      localStorage.setItem('cubicle-survivors-best', JSON.stringify(best));
    } catch (e) {}
  }
  showBest();
}

/* Heading, text and what was played, for a workday, the marathon and the work week */
interface Result {
  heading: string;
  text: string;
  rows: Row[];
}
function dayResult(win: boolean, unlocked: string): Result {
  const t = texts.result;
  return {
    heading: win ? t.won : game.T > 480 ? t.lostLate : t.lost(clock(game.T)),
    text: win ? texts.places[game.place].won + unlocked : pick(t.comfort),
    rows: [
      [
        t.day,
        texts.days[DAY_TYPES.indexOf(game.day)]!.name +
          (game.place === 'office' ? '' : ', ' + texts.places[game.place].name) +
          (game.stress ? ', ' + texts.stress.level(game.stress) : ''),
      ],
      [t.time, t.clock(clock(game.T))],
    ],
  };
}
function marathonResult(win: boolean, record: boolean, unlocked: string): Result {
  const t = texts.marathon,
    { beaten } = game.marathon!,
    max = MARATHON_BOSSES.length;
  return {
    heading: win ? t.won : t.lost(beaten + 1, max),
    text:
      (win ? t.wonText : pick(texts.result.comfort)) + (record ? ' ' + t.record : '') + unlocked,
    rows: [
      ...(game.stress ? [[texts.ui.stress, texts.stress.level(game.stress)] as Row] : []),
      [t.bosses, t.progress(beaten, max)],
      [t.time, duration(game.T)],
    ],
  };
}

function weekResult(win: boolean, record: boolean): Result {
  const t = texts.week,
    { day, places } = game.week!;
  return {
    heading: win ? t.won : t.lost(t.days[day]!),
    text: (win ? t.wonText : pick(texts.result.comfort)) + (record ? ' ' + t.record : ''),
    rows: [
      [t.survived, t.progress(day + (win ? 1 : 0), WEEK.days.length)],
      [t.route, places.map((k) => texts.places[k].name).join(', ')],
      [texts.marathon.time, duration(game.T)],
    ],
  };
}

export function finish(win: boolean) {
  if (win) {
    game.won = true;
    game.saved = unusedPay();
    if (!game.marathon && !game.week) game.wonAt = game.T;
  }
  /* What has already been paid out is deducted, so that overtime does not count twice */
  const plus = max(0, wage() - game.paid);
  game.paid += plus;
  S.money += plus;
  const goal = settleGoal(win);
  recordRound(win);
  checkEnd(win, goal);
  let result: Result;
  if (game.marathon) {
    const record = recordMarathon();
    const before = maxMarathonStress();
    if (win) {
      raiseStress();
      earn('marathon');
    }
    const stress = maxMarathonStress();
    result = marathonResult(
      win,
      record,
      stress > before ? texts.result.stressUnlocked(texts.stress.level(stress)) : '',
    );
  } else if (game.week) {
    const record = recordWeek(game.week.day + (win ? 1 : 0));
    if (win) earn('week');
    result = weekResult(win, record);
  } else {
    result = dayResult(win, win ? unlockByWin() : '');
    if (!game.dailyRun) recordBest(win);
  }
  save();
  $('edge').className = '';
  const t = texts.result;
  $('eh').textContent = result.heading;
  $('ep').textContent = result.text + newDays();
  $('quote').hidden = !win || !settings.quips;
  $('quote').textContent = t.quote(texts.quips[game.p.k].win[nextLine('win')]!);
  $('es').innerHTML = [
    [t.pay, '+' + euro(plus)],
    ...(win && game.saved ? [[t.unused, '+' + euro(game.saved)]] : []),
    ...(Object.keys(game.collected).length
      ? [
          [
            t.material,
            (Object.entries(game.collected) as [MaterialId, number][])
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
  const r = (Object.entries(game.dealt) as [WeaponId, number][])
      .filter((a) => WEAP[a[0]])
      .sort((a, b) => b[1] - a[1]),
    mx = r[0]?.[1] || 1;
  $('bars').innerHTML = r
    .map(
      ([k, v]) =>
        `<div class="bar"><span>${weaponName(k)}</span><i style="width:${(v / mx) * 100}%"></i><b>${shortNumber(v)}</b></div>`,
    )
    .join('');
  $('more').textContent = game.place === 'carpark' ? t.forgotCard : texts.ui.overtime;
  $('more').hidden = !win || !!game.dailyRun || !!game.marathon || !!game.week;
  $('again').textContent =
    game.dailyRun || game.marathon || game.week ? texts.daily.retry : t.newDay;
  if (game.dailyRun) recordDaily(win);
  updateShare(!!game.dailyRun);
  showRankingButtons();
  const showResult = () => {
    show('end');
    sfx(win ? 'win' : 'boom');
    $('again').focus({ preventScroll: true });
  };
  /* The last floor ends with the credits. Everything is settled and saved by now, skipping or closing costs nothing. */
  if (win && game.place === 'carpark' && !game.marathon && !game.week)
    startCredits(showResult, [
      [t.time, t.clock(clock(game.T))],
      [t.kills, formatNumber(game.kills)],
      [t.level, game.p.lv],
      [t.pay, '+' + euro(plus)],
    ]);
  else showResult();
}

function recordDaily(win: boolean) {
  const q = game.dailyRun!,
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
function submit(run: RunResult) {
  const answer = finishRun(run);
  if (!answer) return;
  const t = texts.ranking,
    row = document.createElement('div'),
    [label, value] = ['dt', 'dd'].map((tag) => row.appendChild(document.createElement(tag))) as [
      HTMLElement,
      HTMLElement,
    ];
  label.textContent = texts.ui.ranking;
  value.textContent = t.sending;
  $('es').append(row);
  answer.then(
    ({ own, total }) => (value.textContent = t.place(formatNumber(own!.rank), formatNumber(total))),
    (e) => (value.textContent = errorCode(e) === 'offline' ? t.notSent : t.notCounted),
  );
}

export function shareText({ d, p, run }: ShiftResult) {
  const q = dailyShift(shiftDate(d));
  let marks = '';
  for (let i = 0; i < 8; i++) marks += run.t >= (i + 1) * 60 ? '🟩' : run.t >= i * 60 ? '🟥' : '⬜';
  marks += run.won ? '🏆' : run.t >= 480 ? '🟥' : '⬜';
  return texts.result.share({
    date: formatDate(shiftDate(d)),
    character: texts.characters[q.character].name,
    place: texts.places[q.place].name,
    day: texts.days[q.day]!.name,
    marks,
    won: run.won,
    clock: clock(run.t),
    kills: formatNumber(run.k),
    points: formatNumber(p),
    attempt: run.n,
  });
}

export function updateShare(visible: boolean) {
  for (const b of document.querySelectorAll<HTMLElement>('.share')) {
    b.hidden = !visible;
    if (visible) (b.firstElementChild as HTMLTextAreaElement).value = shareText(S.shift!);
  }
}
