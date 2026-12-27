/* Selection when levelling up. */
import { max, random, seededRandom, $, min } from '../util.js';
import { icon } from '../graphics/sprites.js';
import { WEAP, PASS, EXTRAS, EI } from '../data/weapons.js';
import { texts } from '../i18n.js';
import { isUnlocked } from '../save.js';
import { sfx } from '../sound.js';
import { pl, extra, game, healed, mealFactor, weaponSlots, gearSlots } from '../state.js';
import { rolledJustNow } from '../game/roll.js';
import { promote } from '../game/debris.js';
import { say, earn } from '../game/messages.js';
import { recordPromotion } from '../game/milestones.js';
import { unlockCharacters } from '../game/unlocks.js';
import { promotionHint, slots } from './equipment.js';
import { variantOf } from '../game/variants.js';
import { weaponName } from './weapon-stats.js';
import { statusHints, traitList, weaponChanges } from './traits.js';
import { show } from './screens.js';

const SANDWICH = 40;
/* This many pieces of gear at level 5 unlock the sticky notes */
export const MAXED_GEAR = 3;
/* New gear that promotes one of your weapons is this many times as likely as other new gear */
export const MATCHING_GEAR = 3;
export let deal = [];
let heading = '',
  /* How many cards there are to pick from */
  hand = 3,
  /* Is the player choosing what to dismiss right now? */
  striking = false;

/* Improves something the player already carries, promotions included */
const improves = (o) => !o.x && !!(game.p.w[o.k] || pl(o.k));

/* shown: what is already on the other cards when only one is replaced */
function options(shown = []) {
  /* In the daily shift, the replacement card after dismissing is drawn separately, but the same for everyone */
  const redraw = shown.length ? '-' + game.banned.length : '';
  /* Everything is available in the daily shift */
  const unlocked = (o) => game.dailyRun || isUnlocked(o),
    /* Dismissed items do not count, otherwise something new would come less often overall after that */
    available = (k) => unlocked(WEAP[k] || PASS[k] || EXTRAS[k]) && !game.banned.includes(k),
    z = game.dailyRun
      ? seededRandom(game.dailyRun.d + 'offers' + game.offerCount + '-' + game.rerollCount + redraw)
      : random;
  const o = [];
  const nw = Object.keys(game.p.w).length,
    np = Object.keys(game.p.p).length,
    /* Matching gear takes its share from the other gear, so gear does not come more often overall */
    mates = Object.keys(game.p.w).map((k) => WEAP[k].mate),
    share = (k) => (mates.includes(k) ? MATCHING_GEAR : 1),
    qw =
      max(1, 6 - nw) / max(1, Object.keys(WEAP).filter((k) => !game.p.w[k] && available(k)).length),
    qp =
      max(1, 6 - np) /
      max(
        1,
        Object.keys(PASS)
          .filter((k) => !pl(k) && available(k))
          .reduce((sum, k) => sum + share(k), 0),
      );
  for (const k in WEAP) {
    const l = game.p.w[k] || 0,
      w = WEAP[k];
    if (!l) {
      if (nw < weaponSlots() && available(k))
        o.push({ k, w: (nw < 2 ? 2.2 : 1.1) * qw, t: texts.offers.newWeapon });
    } else if (l < 5) o.push({ k, w: 1.5, t: texts.offers.level(l + 1) });
    else if (l === 5 && pl(w.mate)) o.push({ k, w: 50, evo: 1, t: texts.offers.evolution });
  }
  for (const k in PASS) {
    const l = pl(k);
    if (!l ? np < gearSlots() && available(k) : l < 5)
      o.push({
        k,
        ps: 1,
        w: l ? 0.9 : qp * share(k),
        t: l ? texts.offers.level(l + 1) : texts.offers.newGear,
      });
  }
  const r = [],
    fresh = (q) => !game.banned.includes(q.k) && !shown.some((d) => d.k === q.k),
    missing = hand - shown.length;
  const draw = (o, count) => {
    while (r.length < count && o.length) {
      let s = z() * o.reduce((a, b) => a + b.w, 0),
        i = 0;
      while ((s -= o[i].w) > 0 && i < o.length - 1) i++;
      r.push(o.splice(i, 1)[0]);
    }
  };
  const pool = o.filter(fresh),
    safe = pool.filter(improves);
  draw(pool, missing);
  /* Safe card: if none of the cards improves anything, the last one drawn makes room for one that does */
  if (safe.length && ![...shown, ...r].some(improves)) {
    r.pop();
    draw(safe, r.length + 1);
  }
  /* If that is not enough, the sandwich is added, preceded by small bonuses */
  if (r.length < missing) {
    const bread = { k: 'bread', x: 1, t: texts.offers.instant },
      add = fresh(bread);
    draw(
      Object.keys(EXTRAS)
        .filter((k) => available(k))
        .map((k) => ({ k, x: 1, w: 1, t: texts.offers.extra }))
        .filter(fresh),
      add ? missing - 1 : missing,
    );
    if (add) r.push(bread);
  }
  return r;
}

