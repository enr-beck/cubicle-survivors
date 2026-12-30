/* Screen of the boss marathon. */
import { $, duration } from '../util.ts';
import { texts } from '../i18n.ts';
import { MARATHON } from '../data/days.ts';
import { icon } from '../graphics/sprites.ts';
import { S, isUnlocked } from '../save.ts';
import { audio } from '../sound.ts';
import { MARATHON_BOSSES } from '../game/schedule.ts';
import { reset } from '../game/run.ts';
import { show } from './screens.ts';

$('toMarathon').onclick = () => {
  const t = texts.marathon,
    best = S.marathon,
    max = MARATHON_BOSSES.length,
    open = isUnlocked(MARATHON);
  /* everyone you got past in your best marathon is ticked off */
  $('lineup').innerHTML = MARATHON_BOSSES.map(
    ({ k }, i) => `<img class="${i < (best?.beaten || 0) ? 'done' : ''}" src="${icon(k)}" alt="">`,
  ).join('');
  $('ml').innerHTML = [
    [texts.daily.character, texts.characters[S.character].name],
    [
      t.best,
      !best ? t.noBest : best.beaten < max ? t.progress(best.beaten, max) : t.all(duration(best.t)),
    ],
  ]
    .map((a) => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`)
    .join('');
  $('mstart').textContent = open
    ? t.start
    : texts.office.needsAchievement(texts.achievements[MARATHON.requires].name);
  $<HTMLButtonElement>('mstart').disabled = !open;
  show('marathon');
  $('marathon').scrollTop = 0;
};
$('mstart').onclick = () => {
  audio();
  reset(null, 'marathon');
};
$('mback').onclick = () => show('title');
