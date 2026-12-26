/* Auswahl beim Levelaufstieg. */
import { max, random, seededRandom, $, min } from '../util.js';
import { icon } from '../graphics/sprites.js';
import { WEAP, PASS, EXTRAS, EI } from '../data/weapons.js';
import { texts } from '../i18n.js';
import { isUnlocked } from '../save.js';
import { sfx } from '../sound.js';
import { pl, extra, game, weaponSlots, gearSlots } from '../state.js';
import { say, earn } from '../game/messages.js';
import { unlockCharacters } from '../game/unlocks.js';
import { show } from './screens.js';

export let deal = [];

function options() {
  /* In der täglichen Schicht ist alles verfügbar, was es an dem Tag schon gab */
  const available = (o) => (game.dailyRun ? !(o.since > game.dailyRun.d) : isUnlocked(o)),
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
      if (nw < weaponSlots() && available(w))
        o.push({ k, w: (nw < 2 ? 2.2 : 1.1) * qw, t: texts.offers.newWeapon });
    } else if (l < 5) o.push({ k, w: 1.5, t: texts.offers.level(l + 1) });
    else if (l === 5 && pl(w.mate)) o.push({ k, w: 50, evo: 1, t: texts.offers.evolution });
  }
  for (const k in PASS) {
    const l = pl(k);
    if (!l ? np < gearSlots() && available(PASS[k]) : l < 5)
      o.push({
        k,
        ps: 1,
        w: l ? 0.9 : qp,
        t: l ? texts.offers.level(l + 1) : texts.offers.newGear,
      });
  }
  const r = [];
  const draw = (o, count) => {
    while (r.length < count && o.length) {
      let s = z() * o.reduce((a, b) => a + b.w, 0),
        i = 0;
      while ((s -= o[i].w) > 0 && i < o.length - 1) i++;
      r.push(o.splice(i, 1)[0]);
    }
  };
  draw(o, 3);
  /* Reicht das nicht, kommt das Butterbrot dazu und davor kleine Boni */
  if (r.length < 3) {
    draw(
      Object.keys(EXTRAS)
        .filter((k) => available(EXTRAS[k]))
        .map((k) => ({ k, x: 1, w: 1, t: texts.offers.extra })),
      2,
    );
    r.push({ k: 'bread', x: 1, t: texts.offers.instant });
  }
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
      if (EXTRAS[o.k]) {
        const step = EXTRAS[o.k].n;
        n = texts.extras[o.k].name;
        ic = EXTRAS[o.k].i;
        d = texts.extras[o.k].text(step);
        if (extra(o.k)) d += ' ' + texts.extras[o.k].total(extra(o.k) + step);
      } else if (o.x) {
        n = texts.offers.sandwich;
        ic = 'bread';
        d = texts.offers.sandwichText;
      } else if (q) {
        n = texts.gear[o.k].name;
        ic = q.i;
        d = texts.gear[o.k].text;
        const f = Object.entries(WEAP).find((a) => a[1].mate === o.k);
        if (!pl(o.k) && game.p.w[f[0]]) d += ' ' + texts.offers.neededFor(texts.weapons[f[0]].name);
      } else {
        const l = game.p.w[o.k] || 0;
        n = o.evo ? texts.weapons[o.k].evolved : texts.weapons[o.k].name;
        ic = o.evo ? EI[o.k] || w.i : w.i;
        d = texts.weapons[o.k].levels[l];
        if (l === 4 && !pl(w.mate)) d += ' ' + texts.offers.evolvesWith(texts.gear[w.mate].name);
      }
      return `<button data-i="${i}" class="${o.evo ? 'evo' : ''}"><img src="${icon(ic)}" alt=""><strong>${n}</strong><em>${o.t}</em><span>${d}</span></button>`;
    })
    .join('');
  $('reroll').textContent = texts.offers.reroll(game.rolls);
  $('reroll').disabled = !game.rolls;
}

export function choose(i) {
  const o = deal[i];
  if (game.state !== 'level' || !o || performance.now() < game.lockT) return;
  if (EXTRAS[o.k]) {
    game.p.extras[o.k] = (game.p.extras[o.k] || 0) + 1;
    if (o.k === 'cookie') {
      game.p.mh += EXTRAS.cookie.n;
      game.p.hp += EXTRAS.cookie.n;
    }
  } else if (o.x) game.p.hp = min(game.p.mh, game.p.hp + 40);
  else if (o.ps) {
    game.p.p[o.k] = pl(o.k) + 1;
    if (o.k === 'thickskin') {
      game.p.mh += 20;
      game.p.hp += 20;
    }
  } else game.p.w[o.k] = (game.p.w[o.k] || 0) + 1;
  if (o.evo) {
    game.shake = 10;
    say(texts.messages.evolved(texts.weapons[o.k].name, texts.weapons[o.k].evolved));
    earn('promoted');
    unlockCharacters('promote');
    if (Object.values(game.p.w).filter((l) => l > 5).length > 2) earn('triple');
  }
  game.p.inv = max(game.p.inv, 0.5);
  slots();
  show('play');
}

/* Leiste unten links, Waffen und Ausstattung getrennt. Ohne Ausstattung fehlt deren Gruppe. */
export function slots() {
  const slot = (image, name, level, evolved) =>
    `<div class="slot ${evolved ? 'evo' : ''}"><img src="${icon(image)}" alt="${name}"><b>${evolved ? '★' : level}</b></div>`;
  const group = (id, title, items) =>
    items.length
      ? `<section class="${id}"><h3>${title}</h3><div class="row">${items.join('')}</div></section>`
      : '';
  const weapons = Object.entries(game.p.w).map(([k, level]) => {
    const evolved = level > 5;
    return slot((evolved && EI[k]) || WEAP[k].i, texts.weapons[k].name, level, evolved);
  });
  const gear = Object.entries(game.p.p).map(([k, level]) =>
    slot(PASS[k].i, texts.gear[k].name, level),
  );
  $('slots').innerHTML =
    group('weapons', texts.hud.weapons, weapons) + group('gear', texts.hud.gear, gear);
}
$('cards').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) choose(+b.dataset.i);
};
export const decline = () => {
  if (game.state === 'level' && performance.now() > game.lockT) {
    game.p.inv = max(game.p.inv, 0.5);
    show('play');
  }
};
$('skip').onclick = decline;
$('reroll').onclick = () => {
  if (game.rolls > 0) {
    game.rolls--;
    game.rerollCount++;
    deal = options();
    paint();
  }
};
