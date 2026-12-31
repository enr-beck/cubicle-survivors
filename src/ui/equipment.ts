/* Weapons, gear and small bonuses: bar in the game, sidebar with bonuses when picking and all values when pausing,
   explanation of every icon and value on hover, tap or with the tab key. */
import { $, clamp, min, max } from '../util.ts';
import { icon } from '../graphics/sprites.ts';
import { WEAP, PASS, EXTRAS } from '../data/weapons.ts';
import { texts, formatNumber } from '../i18n.ts';
import { isUnlocked } from '../save.ts';
import { game, pl, fromGear, mulD, extraShots } from '../state.ts';
import { bonusList, statusHints, traitList } from './traits.ts';
import { variantId, weaponDrawing, weaponLevel } from '../game/variants.ts';
import { weaponTint } from '../game/looks.ts';
import type { StatField } from './stats.ts';
import { currentBonuses, explainStat, extraEffect, statTable } from './stats.ts';
import { weaponName, weaponRows } from './weapon-stats.ts';
import type { ExtraId, GearId, VariantId, WeaponField, WeaponId } from '../types.ts';

const isEvolved = (k: WeaponId) => game.p.w[k]! > 5;
const currentName = (k: WeaponId) => weaponName(k, isEvolved(k));

const weaponImage = (k: WeaponId) => weaponDrawing(k, isEvolved(k));

/* Small bonuses in a fixed order and how often each was picked */
const extrasPicked = () =>
  (Object.keys(EXTRAS) as ExtraId[]).flatMap((k) => {
    const n = game.p.extras[k];
    return n ? [[k, n] as const] : [];
  });
const extraBonuses = (k: ExtraId) => traitList(bonusList(extraEffect(k)));

/* Weapons, gear and small bonuses separately. An empty group is missing. In the sidebar the icons are buttons. */
function groups(tag: 'div' | 'button') {
  const slot = (
    k: WeaponId | GearId | ExtraId,
    image: string,
    name: string,
    level: number,
    evolved?: boolean,
    tint?: string,
    paper = '',
  ) =>
    `<${tag} class="slot ${evolved ? 'evo' : paper}" data-k="${k}"><img src="${icon(image, undefined, tint)}" alt="${name}"><b>${evolved ? '★' : level}</b></${tag}>`;
  const group = (id: string, title: string, items: string[]) =>
    items.length
      ? `<section class="${id}"><h3>${title}</h3><div class="row">${items.join('')}</div></section>`
      : '';
  const weapons = (Object.entries(game.p.w) as [WeaponId, number][]).map(([k, level]) =>
    slot(k, weaponImage(k), currentName(k), level, isEvolved(k), weaponTint(k, isEvolved(k))),
  );
  const gear = (Object.entries(game.p.p) as [GearId, number][]).map(([k, level]) =>
    slot(k, PASS[k].i, texts.gear[k].name, level),
  );
  const extras = extrasPicked().map(([k, n]) =>
    slot(k, EXTRAS[k].i, texts.extras[k].name, n, false, undefined, k),
  );
  return (
    group('weapons', texts.hud.weapons, weapons) +
    group('gear', texts.hud.gear, gear) +
    group('extras', texts.hud.extras, extras)
  );
}

/* Bar at the bottom left in the game */
export function slots() {
  $('slots').innerHTML = groups('div');
}

/* What a piece of gear gives at its current level */
const gearBonuses = (k: GearId) =>
  traitList(
    bonusList(
      Object.fromEntries(
        Object.keys({ ...PASS[k].gives, ...PASS[k].top }).map((field) => [
          field,
          fromGear(field, { [k]: pl(k) }),
        ]),
      ),
    ),
  );

/* Words that only fit on a narrow card in smaller type */
const LONG_WORD = /\S{17}/;

/* Weapons, gear and small bonuses with their current values, the explanation has the rest */
function cards() {
  const card = (
      k: WeaponId | GearId | ExtraId,
      image: string,
      name: string,
      level: string,
      body: string,
      tint?: string,
      paper = '',
    ) =>
      `<button class="item ${isEvolved(k as WeaponId) ? 'evo' : paper}" data-k="${k}"><img src="${icon(image, undefined, tint)}" alt=""><strong class="${LONG_WORD.test(name) ? 'long' : ''}">${name}</strong><em>${level}</em>${body}</button>`,
    group = (id: string, title: string, items: string[]) =>
      items.length
        ? `<section class="${id}"><h3>${title}</h3><div class="items">${items.join('')}</div></section>`
        : '',
    level = (n: number) => texts.offers.level(n);
  return (
    group(
      'weapons',
      texts.hud.weapons,
      (Object.entries(game.p.w) as [WeaponId, number][]).map(([k, n]) =>
        card(
          k,
          weaponImage(k),
          currentName(k),
          isEvolved(k) ? texts.equipment.promoted : level(n),
          weaponRows(k),
          weaponTint(k, isEvolved(k)),
        ),
      ),
    ) +
    group(
      'gear',
      texts.hud.gear,
      (Object.entries(game.p.p) as [GearId, number][]).map(([k, n]) =>
        card(k, PASS[k].i, texts.gear[k].name, level(n), gearBonuses(k)),
      ),
    ) +
    group(
      'extras',
      texts.hud.extras,
      extrasPicked().map(([k, n]) =>
        card(
          k,
          EXTRAS[k].i,
          texts.extras[k].name,
          texts.equipment.times(formatNumber(n)),
          extraBonuses(k),
          undefined,
          k,
        ),
      ),
    )
  );
}

