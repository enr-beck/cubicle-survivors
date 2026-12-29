/* Screen of the daily shift. */
import { $ } from '../util.ts';
import { texts, formatNumber, formatDate } from '../i18n.ts';
import { icon } from '../graphics/sprites.ts';
import { CHARACTERS } from '../data/career.ts';
import { S } from '../save.ts';
import { audio } from '../sound.ts';
import { dailyShift, shiftDate } from '../game/shift.ts';
import { reset } from '../game/run.ts';
import { show } from './screens.ts';
import { traits } from './traits.ts';
import { showRankingButtons } from './ranking.ts';
import { updateShare } from './result.ts';
import type { Shift } from '../types.ts';

let today: Shift | null = null;

export function daily() {
  today = dailyShift();
  const t = texts.daily,
    played = S.shift?.d === today.d,
    special = traits(today.character)
      .map((o) => o.text)
      .join(', '),
    b = $('dchar').firstElementChild as HTMLImageElement;
  b.src = icon(today.character);
  b.style.background = CHARACTERS[today.character].c;
  $('dl').innerHTML = [
    [t.date, formatDate(shiftDate(today.d))],
    [t.character, texts.characters[today.character].name],
    ...(special ? [[t.traits, special]] : []),
    [t.place, texts.places[today.place].name],
    [t.day, texts.days[today.day]!.name],
    [t.best, played ? t.points(formatNumber(S.shift!.p)) : t.noBest],
  ]
    .map((a) => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`)
    .join('');
  $('dstart').textContent = played ? t.retry : t.start;
  updateShare(played);
  showRankingButtons();
  show('daily');
  $('daily').scrollTop = 0;
}
for (const b of document.querySelectorAll<HTMLElement>('.todaily')) b.onclick = daily;
$('dstart').onclick = () => {
  audio();
  reset(today);
};
$('dback').onclick = () => show('title');
for (const b of document.querySelectorAll<HTMLElement>('.share button'))
  b.onclick = async () => {
    const t = b.previousElementSibling as HTMLTextAreaElement;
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
    b.textContent = ok ? texts.daily.copied : texts.daily.copyFailed;
    setTimeout(() => (b.textContent = texts.ui.copyResult), 2200);
  };