/* cards: how many there are to pick from */
export function offer(h, cards = 3) {
  heading = h;
  hand = cards;
  striking = false;
  sfx('lvl');
  game.offerCount++;
  game.rerollCount = 0;
  deal = options();
  paint();
  show('level');
  game.lockT = performance.now() + (rolledJustNow() ? 900 : 350);
  $('cards').firstChild.focus({ preventScroll: true });
}

/* Promotions, small bonuses and the sandwich cannot be dismissed */
const strikable = (o) => !o.evo && !o.x;

/* The promotion itself needs no hint any more */
const promotion = (o) => (o.evo ? '' : promotionHint(o.k));

function paint() {
  $('lvh').textContent = striking ? texts.offers.strike : heading;
  $('cards').className = striking ? 'striking' : '';
  $('cards').innerHTML = deal
    .map((o, i) => {
      const w = WEAP[o.k],
        q = PASS[o.k];
      let n,
        ic,
        tint,
        d = '',
        changes = '',
        hint = '';
      if (EXTRAS[o.k]) {
        const step = EXTRAS[o.k].n;
        n = texts.extras[o.k].name;
        ic = EXTRAS[o.k].i;
        d = texts.extras[o.k].text(step);
        if (extra(o.k)) d += ' ' + texts.extras[o.k].total(extra(o.k) + step);
      } else if (o.x) {
        n = texts.offers.sandwich;
        ic = 'bread';
        d = texts.offers.sandwichText(Math.round(healed(SANDWICH * mealFactor())));
      } else if (q) {
        n = texts.gear[o.k].name;
        ic = q.i;
        d = texts.gear[o.k].text;
      } else {
        const l = game.p.w[o.k] || 0;
        n = weaponName(o.k, o.evo);
        tint = variantOf(o.k).c;
        ic = o.evo ? EI[o.k] || w.i : w.i;
        /* New and promoted with a description, in between the values that change are enough */
        if (!l) {
          d = texts.weapons[o.k].text;
          hint = statusHints(o.k).join(' ');
        } else changes = traitList(weaponChanges(o.k, l));
        if (o.evo) d = texts.weapons[o.k].evolvedText;
      }
      return `<button data-i="${i}" class="${o.evo ? 'evo' : ''}" ${striking && !strikable(o) ? 'disabled' : ''}><img src="${icon(ic, undefined, tint)}" alt=""><strong>${n}</strong><em>${o.t}</em>${d && `<span>${d}</span>`}${changes}${hint && `<span>${hint}</span>`}${w || q ? promotion(o) : ''}</button>`;
    })
    .join('');
  $('reroll').textContent = texts.offers.reroll(game.rolls);
  $('reroll').disabled = !game.rolls;
  $('veto').textContent = striking ? texts.offers.cancelVeto : texts.offers.veto(game.vetoes);
  $('veto').disabled = !game.vetoes || !deal.some(strikable);
}

/* Dismisses the offer for the rest of the day and only replaces this card */
export function strike(i) {
  const o = deal[i];
  if (game.state !== 'level' || !o || !strikable(o) || !game.vetoes) return;
  game.vetoes--;
  game.banned.push(o.k);
  striking = false;
  deal.splice(i, 1, ...options(deal.filter((d) => d !== o)));
  /* A double click should not pick the new card right away */
  game.lockT = performance.now() + 350;
  paint();
  ($('cards').children[i] || $('cards').firstChild).focus({ preventScroll: true });
}

export function cancelVeto() {
  if (!striking) return;
  striking = false;
  paint();
  $('veto').focus({ preventScroll: true });
}

export function choose(i) {
  const o = deal[i];
  if (game.state !== 'level' || !o || performance.now() < game.lockT) return;
  if (striking) {
    strike(i);
    return;
  }
  if (EXTRAS[o.k]) {
    game.p.extras[o.k] = (game.p.extras[o.k] || 0) + 1;
    if (o.k === 'cookie') {
      game.p.mh += EXTRAS.cookie.n;
      game.p.hp += EXTRAS.cookie.n;
    }
  } else if (o.x) game.p.hp = min(game.p.mh, game.p.hp + healed(SANDWICH * mealFactor()));
  else if (o.ps) {
    game.p.p[o.k] = pl(o.k) + 1;
    const hp = PASS[o.k].gives?.hp || 0;
    game.p.mh += hp;
    game.p.hp += hp;
    if (Object.values(game.p.p).filter((l) => l === 5).length === MAXED_GEAR) earn('geared');
  } else game.p.w[o.k] = (game.p.w[o.k] || 0) + 1;
  if (o.evo) {
    game.shake = 10;
    promote(o.k);
    say(texts.messages.evolved(texts.weapons[o.k].name, texts.weapons[o.k].evolved));
    earn('promoted');
    recordPromotion(o.k);
    unlockCharacters('promote');
    if (Object.values(game.p.w).filter((l) => l > 5).length > 2) earn('triple');
  }
  game.p.inv = max(game.p.inv, 0.5);
  slots();
  show('play');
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
$('veto').onclick = () => {
  if (striking) cancelVeto();
  else if (game.vetoes > 0) {
    striking = true;
    paint();
    $('cards').querySelector('button:enabled').focus({ preventScroll: true });
  }
};