/* The pause has room for all values, when picking the bonuses are enough */
export function showEquipment(screen: 'level' | 'pause') {
  $(screen).querySelector('.equipment')!.innerHTML =
    screen === 'pause' ? cards() + statTable() : groups('button') + bonusSection();
}

function bonusSection() {
  const bonuses = currentBonuses();
  return `<section><h3>${texts.ui.bonuses}</h3>${bonuses.length ? traitList(bonuses) : `<p>${texts.equipment.none}</p>`}</section>`;
}

/* A weapon or piece of gear that is still locked keeps its name secret. In the daily shift everything is available. */
const isKnown = (k: WeaponId | GearId) =>
  game.p.w[k as WeaponId] ||
  pl(k as GearId) ||
  game.dailyRun ||
  isUnlocked(WEAP[k as WeaponId] || PASS[k as GearId]);

/* Which counterpart a weapon or piece of gear needs for the promotion, highlighted if you already carry it.
   Empty once the weapon is promoted. */
export function promotionHint(k: WeaponId | GearId) {
  const weapon = (
    WEAP[k as WeaponId] ? k : Object.keys(WEAP).find((w) => WEAP[w].mate === k)
  ) as WeaponId;
  if (isEvolved(weapon)) return '';
  const { mate } = WEAP[weapon],
    { unknown } = texts.foeOverview,
    [text, carried] =
      k === weapon
        ? [texts.equipment.promotion(isKnown(mate) ? texts.gear[mate].name : unknown), pl(mate)]
        : [
            texts.offers.neededFor(isKnown(weapon) ? weaponName(weapon) : unknown),
            game.p.w[weapon],
          ];
  return `<span class="promotion ${carried ? 'carried' : ''}">${text}</span>`;
}

/* Explanation of a weapon, piece of gear or small bonus you currently have */
export function explain(id: WeaponId | GearId | ExtraId) {
  const t = texts.equipment,
    lines = (...items: string[]) => items.map((s) => `<p>${s}</p>`).join('');
  if (EXTRAS[id as ExtraId]) {
    const k = id as ExtraId,
      { name, text } = texts.extras[k];
    return (
      `<strong>${t.title(name, t.times(formatNumber(game.p.extras[k] || 0)))}</strong>` +
      extraBonuses(k) +
      lines(t.eachTime(text(formatNumber(EXTRAS[k].n))))
    );
  }
  if (PASS[id as GearId]) {
    const k = id as GearId,
      level = pl(k),
      hint = promotionHint(k);
    return (
      `<strong>${t.title(texts.gear[k].name, texts.offers.level(level))}</strong>` +
      gearBonuses(k) +
      lines(t.perLevel(texts.gear[k].text), ...(hint ? [hint] : []))
    );
  }
  const k = id as WeaponId,
    { fields, perSecond } = WEAP[k],
    level = game.p.w[k]!,
    value = (field: WeaponField) => weaponLevel(k, level)[fields.indexOf(field)]!,
    { evolvedText } = texts.weapons[k],
    { text } = texts.variants[variantId(k) as VariantId] || texts.weapons[k];
  return (
    `<strong>${t.title(currentName(k), isEvolved(k) ? t.promoted : texts.offers.level(level))}</strong>` +
    lines(
      text,
      ...(isEvolved(k) ? [evolvedText] : []),
      (perSecond ? t.damagePerSecond : t.damage)(formatNumber(Math.round(value('dmg') * mulD()))),
      ...(fields.includes('count') ? [t.count(value('count') + extraShots(k))] : []),
      ...statusHints(k),
      ...(isEvolved(k) ? [] : [promotionHint(k)]),
    )
  );
}

export function hideTip() {
  $('tip').hidden = true;
}

/* the icon or value currently being explained */
let explained: HTMLElement;

function showTip(slot: HTMLElement) {
  explained = slot;
  $('tip').innerHTML = slot.dataset.stat
    ? explainStat(slot.dataset.stat as StatField | 'sicknote')
    : explain(slot.dataset.k as WeaponId | GearId | ExtraId);
  $('tip').hidden = false;
  placeTip();
}

/* next to the sidebar. If there is no room, below the icon or above it */
function placeTip() {
  if ($('tip').hidden) return;
  const tip = $('tip'),
    slot = explained,
    gap = 10,
    at = slot.getBoundingClientRect(),
    bar = slot.closest('.equipment')!.getBoundingClientRect(),
    { width, height } = tip.getBoundingClientRect(),
    beside = bar.right + gap + width + gap <= innerWidth,
    bottom = innerHeight - height - gap,
    below = at.bottom + gap;
  tip.style.left =
    (beside ? bar.right + gap : clamp(at.left, gap, innerWidth - width - gap)) + 'px';
  tip.style.top =
    max(gap, beside ? min(at.top, bottom) : below <= bottom ? below : at.top - gap - height) + 'px';
}

for (const screen of ['level', 'pause'] as const) {
  const slotOf = (e: Event) =>
      (e.target as Element).closest<HTMLElement>('.equipment :is(.slot, .item, .stat)'),
    show = (e: Event) => {
      const slot = slotOf(e);
      if (slot) showTip(slot);
      else if (e.type === 'click') hideTip();
    };
  $(screen).addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') show(e);
  });
  $(screen).addEventListener('pointerout', (e) => {
    if (e.pointerType === 'mouse' && slotOf(e)) hideTip();
  });
  $(screen).addEventListener('focusin', show);
  $(screen).addEventListener('focusout', hideTip);
  /* last on tap, there is no hovering there */
  $(screen).addEventListener('click', show);
  /* Jumping with the tab key scrolls too. scroll does not bubble, so catch it on the way down */
  $(screen).addEventListener('scroll', placeTip, true);
}
