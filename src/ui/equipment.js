/* Weapons and gear: bar in the game, sidebar with all bonuses when picking and pausing,
   explanation of every icon on hover, tap or with the tab key. */
import { $, clamp, min, max } from '../util.js';
import { icon } from '../graphics/sprites.js';
import { WEAP, PASS, EI } from '../data/weapons.js';
import { CHARACTERS, SLOTS } from '../data/career.js';
import { texts, formatNumber } from '../i18n.js';
import {
  game,
  pl,
  fromGear,
  mulD,
  mulC,
  critChance,
  speedFactor,
  armorFactor,
  sizeFactor,
  healing,
  hitPause,
  rollFactor,
  mealFactor,
  pickupRange,
  experienceFactor,
  payFactor,
  weaponSlots,
  gearSlots,
  shop,
  extraRolls,
  extraShots,
  durationFactor,
  rangeFactor,
  BASE,
} from '../state.js';
import { bonusList, percent, statusHints, traitList } from './traits.js';

const isEvolved = (k) => game.p.w[k] > 5;
const weaponName = (k) => (isEvolved(k) ? texts.weapons[k].evolved : texts.weapons[k].name);

/* Weapons and gear separately. Without gear its group is missing. In the sidebar the icons are buttons. */
function groups(tag) {
  const slot = (k, image, name, level, evolved) =>
    `<${tag} class="slot ${evolved ? 'evo' : ''}" data-k="${k}"><img src="${icon(image)}" alt="${name}"><b>${evolved ? '★' : level}</b></${tag}>`;
  const group = (id, title, items) =>
    items.length
      ? `<section class="${id}"><h3>${title}</h3><div class="row">${items.join('')}</div></section>`
      : '';
  const weapons = Object.entries(game.p.w).map(([k, level]) =>
    slot(k, (isEvolved(k) && EI[k]) || WEAP[k].i, weaponName(k), level, isEvolved(k)),
  );
  const gear = Object.entries(game.p.p).map(([k, level]) =>
    slot(k, PASS[k].i, texts.gear[k].name, level),
  );
  return group('weapons', texts.hud.weapons, weapons) + group('gear', texts.hud.gear, gear);
}

/* Bar at the bottom left in the game */
export function slots() {
  $('slots').innerHTML = groups('div');
}

/* without rounding errors of the decimals, otherwise it would sometimes say "+0" */
const rounded = (n) => Math.round(n * 100) / 100;

/* Sum of character, shop, gear and small bonuses, compared with the office clerk on the first day */
export const currentBonuses = () => [
  ...bonusList({
    hp: game.p.mh - CHARACTERS.hero.hp,
    regen: rounded(healing() - BASE.healing),
    meal: percent(mealFactor()),
    armor: percent(armorFactor()),
    hitPause: rounded(hitPause() - BASE.hitPause),
    roll: percent(rollFactor()),
    v: percent((game.p.v / BASE.speed) * speedFactor()),
    dmg: percent(mulD()),
    crit: critChance() - BASE.crit,
    cd: percent(mulC()),
    range: percent(rangeFactor()),
    duration: percent(durationFactor()),
    size: percent(sizeFactor()),
    pierce: fromGear('pierce'),
    blasterShots: extraShots('blaster'),
    shots: extraShots('stapler'),
    mag: percent(pickupRange() / BASE.pickup),
    /* with one decimal place, one level of the training course gives less than 1% */
    xp: Math.round((experienceFactor() - 1) * 1000) / 10,
    pay: percent(payFactor()),
    rolls: extraRolls(),
    vetoes: shop('veto'),
    weapons: weaponSlots() - SLOTS,
    gear: gearSlots() - SLOTS,
  }),
  ...(game.p.rev ? [{ text: texts.upgrades.sicknote.name, good: true }] : []),
];

export function showEquipment(screen) {
  const bonuses = currentBonuses();
  $(screen).querySelector('.equipment').innerHTML =
    groups('button') +
    `<section><h3>${texts.ui.bonuses}</h3>${bonuses.length ? traitList(bonuses) : `<p>${texts.equipment.none}</p>`}</section>`;
}

/* Explanation of a weapon or piece of gear you currently have */
export function explain(k) {
  const t = texts.equipment,
    lines = (...items) => items.map((s) => `<p>${s}</p>`).join('');
  if (PASS[k]) {
    const level = pl(k),
      gives = Object.keys(PASS[k].gives || {}).map((field) => [
        field,
        fromGear(field, { [k]: level }),
      ]),
      weapon = Object.keys(WEAP).find((w) => WEAP[w].mate === k);
    return (
      `<strong>${t.title(texts.gear[k].name, texts.offers.level(level))}</strong>` +
      traitList(bonusList(Object.fromEntries(gives))) +
      lines(
        t.perLevel(texts.gear[k].text),
        ...(game.p.w[weapon] && !isEvolved(weapon)
          ? [texts.offers.neededFor(texts.weapons[weapon].name)]
          : []),
      )
    );
  }
  const { s, fields, mate, perSecond } = WEAP[k],
    level = game.p.w[k],
    value = (field) => s[level - 1][fields.indexOf(field)],
    { text, evolvedText } = texts.weapons[k];
  return (
    `<strong>${t.title(weaponName(k), isEvolved(k) ? t.promoted : texts.offers.level(level))}</strong>` +
    lines(
      text,
      ...(isEvolved(k) ? [evolvedText] : []),
      (perSecond ? t.damagePerSecond : t.damage)(formatNumber(Math.round(value('dmg') * mulD()))),
      ...(fields.includes('count') ? [t.count(value('count') + extraShots(k))] : []),
      ...statusHints(k),
      ...(isEvolved(k) ? [] : [t.promotion(texts.gear[mate].name)]),
    )
  );
}

export function hideTip() {
  $('tip').hidden = true;
}

/* the icon currently being explained */
let explained = null;

function showTip(slot) {
  explained = slot;
  $('tip').innerHTML = explain(slot.dataset.k);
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
    bar = slot.closest('.equipment').getBoundingClientRect(),
    { width, height } = tip.getBoundingClientRect(),
    beside = bar.right + gap + width + gap <= innerWidth,
    bottom = innerHeight - height - gap,
    below = at.bottom + gap;
  tip.style.left =
    (beside ? bar.right + gap : clamp(at.left, gap, innerWidth - width - gap)) + 'px';
  tip.style.top =
    max(gap, beside ? min(at.top, bottom) : below <= bottom ? below : at.top - gap - height) + 'px';
}

for (const screen of ['level', 'pause']) {
  const slotOf = (e) => e.target.closest('.equipment .slot'),
    show = (e) => {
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
