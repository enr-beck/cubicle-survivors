/* Overview of enemies in the HR office, one floor at a time. Whoever has never been defeated stays a shadow. */
import { $, clock } from '../util.js';
import { texts, formatNumber } from '../i18n.js';
import { icon } from '../graphics/sprites.js';
import { FOE } from '../data/foes.js';
import { PLACES } from '../data/days.js';
import { S } from '../save.js';
import { BASE } from '../state.js';
import { baseHealth, foesOf } from '../game/defeated.js';

/* Floor shown. Until one is picked, it is the one selected for the next run. */
let picked = '';

/* Bosses already have a name and special enemies a hint for their first appearance */
export const foeName = (k) => texts.foes[k]?.name || texts.bosses[k];
export const foeText = (k) => texts.foes[k]?.text || texts.foeIntros[k];

function card({ k, hour, count, known }, place) {
  const t = texts.foeOverview,
    f = FOE[k],
    { dm, count: crowd } = PLACES[place];
  if (!known)
    return `<div class="unknown"><img src="${icon(k)}" alt=""><div><strong>${t.unknown}</strong><span>${t.unknownText}</span></div></div>`;
  const values = [
    [t.health, formatNumber(Math.round(baseHealth(k, place)))],
    [t.damage, formatNumber(Math.round(f.dm * dm))],
    [t.speed, texts.percent(Math.round((f.v / BASE.speed) * 100))],
    [t.xp, formatNumber(Math.round((f.xp / crowd) * 10) / 10)],
    [t.from, clock(hour * 60)],
  ];
  return `<div class="${count ? 'done' : ''}"><img src="${icon(k)}" alt=""><div><strong>${foeName(k)}</strong><span>${foeText(k)}</span><dl>${values.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl><b>${count ? t.count(count, formatNumber(count)) : t.notHere}</b></div></div>`;
}

export function showFoes() {
  const t = texts.foeOverview,
    place = picked || S.place,
    lists = Object.fromEntries(Object.keys(PLACES).map((k) => [k, foesOf(k)])),
    defeated = (list) => list.filter((o) => o.count).length,
    all = Object.values(lists).flat();
  $('foesTitle').textContent = t.title(defeated(all), all.length);
  $('foePlaces').innerHTML = Object.entries(lists)
    .map(
      ([k, list]) =>
        `<button id="foes-${k}" data-k="${k}" aria-pressed="${k === place}"><strong>${texts.places[k].name}</strong><span>${t.progress(defeated(list), list.length)}</span></button>`,
    )
    .join('');
  $('foes').innerHTML = lists[place].map((o) => card(o, place)).join('');
}

$('foePlaces').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  picked = b.dataset.k;
  showFoes();
  $(b.id).focus({ preventScroll: true });
};
