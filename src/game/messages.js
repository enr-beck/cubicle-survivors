/* Messages and achievements. */
import { $ } from '../util.js';
import { texts, euro } from '../i18n.js';
import { ACHIEVEMENTS } from '../data/career.js';
import { save, S } from '../save.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';

/* Messages wait for each other, so that none is overwritten immediately */
export function say(t) {
  game.msgQ.push(t);
  if (!say.b) next();
}

function next() {
  const t = game.msgQ.shift(),
    m = $('msg');
  if (!t) {
    m.classList.remove('on');
    say.b = 0;
    return;
  }
  say.b = 1;
  m.textContent = t;
  m.classList.add('on');
  setTimeout(next, game.msgQ.length ? 2300 : 3400);
}

export function earn(k) {
  if (S.achievements.includes(k)) return;
  const o = ACHIEVEMENTS[k];
  if (o.after && !S.achievements.includes(o.after)) return;
  S.achievements.push(k);
  S.money += o.g || 0;
  save();
  game.newAchievements.push(k);
  sfx('lvl');
  const m = texts.messages;
  say(
    m.achievement(
      texts.achievements[k].name,
      o.w ? m.unlocked(texts.weapons[o.w].name) : m.bonus(euro(o.g)),
    ),
  );
}
