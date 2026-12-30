/* HR office, divided into the tabs Team, Workday, Shop and Achievements. */
import { $ } from '../util.ts';
import { texts, euro, formatNumber } from '../i18n.ts';
import { icon, badge, portrait, stressScenes } from '../graphics/sprites.ts';
import { sceneStep } from '../graphics/stress-scene.ts';
import { WEAP, PASS } from '../data/weapons.ts';
import { PLACES, DAY_TYPES, STRESS, STRESSED, STRESS_PAY } from '../data/days.ts';
import { abilityOf } from '../data/abilities.ts';
import { ACHIEVEMENTS, CHARACTERS, TEAM, UPGRADES } from '../data/career.ts';
import { S, highestStress, dayFrom, dayUnlocked, isUnlocked, upgradeLevel, save } from '../save.ts';
import { audio, sfx } from '../sound.ts';
import { show, choiceText } from './screens.ts';
import { startCredits } from './credits.ts';
import { traits } from './traits.ts';
import { GOALS, STAKES } from '../data/goals.ts';
import { agreement, goalText } from '../game/goals.ts';
import { progress } from '../game/milestones.ts';
import { boughtTier } from '../game/tiers.ts';
import { TIERS } from '../data/materials.ts';
import { maxStress, currentStress, drawback } from '../game/stress.ts';
import { lookFrom } from '../game/looks.ts';
import { showLooks, connectLooks } from './looks.ts';
import { showWorkshop, connectWorkshop } from './workshop.ts';
import { showTier, connectTier } from './tiers.ts';
import { showPacking } from './packing.ts';
import { showMaterials } from './materials.ts';
import { showStatistics } from './statistics.ts';
import { showFoes } from './foes.ts';
import type {
  AbilityId,
  Achievement,
  AchievementId,
  CharacterId,
  GoalId,
  Place,
  PlaceId,
  Upgrade,
  UpgradeId,
  WeaponId,
} from '../types.ts';

/* The gear is only mentioned if it is unlocked together with the weapon. */
function weaponReward(k: WeaponId) {
  const { mate } = WEAP[k],
    name = texts.weapons[k].name;
  return PASS[mate].requires ? texts.office.weaponWithGear(name, texts.gear[mate].name) : name;
}

/* Money, and the look or workday the achievement brings */
function otherReward(k: AchievementId) {
  const [kind, id] = lookFrom(k) || [],
    day = texts.days[dayFrom(k)],
    money = euro(ACHIEVEMENTS[k].g!);
  if (day) return texts.office.dayReward(day.name, money);
  return kind
    ? texts.looks.reward[kind]((texts.looks[kind] as Record<string, string>)[id!]!, money)
    : money;
}

/* Performance target: first the target, then the stake. Without enough money nothing can be selected. */
function showGoals() {
  const t = texts.goal,
    goal = agreement(),
    poor = S.money < STAKES[0]!;
  $('goalHint').textContent = poor ? t.tooPoor(euro(STAKES[0]!)) : t.hint;
  $('goals').innerHTML = (['', ...Object.keys(GOALS)] as (GoalId | '')[])
    .map((k) => {
      const active = k === (goal?.k || '');
      return `<button id="goal-${k || 'none'}" data-k="${k}" aria-pressed="${active}" ${k && poor ? 'disabled' : ''}><strong>${k ? texts.goals[k].name : t.none}</strong><span>${k ? goalText(k, CHARACTERS[S.character], DAY_TYPES[S.day]) : t.noneText}</span></button>`;
    })
    .join('');
  $('stakes').hidden = !goal;
  $('stakes').innerHTML =
    `<span>${t.stake}</span>` +
    STAKES.map(
      (n) =>
        `<button id="stake-${n}" data-stake="${n}" aria-pressed="${n === goal?.stake}" ${S.money < n ? 'disabled' : ''}>${euro(n)}</button>`,
    ).join('');
}

/* Large portrait: face, background and stamp show the highest stress level won with the character */
function characterPicture(k: CharacterId) {
  const stress = highestStress(k),
    step = sceneStep(stress),
    metal = stress >= STRESS.length ? 'gold' : stress >= STRESSED ? 'silver' : 'bronze';
  return `<div class="picture"><img src="${portrait(k, S.looks.outfit, stress)}" alt=""${step ? ` style="background-image:var(--scene${step})"` : ''}>${stress ? `<b class="${metal}" aria-hidden="true">${stress}</b>` : ''}</div>`;
}
/* The backgrounds are the same for everyone, so they are only drawn and stored once */
let scenesReady = false;
function prepareScenes() {
  if (scenesReady) return;
  scenesReady = true;
  stressScenes().forEach((url, i) => $('people').style.setProperty('--scene' + (i + 1), url));
}

/* Progress on a card: name, value reached and the highest one */
const progressList = (list: [name: string, n: number, most: number][]) =>
  `<dl>${list
    .map(
      ([name, n, most]) =>
        `<div class="${n === most ? 'full' : ''}"><dt>${name}</dt><dd>${n}/${most}</dd></div>`,
    )
    .join('')}</dl>`;

