/* Personalbüro. */
import { $, euro } from '../util.js';
import { calm } from '../canvas.js';
import { icon } from '../graphics/sprites.js';
import { WEAP, PASS } from '../data/weapons.js';
import { PLACES, DAY_TYPES } from '../data/days.js';
import { ACHIEVEMENTS, CHARACTERS, UPGRADES } from '../data/career.js';
import { S, isUnlocked, upgradeLevel, save } from '../save.js';
import { audio, sfx } from '../sound.js';
import { show } from './screens.js';

export function office() {
  $('balance').textContent = euro(S.money);
  $('people').innerHTML = Object.entries(CHARACTERS)
    .map(([k, o]) => {
      const owned = S.owned.includes(k),
        active = S.character === k;
      return `<button id="character-${k}" data-k="${k}" aria-pressed="${active}" style="--c:${o.c}"><img src="${icon(k)}" alt=""><strong>${o.n}</strong><span>${o.d}</span><em>${active ? 'Heute im Dienst' : owned ? 'Auswählen' : S.money >= o.price ? 'Einstellen für ' + euro(o.price) : 'Kostet ' + euro(o.price)}</em></button>`;
    })
    .join('');
  $('places').innerHTML = Object.entries(PLACES)
    .map(
      ([k, o]) =>
        `<button id="place-${k}" data-k="${k}" aria-pressed="${S.place === k}" ${isUnlocked(o) ? '' : 'disabled'}><strong>${o.n}</strong><span>${isUnlocked(o) ? o.d : 'Erst den Chef besiegen.'}</span><em>${o.money === 1 ? 'Normales Gehalt' : Math.round(o.money * 100 - 100) + ' % mehr Gehalt'}</em></button>`,
    )
    .join('');
  $('days').innerHTML = DAY_TYPES.map(
    (o, i) =>
      `<button id="day-${i}" data-i="${i}" aria-pressed="${S.day === i}" ${i > S.maxDay ? 'disabled' : ''}><strong>${o.n}</strong><span>${i > S.maxDay ? 'Erst „' + DAY_TYPES[i - 1].n + '“ überstehen.' : o.d}</span><em>${o.money === 1 ? 'Normales Gehalt' : Math.round(o.money * 100 - 100) + ' % mehr Gehalt'}</em></button>`,
  ).join('');
  $('upgrades').innerHTML = Object.entries(UPGRADES)
    .map(([k, o]) => {
      const l = upgradeLevel(k),
        p = o.p[l];
      return `<div><img src="${icon(o.i)}" alt=""><div><strong>${o.n}</strong><span>${o.d}${o.p.length > 1 ? ' pro Stufe' : ''}</span><div class="pips" role="img" aria-label="Stufe ${l} von ${o.p.length}">${o.p.map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div><button id="buy-${k}" data-k="${k}" aria-label="${o.n} kaufen" ${p === undefined || S.money < p ? 'disabled' : ''}>${p === undefined ? 'Voll' : euro(p)}</button></div>`;
    })
    .join('');
  $('achievementsTitle').textContent =
    'Erfolge (' + S.achievements.length + ' von ' + Object.keys(ACHIEVEMENTS).length + ')';
  $('achievements').innerHTML = Object.entries(ACHIEVEMENTS)
    .map(([k, o]) => {
      const done = S.achievements.includes(k);
      return `<div class="${done ? 'done' : ''}"><img src="${icon(o.w ? WEAP[o.w].i : 'money')}" alt=""><div><strong>${o.n}</strong><span>${o.d}</span><span><b>${done ? 'Geschafft: ' : 'Belohnung: '}${o.w ? WEAP[o.w].n + ' mit ' + PASS[WEAP[o.w].mate].n : euro(o.g)}</b></span></div></div>`;
    })
    .join('');
}
const redo = (id) => {
  save();
  office();
  const b = $(id);
  if (b && !b.disabled) b.focus({ preventScroll: true });
};
$('people').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.k,
    o = CHARACTERS[k];
  if (!S.owned.includes(k)) {
    if (S.money < o.price) {
      $('balance').animate?.(
        calm
          ? []
          : [
              { transform: 'translateX(-6px)' },
              { transform: 'translateX(6px)' },
              { transform: 'none' },
            ],
        { duration: 90, iterations: 3 },
      );
      return;
    }
    S.money -= o.price;
    S.owned.push(k);
    audio();
    sfx('lvl');
  }
  S.character = k;
  redo(b.id);
};
$('days').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  S.day = +b.dataset.i;
  redo(b.id);
};
$('places').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  S.place = b.dataset.k;
  redo(b.id);
};
$('upgrades').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const k = b.dataset.k,
    c = UPGRADES[k].p[upgradeLevel(k)];
  if (c === undefined || S.money < c) return;
  S.money -= c;
  S.upgrades[k] = upgradeLevel(k) + 1;
  audio();
  sfx('lvl');
  redo(b.id);
};
for (const b of document.querySelectorAll('.toshop'))
  b.onclick = () => {
    office();
    show('shop');
    $('shop').scrollTop = 0;
  };
$('back').onclick = () => show('title');
