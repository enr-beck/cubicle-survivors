/* Selection when levelling up. */
import { max, random, seededRandom, $, min } from '../util.ts';
import { icon } from '../graphics/sprites.ts';
import { WEAP, PASS, EXTRAS } from '../data/weapons.ts';
import { formatNumber, texts } from '../i18n.ts';
import { isUnlocked } from '../save.ts';
import { sfx } from '../sound.ts';
import { pl, extra, game, mealFactor, weaponLimit, gearSlots } from '../state.ts';
import { rolledJustNow } from '../game/roll.ts';
import { promote } from '../game/debris.ts';
import { quip } from '../game/quips.ts';
import { say, earn } from '../game/messages.ts';
import { checkValues, recordPromotion } from '../game/milestones.ts';
import { unlockCharacters } from '../game/unlocks.ts';
import { promotionHint, slots } from './equipment.ts';
import { weaponTint } from '../game/looks.ts';
import { weaponDrawing } from '../game/variants.ts';
import { weaponName } from './weapon-stats.ts';
import { statusHints, traitList, weaponChanges } from './traits.ts';
import { show } from './screens.ts';
import type { AchievementId, ExtraId, Gear, GearId, Weapon, WeaponId } from '../types.ts';

const SANDWICH = 40;
/* This many pieces of gear at level 5 unlock the sticky notes */
export const MAXED_GEAR = 3;
/* New gear that promotes one of your weapons is this many times as likely as other new gear */
export const MATCHING_GEAR = 3;
/* A card to pick from: w: how likely, t: line below the name, evo: promotion, ps: gear, x: small bonus or sandwich,
   sample: see below */
export type OfferId = WeaponId | GearId | ExtraId | 'bread';
interface Offer {
  k: OfferId;
  w?: number;
  t: string;
  evo?: number;
  ps?: number;
  x?: number;
  /* level of a weapon from the sample case, which is only lent */
  sample?: number;
}
export let deal: Offer[] = [];
let heading = '',
  /* How many cards there are to pick from */
  hand = 3,
  /* Is the player choosing what to dismiss right now? */
  striking = false;

/* Improves something the player already carries, promotions included */
const improves = (o: Offer) => !o.x && !!(game.p.w[o.k as WeaponId] || pl(o.k as GearId));

