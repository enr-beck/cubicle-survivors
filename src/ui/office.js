/* HR office, divided into the tabs Team, Workday, Shop and Achievements. */
import { $ } from '../util.js';
import { texts, euro, formatNumber } from '../i18n.js';
import { icon, badge, portrait } from '../graphics/sprites.js';
import { WEAP, PASS } from '../data/weapons.js';
import { PLACES, DAY_TYPES, STRESS, STRESS_PAY } from '../data/days.js';
import { ACHIEVEMENTS, CHARACTERS, TEAM, UPGRADES } from '../data/career.js';
import { S, dayFrom, dayUnlocked, isUnlocked, upgradeLevel, save } from '../save.js';
import { audio, sfx } from '../sound.js';
import { show, choiceText } from './screens.js';
import { startCredits } from './credits.js';
import { traits } from './traits.js';
import { GOALS, STAKES } from '../data/goals.js';
import { agreement, goalText } from '../game/goals.js';
import { progress } from '../game/milestones.js';
import { maxStress, currentStress, drawback } from '../game/stress.js';
import { lookFrom } from '../game/looks.js';
import { showLooks, connectLooks } from './looks.js';
import { showWorkshop, connectWorkshop } from './workshop.js';
import { showTier, connectTier } from './tiers.js';
import { showPacking } from './packing.js';
import { showMaterials } from './materials.js';
import { showStatistics } from './statistics.js';
import { showFoes } from './foes.js';

/* The gear is only mentioned if it is unlocked together with the weapon. */
function weaponReward(k) {
  const { mate } = WEAP[k],
    name = texts.weapons[k].name;
  return PASS[mate].requires ? texts.office.weaponWithGear(name, texts.gear[mate].name) : name;
}

/* Money, and the look or workday the achievement brings */
function otherReward(k) {
  const [kind, id] = lookFrom(k) || [],
    day = texts.days[dayFrom(k)],
    money = euro(ACHIEVEMENTS[k].g);
  if (day) return texts.office.dayReward(day.name, money);
  return kind ? texts.looks.reward[kind](texts.looks[kind][id], money) : money;
}

