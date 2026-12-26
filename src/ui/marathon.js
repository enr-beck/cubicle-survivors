/* Screen of the boss marathon. */
import { $, duration } from '../util.js';
import { texts } from '../i18n.js';
import { MARATHON } from '../data/days.js';
import { icon } from '../graphics/sprites.js';
import { S, isUnlocked } from '../save.js';
import { audio } from '../sound.js';
import { MARATHON_BOSSES } from '../game/schedule.js';
import { reset } from '../game/run.js';
import { show } from './screens.js';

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
  $('mstart').disabled = !open;
  show('marathon');
  $('marathon').scrollTop = 0;
};
$('mstart').onclick = () => {
  audio();
  reset(null, true);
};
$('mback').onclick = () => show('title');
