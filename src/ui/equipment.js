/* Waffen und Ausstattung: Leiste im Spiel, Seitenleiste mit allen Boni bei Auswahl und Pause,
   Erklärung zu jedem Symbol beim Überfahren, Antippen oder mit der Tabulatortaste. */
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
  speedFactor,
  armorFactor,
  sizeFactor,
  healing,
  hitPause,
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
import { bonusList, percent } from './traits.js';

const isEvolved = (k) => game.p.w[k] > 5;
const weaponName = (k) => (isEvolved(k) ? texts.weapons[k].evolved : texts.weapons[k].name);

/* Waffen und Ausstattung getrennt. Ohne Ausstattung fehlt deren Gruppe. In der Seitenleiste sind die Symbole Knöpfe. */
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

/* Leiste unten links im Spiel */
export function slots() {
  $('slots').innerHTML = groups('div');
}

/* ohne Rechenfehler der Kommazahlen, sonst stünde manchmal „+0“ da */
const rounded = (n) => Math.round(n * 100) / 100;

/* Summe aus Figur, Shop, Ausstattung und kleinen Boni, verglichen mit dem Sachbearbeiter am ersten Tag */
export const currentBonuses = () => [
  ...bonusList({
    hp: game.p.mh - CHARACTERS.hero.hp,
    regen: rounded(healing() - BASE.healing),
    meal: percent(mealFactor()),
    armor: percent(armorFactor()),
    hitPause: rounded(hitPause() - BASE.hitPause),
    v: percent((game.p.v / BASE.speed) * speedFactor()),
    dmg: percent(mulD()),
    cd: percent(mulC()),
    range: percent(rangeFactor()),
    duration: percent(durationFactor()),
    size: percent(sizeFactor()),
    pierce: fromGear('pierce'),
    blasterShots: extraShots('blaster'),
    shots: extraShots('stapler'),
    mag: percent(pickupRange() / BASE.pickup),
    /* mit einer Nachkommastelle, eine Stufe Fortbildung bringt weniger als 1 % */
    xp: Math.round((experienceFactor() - 1) * 1000) / 10,
    pay: percent(payFactor()),
    rolls: extraRolls(),
    vetoes: shop('veto'),
    weapons: weaponSlots() - SLOTS,
    gear: gearSlots() - SLOTS,
  }),
  ...(game.p.rev ? [{ text: texts.upgrades.sicknote.name, good: true }] : []),
];

const list = (bonuses) =>
  `<ul class="traits">${bonuses.map((o) => `<li class="${o.good ? 'good' : 'bad'}">${o.text}</li>`).join('')}</ul>`;

export function showEquipment(screen) {
  const bonuses = currentBonuses();
  $(screen).querySelector('.equipment').innerHTML =
    groups('button') +
    `<section><h3>${texts.ui.bonuses}</h3>${bonuses.length ? list(bonuses) : `<p>${texts.equipment.none}</p>`}</section>`;
}

/* Erklärung zu einer Waffe oder Ausstattung, die man gerade hat */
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
      list(bonusList(Object.fromEntries(gives))) +
      lines(
        t.perLevel(texts.gear[k].text),
        ...(game.p.w[weapon] && !isEvolved(weapon)
          ? [texts.offers.neededFor(texts.weapons[weapon].name)]
          : []),
      )
    );
  }
  const { s, mate, count = 0, damage = 1, perSecond } = WEAP[k],
    level = game.p.w[k],
    values = s[level - 1],
    { levels } = texts.weapons[k];
  return (
    `<strong>${t.title(weaponName(k), isEvolved(k) ? t.promoted : texts.offers.level(level))}</strong>` +
    lines(
      levels[0],
      ...(isEvolved(k) ? [levels[5]] : []),
      (perSecond ? t.damagePerSecond : t.damage)(formatNumber(Math.round(values[damage] * mulD()))),
      ...(count === null ? [] : [t.count(values[count] + extraShots(k))]),
      ...(isEvolved(k) ? [] : [t.promotion(texts.gear[mate].name)]),
    )
  );
}

export function hideTip() {
  $('tip').hidden = true;
}

/* das Symbol, das gerade erklärt wird */
let explained = null;

function showTip(slot) {
  explained = slot;
  $('tip').innerHTML = explain(slot.dataset.k);
  $('tip').hidden = false;
  placeTip();
}

/* neben der Seitenleiste. Fehlt dort der Platz, unter dem Symbol oder darüber */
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
  /* zuletzt beim Antippen, dort gibt es kein Überfahren */
  $(screen).addEventListener('click', show);
  /* Auch der Sprung mit der Tabulatortaste rollt. scroll steigt nicht auf, deshalb auf dem Weg nach unten abfangen */
  $(screen).addEventListener('scroll', placeTip, true);
}