/* Performance target: first the target, then the stake. Without enough money nothing can be selected. */
function showGoals() {
  const t = texts.goal,
    goal = agreement(),
    poor = S.money < STAKES[0];
  $('goalHint').textContent = poor ? t.tooPoor(euro(STAKES[0])) : t.hint;
  $('goals').innerHTML = ['', ...Object.keys(GOALS)]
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

export function office() {
  const t = texts.office,
    pay = (o) => (o.money === 1 ? t.normalPay : t.morePay(Math.round(o.money * 100 - 100)));
  $('balance').textContent = euro(S.money);
  $('choice').textContent = t.today(choiceText());
  $('people').innerHTML = TEAM.map((k) => {
    const o = CHARACTERS[k],
      owned = S.owned.includes(k),
      active = S.character === k,
      weapon = texts.weapons[o.w].name,
      task = isUnlocked(WEAP[o.w])
        ? t.tasks[o.unlock]?.(weapon)
        : t.needsAchievement(texts.achievements[WEAP[o.w].requires].name),
      list = traits(k)
        .map((q) => `<li class="${q.good ? 'good' : 'bad'}">${q.text}</li>`)
        .join('');
    return `<button id="character-${k}" data-k="${k}" aria-pressed="${active}" ${owned ? '' : 'disabled'} style="--c:${o.c}"><img src="${portrait(k, S.looks.outfit)}" alt=""><strong>${texts.characters[k].name}</strong><span>${texts.characters[k].text}</span>${list ? `<ul>${list}</ul>` : ''}<em>${active ? t.onDuty : owned ? t.choose : task}</em></button>`;
  }).join('');
  $('places').innerHTML = Object.entries(PLACES)
    .map(
      ([k, o]) =>
        `<button id="place-${k}" data-k="${k}" aria-pressed="${S.place === k}" ${isUnlocked(o) ? '' : 'disabled'}><strong>${texts.places[k].name}</strong><span>${isUnlocked(o) ? texts.places[k].text : texts.places[k].locked}</span><em>${pay(o)}</em></button>`,
    )
    .join('');
  $('days').innerHTML = DAY_TYPES.map((o, i) => {
    const open = dayUnlocked(i),
      { name, text } = texts.days[i],
      task = () =>
        o.requires
          ? t.needsAchievement(texts.achievements[o.requires].name)
          : t.surviveDay(texts.days[i - 1].name);
    return `<button id="day-${i}" data-i="${i}" aria-pressed="${S.day === i}" ${open ? '' : 'disabled'}><strong>${name}</strong><span>${open ? text : task()}</span><em>${pay(o)}</em></button>`;
  }).join('');
  $('stress').innerHTML = [0, ...STRESS.map((_, i) => i + 1)]
    .map((n) => {
      const s = texts.stress,
        locked = n > maxStress(S.place),
        name = n ? s.levels[STRESS[n - 1].k].name : s.none;
      return `<button id="stress-${n}" data-i="${n}" aria-pressed="${currentStress() === n}" ${locked ? 'disabled' : ''}><strong>${n ? n + '. ' : ''}${name}</strong><span>${n ? drawback(n) : s.noneText}${locked ? '<br>' + s.locked(n) : ''}</span><em>${pay({ money: 1 + n * STRESS_PAY })}</em></button>`;
    })
    .join('');
  showGoals();
  showPacking();
  showLooks();
  showWorkshop();
  showTier();
  showMaterials();
  $('upgrades').innerHTML = Object.entries(UPGRADES)
    .map(([k, o]) => {
      const l = upgradeLevel(k),
        n = o.p.length,
        p = o.p[l],
        { more, total: sum } = texts.upgrades[k],
        /* What the upgrade gives now and with the next level, without line breaks inside */
        at = (level) =>
          sum(formatNumber(level * o.n), formatNumber(level * o.roll)).replaceAll(' ', '\u00a0'),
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
  $('achievements').innerHTML = Object.entries(ACHIEVEMENTS)
    .map(([k, o]) => {
      const done = S.achievements.includes(k),
        way = !done && progress(k);
      return `<div class="${done ? 'done' : ''}"><img src="${o.w ? icon(WEAP[o.w].i) : badge(k)}" alt=""><div><strong>${texts.achievements[k].name}</strong><span>${texts.achievements[k].text}</span><span><b>${done ? t.done : t.reward}${o.w ? weaponReward(o.w) : otherReward(k)}</b>${way ? ' · ' + texts.foeOverview.progress(...way).replaceAll(' ', '\u00a0') : ''}</span></div></div>`;
    })
    .join('');
}

/* New tab: button and section in index.html, ID here. The one opened last stays open. */
const TABS = ['team', 'day', 'shop', 'achievements'];
function openTab(k) {
  for (const tab of TABS) {
    const button = $('tab-' + tab),
      active = tab === k;
    button.setAttribute('aria-selected', active);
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
      to = { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    openTab(TABS[to]);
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

const redo = (id) => {
  save();
  office();
  const b = $(id);
  if (b && !b.disabled) b.focus({ preventScroll: true });
};
connectLooks(redo);
connectWorkshop(redo);
connectTier(redo);
$('people').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  S.character = b.dataset.k;
  redo(b.id);
};
$('days').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  S.day = +b.dataset.i;
  redo(b.id);
};
$('stress').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  S.stress = +b.dataset.i;
  redo(b.id);
};
$('places').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  S.place = b.dataset.k;
  redo(b.id);
};
$('goals').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const { k } = b.dataset;
  S.goal = k ? { k, stake: agreement()?.stake || STAKES[0] } : null;
  redo(b.id);
};
$('stakes').onclick = (e) => {
  const b = e.target.closest('button'),
    goal = agreement();
  if (!b || b.disabled || !goal) return;
  S.goal = { k: goal.k, stake: +b.dataset.stake };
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
/* From the start screen directly to the heading of the selection you want to change */
$('today').onclick = (e) => {
  const b = e.target.closest('[data-list]');
  if (!b) return;
  office();
  show('shop');
  openTab(b.dataset.tab);
  const list = $(b.dataset.list);
  let heading = list;
  while (!heading.matches('h3')) heading = heading.previousElementSibling;
  heading.scrollIntoView();
  list.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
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
