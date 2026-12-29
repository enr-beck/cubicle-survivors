/* Messages and achievements. */
import { $ } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { ACHIEVEMENTS } from '../data/career.ts';
import { dayFrom, save, S } from '../save.ts';
import { sfx } from '../sound.js';
import { game } from '../state.ts';
import { lookFrom } from './looks.js';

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

/* Message about an achievement and what it brings */
export function earned(k) {
  const m = texts.messages,
    { w, g } = ACHIEVEMENTS[k],
    [kind, id] = lookFrom(k) || [],
    day = texts.days[dayFrom(k)];
  return m.achievement(
    texts.achievements[k].name,
    w
      ? m.unlocked(texts.weapons[w].name)
      : kind
        ? (m[kind] || m.look)(texts.looks[kind][id], euro(g))
        : day
          ? m.look(day.name, euro(g))
          : m.bonus(euro(g)),
  );
}

export function earn(k) {
  if (S.achievements.includes(k)) return;
  const o = ACHIEVEMENTS[k];
  if (o.after && !S.achievements.includes(o.after)) return;
  S.achievements.push(k);
  S.money += o.g || 0;
  /* gold is worn right away, everything else is chosen in the HR office */
  const [kind, id] = lookFrom(k) || [];
  if (kind === 'gilding') S.looks.gilding = id;
  save();
  game.newAchievements.push(k);
  sfx('lvl');
  say(earned(k));
}
