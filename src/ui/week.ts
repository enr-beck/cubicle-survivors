/* Screen of the work week, before it starts. */
import { $ } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { WEEK } from '../data/days.ts';
import { S, isUnlocked } from '../save.ts';
import { audio } from '../sound.ts';
import { reset } from '../game/run.ts';
import { show } from './screens.ts';

$('toWeek').onclick = () => {
  const t = texts.week,
    best = S.week,
    open = isUnlocked(WEEK),
    n = WEEK.days.length;
  /* the days of the best week are ticked off */
  $('weekdays').innerHTML = t.short
    .map((day, i) => {
      const done = i < (best?.days ?? 0);
      return `<li class="${done ? 'done' : ''}">${day}<span aria-hidden="true">${done ? '✓' : ''}</span></li>`;
    })
    .join('');
  $('wl').innerHTML = [
    [texts.daily.character, texts.characters[S.character].name],
    [t.first, texts.places[S.place].name],
    [t.best, best ? t.result(t.progress(best.days, n), euro(best.pay)) : t.noBest],
  ]
    .map((a) => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`)
    .join('');
  $('wstart').textContent = open
    ? t.start
    : texts.office.needsAchievement(texts.achievements[WEEK.requires].name);
  $<HTMLButtonElement>('wstart').disabled = !open;
  show('week');
  $('week').scrollTop = 0;
};
$('wstart').onclick = () => {
  audio();
  reset(null, 'week');
};
$('wback').onclick = () => show('title');
