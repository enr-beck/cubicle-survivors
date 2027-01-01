/* Displays during the game. */
import { $, max, min, clamp, clock, duration } from '../util.ts';
import { texts } from '../i18n.ts';
import { WEEK } from '../data/days.ts';
import { GOALS } from '../data/goals.ts';
import { clockTime, dayTime, demand, game } from '../state.ts';
import { skill } from '../game/seminars.ts';
import { rollPause } from '../game/roll.ts';
import { rollingChair } from '../game/looks.ts';
import { dayIsOver } from '../game/week.ts';
import { MARATHON_BOSSES, daySection } from '../game/schedule.ts';
import { S, highestStress } from '../save.ts';
import { bossPortrait, eventSign, icon, portrait } from '../graphics/sprites.ts';
import { setDisplays } from '../graphics/arrows.ts';
import { showEntrance } from './entrance.ts';
import type { Foe } from '../types.ts';

const last: Record<string, unknown> = {};
const set = <T>(k: string, v: T, fn: (v: T) => void) => {
  if (last[k] !== v) {
    last[k] = v;
    fn(v);
  }
};

/* In the marathon it counts bosses instead of hours */
function lineup() {
  const { beaten } = game.marathon!,
    n = MARATHON_BOSSES.length;
  set(
    'p',
    ((beaten / n) * 100).toFixed(1),
    (v) => (($('track').firstElementChild as HTMLElement).style.width = v + '%'),
  );
  const marks = MARATHON_BOSSES.map(({ k }, i) => {
    const status = i < beaten ? 'done' : i === beaten && game.boss ? 'fighting' : '';
    return `<div class="${status}" style="left:${((i + 0.5) / n) * 100}%"><span><img src="${icon(k)}" alt="" /></span></div>`;
  });
  set('m', marks.join(''), (v) => ($('marks').innerHTML = v));
}

/* In the work week every fifth is a day with its boss at the end. Nobody knows yet who comes on the later ones. */
function week() {
  const { day, bosses, arrived } = game.week!,
    { days } = WEEK,
    over = dayIsOver(),
    percent = (n: number) => (n / days.length) * 100;
  set(
    'p',
    percent(day + min(1, dayTime() / WEEK.length)).toFixed(1),
    (v) => (($('track').firstElementChild as HTMLElement).style.width = v + '%'),
  );
  const marks = days.map((_, i) => {
    const k = bosses[i],
      status = i < day || (i === day && over) ? 'done' : i === day && arrived ? 'fighting' : '';
    return `<div class="${status}" style="left:${percent(i + 1)}%"><span>${
      k ? `<img src="${icon(k)}" alt="" />` : '?'
    }</span><b>${texts.week.short[i]}</b></div>`;
  });
  set('m', marks.join(''), (v) => ($('marks').innerHTML = v));
}

/* Progress bar: filled up to the current time, with the bosses on it */
function progress() {
  const { from, to, bosses } = daySection(game.T, game.place, game.won, game.alternate),
    percent = (t: number) => clamp(((t - from) / (to - from)) * 100, 0, 100);
  set(
    'p',
    percent(game.T).toFixed(1),
    (v) => (($('track').firstElementChild as HTMLElement).style.width = v + '%'),
  );
  const marks = bosses.map(({ k, t }) => {
    const status =
      game.T < t
        ? ''
        : game.foes.some((e) => (e.k === k || e.board?.members[0]!.k === k) && !e.dead)
          ? 'fighting'
          : 'done';
    return `<div class="${status}" style="left:${percent(t)}%"><span>${
      k === 'random' ? '?' : `<img src="${icon(k)}" alt="" />`
    }</span><b>${clock(t)}</b></div>`;
  });
  set('m', marks.join(''), (v) => ($('marks').innerHTML = v));
}

/* Button for the dodge roll, only visible on devices with touch */
function rollButton() {
  set(
    'i',
    icon(rollingChair()),
    (v) => (($('roll').firstElementChild as HTMLImageElement).src = v),
  );
  set('u', demand('noRoll') ? 100 : Math.ceil((game.p.rollWait / rollPause()) * 100), (v) => {
    $('roll').style.setProperty('--left', v + '%');
    $('roll').className = v ? 'loading' : '';
  });
}

/* The arms of the on-screen D-pad light up in the direction the finger steers, two of them diagonally */
function dpadArms() {
  const { dx, dy } = game.stick?.dpad ? game.stick : { dx: 0, dy: 0 };
  const pressed = [dy < -0.5 && 'up', dx > 0.5 && 'right', dy > 0.5 && 'down', dx < -0.5 && 'left'];
  set('d', pressed.filter(Boolean).join(' '), (v) => ($('dpad').className = v));
}