/* What the player has achieved with a character */
function characterProgress(k: CharacterId) {
  const t = texts.office.progress,
    days = S.wins[k]?.days || [];
  return progressList([
    [t.stress, highestStress(k), STRESS.length],
    [t.days, days.length, DAY_TYPES.length],
    [t.tier, boughtTier(CHARACTERS[k].w), TIERS.length],
  ]);
}

/* Special ability, if the character has one */
function abilityLine(k: CharacterId) {
  const o = abilityOf(k);
  if (!o) return '';
  const { name, text } = texts.abilities[k as AbilityId];
  return `<span class="ability"><b>${name}:</b> ${text(formatNumber(o.back || o.last))}</span>`;
}

/* Not every upgrade has all of them. roll: only for the soft insoles */
interface UpgradeTexts {
  more?: string;
  total?: (n: string, roll: string) => string;
}

export function office() {
  const t = texts.office,
    pay = (o: { money: number }) =>
      o.money === 1 ? t.normalPay : t.morePay(Math.round(o.money * 100 - 100));
  $('balance').textContent = euro(S.money);
  $('choice').textContent = t.today(choiceText());
  prepareScenes();
  $('people').innerHTML = TEAM.map((k) => {
    const o = CHARACTERS[k],
      owned = S.owned.includes(k),
      active = S.character === k,
      weapon = texts.weapons[o.w].name,
      task = isUnlocked(WEAP[o.w])
        ? t.tasks[o.unlock!]?.(weapon)
        : t.needsAchievement(texts.achievements[WEAP[o.w].requires!].name),
      list = traits(k)
        .map((q) => `<li class="${q.good ? 'good' : 'bad'}">${q.text}</li>`)
        .join('');
    return `<button id="character-${k}" data-k="${k}" aria-pressed="${active}" ${owned ? '' : 'disabled'} style="--c:${o.c}">${characterPicture(k)}<strong>${texts.characters[k].name}</strong><span>${texts.characters[k].text}</span>${abilityLine(k)}${list ? `<ul>${list}</ul>` : ''}${owned ? characterProgress(k) : ''}<em>${active ? t.onDuty : owned ? t.choose : task}</em></button>`;
  }).join('');
  $('places').innerHTML = (Object.entries(PLACES) as [PlaceId, Place][])
    .map(
      ([k, o]) =>
        `<button id="place-${k}" data-k="${k}" aria-pressed="${S.place === k}" ${isUnlocked(o) ? '' : 'disabled'}><strong>${texts.places[k].name}</strong><span>${isUnlocked(o) ? texts.places[k].text : (texts.places[k] as { locked?: string }).locked}</span>${isUnlocked(o) ? progressList([[t.stressUnlocked, maxStress(k), STRESS.length]]) : ''}<em>${pay(o)}</em></button>`,
    )
    .join('');
  $('days').innerHTML = DAY_TYPES.map((o, i) => {
    const open = dayUnlocked(i),
      { name, text } = texts.days[i]!,
      task = () =>
        o.requires
          ? t.needsAchievement(texts.achievements[o.requires].name)
          : t.surviveDay(texts.days[i - 1]!.name);
    return `<button id="day-${i}" data-i="${i}" aria-pressed="${S.day === i}" ${open ? '' : 'disabled'}><strong>${name}</strong><span>${open ? text : task()}</span><em>${pay(o)}</em></button>`;
  }).join('');
  $('stress').innerHTML = [0, ...STRESS.map((_, i) => i + 1)]
    .map((n) => {
      const s = texts.stress,
        locked = n > maxStress(S.place),
        name = n ? s.levels[STRESS[n - 1]!.k].name : s.none;
      return `<button id="stress-${n}" data-i="${n}" aria-pressed="${currentStress() === n}" ${locked ? 'disabled' : ''}><strong>${n ? n + '. ' : ''}${name}</strong><span>${n ? drawback(n) : s.noneText}${locked ? '<br>' + s.locked(n) : ''}</span><em>${pay({ money: 1 + n * STRESS_PAY })}</em></button>`;
    })
    .join('');
  showGoals();
  showPacking();
  showLooks();
  showWorkshop();
  showTier();
  showMaterials();
  $('upgrades').innerHTML = (Object.entries(UPGRADES) as [UpgradeId, Upgrade][])
    .map(([k, o]) => {
      const l = upgradeLevel(k),
        n = o.p.length,
        p = o.p[l],
        { more, total: sum } = texts.upgrades[k] as UpgradeTexts,
        /* What the upgrade gives now and with the next level, without line breaks inside */
        at = (level: number) =>
          sum!(formatNumber(level * o.n!), formatNumber(level * o.roll!)).replaceAll(' ', '\u00a0'),
        total = sum && l ? t.total(at(l), l < n && at(l + 1)) : '';
      return `<div><img src="${icon(o.i)}" alt=""><div><strong>${texts.upgrades[k].name}</strong><span>${texts.upgrades[k].text}${n > 1 ? t.perLevel : ''}${more ? '. ' + more : ''}</span>${total ? `<span class="total">${total}</span>` : ''}<div class="pips" role="img" aria-label="${t.levelOf(l, n)}">${o.p.map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}${n > 1 ? `<b>${l}/${n}</b>` : ''}</div></div><button id="buy-${k}" data-k="${k}" aria-label="${t.buy(texts.upgrades[k].name)}" ${p === undefined || S.money < p ? 'disabled' : ''}>${p === undefined ? t.full : euro(p)}</button></div>`;
    })
    .join('');
  showStatistics();
  showFoes();
  /* The credits can be watched again after the first win in the car park */
  $('toCredits').hidden = !S.achievements.includes(PLACES.carpark.achievement);
  $('achievementsTitle').textContent = t.achievements(
    S.achievements.length,
    Object.keys(ACHIEVEMENTS).length,
  );
  $('achievements').innerHTML = (Object.entries(ACHIEVEMENTS) as [AchievementId, Achievement][])
    .map(([k, o]) => {
      const done = S.achievements.includes(k),
        way = !done && progress(k);
      return `<div class="${done ? 'done' : ''}"><img src="${o.w ? icon(WEAP[o.w].i) : badge(k)}" alt=""><div><strong>${texts.achievements[k].name}</strong><span>${texts.achievements[k].text}</span><span><b>${done ? t.done : t.reward}${o.w ? weaponReward(o.w) : otherReward(k)}</b>${way ? ' · ' + texts.foeOverview.progress(...way).replaceAll(' ', '\u00a0') : ''}</span></div></div>`;
    })
    .join('');
}

