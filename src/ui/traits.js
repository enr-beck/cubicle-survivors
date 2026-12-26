/* Boni und Mali als Text: allgemein und für die Spielfiguren, berechnet aus den Spieldaten. */
import { texts, formatNumber } from '../i18n.js';
import { WEAP } from '../data/weapons.js';
import { CHARACTERS, SLOTS } from '../data/career.js';

const signed = (n) => (n < 0 ? '−' : '+') + formatNumber(Math.abs(n));
export const percent = (f) => Math.round((f - 1) * 100);
/* Felder, bei denen ein kleinerer Wert besser ist */
const LESS_IS_BETTER = ['cd', 'armor'];

/* Aus { Feld: Wert } werden Texte mit Vorzeichen. Was nichts bewirkt, fehlt. */
export const bonusList = (values) =>
  Object.entries(values)
    .filter(([, n]) => n)
    .map(([field, n]) => ({
      text: texts.traits[field](signed(n)),
      good: n > 0 !== LESS_IS_BETTER.includes(field),
    }));

export const traitList = (list) =>
  `<ul class="traits">${list.map((o) => `<li class="${o.good ? 'good' : 'bad'}">${o.text}</li>`).join('')}</ul>`;

/* Werte einer Waffe, die als Anzahl dazukommen. Alle anderen ändern sich in Prozent. */
const COUNTED = ['pierce', 'bounces', 'jumps', 'targets'];

/* Was sich an einer Waffe von Stufe level zur nächsten ändert, Stufe 6 ist die Beförderung */
export function weaponChanges(k, level) {
  const { fields, s } = WEAP[k],
    before = s[level - 1],
    after = s[level],
    more = after[fields.indexOf('count')] - before[fields.indexOf('count')],
    changes = {};
  fields.forEach((field, i) => {
    if (field === 'count' || after[i] === undefined) return;
    changes[field] = COUNTED.includes(field) ? after[i] - before[i] : percent(after[i] / before[i]);
  });
  return [
    ...(more
      ? [
          {
            text: signed(more) + ' ' + texts.weapons[k].units[Math.abs(more) === 1 ? 0 : 1],
            good: more > 0,
          },
        ]
      : []),
    ...bonusList(changes),
  ];
}

export function traits(k) {
  const o = CHARACTERS[k],
    factor = (field) => percent(o[field] || 1);
  return bonusList({
    hp: o.hp - CHARACTERS.hero.hp,
    v: factor('v'),
    dmg: factor('dmg'),
    cd: factor('cd'),
    range: factor('range'),
    mag: factor('mag'),
    xp: factor('xp'),
    pay: factor('pay'),
    regen: o.regen,
    rolls: o.rolls,
    weapons: (o.weapons || SLOTS) - SLOTS,
    gear: (o.gear || SLOTS) - SLOTS,
  });
}