/* Button for the special ability. Without a touch screen it shows the key and how far it has recharged. */
function abilityButton() {
  const o = skill(game.p.k),
    box = $('ability');
  set('ai', o.i, (v) => (box.querySelector('img')!.src = icon(v)));
  const { wait, left } = game.p.ability;
  set('au', Math.ceil((wait / o.every) * 100), (v) => box.style.setProperty('--left', v + '%'));
  set('ac', left > 0 ? 'active' : wait > 0 ? 'loading' : '', (v) => (box.className = v));
}

/* Share of health left, for the board and the two consultants of all members together */
const bossHealth = (e: Foe) => {
  const all = (e.board || e.firm)?.members || [e],
    sum = (k: 'hp' | 'mh') => all.reduce((n, o) => n + max(0, o[k]), 0);
  return sum('hp') / sum('mh');
};

/* Staff badge with the portrait of the character */
function badge() {
  const k = game.characterId;
  set('o', texts.characters[k].name, (v) => ($('owner').textContent = v));
  set('t', S.looks.title && texts.looks.title[S.looks.title], (v) => {
    $('rank').textContent = v;
    $('badge').classList.toggle('titled', !!v);
  });
  set('f', k + '/' + S.looks.outfit, () => {
    $('badge').style.setProperty('--c', game.character.c);
    $('badge').querySelector('img')!.src = portrait(k, S.looks.outfit, highestStress(k));
  });
}

/* Door sign of the boss, of a request or of an event. What is in brackets in a name goes behind it in small type. */
function sign(title: string) {
  const box = $('boss');
  box.hidden = !title;
  if (!title) return;
  const [, name, detail = ''] = title.match(/^(.*?)(?: \((.*)\))?$/) as string[],
    [strong, span] = box.querySelector('p')!.children as unknown as [Element, Element];
  strong.textContent = name!;
  span.textContent = detail;
  box.className = game.boss ? '' : 'event';
  (box.firstElementChild as HTMLImageElement).src = game.boss
    ? bossPortrait(game.boss.k)
    : eventSign(game.request ? 'call' : game.ev ? game.ev.k : 'cake');
}

/* Displays that arrows at the edge of the picture must not get behind. Hidden ones have no width. */
const measureDisplays = () =>
  setDisplays(
    [
      ...document.querySelectorAll(
        '#badge, #clock, #progress, #btns, #msg.on, #boss, #entrance.on, #slots, #hud > button, #dpad',
      ),
    ]
      .map((o) => o.getBoundingClientRect())
      .filter((b) => b.width),
  );

export function hud() {
  showEntrance();
  rollButton();
  dpadArms();
  abilityButton();
  set(
    'c',
    game.marathon ? duration(game.T) : clock(clockTime()),
    (v) => ($('clock').textContent = v),
  );
  set('n', !!game.marathon, (v) => ($('progress').className = v ? 'lineup' : ''));
  if (game.marathon) lineup();
  else if (game.week) week();
  else progress();
  set('h', Math.ceil(game.p.hp) + ' / ' + game.p.mh, (v) => {
    $('hp').lastChild!.textContent = v;
    ($('hp').firstChild as HTMLElement).style.width = (game.p.hp / game.p.mh) * 100 + '%';
  });
  set(
    'x',
    Math.round((game.p.xp / game.p.need) * 200) / 2,
    (v) => (($('xp').firstChild as HTMLElement).style.width = min(100, v) + '%'),
  );
  /* Line on the health bar for the target of not dropping too low */
  set('g', game.goal?.k === 'health' && game.goal.status === 'open', (v) => {
    $('hp').className = v ? 'goal' : '';
    $('hp').style.setProperty('--limit', GOALS.health.limit * 100 + '%');
  });
  set('l', texts.hud.level(game.p.lv), (v) => ($('lvl').textContent = v));
  set('k', texts.hud.kills(game.kills), (v) => ($('kills').textContent = v));
  badge();
  set('w', game.p.hp < game.p.mh * 0.3, (v) => {
    $('edge').className = v ? 'low' : '';
    $('badge').classList.toggle('low', v);
  });
  set(
    'b',
    game.boss
      ? texts.bosses[(game.boss.foot ? 'manager' : game.boss.k) as keyof typeof texts.bosses]
      : game.request
        ? game.request.status === 'running'
          ? texts.requests.list[game.request.k].name
          : texts.requests.call
        : game.ev
          ? texts.events[game.ev.k].name
          : game.cake
            ? texts.events.cake.name
            : '',
    sign,
  );
  if (game.boss || game.request || game.ev || game.cake)
    $('boss').querySelector('i')!.style.width =
      clamp(
        (game.boss
          ? bossHealth(game.boss)
          : game.request
            ? game.request.t / game.request.n
            : game.ev
              ? game.ev.t / game.ev.n
              : game.cake!.hp / 60) * 100,
        0,
        100,
      ) + '%';
  /* last, so that the browser works out the layout only once */
  measureDisplays();
}
