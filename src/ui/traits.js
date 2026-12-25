/* Boni und Mali der Spielfiguren als Text, berechnet aus den Spieldaten. */
import { texts, formatNumber } from '../i18n.js';
import { CHARACTERS, SLOTS } from '../data/career.js';

const signed = (n) => (n < 0 ? '−' : '+') + formatNumber(Math.abs(n));
const percent = (f) => Math.round((f - 1) * 100);
/* Felder, bei denen ein kleinerer Wert besser ist */
const LESS_IS_BETTER = ['cd'];

export function traits(k) {
  const o = CHARACTERS[k],
    list = [];
  const add = (field, n) =>
    n &&
    list.push({
      text: texts.traits[field](signed(n)),
      good: n > 0 !== LESS_IS_BETTER.includes(field),
    });
  add('hp', o.hp - CHARACTERS.hero.hp);
  add('v', percent(o.v));
  for (const field of ['dmg', 'cd', 'range', 'mag', 'xp', 'pay'])
    add(field, percent(o[field] || 1));
  add('regen', o.regen || 0);
  add('rolls', o.rolls || 0);
  add('weapons', (o.weapons || SLOTS) - SLOTS);
  add('gear', (o.gear || SLOTS) - SLOTS);
  return list;
}
