/* Anzeigen während des Spiels. */
import { $, max, min, clamp, clock } from '../util.js';
import { texts } from '../i18n.js';
import { GOALS } from '../data/goals.js';
import { game } from '../state.js';
import { rollPause } from '../game/roll.js';
import { daySection } from '../game/schedule.js';
import { icon } from '../graphics/sprites.js';
import { showEntrance } from './entrance.js';

const last = {};
const set = (k, v, fn) => {
  if (last[k] !== v) {
    last[k] = v;
    fn(v);
  }
};

/* Fortschrittsbalken: Füllung bis zur aktuellen Uhrzeit, darauf die Bosse */
function progress() {
  const { from, to, bosses } = daySection(game.T, game.place, game.won),
    percent = (t) => clamp(((t - from) / (to - from)) * 100, 0, 100);
  set('p', percent(game.T).toFixed(1), (v) => ($('track').firstElementChild.style.width = v + '%'));
  const marks = bosses.map(({ k, t }) => {
    const status =
      game.T < t
        ? ''
        : game.foes.some((e) => (e.k === k || e.board?.members[0].k === k) && !e.dead)
          ? 'fighting'
          : 'done';
    return `<div class="${status}" style="left:${percent(t)}%"><span>${
      k === 'random' ? '?' : `<img src="${icon(k)}" alt="" />`
    }</span><b>${clock(t)}</b></div>`;
  });
  set('m', marks.join(''), (v) => ($('marks').innerHTML = v));
}

/* Knopf für die Ausweichrolle, sichtbar nur auf Geräten mit Touch */
function rollButton() {
  set('i', icon('rollchair'), (v) => ($('roll').firstElementChild.src = v));
  set('u', Math.ceil((game.p.rollWait / rollPause()) * 100), (v) => {
    $('roll').style.setProperty('--left', v + '%');
    $('roll').className = v ? 'loading' : '';
  });
}

/* Share of health left, for the board of all members together */
const bossHealth = (e) => {
  const all = e.board?.members || [e],
    sum = (k) => all.reduce((n, o) => n + max(0, o[k]), 0);
  return sum('hp') / sum('mh');
};

export function hud() {
  showEntrance();
  rollButton();
  set('c', clock(game.T), (v) => ($('clock').textContent = v));
  progress();
  set('h', Math.ceil(game.p.hp) + ' / ' + game.p.mh, (v) => {
    $('hp').lastChild.textContent = v;
    $('hp').firstChild.style.width = (game.p.hp / game.p.mh) * 100 + '%';
  });
  set(
    'x',
    Math.round((game.p.xp / game.p.need) * 200) / 2,
    (v) => ($('xp').firstChild.style.width = min(100, v) + '%'),
  );
  /* Strich auf dem Lebensbalken beim Ziel, nicht zu tief zu fallen */
  set('g', game.goal?.k === 'health' && game.goal.status === 'open', (v) => {
    $('hp').className = v ? 'goal' : '';
    $('hp').style.setProperty('--limit', GOALS.health.limit * 100 + '%');
  });
  set('l', texts.hud.level(game.p.lv, game.kills), (v) => ($('lvl').textContent = v));
  set('w', game.p.hp < game.p.mh * 0.3, (v) => ($('edge').className = v ? 'low' : ''));
  set(
    'b',
    game.boss
      ? texts.bosses[game.boss.k]
      : game.ev
        ? texts.events[game.ev.k].name
        : game.cake
          ? texts.events.cake.name
          : '',
    (v) => {
      $('boss').hidden = !v;
      $('boss').firstElementChild.textContent = v;
    },
  );
  if (game.boss || game.ev || game.cake)
    $('boss').querySelector('i').style.width =
      clamp(
        (game.boss ? bossHealth(game.boss) : game.ev ? game.ev.t / game.ev.n : game.cake.hp / 60) *
          100,
        0,
        100,
      ) + '%';
}
