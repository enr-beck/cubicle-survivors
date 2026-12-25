/* Meldungen und Erfolge. */
import { $, euro } from '../util.js';
import { WEAP } from '../data/weapons.js';
import { ACHIEVEMENTS } from '../data/career.js';
import { save, S } from '../save.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';

/* Meldungen warten aufeinander, damit keine sofort überschrieben wird */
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
  S.achievements.push(k);
  S.money += o.g || 0;
  save();
  game.newAchievements.push(o.n);
  sfx('lvl');
  say('Erfolg „' + o.n + '“: ' + (o.w ? WEAP[o.w].n + ' freigeschaltet!' : euro(o.g) + ' Prämie!'));
}
