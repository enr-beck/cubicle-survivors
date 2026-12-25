/* Auswahl beim Levelaufstieg. */
import { max, random, seededRandom, $, min } from '../util.js';
import { icon } from '../graphics/sprites.js';
import { WEAP, PASS, EI } from '../data/weapons.js';
import { isUnlocked } from '../save.js';
import { sfx } from '../sound.js';
import { pl, game } from '../state.js';
import { say, earn } from '../game/messages.js';
import { show } from './screens.js';

export let deal = [];

function options() {
  const available = (o) => game.dailyRun || isUnlocked(o),
    z = game.dailyRun
      ? seededRandom(game.dailyRun.d + 'offers' + game.offerCount + '-' + game.rerollCount)
      : random;
  const o = [],
    nw = Object.keys(game.p.w).length,
    np = Object.keys(game.p.p).length,
    qw =
      max(1, 6 - nw) /
      max(1, Object.keys(WEAP).filter((k) => !game.p.w[k] && available(WEAP[k])).length),
    qp =
      max(1, 6 - np) / max(1, Object.keys(PASS).filter((k) => !pl(k) && available(PASS[k])).length);
  for (const k in WEAP) {
    const l = game.p.w[k] || 0,
      w = WEAP[k];
    if (!l) {
      if (nw < 4 && available(w)) o.push({ k, w: (nw < 2 ? 2.2 : 1.1) * qw, t: 'Neue Waffe' });
    } else if (l < 5) o.push({ k, w: 1.5, t: 'Stufe ' + (l + 1) });
    else if (l === 5 && pl(w.mate)) o.push({ k, w: 50, evo: 1, t: 'Beförderung!' });
  }
  for (const k in PASS) {
    const l = pl(k);
    if (!l ? np < 4 && available(PASS[k]) : l < 5)
      o.push({ k, ps: 1, w: l ? 0.9 : qp, t: l ? 'Stufe ' + (l + 1) : 'Neue Ausstattung' });
  }
  const r = [];
  while (r.length < 3 && o.length) {
    let s = z() * o.reduce((a, b) => a + b.w, 0),
      i = 0;
    while ((s -= o[i].w) > 0 && i < o.length - 1) i++;
    r.push(o.splice(i, 1)[0]);
  }
  if (r.length < 3) r.push({ k: 'bread', x: 1, t: 'Sofort' });
  return r;
}

export function offer(h) {
  $('lvh').textContent = h;
  sfx('lvl');
  game.offerCount++;
  game.rerollCount = 0;
  deal = options();
  paint();
  show('level');
  game.lockT = performance.now() + 350;
  $('cards').firstChild.focus({ preventScroll: true });
}

function paint() {
  $('cards').innerHTML = deal
    .map((o, i) => {
      const w = WEAP[o.k],
        q = PASS[o.k];
      let n, ic, d;
      if (o.x) {
        n = 'Butterbrot';
        ic = 'bread';
        d = 'Heilt 40 Leben.';
      } else if (q) {
        n = q.n;
        ic = q.i;
        d = q.d;
        const f = Object.entries(WEAP).find((a) => a[1].mate === o.k);
        if (!pl(o.k) && game.p.w[f[0]]) d += ' Nötig, um „' + f[1].n + '“ zu befördern.';
      } else {
        const l = game.p.w[o.k] || 0;
        n = o.evo ? w.evo : w.n;
        ic = o.evo ? EI[o.k] || w.i : w.i;
        d = w.d[l];
        if (l === 4 && !pl(w.mate)) d += ' Danach mit „' + PASS[w.mate].n + '“ beförderbar.';
      }
      return `<button data-i="${i}" class="${o.evo ? 'evo' : ''}"><img src="${icon(ic)}" alt=""><strong>${n}</strong><em>${o.t}</em><span>${d}</span></button>`;
    })
    .join('');
  $('reroll').textContent = 'Neu mischen (' + game.rolls + ' übrig)';
  $('reroll').disabled = !game.rolls;
}

export function choose(i) {
  const o = deal[i];
  if (game.state !== 'level' || !o || performance.now() < game.lockT) return;
  if (o.x) game.p.hp = min(game.p.mh, game.p.hp + 40);
  else if (o.ps) {
    game.p.p[o.k] = pl(o.k) + 1;
    if (o.k === 'thickskin') {
      game.p.mh += 20;
      game.p.hp += 20;
    }
  } else game.p.w[o.k] = (game.p.w[o.k] || 0) + 1;
  if (o.evo) {
    game.shake = 10;
    say(WEAP[o.k].n + ' wurde befördert: ' + WEAP[o.k].evo + '!');
    earn('promoted');
    if (Object.values(game.p.w).filter((l) => l > 5).length > 2) earn('triple');
  }
  game.p.inv = max(game.p.inv, 0.5);
  slots();
  show('play');
}

export function slots() {
  $('slots').innerHTML =
    Object.keys(game.p.w)
      .map((k) => {
        const e = game.p.w[k] > 5,
          i = e ? EI[k] || WEAP[k].i : WEAP[k].i;
        return `<div class="${e ? 'evo' : ''}"><img src="${icon(i)}" alt="${WEAP[k].n}"><b>${e ? '★' : game.p.w[k]}</b></div>`;
      })
      .join('') +
    Object.keys(game.p.p)
      .map(
        (k) => `<div><img src="${icon(PASS[k].i)}" alt="${PASS[k].n}"><b>${game.p.p[k]}</b></div>`,
      )
      .join('');
}
$('cards').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) choose(+b.dataset.i);
};
$('skip').onclick = () => {
  if (game.state === 'level' && performance.now() > game.lockT) {
    game.p.inv = max(game.p.inv, 0.5);
    show('play');
  }
};
$('reroll').onclick = () => {
  if (game.rolls > 0) {
    game.rolls--;
    game.rerollCount++;
    deal = options();
    paint();
  }
};
