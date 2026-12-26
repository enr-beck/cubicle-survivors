/* Boni und Mali als Text: allgemein und für die Spielfiguren, berechnet aus den Spieldaten. */
import { texts, formatNumber } from '../i18n.js';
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