/* New tab: button and section in index.html, ID here. The one opened last stays open. */
const TABS = ['team', 'day', 'shop', 'achievements'] as const;
type Tab = (typeof TABS)[number];
function openTab(k: Tab) {
  for (const tab of TABS) {
    const button = $('tab-' + tab),
      active = tab === k;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    $('panel-' + tab).hidden = !active;
  }
  $('shop').scrollTop = 0;
}
TABS.forEach((k, i) => {
  const button = $('tab-' + k);
  button.onclick = () => openTab(k);
  button.onkeydown = (e) => {
    const n = TABS.length,
      to = (
        { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 } as Record<
          string,
          number
        >
      )[e.key];
    if (to === undefined) return;
    e.preventDefault();
    openTab(TABS[to]!);
    $('tab-' + TABS[to]).focus({ preventScroll: true });
  };
});
openTab(TABS[0]);

$('toCredits').onclick = () => {
  audio();
  startCredits(() => {
    show('shop');
    $('toCredits').focus({ preventScroll: true });
  });
};

const redo = (id: string) => {
  save();
  office();
  const b = $<HTMLButtonElement>(id);
  if (b && !b.disabled) b.focus({ preventScroll: true });
};
connectLooks(redo);
connectWorkshop(redo);
connectTier(redo);
$('people').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (!b || b.disabled) return;
  S.character = b.dataset.k as CharacterId;
  redo(b.id);
};
$('days').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (!b || b.disabled) return;
  S.day = +b.dataset.i!;
  redo(b.id);
};
$('stress').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (!b || b.disabled) return;
  S.stress = +b.dataset.i!;
  redo(b.id);
};
$('places').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (!b || b.disabled) return;
  S.place = b.dataset.k as PlaceId;
  redo(b.id);
};
$('goals').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (!b || b.disabled) return;
  const k = b.dataset.k as GoalId | '';
  S.goal = k ? { k, stake: agreement()?.stake || STAKES[0]! } : null;
  redo(b.id);
};
$('stakes').onclick = (e) => {
  const b = (e.target as Element).closest('button'),
    goal = agreement();
  if (!b || b.disabled || !goal) return;
  S.goal = { k: goal.k, stake: +b.dataset.stake! };
  redo(b.id);
};
$('upgrades').onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (!b || b.disabled) return;
  const k = b.dataset.k as UpgradeId,
    c = UPGRADES[k].p[upgradeLevel(k)];
  if (c === undefined || S.money < c) return;
  S.money -= c;
  S.upgrades[k] = upgradeLevel(k) + 1;
  audio();
  sfx('lvl');
  redo(b.id);
};
for (const b of document.querySelectorAll<HTMLElement>('.toshop'))
  b.onclick = () => {
    office();
    show('shop');
    $('shop').scrollTop = 0;
  };
/* From the start screen directly to the heading of the selection you want to change */
$('today').onclick = (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-list]');
  if (!b) return;
  office();
  show('shop');
  openTab(b.dataset.tab as Tab);
  const list = $(b.dataset.list!);
  let heading: Element = list;
  while (!heading.matches('h3')) heading = heading.previousElementSibling!;
  heading.scrollIntoView();
  list.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
};
/* The shelf leads to the achievements, they say where the mementos come from */
$('mementos').onclick = () => {
  office();
  show('shop');
  openTab('achievements');
  $('achievementsTitle').scrollIntoView();
  $('tab-achievements').focus({ preventScroll: true });
};
$('back').onclick = () => show('title');