/* shown: what is already on the other cards when only one is replaced */
function options(shown: Offer[] = []) {
  /* In the daily shift, the replacement card after dismissing is drawn separately, but the same for everyone */
  const redraw = shown.length ? '-' + game.banned.length : '';
  /* Everything is available in the daily shift */
  const unlocked = (o: { requires?: AchievementId }) => game.dailyRun || isUnlocked(o),
    /* Dismissed items do not count, otherwise something new would come less often overall after that */
    available = (k: WeaponId | GearId | ExtraId) =>
      unlocked(WEAP[k as WeaponId] || PASS[k as GearId] || EXTRAS[k as ExtraId]) &&
      !game.banned.includes(k as WeaponId | GearId),
    z = game.dailyRun
      ? seededRandom(game.dailyRun.d + 'offers' + game.offerCount + '-' + game.rerollCount + redraw)
      : random;
  const o: Offer[] = [];
  const nw = Object.keys(game.p.w).length,
    np = Object.keys(game.p.p).length,
    /* Matching gear takes its share from the other gear, so gear does not come more often overall */
    mates = Object.keys(game.p.w).map((k) => WEAP[k].mate),
    share = (k: GearId) => (mates.includes(k) ? MATCHING_GEAR : 1),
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
  for (const k of Object.keys(WEAP)) {
    const l = game.p.w[k] || 0,
      w = WEAP[k];
    if (!l) {
      if (nw < weaponLimit() && available(k))
        o.push({ k, w: (nw < 2 ? 2.2 : 1.1) * qw, t: texts.offers.newWeapon });
    } else if (l < 5) o.push({ k, w: 1.5, t: texts.offers.level(l + 1) });
    else if (l === 5 && pl(w.mate)) o.push({ k, w: 50, evo: 1, t: texts.offers.evolution });
  }
  for (const k of Object.keys(PASS)) {
    const l = pl(k);
    if (!l ? np < gearSlots() && available(k) : l < 5)
      o.push({
        k,
        ps: 1,
        w: l ? 0.9 : qp * share(k),
        t: l ? texts.offers.level(l + 1) : texts.offers.newGear,
      });
  }
  const r: Offer[] = [],
    fresh = (q: Offer) =>
      !game.banned.includes(q.k as WeaponId | GearId) && !shown.some((d) => d.k === q.k),
    missing = hand - shown.length;
  const draw = (o: Offer[], count: number) => {
    while (r.length < count && o.length) {
      let s = z() * o.reduce((a, b) => a + b.w!, 0),
        i = 0;
      while ((s -= o[i]!.w!) > 0 && i < o.length - 1) i++;
      r.push(o.splice(i, 1)[0]!);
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
    const bread: Offer = { k: 'bread', x: 1, t: texts.offers.instant },
      add = fresh(bread);
    draw(
      Object.keys(EXTRAS)
        .filter((k) => available(k))
        .map((k): Offer => ({ k, x: 1, w: 1, t: texts.offers.extra }))
        .filter(fresh),
      add ? missing - 1 : missing,
    );
    if (add) r.push(bread);
  }
  return r;
}

/* cards: how many there are to pick from */
export function offer(h: string, cards = 3) {
  hand = cards;
  sfx('lvl');
  game.offerCount++;
  game.rerollCount = 0;
  open(h, options());
}

/* The sales rep picks a weapon from the sample case. There is nothing to reshuffle, dismiss or skip. */
export function offerSamples() {
  const { list, level } = game.samples!;
  game.samples = null;
  open(
    texts.abilities.salesrep.name,
    list.map((k) => ({ k, sample: level, t: texts.offers.level(level) })),
  );
}

function open(h: string, cards: Offer[]) {
  heading = h;
  striking = false;
  deal = cards;
  paint();
  show('level');
  game.lockT = performance.now() + (rolledJustNow() ? 900 : 350);
  ($('cards').firstChild as HTMLElement).focus({ preventScroll: true });
}

/* Promotions, small bonuses and the sandwich cannot be dismissed */
const strikable = (o: Offer) => !o.evo && !o.x && !o.sample;

/* The promotion itself needs no hint any more */
const promotion = (o: Offer) => (o.evo || o.sample ? '' : promotionHint(o.k as WeaponId | GearId));

/* Highest level before the promotion, one box each */
const LEVELS = 5;
/* Boxes like on a to-do list: ticked so far, in red what this card adds */
const steps = (level: number) =>
  `<i class="steps" aria-hidden="true">${Array.from(
    { length: LEVELS },
    (_, i) => `<b class="${i < level ? 'ticked' : i === level ? 'next' : ''}"></b>`,
  ).join('')}</i>`;

/* Decides the colour: weapon, gear or which small bonus */
const paper = (o: Offer) => (o.x ? o.k : o.ps ? 'gear' : 'weapon');

function paint() {
  $('lvh').textContent = striking ? texts.offers.strike : heading;
  $('cards').className = striking ? 'striking' : '';
  $('cards').innerHTML = deal
    .map((o, i) => {
      const w = WEAP[o.k as WeaponId] as Weapon | undefined,
        q = PASS[o.k as GearId] as Gear | undefined;
      let n,
        ic: string,
        tint: string | undefined,
        d = '',
        changes = '',
        hint = '',
        level = game.p.w[o.k as WeaponId] || pl(o.k as GearId);
      if (EXTRAS[o.k as ExtraId]) {
        const k = o.k as ExtraId,
          step = EXTRAS[k].n;
        n = texts.extras[k].name;
        ic = EXTRAS[k].i;
        d = texts.extras[k].text(formatNumber(step));
        if (extra(k)) d += ' ' + texts.extras[k].total(formatNumber(extra(k) + step));
      } else if (o.x) {
        n = texts.offers.sandwich;
        ic = 'bread';
        d = texts.offers.sandwichText(Math.round(SANDWICH * mealFactor()));
      } else if (q) {
        n = texts.gear[o.k as GearId].name;
        ic = q.i;
        d = texts.gear[o.k as GearId].text;
      } else {
        const k = o.k as WeaponId;
        n = weaponName(k, !!o.evo);
        tint = weaponTint(k, !!o.evo);
        ic = weaponDrawing(k, !!o.evo);
        /* New and promoted with a description, in between the values that change are enough */
        if (!level) {
          d = texts.weapons[k].text;
          hint = statusHints(k).join(' ');
        } else changes = traitList(weaponChanges(k, level));
        if (o.evo) d = texts.weapons[k].evolvedText;
      }
      const mark = o.evo
        ? `<img class="rosette" src="${icon('rosette')}" alt="">`
        : o.x || o.sample || level
          ? ''
          : `<b class="fresh" aria-hidden="true">${texts.offers.fresh}</b>`;
      return (
        `<button data-i="${i}" class="${paper(o)}${o.evo ? ' evo' : ''}" ${striking && !strikable(o) ? 'disabled' : ''}>` +
        `<i class="tape"></i><i class="sketch"><img src="${icon(ic, undefined, tint)}" alt=""></i><strong>${n}</strong>` +
        `<em>${o.t}${o.x || o.evo ? '' : steps(o.sample ? o.sample - 1 : level)}</em>` +
        `${d && `<span>${d}</span>`}${changes}${hint && `<span>${hint}</span>`}${w || q ? promotion(o) : ''}${mark}</button>`
      );
    })
    .join('');
  for (const id of ['reroll', 'veto', 'skip']) $(id).hidden = deal.some((o) => o.sample);
  $('reroll').textContent = texts.offers.reroll(game.rolls);
  $<HTMLButtonElement>('reroll').disabled = !game.rolls;
  $('veto').textContent = striking ? texts.offers.cancelVeto : texts.offers.veto(game.vetoes);
  $<HTMLButtonElement>('veto').disabled = !game.vetoes || !deal.some(strikable);
}

/* Dismisses the offer for the rest of the day and only replaces this card */
export function strike(i: number) {
  const o = deal[i];
  if (game.state !== 'level' || !o || !strikable(o) || !game.vetoes) return;
  game.vetoes--;
  game.banned.push(o.k as WeaponId | GearId);
  striking = false;
  deal.splice(i, 1, ...options(deal.filter((d) => d !== o)));
  /* A double click should not pick the new card right away */
  game.lockT = performance.now() + 350;
  paint();
  (($('cards').children[i] || $('cards').firstChild) as HTMLElement).focus({ preventScroll: true });
}

export function cancelVeto() {
  if (!striking) return;
  striking = false;
  paint();
  $('veto').focus({ preventScroll: true });
}

export function choose(i: number) {
  const o = deal[i];
  if (game.state !== 'level' || !o || performance.now() < game.lockT) return;
  if (striking) {
    strike(i);
    return;
  }
  if (o.sample) {
    const k = o.k as WeaponId;
    game.p.sample = { k, level: o.sample };
    game.p.cd[k] = 0;
  } else if (EXTRAS[o.k as ExtraId]) {
    const k = o.k as ExtraId;
    game.p.extras[k] = (game.p.extras[k] || 0) + 1;
    if (k === 'cookie') {
      game.p.mh += EXTRAS.cookie.n;
      game.p.hp += EXTRAS.cookie.n;
    }
  } else if (o.x) game.p.hp = min(game.p.mh, game.p.hp + SANDWICH * mealFactor());
  else if (o.ps) {
    const k = o.k as GearId;
    game.p.p[k] = pl(k) + 1;
    const hp = PASS[k].gives?.hp || 0;
    game.p.mh += hp;
    game.p.hp += hp;
    if (Object.values(game.p.p).filter((l) => l === 5).length === MAXED_GEAR) earn('geared');
  } else game.p.w[o.k as WeaponId] = (game.p.w[o.k as WeaponId] || 0) + 1;
  if (o.evo) {
    const k = o.k as WeaponId;
    game.shake = 10;
    promote(k);
    quip('promoted');
    say(texts.messages.evolved(texts.weapons[k].name, texts.weapons[k].evolved));
    earn('promoted');
    recordPromotion(k);
    unlockCharacters('promote');
    if (Object.values(game.p.w).filter((l) => l > 5).length > 2) earn('triple');
  }
  checkValues();
  game.p.inv = max(game.p.inv, 0.5);
  slots();
  show('play');
}

$('cards').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (b) choose(+b.dataset.i!);
};
export const decline = () => {
  if (game.state === 'level' && performance.now() > game.lockT) {
    /* one of them has to be the sample */
    if (deal.some((o) => o.sample)) return;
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
    $('cards').querySelector<HTMLElement>('button:enabled')!.focus({ preventScroll: true });
  }
};
